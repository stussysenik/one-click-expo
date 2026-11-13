import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { transformProject } from "../dist/transform.js";
import { verifyTree } from "../dist/verify.js";

function makeFixture(files) {
  const dir = mkdtempSync(join(tmpdir(), "ocex-fixture-"));
  for (const [rel, content] of Object.entries(files)) {
    const abs = join(dir, rel);
    mkdirSync(join(abs, ".."), { recursive: true });
    writeFileSync(abs, content);
  }
  return dir;
}

const SAMPLE = `import Button from "../components/Button";
export default function Demo() {
  return (
    <div className="p-6 flex holo-shimmer p-[13px]">
      <h1 className="text-2xl">Hi</h1>
      <span>there</span>
    </div>
  );
}
`;

describe("transformer (deterministic AST)", () => {
  it("rewrites DOM tags to RN primitives and injects the react-native import", () => {
    const dir = makeFixture({ "src/Demo.tsx": SAMPLE });
    try {
      const { outFiles } = transformProject(dir);
      assert.equal(outFiles.length, 1);
      const out = readFileSync(join(dir, ".ocex/out/src/Demo.tsx"), "utf8");
      assert.match(out, /<View/);
      assert.match(out, /<Text/);
      assert.doesNotMatch(out, /<div/);
      assert.doesNotMatch(out, /<h1/);
      assert.match(out, /import \{[^}]*\bView\b[^}]*\} from "react-native"/);
      assert.match(out, /\bText\b/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("flags off-grid arbitrary spacing and unmapped utilities — never silently fixes", () => {
    const dir = makeFixture({ "src/Demo.tsx": SAMPLE });
    try {
      const { diagnostics } = transformProject(dir);
      const codes = diagnostics.map((d) => d.code);
      assert.ok(codes.includes("E_OFFGRID_PX"), "expected E_OFFGRID_PX for p-[13px]");
      assert.ok(codes.includes("W_CLASS_UNMAPPED"), "expected W_CLASS_UNMAPPED for holo-shimmer");
      const classOut = readFileSync(join(dir, ".ocex/out/src/Demo.tsx"), "utf8");
      assert.match(classOut, /p-\[13px\]/, "off-grid value must be preserved for the human decision, not rounded");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("verifier (the fidelity gate)", () => {
  it("passes a clean native output", () => {
    const dir = makeFixture({
      "src/Clean.tsx": `import { View, Text } from "react-native";
        export default function Clean() {
          return <View style={{ padding: 12 }}><Text>ok · #6C4CF1</Text></View>;
        }
      `,
    });
    try {
      const result = verifyTree(dir);
      assert.equal(result.errors, 0);
      assert.equal(result.ok, true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("fails on DOM remnants, untokened hex and web APIs", () => {
    const dir = makeFixture({
      "src/Bad.tsx": `export default function Bad() { const t = localStorage.getItem("x"); return <div style={{ color: "#123456" }}>bad</div>; }
      `,
    });
    try {
      const result = verifyTree(dir);
      const codes = result.diagnostics.map((d) => d.code);
      assert.ok(codes.includes("E_DOM_REMNANT"));
      assert.ok(codes.includes("E_COLOR_UNTOKENED"));
      assert.ok(codes.includes("E_WEB_API"));
      assert.equal(result.ok, false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("fails the gate on react-router imports in native output (DR-9)", () => {
    const dir = makeFixture({
      "src/Routed.tsx": `import { useNavigate } from "react-router-dom";
        export default function Routed() { const nav = useNavigate(); return null; }
      `,
    });
    try {
      const result = verifyTree(dir);
      assert.ok(result.diagnostics.some((d) => d.code === "E_WEBONLY_IMPORT"));
      assert.equal(result.ok, false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
