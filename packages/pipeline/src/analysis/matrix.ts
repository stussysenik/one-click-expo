/**
 * Capability matrix — Stage 1.5. Runs after `analyze`, before `plan`:
 * classify routes and product capabilities by what the gate can prove.
 *
 * Verdicts are terminal facts, never guesses: NATIVE (gate-clean), RECIPE
 * (a mechanical, documented native replacement exists), DOM_QUARANTINE (the
 * screen ships in DOM mode), BLOCKED (no provably-safe transform — human
 * decision required or the engagement rescopes).
 *
 * The markdown rendering and the structured object are two views of one
 * artifact; renderMatrixSection is round-trippable by parseMatrixSection.
 */
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { Project, SyntaxKind, type SourceFile } from "ts-morph";
import { stripToCode, walkFiles } from "../util.js";
import type { AnalysisReport } from "../types.js";

export type RouteVerdict = "NATIVE" | "DOM_QUARANTINE" | "BLOCKED";
export type CapabilityVerdict = "NATIVE" | "RECIPE" | "DOM_QUARANTINE" | "BLOCKED";
export type CapabilityKey = "storage" | "auth" | "media" | "payments" | "realtime" | "ssr-only" | "dangerous-dom";

export interface CapabilityEntry {
  capability: CapabilityKey;
  verdict: CapabilityVerdict;
  files: string[];
  action: string;
  codes: string[];
}

export interface RouteVerdictEntry {
  route: string;
  element: string | null;
  sourceFile: string | null;
  verdict: RouteVerdict;
  reasons: string[];
  codes: string[];
}

export interface CapabilityMatrix {
  project: string;
  generatedAt: string;
  routes: RouteVerdictEntry[];
  capabilities: CapabilityEntry[];
  summary: Record<RouteVerdict, number>;
  notes: string[];
}

const CODE_ROUTES: Record<CapabilityKey, string[]> = {
  storage: ["E_WEB_API"],
  auth: ["E_WEB_API"],
  media: [],
  payments: ["E_WEBONLY_IMPORT"],
  realtime: [],
  "ssr-only": ["E_WEBONLY_IMPORT"],
  "dangerous-dom": ["E_WEB_API"],
};

interface FileFacts {
  rel: string;
  payments: boolean;
  serverOnly: boolean;
  storage: number;
  authContext: boolean;
  media: boolean;
  canvas: number;
  dom: number;
  realtime: number;
}

