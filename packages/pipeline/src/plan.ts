/**
 * Stage 2 — Planner. Conversion map (web route → Expo Router file),
 * file priority queue (primitives first, then screens by size), and a
 * migratability score with explicit deductions. Deterministic, no LLM.
 */
import type { AnalysisReport, ConversionPlan, PlanScreen } from "./types.js";

const PRIMITIVE_RE = /(button|input|text|typography|heading|card|badge|icon|avatar|divider|link)\.(tsx|jsx)$/i;

const DOM_FORCING: Array<{ api: string; reason: string; points: number }> = [
  { api: "canvas", reason: "imperative canvas has no RN equivalent", points: 40 },
  { api: "dangerouslySetInnerHTML", reason: "raw HTML injection has no native equivalent", points: 30 },
];

export function routeToExpoFile(routePath: string): string {
  const clean = routePath.trim();
  if (clean === "/" || clean === "") return "app/index.tsx";
  const segments = clean.split("/").filter(Boolean);
  const last = segments[segments.length - 1] ?? "";
  const mapped = segments.map((seg) => {
    if (seg.startsWith(":")) return `[${seg.slice(1)}]`;
    if (seg === "*") return "[...rest]";
    return seg;
  });
  if (last === "*") mapped[mapped.length - 1] = "[...rest]";
  return `app/${mapped.join("/")}.tsx`;
}

export function migratabilityFor(
  filePath: string,
  analysis: AnalysisReport,
): { score: number; deductions: PlanScreen["deductions"]; notes: string[] } {
  let score = 100;
  const deductions: PlanScreen["deductions"] = [];
  const notes: string[] = [];
  const apis = analysis.webOnlyApis.filter((w) => w.file === filePath);
  for (const { api, count } of apis) {
    const forcing = DOM_FORCING.find((d) => d.api === api);
    if (forcing) {
      score -= forcing.points;
      deductions.push({ reason: `${api} ×${count} — ${forcing.reason}`, points: forcing.points });
      continue;
    }
    switch (api) {
      case "localStorage":
      case "sessionStorage":
        score -= 15;
        deductions.push({ reason: `${api} ×${count} — rewrite to expo-secure-store (auth boundary)`, points: 15 });
        notes.push("auth migration: localStorage → expo-secure-store; OAuth redirect → openAuthSessionAsync + bearer exchange");
        break;
      case "document.cookie":
        score -= 20;
        deductions.push({ reason: `document.cookie ×${count} — cookies do not exist natively`, points: 20 });
        notes.push("session migration: cookie session → bearer token via injected API-client auth strategy");
        break;
      case "document":
      case "window":
      case "navigator":
        score -= 10;
        deductions.push({ reason: `${api} ×${count} — browser global`, points: 10 });
        break;
      case "WebSocket":
        score -= 5;
        deductions.push({ reason: `WebSocket ×${count} — supported, verify reconnect/lifecycle`, points: 5 });
        break;
      default:
        break;
    }
  }
  return { score: Math.max(0, score), deductions, notes };
}

export function plan(analysis: AnalysisReport): ConversionPlan {
  const byPath = new Map(analysis.componentFiles.map((c) => [c.path, c]));
  const screens: PlanScreen[] = analysis.routes.map((route) => {
    // Resolve the route element to a source file (best effort, by component name).
    const source = route.element ? analysis.componentFiles.find((c) => c.componentName === route.element)?.path ?? null : null;
    const loc = source ? (byPath.get(source)?.loc ?? 0) : 0;
    const { score, deductions, notes } = source ? migratabilityFor(source, analysis) : { score: 100, deductions: [], notes: ["route element unresolved — mode defaults to dom for review"] };
    const webForcing = deductions.some((d) => /canvas|dangerouslySetInnerHTML/.test(d.reason));
    const mode: "dom" | "native" = webForcing ? "dom" : source ? "native" : "dom";
    return {
      route: route.path,
      element: route.element,
      targetFile: routeToExpoFile(route.path),
      sourceFile: source,
      loc,
      score,
      deductions,
      mode,
      notes: mode === "dom" && !webForcing && !source ? ["unresolved element — ship as DOM component first, strangle later"] : notes,
    };
  });

  const primitives = analysis.componentFiles.filter((c) => PRIMITIVE_RE.test(c.path)).map((c) => c.path);
  const screensByLoc = analysis.componentFiles
    .filter((c) => !PRIMITIVE_RE.test(c.path))
    .sort((a, b) => a.loc - b.loc)
    .map((c) => c.path);
  const priorityQueue = [...primitives.sort(), ...screensByLoc];

  const overallScore = screens.length === 0 ? 100 : Math.round(screens.reduce((acc, s) => acc + s.score, 0) / screens.length);
  const blockers: string[] = [];
  for (const s of screens) {
    if (s.mode === "dom") blockers.push(`${s.route} → ${s.targetFile}: stays in DOM shell (${s.deductions.map((d) => d.reason).join("; ") || "unresolved element"})`);
    for (const d of s.deductions) if (d.points >= 20) blockers.push(`${s.route}: ${d.reason}`);
  }
  return { screens, priorityQueue, overallScore, blockers };
}
