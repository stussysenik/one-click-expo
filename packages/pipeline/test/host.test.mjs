import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { writeHostManifest, validateHostManifest, HOST_MANIFEST_SCHEMA } from "../dist/host.js";

let tmp;
let project;

function scaffoldProject() {
  project = join(tmp, "proj");
  const ocex = join(project, ".ocex");
  mkdirSync(join(ocex, "out"), { recursive: true });
  for (const f of ["analysis.json", "matrix.json", "plan.json", "ledger.json"]) {
    writeFileSync(join(ocex, f), "{}");
  }
  writeFileSync(join(ocex, "audit-report.md"), "# report\n");
  writeFileSync(join(ocex, "extracted-tokens.json"), "{}");
}

const runSummary = (overrides = {}) => ({
  ok: false,
  analysis: { matrix: { routes: 1, verdicts: [], capabilities: [], summary: { NATIVE: 1, DOM_QUARANTINE: 0, BLOCKED: 0 }, notes: [] } },
  plan: { overallScore: 100 },
  verification: { errors: 0, warnings: 2 },
  escalated: ["src/x.tsx"],
  ...overrides,
});

beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), "ocex-host-"));
  scaffoldProject();
});
afterEach(() => {
  rmSync(tmp, { recursive: true, force: true });
  tmp = undefined;
});

describe("writeHostManifest", () => {
  it("writes jobs/<id>/host.json that round-trips through the validator", () => {
    const { path } = writeHostManifest(tmp, project, runSummary());
    assert.match(path, /jobs\/[0-9]{14}-[0-9a-f]{6}\/host\.json$/);
    const parsed = JSON.parse(readFileSync(path, "utf8"));
    assert.equal(parsed.schema, HOST_MANIFEST_SCHEMA);
    assert.equal(parsed.project, project);
    assert.equal(parsed.ok, false);
    assert.equal(parsed.matrix?.summary?.NATIVE, 1);
    assert.equal(parsed.summary.overallScore, 100);
    assert.deepEqual(parsed.summary.escalated, ["src/x.tsx"]);
    assert.deepEqual(validateHostManifest(parsed), []);
  });

  it("produces absolute artifact paths that exist", () => {
    const { path } = writeHostManifest(tmp, project, runSummary());
    const parsed = JSON.parse(readFileSync(path, "utf8"));
    for (const [key, v] of Object.entries(parsed.artifacts)) {
      assert.ok(v.startsWith("/"), `${key} not absolute`);
      assert.ok(existsSync(v), `${key} missing: ${v}`);
    }
  });

  it("fails fast and writes nothing when a required artifact is missing", () => {
    rmSync(join(project, ".ocex", "analysis.json"));
    assert.throws(() => writeHostManifest(tmp, project, runSummary()), /analysis/);
    assert.ok(!existsSync(join(tmp, "jobs")), "jobs dir must not exist after a failed validation");
  });
});

describe("validateHostManifest", () => {
  const valid = () => {
    const { path } = writeHostManifest(tmp, project, runSummary());
    return JSON.parse(readFileSync(path, "utf8"));
  };

  it("accepts a freshly written manifest", () => {
    assert.deepEqual(validateHostManifest(valid()), []);
  });

  it("names the missing schema field", () => {
    const m = valid();
    delete m.schema;
    assert.ok(validateHostManifest(m).some((p) => p.includes("schema")));
  });

  it("names a non-absolute project path", () => {
    const m = valid();
    m.project = "relative/path";
    assert.ok(validateHostManifest(m).some((p) => p.includes("project")));
  });

  it("names a non-numeric score", () => {
    const m = valid();
    m.summary.overallScore = "100";
    assert.ok(validateHostManifest(m).some((p) => p.includes("overallScore")));
  });

  it("names a non-string escalated entry", () => {
    const m = valid();
    m.summary.escalated = [42];
    assert.ok(validateHostManifest(m).some((p) => p.includes("escalated")));
  });

  it("names missing artifacts", () => {
    const m = valid();
    delete m.artifacts.report;
    assert.ok(validateHostManifest(m).some((p) => p.includes("artifacts.report")));
  });
});
