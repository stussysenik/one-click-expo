import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync, readFileSync, existsSync, copyFileSync, cpSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { enqueueJob, claimOne, reapExpired, drainOnce, runClaimedJob, jobsRoot, QUEUE_DIRS } from "../src/worker.mjs";

let root, project;

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const FIXTURE_WEB = join(REPO_ROOT, "apps", "fixture-web");

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "ocex-worker-"));
  project = join(root, "proj");
  // Minimal React-syntax-but-static project; the pipeline needs files, not deps.
  mkdirSync(join(project, "src"), { recursive: true });
  writeFileSync(join(project, "package.json"), JSON.stringify({ name: "t", dependencies: {} }));
  writeFileSync(join(project, "src", "main.tsx"), "import React from 'react'; export default function App(){ return null; }");
  writeFileSync(join(project, "src", "index.ts"), "export const x = 1;");
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  root = undefined;
});

describe("claim", () => {
  it("claims exactly one job per call; the queue empties cleanly", () => {
    enqueueJob(root, project);
    enqueueJob(root, project);
    const a = claimOne(root, { leaseMs: 60_000 });
    const b = claimOne(root, { leaseMs: 60_000 });
    const c = claimOne(root, { leaseMs: 60_000 });
    assert.ok(a && b);
    assert.equal(c, null);
    assert.equal(readdirSync(join(root, "queue")).length, 0);
    assert.equal(readdirSync(join(root, "inflight")).length, 2);
  });

  it("serialized double-claim on one job: the loser sees an empty queue, not a shared job", () => {
    const job = enqueueJob(root, project);
    const first = claimOne(root);
    const second = claimOne(root);
    assert.equal(first.id, job.id);
    assert.equal(second, null);
  });
});

describe("reap", () => {
  it("an expired lease returns the job to the queue with attempts + 1", () => {
    const job = enqueueJob(root, project);
    const claimed = claimOne(root, { leaseMs: -1 }); // already expired
    assert.equal(claimed.attempts, 0);
    const reaped = reapExpired(root, { maxAttempts: 3 });
    assert.deepEqual(reaped, [job.id]);
    const back = JSON.parse(readFileSync(join(root, "queue", `${job.id}.job.json`), "utf8"));
    assert.equal(back.attempts, 1);
    assert.equal(back.leaseUntil, undefined);
  });

  it("a crash before the lease write (no lease fields) is treated as expired", () => {
    const job = enqueueJob(root, project);
    const f = `${job.id}.job.json`;
    mkdirSync(join(root, "inflight"), { recursive: true });
    writeFileSync(join(root, "inflight", f), JSON.stringify(job));
    rmSync(join(root, "queue", f), { force: true }); // simulate the claim rename having happened
    const reaped = reapExpired(root, { maxAttempts: 3 });
    assert.deepEqual(reaped, [job.id]);
  });

  it("attempts are exhausted into failed/, never silently dropped", () => {
    const job = enqueueJob(root, project);
    mkdirSync(join(root, "inflight"), { recursive: true });
    writeFileSync(
      join(root, "inflight", `${job.id}.job.json`),
      JSON.stringify({ ...job, attempts: 2, leaseUntil: new Date(Date.now() - 1000).toISOString() }),
    );
    rmSync(join(root, "queue", `${job.id}.job.json`), { force: true });
    reapExpired(root, { maxAttempts: 3 });
    const failed = JSON.parse(readFileSync(join(root, "failed", `${job.id}.job.json`), "utf8"));
    assert.equal(failed.attempts, 3);
    assert.match(failed.error, /lease expired/);
  });

  it("an unreadable job file lands in failed/, it does not wedge the queue", () => {
    mkdirSync(join(root, "queue"), { recursive: true });
    writeFileSync(join(root, "queue", "20260101000000-deadbe.job.json"), "{ not json");
    const claimed = claimOne(root);
    assert.equal(claimed, null);
    const failedDir = readdirSync(join(root, "failed"));
    assert.equal(failedDir.length, 1);
    const failed = JSON.parse(readFileSync(join(root, "failed", failedDir[0]), "utf8"));
    assert.match(failed.error, /unreadable/);
  });
});

describe("runClaimedJob / drainOnce", () => {
  it("a missing project fails the job, leaves the queue tidy", () => {
    const job = enqueueJob(root, join(root, "does-not-exist"));
    drainOnce(root, { maxAttempts: 3 });
    const failed = JSON.parse(readFileSync(join(root, "failed", `${job.id}.job.json`), "utf8"));
    assert.match(failed.error, /project not found/);
  });

  it("end to end on a real fixture project: job completes, manifest is written and valid", () => {
    const fixtureCopy = join(root, "fixture-web");
    cpSync(FIXTURE_WEB, fixtureCopy, { recursive: true, filter: (src) => !src.includes("node_modules") && !src.includes("/.ocex") && !src.includes("/dist") });
    const job = enqueueJob(root, fixtureCopy);
    const outcomes = drainOnce(root, { maxAttempts: 3, pipelineMaxAttempts: 2 });
    assert.equal(outcomes.length, 1);
    const done = JSON.parse(readFileSync(join(root, "done", `${job.id}.job.json`), "utf8"));
    assert.equal(done.result.ok, false); // fixture gate fails by design (DR-9/DR-3/DR-11 escalations)
    assert.ok(Array.isArray(done.result.escalated));
    assert.ok(done.result.escalated.length > 0);
    assert.ok(existsSync(done.result.hostManifest));
    const manifest = JSON.parse(readFileSync(done.result.hostManifest, "utf8"));
    assert.equal(manifest.id, job.id); // job and manifest share one id
    assert.equal(manifest.ok, false);
    assert.equal(readdirSync(join(root, "inflight")).length, 0);
  });

  it("draining an empty queue is a no-op", () => {
    assert.deepEqual(drainOnce(root), []);
  });
});
