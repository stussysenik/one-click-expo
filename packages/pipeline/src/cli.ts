#!/usr/bin/env node
/**
 * ocex — the OneClick Expo pipeline CLI.
 * For humans: readable output. For agents (AX): --json everywhere, stable
 * diagnostic codes, deterministic ordering, no interactive prompts.
 */
import { parseArgs } from "node:util";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { analyze } from "./analyze.js";
import { buildCapabilityMatrix } from "./analysis/matrix.js";
import { extractTokens } from "./extract-tokens.js";
import { plan } from "./plan.js";
import { transformProject } from "./transform.js";
import { verifyTree } from "./verify.js";
import { heal, rearm } from "./heal.js";
import { runPipeline } from "./machine.js";
import { loadLedger, saveLedger, ledgerSummary } from "./ledger.js";
import { writeReport } from "./report.js";
import { writeHostManifest } from "./host.js";
import { generateReceipt } from "./report/receipt.js";
import type { AnalysisReport, ConversionPlan, VerificationResult } from "./types.js";

const isTTY = process.stdout.isTTY && !process.env.NO_COLOR;
const c = {
  dim: (s: string) => (isTTY ? `\x1b[2m${s}\x1b[0m` : s),
  red: (s: string) => (isTTY ? `\x1b[31m${s}\x1b[0m` : s),
  green: (s: string) => (isTTY ? `\x1b[32m${s}\x1b[0m` : s),
  yellow: (s: string) => (isTTY ? `\x1b[33m${s}\x1b[0m` : s),
  bold: (s: string) => (isTTY ? `\x1b[1m${s}\x1b[0m` : s),
};

function out(json: boolean, payload: unknown, human: () => void): void {
  if (json) {
    process.stdout.write(JSON.stringify(payload, null, 2) + "\n");
  } else {
    human();
  }
}

function usage(): never {
  const msg = `ocex — OneClick Expo fidelity pipeline

USAGE
  ocex <command> [--project <dir>] [--json] [--max-attempts N] [--fail-on E|W]

COMMANDS
  init             Scaffold .ocex/ in the target project
  analyze          Stage 1 — stack, entry, routes, components, web-only APIs
  extract-tokens   Stage 3 — candidate design tokens from CSS/config (advisory)
  plan             Stage 2 — conversion map + priority queue + migratability
  transform        Stage 4 — deterministic web→native AST transforms
  verify [path]    Stage 5 — fidelity gate (default: <project>/.ocex/out)
  heal             Stage 6 — apply provably-safe fixes, escalate the rest
  run              Full pipeline: analyze→plan→extract→transform→verify→heal→report  (--host <dir>: also write <dir>/jobs/<id>/host.json)
  status           Show the per-artifact state machine (the ledger)
  report           Regenerate and print .ocex/audit-report.md (--pdf writes .ocex/audit-receipt.pdf via system browser; --out sets the target)
  rearm <file>     Human re-arm of an escalated artifact after root-cause fix

ENVIRONMENT
  NO_COLOR         Disable ANSI color. CI-safe output is automatic when piped.
`;
  process.stderr.write(msg);
  process.exit(2);
}

const COMMANDS = new Set(["init", "analyze", "extract-tokens", "plan", "transform", "verify", "heal", "run", "status", "report", "rearm"]);

const argv = process.argv.slice(2);
const command = argv[0];
if (!command || !COMMANDS.has(command)) usage();

const { values, positionals } = parseArgs({
  args: argv.slice(1),
  options: {
    project: { type: "string", short: "p" },
    json: { type: "boolean", default: false },
    "max-attempts": { type: "string" },
    "fail-on": { type: "string" },
    pdf: { type: "boolean", default: false },
    out: { type: "string" },
    host: { type: "string" },
  },
  allowPositionals: true,
});

const projectRoot = resolve(values.project ?? process.cwd());
const json = values.json ?? false;
const maxAttempts = Number(values["max-attempts"] ?? "2");
const failOn = (values["fail-on"] ?? "E").toUpperCase();

