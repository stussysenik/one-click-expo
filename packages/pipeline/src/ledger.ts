/**
 * The ledger — `.ocex/ledger.json` inside the target project.
 * Atomic writes (tmp + rename). This is what makes a migration resumable,
 * inspectable and auditable — the spec's "persist the state of each file".
 */
import { mkdirSync, readFileSync, renameSync, writeFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { assertTransition } from "./state-machine.js";
import type { ArtifactRecord, ArtifactState, Diagnostic, Ledger } from "./types.js";

export function ledgerPath(projectRoot: string): string {
  return join(projectRoot, ".ocex", "ledger.json");
}

export function loadLedger(projectRoot: string): Ledger {
  const p = ledgerPath(projectRoot);
  if (!existsSync(p)) {
    return { project: projectRoot, version: 1, artifacts: {} };
  }
  const parsed = JSON.parse(readFileSync(p, "utf8")) as Ledger;
  return parsed;
}

/** Atomic: write to sibling tmp file then rename over the target. */
export function saveLedger(projectRoot: string, ledger: Ledger): void {
  const dir = join(projectRoot, ".ocex");
  mkdirSync(dir, { recursive: true });
  const target = ledgerPath(projectRoot);
  const tmp = join(dir, `.ledger.json.tmp-${process.pid}`);
  writeFileSync(tmp, JSON.stringify(ledger, null, 2) + "\n");
  renameSync(tmp, target);
}

export function relPath(projectRoot: string, abs: string): string {
  return relative(projectRoot, abs).split("\\").join("/");
}

export function artifact(ledger: Ledger, rel: string): ArtifactRecord {
  const existing = ledger.artifacts[rel];
  if (existing) return existing;
  const created: ArtifactRecord = {
    path: rel,
    state: "pending",
    mode: null,
    diagnostics: [],
    healAttempts: 0,
    notes: [],
    updatedAt: new Date().toISOString(),
  };
  ledger.artifacts[rel] = created;
  return created;
}

export function transition(
  ledger: Ledger,
  rel: string,
  to: ArtifactState,
  patch: Partial<Pick<ArtifactRecord, "mode" | "diagnostics" | "notes">> = {},
): ArtifactRecord {
  const rec = artifact(ledger, rel);
  assertTransition(rec.state, to);
  rec.state = to;
  if (patch.mode !== undefined) rec.mode = patch.mode;
  if (patch.diagnostics !== undefined) rec.diagnostics = patch.diagnostics;
  if (patch.notes !== undefined) rec.notes = [...rec.notes, ...patch.notes];
  rec.updatedAt = new Date().toISOString();
  return rec;
}

export function recordHealAttempt(ledger: Ledger, rel: string): number {
  const rec = artifact(ledger, rel);
  rec.healAttempts += 1;
  rec.updatedAt = new Date().toISOString();
  return rec.healAttempts;
}

/**
 * Run-scoped reset — makes `ocex run` idempotent. Diagnostics and attempts are
 * per-run facts; history (notes) is preserved. Without this, a fixed file stays
 * 'escalated' forever with stale evidence.
 */
export function resetRun(ledger: Ledger): void {
  for (const rec of Object.values(ledger.artifacts)) {
    rec.state = "pending";
    rec.mode = null;
    rec.diagnostics = [];
    rec.healAttempts = 0;
    rec.updatedAt = new Date().toISOString();
    if (rec.notes.length > 20) rec.notes = rec.notes.slice(-20);
  }
}

export function ledgerSummary(ledger: Ledger): Record<ArtifactState, number> {
  const counts: Record<ArtifactState, number> = {
    pending: 0, analyzed: 0, planned: 0, transformed: 0, verified: 0, healed: 0, escalated: 0,
  };
  for (const rec of Object.values(ledger.artifacts)) counts[rec.state] += 1;
  return counts;
}
