/**
 * Stage 7.5 — receipt PDF. Renders the audit into a print-ready document.
 *
 * Fail-fast by contract (spec receipt-pdf):
 *   missing project id / score / verification → exit 3, named missing field
 *   no system browser                           → exit 2, install line printed
 *   text-layer self-check fails                 → exit 4, PDF is deleted, never handed out
 *
 * No figure on the receipt is hand-typed; everything interpolates from
 * .ocex/analysis.json · plan.json · ledger.json · live verifyTree(out).
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, basename } from "node:path";
import { createHash } from "node:crypto";
import { inflateSync } from "node:zlib";
import { verifyTree } from "../verify.js";
import type { AnalysisReport, ConversionPlan, Ledger } from "../types.js";

export type ReceiptResult =
  | { ok: true; pdfPath: string; htmlPath: string }
  | { ok: false; exitCode: 2 | 3 | 4; missing?: string[]; message: string };

const escapeHtml = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface ReceiptModel {
  project: string;
  receiptNo: string;
  date: string;
  score: number;
  gate: "PASS" | "FAIL";
  severityE: number;
  severityW: number;
  routes: number;
  reachable: number;
  escalations: number;
  diagnostics: Array<{ severity: string; code: string; location: string; message: string }>;
}

export function buildReceiptModel(
  projectRoot: string,
  analysis: AnalysisReport,
  plan: ConversionPlan,
  ledger: Ledger,
): { model?: ReceiptModel; missing: string[] } {
  const missing: string[] = [];
  const project = basename(projectRoot);
  if (!project || project === "." || project === "/") missing.push("project-identifier");
  if (typeof plan.overallScore !== "number" || Number.isNaN(plan.overallScore)) missing.push("migratability-score");
  if (!analysis || !Array.isArray(analysis.routes) || analysis.routes.length === 0) missing.push("routes");
  if (missing.length > 0) return { missing };

  let verification: ReturnType<typeof verifyTree>;
  try {
    verification = verifyTree(join(projectRoot, ".ocex", "out"));
  } catch {
    return { missing: ["verification"], model: undefined };
  }
  const escalations = Object.values(ledger.artifacts ?? {}).filter((r) => r.state === "escalated").length;
  const diagnostics = verification.diagnostics.map((d) => ({
    severity: d.severity,
    code: d.code,
    location: `${d.file}${d.line ? `:${d.line}` : ""}`,
    message: d.message,
  }));
  const clear = verification.ok && escalations === 0;
  const receiptNo = createHash("sha256")
    .update(`${project}|${plan.overallScore}|${diagnostics.map((d) => d.code).join(",")}`)
    .digest("hex")
    .slice(0, 8);

  return {
    missing: [],
    model: {
      project: escapeHtml(project),
        receiptNo,
      date: new Date().toISOString().slice(0, 10),
      score: plan.overallScore,
      gate: clear ? "PASS" : "FAIL",
      routes: analysis.routes.length,
      reachable: analysis.reachableComponents.length,
      escalations,
      diagnostics,
      severityE: diagnostics.filter((d) => d.severity === "E").length,
      severityW: diagnostics.filter((d) => d.severity === "W").length,
    },
  };
}

export function renderReceiptHtml(model: ReceiptModel, template: string): string {
  const esc = escapeHtml;
  const diagRows = model.diagnostics.length
    ? model.diagnostics
        .map((d) => `<li><b>[${esc(d.severity)}] ${esc(d.code)}</b> ${esc(d.location)} — ${esc(d.message)}</li>`)
        .join("\n    ")
    : "<li>— none —</li>";
  const slots: Record<string, string> = {
    date: model.date,
    receiptNo: model.receiptNo,
    project: model.project,
    score: String(model.score),
    gate: model.gate,
    gateClass: model.gate === "PASS" ? "green" : "red",
    routesLine: String(model.routes),
    filesLine: String(model.reachable),
    escalationsLine:
      model.escalations > 0
        ? `${model.escalations} escalation(s) require human sign-off`
        : "no pending escalations",
    tokenSummary:
      "design-token SSOT is enforced at build time (packages/design-tokens → tokens.native.ts, generated and diffed in CI); no raw hex is admitted to native output by the gate.",
    diagHeading: `Gate diagnostics (${model.severityE} E / ${model.severityW} W) — nothing auto-fixed`,
    diagnosticsRows: diagRows,
    signoffHint:
      model.gate === "FAIL"
        ? "Gate red — sign-off is meaningless until every severity-E diagnostic is resolved by recorded decision. This page is evidence, not approval."
        : "Gate green — sign-off against this receipt is meaningful: source in, proof out, 30-day regression support per engagement terms.",
  };
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => slots[key] ?? "");
}

/** Detect a system browser in priority order, or OCEX_BROWSER when set. Returns absolute path or null. */
export function findBrowser(): string | null {
  const explicit = process.env.OCEX_BROWSER;
  if (explicit && existsSync(explicit)) return explicit;
  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  ];
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  for (const name of ["google-chrome-stable", "google-chrome", "chromium", "chromium-browser"]) {
    try {
      const out = execFileSync("which", [name], { encoding: "utf8" }).trim();
      if (out) return out;
    } catch {
      /* keep looking */
    }
  }
  return null;
}

/** Decompress every stream in the PDF (lossy scan: fine for needle lookup). */
function inflatedStreams(buf: Buffer): string[] {
  const raw = buf.toString("latin1");
  const out: string[] = [];
  for (const m of raw.matchAll(/stream\r?\n([\s\S]*?)endstream/g)) {
    const body = m[1] ?? "";
    try {
      out.push(inflateSync(Buffer.from(body, "latin1")).toString("latin1"));
    } catch {
      out.push(body);
    }
  }
  return out;
}