function scanFile(sf: SourceFile, rel: string, framework: string): FileFacts {
  const imports = sf.getImportDeclarations().map((i) => i.getModuleSpecifierValue());
  const code = stripToCode(sf);
  const text = sf.getFullText();
  const hits = (re: RegExp) => (code.match(re) ?? []).length;
  return {
    rel,
    payments: imports.some((m) => /stripe|braintree|paypal|square\.com|@lemon/i.test(m)),
    serverOnly:
      framework === "next" &&
      (/(^|\n)\s*["']use server["']/m.test(text) ||
        imports.includes("server-only") ||
        (!/(^|\n)\s*["']use client["']/m.test(text) &&
          /export\s+default\s+async\s+function/.test(text) &&
          /(^|\/)(page|layout|loading|template|default)\.(tsx|jsx|ts|js)$/.test(rel))),
    storage: hits(/localStorage/g) + hits(/sessionStorage/g) + hits(/document\.cookie/g),
    authContext: /signIn|signOut|getSession|refreshToken|accessToken/.test(code) || /auth|login|session|token/i.test(rel),
    media: /getUserMedia|MediaRecorder|captureStream/.test(code),
    canvas: hits(/<canvas/g),
    dom: hits(/document\./g) + hits(/window\./g) + hits(/navigator\./g),
    realtime: hits(/WebSocket/g) + hits(/EventSource/g),
  };
}

function importClosure(projectRoot: string, entryRel: string, sources: Map<string, SourceFile>): string[] {
  const out = new Set<string>([entryRel]);
  const queue = [entryRel];
  while (queue.length) {
    const rel = queue.pop()!;
    const full = join(projectRoot, rel);
    const sf = sources.get(rel);
    if (!sf) continue; // files outside the scanned set carry no facts
    for (const imp of sf.getImportDeclarations()) {
      const spec = imp.getModuleSpecifierValue();
      const isRelative = spec.startsWith(".");
      const isAbsoluteFromRoot = !spec.startsWith("@" /** alias unresolved */) && !spec.startsWith("/") && !spec.startsWith(".");
      if (!isRelative && !isAbsoluteFromRoot) continue;
      if (/\.(css|scss|less|sass|json|svg|png|jpe?g|gif|webp|woff2?)$/.test(spec)) continue;
      const fromDir = isRelative ? join(full, "..") : projectRoot;
      const resolved = resolveRelative(projectRoot, fromDir, isRelative ? spec : `./${spec}`);
      if (resolved && !out.has(resolved)) {
        out.add(resolved);
        queue.push(resolved);
      }
    }
  }
  return [...out].sort();
}

function resolveRelative(projectRoot: string, fromDir: string, spec: string): string | null {
  const base = join(fromDir, spec);
  const candidates = [base, `${base}.tsx`, `${base}.jsx`, `${base}.ts`, `${base}.js`, join(base, "index.tsx"), join(base, "index.jsx"), join(base, "index.ts"), join(base, "index.js")];
  for (const c of candidates) {
    if (existsSync(c)) return relative(projectRoot, c).split("\\").join("/");
  }
  return null;
}

export function buildCapabilityMatrix(projectRoot: string, analysis: AnalysisReport): CapabilityMatrix {
  const framework = analysis.stack.framework;
  const paths = [...walkFiles(projectRoot, [".tsx", ".jsx", ".ts", ".js"])].map((p) => relative(projectRoot, p).split("\\").join("/"));
  const project = new Project({ skipAddingFilesFromTsConfig: true, useInMemoryFileSystem: false });
  const facts = new Map<string, FileFacts>();
  const sources = new Map<string, SourceFile>();
  const notes: string[] = [];
  const entryRel = analysis.entry?.replace(/^\./, "").replace(/^\//, "") ?? null;
  if (entryRel) notes.push(`entry file ${entryRel} excluded from product capability verdicts — it is replaced by the Expo/React Native entry, not migrated`);
  for (const rel of paths) {
    if (entryRel && rel === entryRel) continue;
    const full = join(projectRoot, rel);
    if (!existsSync(full)) continue;
    try {
      const sf = project.addSourceFileAtPath(full);
      sources.set(rel, sf);
      facts.set(rel, scanFile(sf, rel, framework));
    } catch { /* unparseable files are excluded from the matrix; analyze already reports them */ }
  }

  // ---- capability entries (one per capability, aggregate files) ----
  const cap = (key: CapabilityKey, verdict: CapabilityVerdict, filter: (f: FileFacts) => boolean, action: string): CapabilityEntry | null => {
    const files = [...facts.values()].filter(filter).map((f) => f.rel).sort();
    if (files.length === 0) return null;
    return { capability: key, verdict, files, action, codes: [...CODE_ROUTES[key]].sort() };
  };
  const capabilities: CapabilityEntry[] = [
    cap("payments", "BLOCKED", (f) => f.payments, "web payment SDK — requires native IA rearchitecture (StoreKit/IAP or RevenueCat) before migration; re-quote separately; Apple 4.2 risk if shipped as-is"),
    cap("ssr-only", "BLOCKED", (f) => f.serverOnly, "server-only code — extract client boundaries ('use client' + data-down props) before migration; not provably rewritable by the pipeline"),
    cap("storage", "RECIPE", (f) => f.storage > 0, "SecureStore via expo-secure-store behind the same interface; record the migration recipe in the ledger before re-verify"),
    cap("auth", "RECIPE", (f) => f.authContext && f.storage > 0, "tokens out of web storage into SecureStore; refresh flow re-pointed native; verify nothing remains in AsyncStorage"),
    cap("media", "RECIPE", (f) => f.media, "camera/mic via expo-camera / expo-image-picker; permissions strings per platform; never ship MediaRecorder in native output"),
    cap("realtime", "RECIPE", (f) => f.realtime > 0, "RN global WebSocket/EventSource is supported — wrap in ONE client module; verify reconnect semantics on background/foreground transitions"),
    cap("dangerous-dom", "DOM_QUARANTINE", (f) => f.dom > 0 || f.canvas > 0, "remove DOM side-effects, or quarantine the screen to DOM mode ('use dom'); the gate will not go green while these are live in native screens"),
  ].filter((e): e is CapabilityEntry => e !== null);

  // ---- per-route verdicts (element → source file → import closure) ----
  const routes: RouteVerdictEntry[] = analysis.routes.map(({ path, element }) => {
    const match = analysis.componentFiles.find((c) => c.componentName === element);
    const sourceFile = match?.path ?? null;
    const reasons: string[] = [];
    const codes = new Set<string>();
    if (!sourceFile) {
      reasons.push("route element unresolved from AST — verdict provisional, human must identify the screen");
      return { route: path, element, sourceFile: null, verdict: "NATIVE", reasons, codes: [] };
    }
    const closure = importClosure(projectRoot, sourceFile, sources);
    const closedFacts = closure.map((f) => facts.get(f)).filter((f): f is FileFacts => Boolean(f));
    if (closedFacts.some((f) => f.payments)) { reasons.push("payment SDK in dependency closure"); codes.add("E_WEBONLY_IMPORT"); }
    if (closedFacts.some((f) => f.serverOnly)) { reasons.push("server-only code in dependency closure"); codes.add("E_WEBONLY_IMPORT"); }
    if (reasons.length === 0 && closedFacts.some((f) => f.dom > 0 || f.canvas > 0)) {
      reasons.push("DOM side-effects in dependency closure");
      codes.add("E_WEB_API");
      return { route: path, element, sourceFile, verdict: "DOM_QUARANTINE", reasons, codes: [...codes].sort() };
    }
    if (reasons.length) return { route: path, element, sourceFile, verdict: "BLOCKED", reasons, codes: [...codes].sort() };
    if (closedFacts.some((f) => f.storage > 0)) reasons.push("storage seam in dependency closure — RECIPE attached (SecureStore)");
    return { route: path, element, sourceFile, verdict: "NATIVE", reasons, codes: [] };
  });
  routes.sort((a, b) => a.route.localeCompare(b.route));

  const summary: Record<RouteVerdict, number> = { NATIVE: 0, DOM_QUARANTINE: 0, BLOCKED: 0 };
  for (const r of routes) summary[r.verdict] += 1;

  return { project: projectRoot, generatedAt: new Date().toISOString(), routes, capabilities: capabilities.sort((a, b) => a.capability.localeCompare(b.capability)), summary, notes };
}

/** Markdown section — must round-trip through parseMatrixSection for the dual-format gate. */
export function renderMatrixSection(matrix: CapabilityMatrix): string {
  const lines: string[] = [];
  lines.push("### Capability matrix (NATIVE · RECIPE · DOM_QUARANTINE · BLOCKED)");
  lines.push("");
  lines.push(`Routes: ${matrix.summary.NATIVE} NATIVE / ${matrix.summary.DOM_QUARANTINE} DOM_QUARANTINE / ${matrix.summary.BLOCKED} BLOCKED`);
  lines.push("");
  lines.push("| Route | Verdict | Reasons | Codes |");
  lines.push("|---|---|---|---|");
  for (const r of matrix.routes) {
    lines.push(`| \`${r.route}\` | ${r.verdict} | ${r.reasons.join("; ") || "—"} | ${r.codes.join(",") || "—"} |`);
  }
  lines.push("");
  lines.push("| Capability | Verdict | Files | Action | Codes |");
  lines.push("|---|---|---|---|---|");
  for (const e of matrix.capabilities) {
    lines.push(`| \`${e.capability}\` | ${e.verdict} | ${e.files.map((f) => `\`${f}\``).join(", ")} | ${e.action} | ${e.codes.join(",") || "—"} |`);
  }
  lines.push("");
  return lines.join("\n");
}

/** Inverse of renderMatrixSection — the dual-format gate (spec: capability-matrix). */
export function parseMatrixSection(md: string): { routes: RouteVerdictEntry[]; capabilities: Omit<CapabilityEntry, "action">[] } {
  const routeRows = md.split("\n").filter((l) => /^\| `\/.*\| [A-Z_]+ \|/.test(l));
  const capRows = md.split("\n").filter((l) => /^\| `[a-z-]+` \| (NATIVE|RECIPE|DOM_QUARANTINE|BLOCKED) \|/.test(l));
  const cell = (row: string, idx: number): string => row.split("|")[idx + 1]?.trim() ?? "";
  const unbt = (s: string): string => s.replace(/^`|`$/g, "").trim();
  const codes = (s: string): string[] => (s.trim() === "—" ? [] : s.split(",").map((x) => x.trim()).filter(Boolean).sort());
  const routes: RouteVerdictEntry[] = routeRows.map((row) => {
    const reasonsRaw = cell(row, 2);
    return {
      route: unbt(cell(row, 0)),
      verdict: cell(row, 1) as RouteVerdict,
      element: null,
      sourceFile: null,
      reasons: reasonsRaw === "—" ? [] : reasonsRaw.split(";").map((s) => s.trim()).filter(Boolean),
      codes: codes(cell(row, 3)),
    };
  }).sort((a, b) => a.route.localeCompare(b.route));
  const capabilities = capRows.map((row) => ({
    capability: unbt(cell(row, 0)) as CapabilityKey,
    verdict: cell(row, 1) as CapabilityVerdict,
    files: [...cell(row, 2).matchAll(/`([^`]+)`/g)].flatMap((m) => (m[1] ? [m[1]] : [])).sort(),
    codes: codes(cell(row, 4)),
  })).sort((a, b) => a.capability.localeCompare(b.capability));
  return { routes, capabilities };
}
