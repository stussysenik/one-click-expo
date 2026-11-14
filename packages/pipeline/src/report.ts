/**
 * Stage 7 (presentation) — the audit report. This is the client-facing artifact:
 * a markdown document that makes the 1:1 fidelity claim AUDITABLE, not anecdotal.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderMatrixSection } from "./analysis/matrix.js";
import type { AnalysisReport, ConversionPlan, Ledger, VerificationResult } from "./types.js";

export function writeReport(
  projectRoot: string,
  analysis: AnalysisReport,
  plan: ConversionPlan,
  verification: VerificationResult,
  ledger: Ledger,
): string {
  const lines: string[] = [];
  const push = (s = "") => lines.push(s);

  push("# OneClick Expo — Fidelity Audit Report");
  push();
  push(`- Project: \`${analysis.root}\``);
  push(`- Date: ${new Date().toISOString().slice(0, 10)}`);
  push(`- Stack: framework=${analysis.stack.framework} · ui=${analysis.stack.ui.join("+") || "—"} · styling=${analysis.stack.styling.join("+")} · state=${analysis.stack.state.join("+") || "none detected"}`);
  push(`- Entry: \`${analysis.entry ?? "unresolved"}\``);
  push(`- Routes: ${analysis.routes.map((r) => `\`${r.path}\` → \`${r.element ?? "?"}\``).join(", ")}`);
  push(`- Component files: ${analysis.componentFiles.length} · Reachable from entry: ${analysis.reachableComponents.length}`);
  push(`- Overall migratability: **${plan.overallScore}/100**`);
  push();

  push("## 1 · Conversion map (web route → Expo Router)");
  push();
  push("| Route | Target file | Source | LOC | Score | Mode |");
  push("|---|---|---|---|---|---|");
  for (const s of plan.screens) {
    push(`| \`${s.route}\` | \`${s.targetFile}\` | \`${s.sourceFile ?? "unresolved"}\` | ${s.loc} | ${s.score} | ${s.mode.toUpperCase()} |`);
  }
  push();
  for (const s of plan.screens) {
    if (s.deductions.length === 0 && s.notes.length === 0) continue;
    push(`### \`${s.route}\` deductions`);
    for (const d of s.deductions) push(`- −${d.points} · ${d.reason}`);
    for (const n of s.notes) push(`- note: ${n}`);
    push();
  }

  if (analysis.matrix) {
    push("## 1.5 · Capability matrix (what the gate can prove)");
    push();
    push(renderMatrixSection(analysis.matrix));
    push();
  }

  push("## 2 · Priority queue (primitives first, screens by size)");
  push();
  plan.priorityQueue.forEach((p, i) => { push(`${i + 1}. \`${p}\``); });
  push();

  push("## 3 · Verification (the fidelity gate)");
  push();
  push(`- Files checked: ${verification.files} · **Errors: ${verification.errors} · Warnings: ${verification.warnings}** · Gate: ${verification.ok ? "PASS" : "FAIL"}`);
  push();
  const byCode = new Map<string, number>();
  for (const d of verification.diagnostics) byCode.set(d.code, (byCode.get(d.code) ?? 0) + 1);
  if (byCode.size > 0) {
    push("| Code | Count |");
    push("|---|---|");
    for (const [code, count] of [...byCode.entries()].sort()) push(`| \`${code}\` | ${count} |`);
    push();
    for (const d of verification.diagnostics) {
      push(`- **[${d.severity}] \`${d.code}\`** \`${d.file}${d.line ? `:${d.line}` : ""}\` — ${d.message}${d.hint ? ` · hint: ${d.hint}` : ""}`);
    }
    push();
  }

  push("## 4 · Artifact ledger (per-file state machine)");
  push();
  const counts = new Map<string, number>();
  for (const rec of Object.values(ledger.artifacts)) counts.set(rec.state, (counts.get(rec.state) ?? 0) + 1);
  for (const [state, n] of [...counts.entries()].sort()) push(`- ${state}: ${n}`);
  push();
  const escalated = Object.values(ledger.artifacts).filter((r) => r.state === "escalated");
  if (escalated.length > 0) {
    push("### Escalated — human action required (never auto-rounded, never auto-guessed)");
    for (const rec of escalated) {
      push(`**\`${rec.path}\`** (heal attempts: ${rec.healAttempts})`);
      for (const n of rec.notes) push(`- ${n}`);
      push();
    }
  }

  push("## 5 · Fidelity checklist (IxDF / Apple HIG / Laws of UX anchored)");
  push();
  const spacingErrors = verification.diagnostics.filter((d) => d.code === "E_OFFGRID_PX").length;
  const colorErrors = verification.diagnostics.filter((d) => d.code === "E_COLOR_UNTOKENED").length;
  const checklist: Array<[string, string]> = [
    ["Typography parity (scale, weights, line heights)", "pending — verify against web build side-by-side"],
    ["Spacing on the 4px grid (Uno N → px N×4)", spacingErrors === 0 ? "PASS (automated)" : `FAIL (${spacingErrors} off-grid value(s))`],
    ["Color tokens only (no raw hex outside palette)", colorErrors === 0 ? "PASS (automated)" : `FAIL (${colorErrors} untokened color(s))`],
    ["Radii + shadows from token contract", "pending — visual side-by-side"],
    ["Motion durations + reduced-motion support", "pending — verify expo-reanimated / prefers-reduced-motion"],
    ["Empty / error / loading states per screen", "pending — screen inventory review"],
    ["Accessibility: touch targets ≥44pt, labels, roles", "pending — accessibility inspector pass"],
    ["Haptics on primary actions (native differentiator)", "pending — haptics audit"],
    ["DOM-shell boundary documented (if any screen stays dom)", plan.screens.some((s) => s.mode === "dom") ? "action required — see §1" : "n/a — all screens strangled native"],
  ];
  for (const [item, status] of checklist) push(`- [ ] ${item} — ${status}`);
  push();
  push("## 6 · Sign-off");
  push();
  push("- [ ] Web side-by-side reviewed (same screens, same tokens, native gestures)");
  push("- [ ] Store-review readiness (no wrapper-only content; native navigation, gestures, offline states)");
  push("- [ ] Source handoff: Expo Router app + packages/design-tokens + this audit trail");
  push();

  const out = lines.join("\n");
  writeFileSync(join(projectRoot, ".ocex", "audit-report.md"), out + "\n");
  return out;
}