try {
  switch (command) {
    case "init": {
      mkdirSync(join(projectRoot, ".ocex"), { recursive: true });
      const ledger = loadLedger(projectRoot);
      saveLedger(projectRoot, ledger);
      out(json, { ok: true, path: join(projectRoot, ".ocex", "ledger.json") }, () => {
        process.stdout.write(`${c.green("✓")} .ocex/ ready in ${projectRoot}\n`);
      });
      break;
    }

    case "analyze": {
      const report = analyze(projectRoot);
      const matrix = buildCapabilityMatrix(projectRoot, report);
      report.matrix = matrix;
      if (existsSync(projectRoot)) {
        mkdirSync(join(projectRoot, ".ocex"), { recursive: true });
        writeFileSync(join(projectRoot, ".ocex", "matrix.json"), JSON.stringify(matrix, null, 2) + "\n");
      }
      out(json, report, () => {
        printAnalysis(report);
        const s = matrix.summary;
        process.stdout.write(`${c.bold("matrix")} — routes: ${s.NATIVE} NATIVE / ${s.DOM_QUARANTINE} DOM_QUARANTINE / ${s.BLOCKED} BLOCKED · capabilities: ${matrix.capabilities.map((e) => `${e.capability}=${e.verdict}`).join(", ") || "none"}\n`);
      });
      break;
    }

    case "extract-tokens": {
      const extracted = extractTokens(projectRoot);
      out(json, extracted, () => {
        process.stdout.write(`${c.bold("extracted tokens")} → .ocex/extracted-tokens.json\n`);
        process.stdout.write(`colors: ${Object.keys(extracted.colors).length} · spacing: ${Object.keys(extracted.spacingPx).length} · sources: ${extracted.sources.join(", ") || "none"}\n`);
        process.stdout.write(c.dim(extracted.note + "\n"));
      });
      break;
    }

    case "plan": {
      const analysis = analyze(projectRoot);
      const conversionPlan = plan(analysis);
      out(json, conversionPlan, () => printPlan(conversionPlan));
      break;
    }

    case "transform": {
      const result = transformProject(projectRoot);
      out(json, result, () => {
        process.stdout.write(`${c.bold("transformed")} ${result.outFiles.length} file(s) → .ocex/out/\n`);
        process.stdout.write(`diagnostics: ${result.diagnostics.length} (${countBy(result.diagnostics, "E")}E / ${countBy(result.diagnostics, "W")}W) · assets copied: ${result.copiedAssets.length}\n`);
      });
      break;
    }

    case "verify": {
      const target = positionals[0] ? resolve(positionals[0]) : join(projectRoot, ".ocex", "out");
      const result = verifyTree(target);
      out(json, result, () => printVerification(result, target));
      process.exit(exitCodeFor(result, failOn));
      break;
    }

    case "heal": {
      const target = join(projectRoot, ".ocex", "out");
      const before = verifyTree(target);
      const result = heal(projectRoot, before.diagnostics, { maxAttempts });
      const after = verifyTree(target);
      out(json, { applied: result.fixed, escalated: result.escalatedPaths, remaining: result.remaining, after }, () => {
        process.stdout.write(`${c.bold("heal")} — fixed ${result.fixed.length}, escalated ${result.escalatedPaths.length}, remaining ${result.remaining.length}\n`);
        printVerification(after, target);
      });
      process.exit(after.errors > 0 || result.escalatedPaths.length > 0 ? 1 : 0);
      break;
    }

    case "run": {
      const summary = runPipeline(projectRoot, { maxAttempts });
      const hostResult = values.host ? writeHostManifest(resolve(values.host), projectRoot, summary) : null;
      out(json, {
        ok: summary.ok,
        overallScore: summary.plan.overallScore,
        verification: { errors: summary.verification.errors, warnings: summary.verification.warnings, files: summary.verification.files },
        ledger: summary.ledger,
        escalated: summary.escalated,
        reportPath: summary.reportPath,
        ...(hostResult ? { hostManifest: hostResult.path } : {}),
      }, () => {
        const v = summary.verification;
        process.stdout.write(`${c.bold("one-click-expo run")}\n`);
        printAnalysis(summary.analysis);
        printPlan(summary.plan);
        printVerification(v, join(projectRoot, ".ocex", "out"));
        process.stdout.write(`ledger: ${Object.entries(summary.ledger).filter(([, n]) => n > 0).map(([s, n]) => `${s}=${n}`).join(" ")}\n`);
        if (summary.escalated.length > 0) {
          process.stdout.write(`${c.yellow("escalated (human action required):")}\n`);
          for (const p of summary.escalated) process.stdout.write(`  - ${p}\n`);
        }
        process.stdout.write(`${summary.ok ? c.green("GATE: PASS") : c.red("GATE: FAIL — see audit report")}\n`);
        process.stdout.write(`report → ${summary.reportPath}\n`);
        if (hostResult) process.stdout.write(`${c.bold("host manifest")} → ${hostResult.path}\n`);
      });
      process.exit(summary.ok ? 0 : 1);
      break;
    }

    case "status": {
      const ledger = loadLedger(projectRoot);
      const summary = ledgerSummary(ledger);
      const artifacts = Object.values(ledger.artifacts).map((r) => ({ path: r.path, state: r.state, mode: r.mode, healAttempts: r.healAttempts, diagnostics: r.diagnostics.length }));
      out(json, { summary, artifacts }, () => {
        process.stdout.write(`${c.bold("artifact ledger")} (${join(projectRoot, ".ocex", "ledger.json")})\n`);
        for (const [state, n] of Object.entries(summary)) {
          if (n > 0) process.stdout.write(`  ${state.padEnd(12)} ${n}\n`);
        }
        for (const r of artifacts.sort((a, b) => a.path.localeCompare(b.path))) {
          const marker = r.state === "escalated" ? c.red("!") : r.state === "verified" || r.state === "healed" ? c.green("✓") : "·";
          process.stdout.write(`  ${marker} ${r.path} ${c.dim(`[${r.state}]`)}\n`);
        }
      });
      break;
    }

    case "report": {
      const analysisPath = join(projectRoot, ".ocex", "analysis.json");
      const planPath = join(projectRoot, ".ocex", "plan.json");
      if (existsSync(analysisPath) && existsSync(planPath)) {
        const analysis = JSON.parse(readFileSync(analysisPath, "utf8")) as AnalysisReport;
        const conversionPlan = JSON.parse(readFileSync(planPath, "utf8")) as ConversionPlan;
        const verification = verifyTree(join(projectRoot, ".ocex", "out"));
        const md = writeReport(projectRoot, analysis, conversionPlan, verification, loadLedger(projectRoot));
        process.stdout.write(md);
        if (values.pdf) {
          const result = generateReceipt(projectRoot, { out: values.out });
          if (!result.ok) {
            process.stderr.write(`${c.red("receipt failed")}: ${result.message}\n`);
            process.exit(result.exitCode);
          }
          process.stdout.write(`receipt → ${result.pdfPath}\n`);
        }
      } else {
        process.stderr.write("no .ocex/analysis.json — run `ocex run` first\n");
        process.exit(2);
      }
      break;
    }

    case "rearm": {
      const file = positionals[0];
      if (!file) { process.stderr.write("usage: ocex rearm <project-relative-file>\n"); process.exit(2); }
      rearm(projectRoot, file);
      process.stdout.write(`${c.green("✓")} re-armed ${file} → state=analyzed\n`);
      break;
    }
  }
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  if (json) {
    process.stdout.write(JSON.stringify({ ok: false, error: { code: "E_STAGE_FAILED", message } }, null, 2) + "\n");
  } else {
    process.stderr.write(`${c.red("E_STAGE_FAILED")} ${message}\n`);
  }
  process.exit(1);
}

