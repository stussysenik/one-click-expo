import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { canTransition, assertTransition, TERMINAL_STATES } from "../dist/state-machine.js";
import { loadLedger, saveLedger, artifact, transition, ledgerSummary } from "../dist/ledger.js";

describe("artifact state machine", () => {
  it("walks the happy path: pending → analyzed → planned → transformed → verified", () => {
    assert.equal(canTransition("pending", "analyzed"), true);
    assert.equal(canTransition("analyzed", "planned"), true);
    assert.equal(canTransition("planned", "transformed"), true);
    assert.equal(canTransition("transformed", "verified"), true);
  });

  it("healed must re-verify, never auto-complete", () => {
    assert.equal(canTransition("healed", "verified"), true);
    assert.equal(canTransition("healed", "healed"), false);
  });

  it("escalated only re-arms via human (analyzed/transformed)", () => {
    assert.equal(canTransition("escalated", "verified"), false);
    assert.equal(canTransition("escalated", "analyzed"), true);
  });

  it("rejects illegal transitions loudly", () => {
    assert.throws(() => assertTransition("pending", "verified"), /illegal artifact transition/);
    assert.throws(() => assertTransition("verified", "transformed"), /illegal/);
  });

  it("declares its terminal states", () => {
    assert.deepEqual([...TERMINAL_STATES].sort(), ["escalated", "healed", "verified"]);
  });
});

describe("ledger persistence", () => {
  it("round-trips through .ocex/ledger.json atomically", () => {
    const dir = mkdtempSync(join(tmpdir(), "ocex-ledger-"));
    try {
      const ledger = loadLedger(dir);
      assert.deepEqual(ledger.artifacts, {});
      transition(ledger, "src/App.tsx", "analyzed");
      transition(ledger, "src/App.tsx", "planned", { mode: "native" });
      saveLedger(dir, ledger);

      const path = join(dir, ".ocex", "ledger.json");
      assert.equal(existsSync(path), true);
      const reloaded = loadLedger(dir);
      assert.equal(reloaded.artifacts["src/App.tsx"].state, "planned");
      assert.equal(reloaded.artifacts["src/App.tsx"].mode, "native");
      assert.match(readFileSync(path, "utf8"), /\n$/); // trailing newline, stable diffs
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("defaults missing artifacts to pending", () => {
    const dir = mkdtempSync(join(tmpdir(), "ocex-ledger-"));
    try {
      const ledger = loadLedger(dir);
      const rec = artifact(ledger, "src/New.tsx");
      assert.equal(rec.state, "pending");
      assert.equal(ledgerSummary(ledger).pending, 1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
