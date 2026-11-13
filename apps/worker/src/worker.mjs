#!/usr/bin/env node
/**
 * @oneclick/worker — crash-resumable file-queue worker for `ocex run`.
 *
 * Queue layout under <dir> (default: $OCEX_JOBS_DIR or ./.ocex-jobs):
 *   queue/    pending jobs, one JSON file each: { id, project, attempts, requestedAt }
 *   inflight/ claimed jobs: the same file + { leaseOwner, leaseUntil, claimedAt }
 *   done/     finished jobs: { ...job, result, finishedAt }
 *   failed/   attempts exhausted or unreadable: { ...job, error, finishedAt }
 *
 * Invariants:
 * - Claim is an atomic rename(2) into inflight/. Two workers on the same directory
 *   can never claim the same job (rename fails for the loser).
 * - Inflight writes are tmp + rename, so no half-written job is ever visible.
 * - Lease expiry (or a missing lease, i.e. crash before the lease write) returns the
 *   job to queue/ with attempts + 1, or to failed/ once attempts are exhausted.
 * - Re-running a project converges: the pipeline ledger (DR-10 resetRun) makes each
 *   run idempotent; a partially completed run resumes from its ledger, not from scratch.
 * - Gate FAIL (escalated artifacts) is a normal, recorded outcome — ok: false in the
 *   manifest and done record — not a worker error. Worker errors are exceptions only.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { runPipeline, writeHostManifest, newJobId } from "@oneclick/pipeline";

export const QUEUE_DIRS = ["queue", "inflight", "done", "failed"];

export function jobsRoot(dir) {
  return resolve(dir ?? process.env.OCEX_JOBS_DIR ?? join(process.cwd(), ".ocex-jobs"));
}

export function ensureDirs(root) {
  for (const d of QUEUE_DIRS) mkdirSync(join(root, d), { recursive: true });
}

export function enqueueJob(root, project, extra = {}) {
  ensureDirs(root);
  const job = {
    id: newJobId(),
    project: resolve(project),
    attempts: 0,
    requestedAt: new Date().toISOString(),
    ...extra,
  };
  const dest = join(root, "queue", `${job.id}.job.json`);
  writeFileSync(dest, JSON.stringify(job, null, 2) + "\n");
  return job;
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function atomicWrite(path, data) {
  const tmp = `${path}.tmp.${process.pid}.${Date.now()}`;
  writeFileSync(tmp, data);
  renameSync(tmp, path);
}

/** Claim at most one job. Returns the claimed job record or null when the queue is empty. */
export function claimOne(root, { leaseMs = 600_000, owner = `pid:${process.pid}` } = {}) {
  ensureDirs(root);
  const candidates = readdirSync(join(root, "queue")).filter((f) => f.endsWith(".job.json")).sort();
  for (const f of candidates) {
    const src = join(root, "queue", f);
    const dest = join(root, "inflight", f);
    try {
      renameSync(src, dest); // atomic claim — the loser of a race gets ENOENT/ENOTEMPTY here
    } catch {
      continue;
    }
    let job;
    try {
      job = readJson(dest);
    } catch (err) {
      // Unparseable after a crash between rename and write — quarantine it.
      finishFailed(root, { id: f.replace(/\.job\.json$/, ""), project: null, attempts: 0, requestedAt: null }, `unreadable job file: ${err.message}`);
      continue;
    }
    const claimed = {
      ...job,
      leaseOwner: owner,
      claimedAt: new Date().toISOString(),
      leaseUntil: new Date(Date.now() + leaseMs).toISOString(),
    };
    atomicWrite(dest, JSON.stringify(claimed, null, 2) + "\n");
    return claimed;
  }
  return null;
}

/** Return expired/never-leased inflight jobs to the queue (or to failed/ when attempts run out). */
export function reapExpired(root, { maxAttempts = 3 } = {}) {
  ensureDirs(root);
  const now = Date.now();
  const reaped = [];
  for (const f of readdirSync(join(root, "inflight")).filter((n) => n.endsWith(".job.json"))) {
    const p = join(root, "inflight", f);
    let job;
    try {
      job = readJson(p);
    } catch (err) {
      finishFailed(root, { id: f.replace(/\.job\.json$/, ""), project: null, attempts: maxAttempts, requestedAt: null }, `unreadable inflight job: ${err.message}`);
      continue;
    }
    const leaseUntil = job.leaseUntil ? Date.parse(job.leaseUntil) : 0; // no lease = crashed pre-lease-write = expired
    if (Number.isNaN(leaseUntil) || leaseUntil <= now) {
      const attempts = (job.attempts ?? 0) + 1;
      const next = { ...job, attempts };
      delete next.leaseOwner;
      delete next.leaseUntil;
      delete next.claimedAt;
      if (attempts >= maxAttempts) {
        finishFailed(root, next, `lease expired after ${attempts} attempt(s)`);
      } else {
        const dest = join(root, "queue", f);
        atomicWrite(dest, JSON.stringify(next, null, 2) + "\n");
        rmSync(p, { force: true });
      }
      reaped.push(job.id);
    }
  }
  return reaped;
}

