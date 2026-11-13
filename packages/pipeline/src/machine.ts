/**
 * The pipeline as a persisted state machine (implicit FSM #1, made explicit).
 * Every stage reads/writes the ledger; any stage may be re-run; interrupted
 * runs resume because the ledger knows exactly which artifact reached which state.
 */
import { join } from "node:path";
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { analyze } from "./analyze.js";
import { buildCapabilityMatrix } from "./analysis/matrix.js";
import { extractTokens } from "./extract-tokens.js";
import { plan } from "./plan.js";
import { transformProject } from "./transform.js";
import { verifyTree } from "./verify.js";
import { heal } from "./heal.js";
import { loadLedger, saveLedger, transition, ledgerSummary, resetRun } from "./ledger.js";
import { writeReport } from "./report.js";
import type {
  AnalysisReport,
  ConversionPlan,
  Diagnostic,
  VerificationResult,
} from "./types.js";

export interface RunSummary {
  analysis: AnalysisReport;
  plan: ConversionPlan;
  verification: VerificationResult;
  ledger: ReturnType<typeof ledgerSummary>;
  escalated: string[];
  reportPath: string;
  ok: boolean;
}

export function runPipeline(projectRoot: string, opts: { maxAttempts?: number } = {}): RunSummary {
  const maxAttempts = opts.maxAttempts ?? 2;
  const ocexDir = join(projectRoot, ".ocex");
  mkdirSync(ocexDir, { recursive: true });
  const ledger = loadLedger(projectRoot);
  resetRun(ledger); // idempotent runs; history kept in notes

  // ---- stage 1: analyze ----
  const analysis = analyze(projectRoot);
  const matrix = buildCapabilityMatrix(projectRoot, analysis);
  analysis.matrix = matrix;
  writeJson(projectRoot, "analysis.json", analysis);
  writeJson(projectRoot, "matrix.json", matrix);
  for (const file of analysis.reachableComponents.concat(analysis.componentFiles.map((c) => c.path))) {
    const rec = ledger.artifacts[file];
    if (!rec || rec.state === "pending") transition(ledger, file, "analyzed");
  }
  saveLedger(projectRoot, ledger);

  // ---- stage 3 (extract runs before transform so candidates exist) ----
  extractTokens(projectRoot);

  // ---- stage 2: plan ----
  const conversionPlan = plan(analysis);
  writeJson(projectRoot, "plan.json", conversionPlan);
  const modeFor = new Map<string, "dom" | "native">();
  for (const screen of conversionPlan.screens) {
    if (screen.sourceFile) modeFor.set(screen.sourceFile, screen.mode);
  }
  for (const rel of Object.keys(ledger.artifacts)) {
    const rec = ledger.artifacts[rel];
    if (!rec) continue;
    if (rec.state === "analyzed") transition(ledger, rel, "planned", { mode: modeFor.get(rel) ?? null });
  }
  saveLedger(projectRoot, ledger);

  // ---- stage 4: transform ----
  const outDir = join(projectRoot, ".ocex", "out");
  const transformResult = transformProject(projectRoot);
  for (const { from } of transformResult.outFiles) {
    const rec = ledger.artifacts[from];
    if (rec && (rec.state === "planned" || rec.state === "analyzed")) transition(ledger, from, "transformed");
  }
  saveLedger(projectRoot, ledger);

  // ---- stages 5+6: verify → heal (bounded) → re-verify ----
  let verification = verifyTree(outDir);
  for (let attempt = 0; attempt < maxAttempts && !verification.ok; attempt += 1) {
    const result = heal(projectRoot, verification.diagnostics, { maxAttempts });
    verification = verifyTree(outDir);
    if (result.fixed.length === 0 && result.remaining.length === 0) break;
  }
  // reflect final verification back into the ledger
  const finalLedger = loadLedger(projectRoot);
  for (const [file, rec] of Object.entries(finalLedger.artifacts)) {
    if (rec.state === "escalated" || rec.state === "healed" || rec.state === "verified") continue;
    const hasErr = verification.diagnostics.some((d) => d.file === file && d.severity === "E");
    if (!hasErr) {
      try { transition(finalLedger, file, "verified", { diagnostics: [] }); } catch { /* already terminal */ }
    } else {
      try { transition(finalLedger, file, "escalated", { diagnostics: verification.diagnostics.filter((d) => d.file === file) }); } catch { /* already terminal */ }
    }
  }
  saveLedger(projectRoot, finalLedger);

  writeReport(projectRoot, analysis, conversionPlan, verification, finalLedger);
  const escalated = Object.values(finalLedger.artifacts).filter((r) => r.state === "escalated").map((r) => r.path);
  const ok = verification.errors === 0 && escalated.length === 0;

  return {
    analysis,
    plan: conversionPlan,
    verification,
    ledger: ledgerSummary(finalLedger),
    escalated,
    reportPath: join(projectRoot, ".ocex", "audit-report.md"),
    // Honest gate: an escalated artifact means a human must act — not done.
    ok,
  };
}

function writeJson(projectRoot: string, name: string, data: unknown): void {
  const p = join(projectRoot, ".ocex", name);
  mkdirSync(join(projectRoot, ".ocex"), { recursive: true });
  writeFileSync(p, JSON.stringify(data, null, 2) + "\n");
}