/** Union of all ToUnicode CMaps: glyph code (hex) → unicode string. */
function collectToUnicode(streams: string[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const s of streams) {
    for (const m of s.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
      for (const pair of (m[1] ?? "").matchAll(/<([0-9A-Fa-f]{2,})>\s+<([0-9A-Fa-f]{2,})>/g)) {
        map.set((pair[1] ?? "").toUpperCase(), String.fromCodePoint(parseInt(pair[2] ?? "0", 16)));
      }
    }
    for (const m of s.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
      for (const range of (m[1] ?? "").matchAll(/<([0-9A-Fa-f]{2,})>\s+<([0-9A-Fa-f]{2,})>\s+<([0-9A-Fa-f]{2,})>/g)) {
        const start = parseInt(range[1] ?? "0", 16);
        const end = parseInt(range[2] ?? "0", 16);
        const dst = parseInt(range[3] ?? "0", 16);
        for (let c = start; c <= end; c++) {
          map.set(c.toString(16).toUpperCase().padStart(4, "0"), String.fromCodePoint(dst + (c - start)));
        }
      }
    }
  }
  return map;
}

function decodeHex4(hex: string, cmap: Map<string, string>): string {
  let out = "";
  const clean = hex.replace(/\s+/g, "").toUpperCase();
  for (let i = 0; i + 4 <= clean.length; i += 4) {
    out += cmap.get(clean.slice(i, i + 4)) ?? "\ufffd";
  }
  return out;
}

/** Best-effort plain text: ToUnicode-decoded hex runs inside BT..ET blocks, plus literal strings. */
export function extractPdfText(pdfPath: string): string {
  const streams = inflatedStreams(readFileSync(pdfPath));
  const cmap = collectToUnicode(streams);
  const parts: string[] = [];
  for (const s of streams) {
    if (!s.includes("BT")) continue;
    for (const block of s.matchAll(/BT([\s\S]*?)ET/g)) {
      const body = block[1] ?? "";
      for (const hex of body.matchAll(/<([0-9A-Fa-f\s]{4,})>/g)) {
        const decoded = decodeHex4(hex[1] ?? "", cmap);
        if (decoded) parts.push(decoded);
      }
      for (const lit of body.matchAll(/\((?:[^()\\]|\\.)*\)/g)) {
        parts.push((lit[0] ?? "").slice(1, -1).replace(/\\(.)/g, "$1"));
      }
    }
  }
  return parts.join("");
}

/** ToUnicode-aware needle check against the actual text layer. Returns missing needles. */
export function pdfTextLayerMissing(pdfPath: string, needles: string[]): string[] {
  const text = extractPdfText(pdfPath);
  return needles.filter((n) => n && !text.includes(n));
}

export function generateReceipt(
  projectRoot: string,
  opts: { out?: string; htmlOnly?: boolean } = {},
): ReceiptResult {
  const ocexDir = join(projectRoot, ".ocex");
  const analysisPath = join(ocexDir, "analysis.json");
  const planPath = join(ocexDir, "plan.json");
  const ledgerPath = join(ocexDir, "ledger.json");
  for (const [label, p] of Object.entries({ analysis: analysisPath, plan: planPath, ledger: ledgerPath })) {
    if (!existsSync(p)) return { ok: false, exitCode: 3, missing: [label], message: `missing ${label} at ${p}` };
  }
  const analysis = JSON.parse(readFileSync(analysisPath, "utf8")) as AnalysisReport;
  const plan = JSON.parse(readFileSync(planPath, "utf8")) as ConversionPlan;
  const ledger = JSON.parse(readFileSync(ledgerPath, "utf8")) as Ledger;

  const { model, missing } = buildReceiptModel(projectRoot, analysis, plan, ledger);
  if (missing.length > 0 || !model) {
    return { ok: false, exitCode: 3, missing, message: `missing required field(s): ${missing.join(", ")}` };
  }

  const template = readFileSync(join(import.meta.dirname, "receipt-template.html"), "utf8");
  const html = renderReceiptHtml(model, template);
  mkdirSync(ocexDir, { recursive: true });
  const htmlPath = join(ocexDir, "audit-receipt.html");
  writeFileSync(htmlPath, html);
  if (opts.htmlOnly) return { ok: true, pdfPath: "", htmlPath };

  const browser = findBrowser();
  if (!browser) {
    return {
      ok: false,
      exitCode: 2,
      message: "no system browser found — install Google Chrome/Chromium or set OCEX_BROWSER=/path/to/chrome; the HTML receipt is at " + htmlPath,
    };
  }

  const pdfPath = opts.out ?? join(ocexDir, "audit-receipt.pdf");
  const args = [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--print-to-pdf=" + pdfPath,
    "--no-pdf-header-footer",
    "file://" + htmlPath,
  ];
  try {
    execFileSync(browser, args, { timeout: 60_000, stdio: ["ignore", "ignore", "pipe"] });
  } catch (err) {
    return { ok: false, exitCode: 2, message: `browser print failed: ${err instanceof Error ? err.message : String(err)}` };
  }
  if (!existsSync(pdfPath)) return { ok: false, exitCode: 2, message: "browser produced no PDF (exit 0 but absent)" };

  const codes = model.diagnostics.slice(0, 1).map((d) => d.code);
  const needles = [String(model.score), basename(projectRoot), ...codes];
  const missingNeedles = pdfTextLayerMissing(pdfPath, needles);
  if (missingNeedles.length > 0) {
    rmSync(pdfPath, { force: true });
    return { ok: false, exitCode: 4, missing: missingNeedles, message: `text-layer self-check failed; PDF invalidated: ${missingNeedles.join(", ")}` };
  }
  return { ok: true, pdfPath, htmlPath };
}
