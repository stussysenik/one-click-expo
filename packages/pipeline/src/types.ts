/** Shared types — the contract between stages, the ledger, and the CLI's JSON output. */

export type DiagnosticSeverity = "E" | "W";
export type DiagnosticCode =
  | "E_DOM_REMNANT"
  | "E_WEBONLY_IMPORT"
  | "E_OFFGRID_PX"
  | "E_COLOR_UNTOKENED"
  | "E_WEB_API"
  | "E_STAGE_FAILED"
  | "W_CLASS_UNMAPPED"
  | "W_CSS_IMPORT_STRIPPED"
  | "W_ASSET_MANUAL"
  | "W_TACHYONS_CLASS";

export interface Diagnostic {
  code: DiagnosticCode;
  severity: DiagnosticSeverity;
  file: string;
  line: number | null;
  message: string;
  hint?: string;
}

/**
 * Per-artifact migration lifecycle (implicit FSM #2 in the spec, made explicit).
 *
 *   pending → analyzed → planned → transformed → verified ─┬─▶ (clean) terminal: verified
 *                                    ▲                     └─▶ healed ─▶ re-verify
 *                                    └────── heal loop ───────┘
 *   any state ──▶ escalated (terminal until a human re-arms it)
 */
export type ArtifactState =
  | "pending"
  | "analyzed"
  | "planned"
  | "transformed"
  | "verified"
  | "healed"
  | "escalated";

export interface ArtifactRecord {
  path: string; // project-relative
  state: ArtifactState;
  /** Conversion boundary decision (implicit FSM #3): DOM-shell first, strangle to native. */
  mode: "dom" | "native" | null;
  diagnostics: Diagnostic[];
  healAttempts: number;
  notes: string[];
  updatedAt: string;
}

export interface Ledger {
  project: string;
  version: 1;
  artifacts: Record<string, ArtifactRecord>;
}

export interface StackInfo {
  framework: "next" | "vite" | "cra" | "unknown";
  ui: string[]; // react, react-router-dom, vue…
  styling: string[]; // tailwind, unocss, tachyons, css
  state: string[]; // zustand, jotai, redux, tanstack-query
  hasReactNativeDeps: boolean;
}

export interface AnalysisReport {
  root: string;
  stack: StackInfo;
  entry: string | null;
  reachableComponents: string[];
  routes: Array<{ path: string; element: string | null }>;
  componentFiles: Array<{ path: string; loc: number; componentName: string | null; approxProps: number }>;
  stateLibraries: Array<{ library: string; files: string[] }>;
  webOnlyApis: Array<{ file: string; api: string; count: number }>;
  /** Capability matrix (Stage 1.5) — additive; absent in legacy JSON consumers. */
  matrix?: import("./analysis/matrix.js").CapabilityMatrix;
}

export interface PlanScreen {
  route: string;
  element: string | null;
  targetFile: string;
  sourceFile: string | null;
  loc: number;
  score: number; // 0–100 migratability
  deductions: Array<{ reason: string; points: number }>;
  mode: "dom" | "native";
  notes: string[];
}

export interface ConversionPlan {
  screens: PlanScreen[];
  /** Primitives strangle before screens (spec: shared primitives first). */
  priorityQueue: string[];
  overallScore: number;
  blockers: string[];
}

export interface ExtractedTokens {
  colors: Record<string, string>;
  spacingPx: Record<string, number>;
  sources: string[];
  note: string;
}

export interface VerificationResult {
  ok: boolean; // no severity-E diagnostics
  errors: number;
  warnings: number;
  files: number;
  diagnostics: Diagnostic[];
}

export interface HealResult {
  fixed: Diagnostic[]; // codes that were auto-fixed this run
  remaining: Diagnostic[];
  escalatedPaths: string[];
}
