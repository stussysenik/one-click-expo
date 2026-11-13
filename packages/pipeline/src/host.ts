/**
 * Host manifest — the A1 job descriptor for hosted/queued runs.
 *
 * `ocex run --host <dir>` writes <dir>/jobs/<id>/host.json, describing where
 * every artifact of the run landed. The worker (A2) and the portal (A3)
 * consume this file; humans read it in a failure triage. Everything in it is
 * derived from the run's own output — never from operator input.
 *
 * Hand-rolled validation (the repo carries no schema-runtime deps by design);
 * the validator agrees with the writer by construction and is tested both ways.
 */
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import type { CapabilityMatrix } from "./analysis/matrix.js";

export const HOST_MANIFEST_SCHEMA = "oneclick.host-manifest@1" as const;

export interface HostManifestArtifacts {
  analysis: string;
  matrix: string;
  plan: string;
  ledger: string;
  out: string;
  report: string;
  extractedTokens: string;
}

export interface HostManifest {
  schema: typeof HOST_MANIFEST_SCHEMA;
  id: string;
  createdAt: string;
  project: string;
  ok: boolean;
  artifacts: HostManifestArtifacts;
  /** Pass-through of the capability matrix computed during the run (hosted path opts in). */
  matrix: CapabilityMatrix | null;
  summary: {
    overallScore: number;
    errors: number;
    warnings: number;
    escalated: string[];
  };
}

export interface HostRunSummaryLike {
  ok: boolean;
  analysis: { matrix?: CapabilityMatrix };
  plan: { overallScore: number };
  verification: { errors: number; warnings: number };
  escalated: string[];
}

const ARTIFACT_NAMES: ReadonlyArray<[keyof HostManifestArtifacts, string, "file" | "dir"]> = [
  ["analysis", "analysis.json", "file"],
  ["matrix", "matrix.json", "file"],
  ["plan", "plan.json", "file"],
  ["ledger", "ledger.json", "file"],
  ["out", "out", "dir"],
  ["report", "audit-report.md", "file"],
  ["extractedTokens", "extracted-tokens.json", "file"],
];

/** Manifest id override — the worker passes its queue job id so a job and its manifest share one id (A2). */
export interface HostManifestOptions {
  id?: string;
}

/** Build + validate + (on success only) write <hostDir>/jobs/<id>/host.json. Throws on invalid manifest — the host never sees a broken one. */
export function writeHostManifest(hostDir: string, projectRoot: string, run: HostRunSummaryLike, options: HostManifestOptions = {}): { id: string; path: string } {
  const id = options.id ?? newJobId();
  const createdAt = new Date().toISOString();
  const artifacts = {} as HostManifestArtifacts;
  for (const [key, name] of ARTIFACT_NAMES) {
    artifacts[key] = join(projectRoot, ".ocex", name);
  }
  const manifest: HostManifest = {
    schema: HOST_MANIFEST_SCHEMA,
    id,
    createdAt,
    project: projectRoot,
    ok: run.ok,
    artifacts,
    matrix: run.analysis.matrix ?? null,
    summary: {
      overallScore: run.plan.overallScore,
      errors: run.verification.errors,
      warnings: run.verification.warnings,
      escalated: [...run.escalated],
    },
  };
  const problems = validateHostManifest(manifest);
  if (problems.length > 0) {
    throw new Error(`host manifest invalid (not written): ${problems.join("; ")}`);
  }
  const destDir = join(hostDir, "jobs", id);
  mkdirSync(destDir, { recursive: true });
  const dest = join(destDir, "host.json");
  writeFileSync(dest, JSON.stringify(manifest, null, 2) + "\n");
  return { id, path: dest };
}

/** Shared id shape for jobs and their manifests: <14-digit-UTC-stamp>-<6 hex>. Worker reuses it so a job and its host.json share one id. */
export function newJobId(): string {
  const stamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
  return `${stamp}-${randomBytes(3).toString("hex")}`;
}

/** Structure-and-sense validation. Returns the list of problems; empty = valid. */
export function validateHostManifest(m: unknown): string[] {
  const problems: string[] = [];
  if (!m || typeof m !== "object") return ["manifest is not an object"];
  const o = m as Record<string, unknown>;
  if (o.schema !== HOST_MANIFEST_SCHEMA) problems.push(`schema must be ${HOST_MANIFEST_SCHEMA}`);
  if (typeof o.id !== "string" || !/^[0-9]{14}-[0-9a-f]{6}$/.test(o.id)) problems.push("id must be <14-digit-UTC-stamp>-<6 hex>");
  if (typeof o.createdAt !== "string" || Number.isNaN(Date.parse(o.createdAt))) problems.push("createdAt must be an ISO date string");
  if (typeof o.project !== "string" || !isAbsolute(o.project)) problems.push("project must be an absolute path");
  if (typeof o.ok !== "boolean") problems.push("ok must be boolean");
  const artifacts = o.artifacts as Record<string, unknown> | undefined;
  if (!artifacts || typeof artifacts !== "object") {
    problems.push("artifacts must be an object");
  } else {
    for (const [key, name, kind] of ARTIFACT_NAMES) {
      const v = artifacts[key];
      if (typeof v !== "string" || !isAbsolute(v)) {
        problems.push(`artifacts.${String(key)} must be an absolute path`);
        continue;
      }
      if (!existsSync(v)) problems.push(`artifacts.${String(key)} does not exist: ${v}`);
      else if (kind === "dir" && !statSync(v).isDirectory()) problems.push(`artifacts.${String(key)} is not a directory: ${v}`);
      else if (kind === "file" && !statSync(v).isFile()) problems.push(`artifacts.${String(key)} is not a file: ${v}`);
    }
  }
  if (o.matrix !== null && (typeof o.matrix !== "object" || Array.isArray(o.matrix))) problems.push("matrix must be an object or null");
  const summary = o.summary as Record<string, unknown> | undefined;
  if (!summary || typeof summary !== "object") {
    problems.push("summary must be an object");
  } else {
    for (const key of ["overallScore", "errors", "warnings"] as const) {
      if (typeof summary[key] !== "number" || Number.isNaN(summary[key] as number)) problems.push(`summary.${key} must be a number`);
    }
    if (!Array.isArray(summary.escalated) || summary.escalated.some((e) => typeof e !== "string")) {
      problems.push("summary.escalated must be a string array");
    }
  }
  return problems;
}