function exitCodeFor(result: VerificationResult, failOn: string): number {
  if (failOn === "W") return result.diagnostics.length > 0 ? 1 : 0;
  return result.errors > 0 ? 1 : 0;
}

function countBy(diags: Array<{ severity: string }>, sev: string): number {
  return diags.filter((d) => d.severity === sev).length;
}

function printAnalysis(a: AnalysisReport): void {
  process.stdout.write(`${c.bold("analyze")} — framework=${a.stack.framework}, entry=${a.entry ?? "?"}, routes=${a.routes.length}, components=${a.componentFiles.length}, reachable=${a.reachableComponents.length}\n`);
  if (a.stateLibraries.length) process.stdout.write(`state: ${a.stateLibraries.map((s) => `${s.library}(${s.files.length})`).join(", ")}\n`);
  if (a.webOnlyApis.length) process.stdout.write(`web-only APIs: ${a.webOnlyApis.map((w) => `${w.api}×${w.count}`).join(", ")}\n`);
}

function printPlan(p: ConversionPlan): void {
  process.stdout.write(`${c.bold("plan")} — migratability ${c.bold(String(p.overallScore))}/100, ${p.screens.length} screen(s)\n`);
  for (const s of p.screens) {
    const mode = s.mode === "native" ? c.green("NATIVE") : c.yellow("DOM");
    process.stdout.write(`  ${s.route.padEnd(12)} → ${s.targetFile.padEnd(24)} score=${s.score} ${mode}\n`);
  }
  if (p.blockers.length) for (const b of p.blockers) process.stdout.write(`  blocker: ${b}\n`);
}

function printVerification(v: VerificationResult, target: string): void {
  process.stdout.write(`${c.bold("verify")} ${target} — ${v.files} file(s), ${c.red(String(v.errors))} error(s), ${c.yellow(String(v.warnings))} warning(s) → ${v.ok ? c.green("PASS") : c.red("FAIL")}\n`);
  for (const d of v.diagnostics) {
    const sev = d.severity === "E" ? c.red("E") : c.yellow("W");
    process.stdout.write(`  [${sev}] ${d.code} ${d.file}${d.line ? `:${d.line}` : ""} — ${d.message}\n`);
  }
}