function finishDone(root, job, result) {
  const doneJob = { ...job, result, finishedAt: new Date().toISOString() };
  delete doneJob.leaseOwner;
  delete doneJob.leaseUntil;
  delete doneJob.claimedAt;
  atomicWrite(join(root, "done", `${job.id}.job.json`), JSON.stringify(doneJob, null, 2) + "\n");
  rmSync(join(root, "inflight", `${job.id}.job.json`), { force: true });
}

function finishFailed(root, job, error) {
  const failedJob = { ...job, error, finishedAt: new Date().toISOString() };
  delete failedJob.leaseOwner;
  delete failedJob.leaseUntil;
  delete failedJob.claimedAt;
  atomicWrite(join(root, "failed", `${job.id}.job.json`), JSON.stringify(failedJob, null, 2) + "\n");
  rmSync(join(root, "inflight", `${job.id}.job.json`), { force: true });
}

/** Run one claimed job end to end. Gate verdicts are recorded, never retried. */
export function runClaimedJob(root, job, { pipelineMaxAttempts = 2 } = {}) {
  if (typeof job.project !== "string" || !existsSync(job.project)) {
    finishFailed(root, job, `project not found: ${job.project}`);
    return { ok: false, error: "project not found" };
  }
  try {
    const summary = runPipeline(job.project, { maxAttempts: pipelineMaxAttempts });
    const host = writeHostManifest(root, job.project, summary, { id: job.id });
    finishDone(root, job, {
      ok: summary.ok,
      overallScore: summary.plan.overallScore,
      errors: summary.verification.errors,
      warnings: summary.verification.warnings,
      escalated: summary.escalated,
      hostManifest: host.path,
      reportPath: summary.reportPath,
    });
    return { ok: summary.ok };
  } catch (err) {
    finishFailed(root, job, `pipeline threw: ${err instanceof Error ? err.message : String(err)}`);
    return { ok: false, error: String(err) };
  }
}

/** Drain the queue once (plus one reap pass first). Returns per-job outcomes. */
export function drainOnce(root, opts = {}) {
  ensureDirs(root);
  reapExpired(root, opts);
  const outcomes = [];
  for (;;) {
    const job = claimOne(root, opts);
    if (!job) break;
    outcomes.push({ id: job.id, ...runClaimedJob(root, job, opts) });
  }
  return outcomes;
}

/* ---- CLI ---- */
if (import.meta.url === `file://${process.argv[1]}`) {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: {
      dir: { type: "string" },
      once: { type: "boolean", default: false },
      "max-attempts": { type: "string", default: "3" },
      "lease-ms": { type: "string", default: "600000" },
      "interval-ms": { type: "string", default: "1000" },
      "enqueue-project": { type: "string" },
    },
    allowPositionals: false,
  });
  const root = jobsRoot(values.dir);
  ensureDirs(root);
  const maxAttempts = Number(values["max-attempts"]);
  const leaseMs = Number(values["lease-ms"]);
  const opts = { maxAttempts, leaseMs };

  if (values["enqueue-project"]) {
    const job = enqueueJob(root, values["enqueue-project"]);
    process.stdout.write(`enqueued ${job.id} → ${job.project}\n`);
    process.exit(0);
  }

  const tick = () => {
    reapExpired(root, opts);
    const job = claimOne(root, { leaseMs });
    if (job) {
      const result = runClaimedJob(root, job, { pipelineMaxAttempts: 2 });
      process.stdout.write(`${job.id}: ${result.ok ? "ok" : `finished with failure (${result.error ?? "gate escalation"})`}\n`);
    }
  };

  if (values.once) {
    const outcomes = drainOnce(root, opts);
    process.stdout.write(`drained ${outcomes.length} job(s)\n`);
    process.exit(0);
  }

  process.stdout.write(`worker polling ${root} every ${values["interval-ms"]}ms (Ctrl-C to stop)\n`);
  tick();
  setInterval(tick, Number(values["interval-ms"]));
}
