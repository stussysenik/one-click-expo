import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { deflateSync } from "node:zlib";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildReceiptModel, renderReceiptHtml, findBrowser, pdfTextLayerMissing, extractPdfText } from "../dist/report/receipt.js";

const baseArgs = (root) => ({
  analysis: {
    root,
    stack: { framework: "vite", ui: ["react"], styling: ["css"], state: [], hasReactNativeDeps: false },
    entry: "src/main.tsx",
    reachableComponents: ["src/App.tsx"],
    routes: [{ path: "/", element: "Home" }],
    componentFiles: [{ path: "src/App.tsx", loc: 10, componentName: "App", approxProps: 0 }],
    stateLibraries: [],
    webOnlyApis: [],
  },
  plan: { screens: [], priorityQueue: [], overallScore: 84, blockers: [] },
  ledger: { project: root, version: 1, artifacts: { "a.ts": { path: "a.ts", state: "escalated", mode: "native", diagnostics: [], healAttempts: 0, notes: [], updatedAt: "" } } },
});

describe("buildReceiptModel — fail-fast contract", () => {
  it("names a missing migratability score", () => {
    const b = baseArgs("/tmp/receipt-test-x");
    const { model, missing } = buildReceiptModel(b.analysis.root, b.analysis, { ...b.plan, overallScore: Number.NaN }, b.ledger);
    assert.equal(model, undefined);
    assert.deepEqual(missing, ["migratability-score"]);
  });

  it("names a missing project identifier", () => {
    const b = baseArgs(".");
    const { model, missing } = buildReceiptModel(".", b.analysis, b.plan, b.ledger);
    // basename(".") is "." — rejected by the contract
    assert.equal(model, undefined);
    assert.ok(missing.includes("project-identifier"));
  });

  it("names missing routes", () => {
    const b = baseArgs("/tmp/receipt-test-y");
    const { model, missing } = buildReceiptModel(b.analysis.root, { ...b.analysis, routes: [] }, b.plan, b.ledger);
    assert.equal(model, undefined);
    assert.ok(missing.includes("routes"));
  });
});

describe("renderReceiptHtml", () => {
  it("escapes interpolated diagnostics (no HTML injection)", () => {
    const dir = mkdtempSync(join(tmpdir(), "ocex-receipt-render-"));
    mkdirSync(join(dir, ".ocex", "out"), { recursive: true });
    writeFileSync(join(dir, ".ocex", "out", "a.ts"), "export const a = 1;\n");
    const b = baseArgs(dir);
    const { model, missing } = buildReceiptModel(dir, b.analysis, b.plan, { ...b.ledger, artifacts: {} });
    assert.deepEqual(missing, []);
    const template = "{{diagnosticsRows}} {{score}} {{gate}}";
    const html = renderReceiptHtml(model, template);
    rmSync(dir, { recursive: true, force: true });
    // model has zero diagnostics here; inject one manually instead:
    const modelWithXss = { ...model, diagnostics: [{ severity: "E", code: "E_WEB_API", location: "<img>", message: "<script>alert(1)</script>" }] };
    const htmlXss = renderReceiptHtml(modelWithXss, template);
    assert.ok(!htmlXss.includes("<script>"), "raw <script> must never reach the artifact");
    assert.match(htmlXss, /&lt;script&gt;/);
    assert.ok(html.includes("84"));
  });
});

describe("findBrowser", () => {
  it("honors the OCEX_BROWSER escape hatch when the path exists", () => {
    const prev = process.env.OCEX_BROWSER;
    process.env.OCEX_BROWSER = "/bin/ls";
    assert.equal(findBrowser(), "/bin/ls");
    if (prev === undefined) delete process.env.OCEX_BROWSER; else process.env.OCEX_BROWSER = prev;
  });
});

/** Build a minimal PDF whose ToUnicode maps glyph codes 0001→'1', 0002→'0'. */
function buildNeedlePdf(needle) {
  const cmap = [
    "begincmap",
    "1 begincodespacerange",
    "<0000> <FFFF>",
    "endcodespacerange",
    "2 beginbfchar",
    "<0001> <0031>",
    "<0002> <0030>",
    "endbfchar",
    "endcmap",
  ].join("\n");
  const hexRuns = needle.split("").map(() => "0001").join("");
  const content = `BT /F1 12 Tf 50 720 Td <${hexRuns}> Tj ET`;
  const streams = [
    { obj: 6, body: cmap },
    { obj: 5, body: content },
  ];
  const objs = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n",
    "4 0 obj << /Type /Font /Subtype /Type0 /BaseFont /Helvetica /Encoding /Identity-H /ToUnicode 6 0 R >> endobj\n",
  ];
  const parts = ["%PDF-1.4\n"];
  const offsets = [0];
  for (const o of objs) { offsets.push(parts.join("").length); parts.push(o); }
  for (const { obj, body } of streams) {
    const len = Buffer.byteLength(body);
    const entry = `${obj} 0 obj << /Length ${len} /Filter /FlateDecode >> stream\n`;
    offsets.push(parts.join("").length);
    parts.push(entry, deflateSync(Buffer.from(body, "latin1")), "\nendstream endobj\n");
  }
  const xrefStart = parts.join("").length;
  const entries = ["0000000000 65535 f ", ...offsets.slice(1).map((off) => `${String(off).padStart(10, "0")} 00000 n `)];
  const count = offsets.length;
  parts.push(`xref\n0 ${count}\n${entries.join("\n")}\ntrailer << /Size ${count} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);
  return Buffer.concat(parts.map((p) => (typeof p === "string" ? Buffer.from(p, "latin1") : p)));
}

describe("extractPdfText / pdfTextLayerMissing (ToUnicode-aware)", () => {
  it("decodes glyph runs through the ToUnicode CMap", () => {
    const dir = mkdtempSync(join(tmpdir(), "ocex-receipt-test-"));
    const pdf = join(dir, "needle.pdf");
    writeFileSync(pdf, buildNeedlePdf("1"));
    assert.equal(extractPdfText(pdf).trim(), "1");
    assert.deepEqual(pdfTextLayerMissing(pdf, ["1"]), []);
    assert.deepEqual(pdfTextLayerMissing(pdf, ["2"]), ["2"]);
    rmSync(dir, { recursive: true, force: true });
  });
});
