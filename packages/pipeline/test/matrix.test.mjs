import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildCapabilityMatrix, renderMatrixSection, parseMatrixSection } from "../dist/analysis/matrix.js";

let root;
function fixture(files, analysis) {
  root = mkdtempSync(join(tmpdir(), "ocex-matrix-"));
  for (const [rel, contents] of Object.entries(files)) {
    const full = join(root, rel);
    mkdirSync(join(full, ".."), { recursive: true });
    writeFileSync(full, contents);
  }
  return { root, analysis: { root, stack: { framework: "vite", ui: ["react"], styling: ["css"], state: [], hasReactNativeDeps: false }, entry: "src/main.tsx", reachableComponents: [], componentFiles: [], stateLibraries: [], webOnlyApis: [], ...analysis } };
}
afterEach(() => { if (root) rmSync(root, { recursive: true, force: true }); root = undefined; });

const base = { routes: [{ path: "/", element: "Home" }], componentFiles: [{ path: "src/pages/Home.tsx", loc: 10, componentName: "Home", approxProps: 0 }] };

describe("buildCapabilityMatrix", () => {
  it("classifies storage as RECIPE with E_WEB_API", () => {
    const { analysis } = fixture({ "src/pages/Home.tsx": "import { getItem } from '../services/storage'; export default () => getItem('a');", "src/services/storage.ts": "export const getItem = (k) => localStorage.getItem(k);" }, base);
    const m = buildCapabilityMatrix(analysis.root, analysis);
    const storage = m.capabilities.find((c) => c.capability === "storage");
    assert.equal(storage.verdict, "RECIPE");
    assert.deepEqual(storage.codes, ["E_WEB_API"]);
    assert.deepEqual(storage.files, ["src/services/storage.ts"]);
  });

  it("classifies stripe payments as BLOCKED with E_WEBONLY_IMPORT", () => {
    const { analysis } = fixture({ "src/pages/Home.tsx": "import { loadStripe } from '@stripe/stripe-js'; export default () => null;" }, base);
    const m = buildCapabilityMatrix(analysis.root, analysis);
    const payments = m.capabilities.find((c) => c.capability === "payments");
    assert.equal(payments.verdict, "BLOCKED");
    assert.ok(payments.codes.includes("E_WEBONLY_IMPORT"));
  });

  it("gives a clean route a NATIVE verdict with zero codes", () => {
    const { analysis } = fixture({ "src/pages/Home.tsx": "export default () => <h1>hi</h1>;" }, base);
    const m = buildCapabilityMatrix(analysis.root, analysis);
    assert.equal(m.routes[0].verdict, "NATIVE");
    assert.equal(m.routes[0].codes.length, 0);
  });

  it("blocks SSR-only routes under Next.js ('use server')", () => {
    const { analysis } = fixture({
      "app/page.tsx": "'use server'; export default async function Page() { return null; }",
    }, { ...base, stack: { framework: "next", ui: ["next"], styling: ["css"], state: [], hasReactNativeDeps: false }, routes: [{ path: "/", element: "Page" }], componentFiles: [{ path: "app/page.tsx", loc: 5, componentName: "Page", approxProps: 0 }] });
    const m = buildCapabilityMatrix(analysis.root, analysis);
    assert.equal(m.capabilities.find((c) => c.capability === "ssr-only").verdict, "BLOCKED");
    assert.equal(m.routes[0].verdict, "BLOCKED");
    assert.ok(m.routes[0].codes.includes("E_WEBONLY_IMPORT"));
  });

  it("quarantines canvas routes to DOM_QUARANTINE", () => {
    const { analysis } = fixture({ "src/pages/Home.tsx": "export default () => <canvas id='c' />;" }, base);
    const m = buildCapabilityMatrix(analysis.root, analysis);
    assert.equal(m.routes[0].verdict, "DOM_QUARANTINE");
    assert.deepEqual(m.capabilities.find((c) => c.capability === "dangerous-dom").verdict, "DOM_QUARANTINE");
  });

  it("treats WebSocket as RECIPE, not an error", () => {
    const { analysis } = fixture({ "src/pages/Home.tsx": "const s = new WebSocket('wss://x'); export default () => null;" }, base);
    const m = buildCapabilityMatrix(analysis.root, analysis);
    const rt = m.capabilities.find((c) => c.capability === "realtime");
    assert.equal(rt.verdict, "RECIPE");
  });

  it("falls back to a provisional NATIVE verdict with an explicit reason when the element is unresolvable", () => {
    const { analysis } = fixture({ "src/pages/Home.tsx": "export default () => null;" }, { ...base, routes: [{ path: "/ghost", element: "Nowhere" }] });
    const m = buildCapabilityMatrix(analysis.root, analysis);
    assert.equal(m.routes[0].verdict, "NATIVE");
    assert.match(m.routes[0].reasons[0], /provisional/i);
  });

  it("summary counts add up", () => {
    const { analysis } = fixture({ "src/pages/Home.tsx": "export default () => <canvas />;" }, base);
    const m = buildCapabilityMatrix(analysis.root, analysis);
    assert.equal(m.summary.NATIVE + m.summary.DOM_QUARANTINE + m.summary.BLOCKED, m.routes.length);
  });
});

describe("dual-format gate — renderMatrixSection/parseMatrixSection", () => {
  it("round-trips routes and capabilities from the rendered markdown", () => {
    const { analysis } = fixture({ "src/pages/Home.tsx": "import './dep'; export default () => <canvas />;", "src/dep.ts": "const ws = new WebSocket('wss://x');" }, base);
    const matrix = buildCapabilityMatrix(analysis.root, analysis);
    const md = renderMatrixSection(matrix);
    assert.match(md, /DOM_QUARANTINE/);
    assert.match(md, /E_WEB_API/);
    const parsed = parseMatrixSection(md);
    assert.deepEqual(
      parsed.routes.map(({ route, verdict, codes }) => ({ route, verdict, codes })),
      matrix.routes.map(({ route, verdict, codes }) => ({ route, verdict: verdict, codes: [...codes].sort() })),
    );
    assert.deepEqual(
      parsed.capabilities.map(({ capability, verdict, files, codes }) => ({ capability, verdict, files, codes })),
      matrix.capabilities.map(({ capability, verdict, files, codes }) => ({ capability, verdict, files: [...files].sort(), codes: [...codes].sort() })),
    );
  });

  it("renders the BLOCKED storage recipe with the exact diagnostic code in the artifact", () => {
    const { analysis } = fixture({ "src/pages/Home.tsx": "export default () => null;", "src/services/storage.ts": "localStorage.getItem('x'); export const x = 1;" }, base);
    const matrix = buildCapabilityMatrix(analysis.root, analysis);
    const md = renderMatrixSection(matrix);
    assert.match(md, /\| `storage` \| RECIPE \|/);
    assert.match(md, /E_WEB_API/);
  });
});
