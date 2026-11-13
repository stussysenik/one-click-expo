/**
 * Stage 6 — Healer. Consumes verifier diagnostics and applies ONLY fixes that
 * are provably safe:
 *   react-dom / next/* / stylesheet imports → strip the import line
 *   E_DOM_REMNANT → re-run the deterministic tag substitution on that file
 * Everything else (off-grid px, untokened colors, web APIs, unmapped classes,
 * react-router imports) is a DESIGN decision — "fixing" it silently would
 * change the product, so it escalates to a human after maxAttempts.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Project, SyntaxKind } from "ts-morph";
import { TAG_MAP } from "./transform.js";
import {
  artifact,
  loadLedger,
  saveLedger,
  recordHealAttempt,
  transition,
} from "./ledger.js";
import type { Diagnostic, HealResult } from "./types.js";

export interface HealOptions {
  maxAttempts?: number;
}

const STRIPPABLE = /(react-dom|next\/|\.css|\.scss|\.less)/;

export function heal(projectRoot: string, diagnostics: Diagnostic[], opts: HealOptions = {}): HealResult {
  const maxAttempts = opts.maxAttempts ?? 2;
  const outDir = join(projectRoot, ".ocex", "out");
  const ledger = loadLedger(projectRoot);
  const fixed: Diagnostic[] = [];
  const remaining: Diagnostic[] = [];
  const escalated = new Set<string>();

  const byFile = new Map<string, Diagnostic[]>();
  for (const d of diagnostics) {
    const list = byFile.get(d.file) ?? [];
    list.push(d);
    byFile.set(d.file, list);
  }

  for (const [file, diags] of byFile) {
    // Warnings (W) never escalate and never count as attempts — they are
    // advisory output for the report, not blockers of the gate.
    const errors = diags.filter((d) => d.severity === "E");
    if (errors.length === 0) continue;

    const attempts = recordHealAttempt(ledger, file);
    const outPath = join(outDir, file);
    const unresolved: Diagnostic[] = [];

    const importDiags = errors.filter((d) => d.code === "E_WEBONLY_IMPORT");
    const domDiags = errors.filter((d) => d.code === "E_DOM_REMNANT");
    const other = errors.filter((d) => d.code !== "E_WEBONLY_IMPORT" && d.code !== "E_DOM_REMNANT");
    unresolved.push(...other);

    // ---- safe fix A: strip removable imports (react-dom / next/* / stylesheets) ----
    if (importDiags.length > 0) {
      const outcome = stripSafeImports(outPath);
      if (outcome.stripped > 0) {
        fixed.push(...importDiags.filter((d) => STRIPPABLE.test(d.message) || d.code === "W_CSS_IMPORT_STRIPPED"));
        // any importDiags that refer to non-strippable specifiers (e.g. react-router) stay unresolved
        unresolved.push(...importDiags.filter((d) => !STRIPPABLE.test(d.message) && d.code !== "W_CSS_IMPORT_STRIPPED"));
      } else {
        unresolved.push(...importDiags);
      }
    }

    // ---- safe fix B: deterministic tag re-substitution ----
    if (domDiags.length > 0) {
      if (retag(outPath)) fixed.push(...domDiags);
      else unresolved.push(...domDiags);
    }

    if (unresolved.length === 0) {
      // healed ≠ done: must be re-verified (machine.ts does that next)
      transition(ledger, file, "healed", { diagnostics: [] });
      continue;
    }
    if (attempts >= maxAttempts) {
      transition(ledger, file, "escalated", {
        diagnostics: unresolved,
        notes: [
          `heal exhausted after ${attempts} attempt(s). Human action required:`,
          ...unresolved.map((d) => `[${d.code}] ${d.message}${d.hint ? ` — hint: ${d.hint}` : ""}`),
        ],
      });
      escalated.add(file);
    } else {
      remaining.push(...unresolved);
    }
  }

  saveLedger(projectRoot, ledger);
  return { fixed, remaining, escalatedPaths: [...escalated] };
}

function stripSafeImports(outPath: string): { stripped: number } {
  try {
    const project = new Project({ skipAddingFilesFromTsConfig: true, useInMemoryFileSystem: false });
    const sf = project.addSourceFileAtPath(outPath);
    let stripped = 0;
    for (const imp of [...sf.getImportDeclarations()]) {
      const spec = imp.getModuleSpecifierValue();
      if (/^(react-dom|next\/|next$)/.test(spec) || /\.(css|scss|less)$/.test(spec)) {
        imp.remove();
        stripped += 1;
      }
    }
    if (stripped > 0) writeFileSync(outPath, sf.getFullText());
    return { stripped };
  } catch {
    return { stripped: 0 };
  }
}

function retag(outPath: string): boolean {
  try {
    const project = new Project({ skipAddingFilesFromTsConfig: true, useInMemoryFileSystem: false });
    const sf = project.addSourceFileAtPath(outPath);
    for (const el of [...sf.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement)]) {
      if (el.getTagNameNode().getText() === "br") el.replaceWithText('{"\\n"}');
    }
    for (const el of sf.getDescendantsOfKind(SyntaxKind.JsxOpeningElement)) {
      const to = TAG_MAP[el.getTagNameNode().getText()];
      if (to) el.getTagNameNode().replaceWithText(to);
    }
    for (const el of sf.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement)) {
      const to = TAG_MAP[el.getTagNameNode().getText()];
      if (to) el.getTagNameNode().replaceWithText(to);
    }
    for (const el of sf.getDescendantsOfKind(SyntaxKind.JsxClosingElement)) {
      const to = TAG_MAP[el.getTagNameNode().getText()];
      if (to) el.getTagNameNode().replaceWithText(to);
    }
    writeFileSync(outPath, sf.getFullText());
    return true;
  } catch {
    return false;
  }
}

export function rearm(projectRoot: string, file: string): void {
  const ledger = loadLedger(projectRoot);
  const rec = artifact(ledger, file);
  if (rec.state === "escalated") {
    transition(ledger, file, "analyzed", { notes: ["re-armed by human after root-cause fix"] });
    saveLedger(projectRoot, ledger);
  }
}
