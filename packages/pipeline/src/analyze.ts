/**
 * Stage 1 — Analyzer. Parses the web project with ts-morph (real AST, not filename
 * guessing): stack detection, entry tracing, route discovery, component inventory,
 * state-library and web-only-API inventory.
 */
import { existsSync, readFileSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { Project, SyntaxKind, type SourceFile } from "ts-morph";
import { stripToCode, walkFiles } from "./util.js";
import type { AnalysisReport, StackInfo } from "./types.js";

const STATE_LIBS: Array<{ match: string; label: string }> = [
  { match: "zustand", label: "zustand" },
  { match: "jotai", label: "jotai" },
  { match: "@reduxjs/toolkit", label: "redux-toolkit" },
  { match: "redux", label: "redux" },
  { match: "@tanstack/react-query", label: "tanstack-query" },
  { match: "vuex", label: "vuex" },
  { match: "pinia", label: "pinia" },
];

const WEB_ONLY: Array<{ pattern: RegExp; api: string }> = [
  { pattern: /localStorage/g, api: "localStorage" },
  { pattern: /sessionStorage/g, api: "sessionStorage" },
  { pattern: /document\.cookie/g, api: "document.cookie" },
  { pattern: /document\./g, api: "document" },
  { pattern: /window\./g, api: "window" },
  { pattern: /navigator\./g, api: "navigator" },
  { pattern: /dangerouslySetInnerHTML/g, api: "dangerouslySetInnerHTML" },
  { pattern: /<canvas/g, api: "canvas" },
  { pattern: /WebSocket/g, api: "WebSocket" },
];

function detectFramework(deps: Record<string, string>, projectRoot: string, hasIndexHtml: boolean): StackInfo["framework"] {
  if (deps["next"] || existsSync(join(projectRoot, "next.config.js")) || existsSync(join(projectRoot, "next.config.mjs"))) return "next";
  if (deps["vite"]) return "vite";
  if (deps["react-scripts"]) return "cra";
  return hasIndexHtml ? "vite" : "unknown"; // html without config is most likely a vite-style entry
}

function detectStack(pkg: { dependencies?: Record<string, string>; devDependencies?: Record<string, string> }, projectRoot: string, hasIndexHtml: boolean): StackInfo {
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const styling: string[] = [];
  if (deps["unocss"] || deps["@unocss/vite"] || deps["@unocss/cli"]) styling.push("unocss");
  if (deps["tailwindcss"]) styling.push("tailwind");
  if (deps["tachyons"] || deps["tachyons-css"]) styling.push("tachyons");
  if (styling.length === 0) styling.push("css");
  const ui: string[] = [];
  if (deps["react"]) ui.push("react");
  if (deps["react-router-dom"] || deps["react-router"]) ui.push("react-router");
  if (deps["next"]) ui.push("next");
  const state = STATE_LIBS.filter((s) => Object.keys(deps).some((d) => d.includes(s.match))).map((s) => s.label);
  return {
    framework: detectFramework(deps, projectRoot, hasIndexHtml),
    ui,
    styling,
    state,
    hasReactNativeDeps: Boolean(deps["react-native"] || deps["expo"]),
  };
}

function findEntry(projectRoot: string, framework: StackInfo["framework"]): string | null {
  const candidates =
    framework === "next"
      ? ["app/layout.tsx", "src/app/layout.tsx", "app/page.tsx", "src/app/page.tsx", "pages/_app.tsx", "pages/_document.tsx"]
      : ["src/main.tsx", "src/index.tsx", "src/main.jsx", "src/index.jsx", "src/App.tsx"];
  for (const c of candidates) {
    if (existsSync(join(projectRoot, c))) return c;
  }
  // Vite-style: parse index.html for the module script
  const htmlPath = join(projectRoot, "index.html");
  if (existsSync(htmlPath)) {
    const html = readFileSync(htmlPath, "utf8");
    const m = /<script[^>]+src=["']\/?([^"']+)["']/.exec(html);
    if (m && m[1]) return m[1].replace(/^\//, "");
  }
  return null;
}

/**
 * Next.js App Router route discovery — filesystem walk of app/** /page.*.
 * Route groups "(name)" and parallel slots "@slot" do not appear in the URL.
 * Element is the page's default-export component name (best effort).
 */
function discoverNextAppRoutes(projectRoot: string, componentFiles: AnalysisReport["componentFiles"]): AnalysisReport["routes"] {
  const appDirs = [join(projectRoot, "app"), join(projectRoot, "src", "app")];
  const routes: AnalysisReport["routes"] = [];
  for (const appDir of appDirs) {
    if (!existsSync(appDir)) continue;
    for (const page of walkFiles(appDir, [".tsx", ".jsx", ".ts", ".js"])) {
      const base = basename(page);
      if (!/^page\.(tsx|jsx|ts|js)$/.test(base)) continue;
      const rel = relative(appDir, page).split("\\").join("/");
      const segments = rel.split("/").slice(0, -1).filter((seg) => !/^\(.*\)$/.test(seg) && !seg.startsWith("@"));
      const path = "/" + segments.join("/");
      const pageRel = relative(projectRoot, page).split("\\").join("/");
      const element = componentFiles.find((c) => c.path === pageRel)?.componentName ?? base.replace(/\.(tsx|jsx|ts|js)$/, "");
      routes.push({ path: path === "/" ? "/" : path, element });
    }
  }
  routes.sort((a, b) => a.path.localeCompare(b.path));
  return routes;
}

function approxProps(sf: SourceFile, componentName: string | null): number {
  if (!componentName) return 0;
  const text = sf.getFullText();
  const m = new RegExp(`function\\s+${componentName}\\s*\\(([^)]*)\\)`).exec(text);
  const params = m?.[1] ?? new RegExp(`const\\s+${componentName}[^=]*=\\s*\\(?([^)]*)\\)?\\s*=>`).exec(text)?.[1];
  if (!params) return 0;
  const trimmed = params.trim();
  if (trimmed === "") return 0;
  if (trimmed.startsWith("{")) return 1; // destructured props object = one argument
  let depth = 0;
  let count = 1;
  for (const ch of trimmed) {
    if (ch === "{" || ch === "[" || ch === "(") depth += 1;
    else if (ch === "}" || ch === "]" || ch === ")") depth -= 1;
    else if (ch === "," && depth === 0) count += 1;
  }
  return count;
}

export function analyze(projectRoot: string): AnalysisReport {
  const pkgPath = join(projectRoot, "package.json");
  const pkg = existsSync(pkgPath) ? (JSON.parse(readFileSync(pkgPath, "utf8")) as Record<string, Record<string, string>>) : {};
  const stack = detectStack(
    pkg as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> },
    projectRoot,
    existsSync(join(projectRoot, "index.html")),
  );
  const framework = stack.framework;
  const entry = findEntry(projectRoot, framework);

  const project = new Project({
    skipAddingFilesFromTsConfig: true,
    useInMemoryFileSystem: false,
  });
  const sourcePaths = [...walkFiles(projectRoot, [".tsx", ".jsx", ".ts", ".js"])];
  for (const p of sourcePaths) project.addSourceFileAtPath(p);

  // ---- reachable components via import BFS from entry ----
  const reachable = new Set<string>();
  const queue: string[] = entry ? [join(projectRoot, entry)] : [];
  while (queue.length) {
    const current = queue.pop()!;
    const rel = relative(projectRoot, current).split("\\").join("/");
    if (reachable.has(rel)) continue;
    reachable.add(rel);
    const sf = project.getSourceFile(current) ?? project.getSourceFile((p) => p.getFilePath() === current);
    if (!sf) continue;
    for (const imp of sf.getImportDeclarations()) {
      const spec = imp.getModuleSpecifierValue();
      // Non-code imports (css, assets, json) are not part of the component graph
      if (/\.(css|scss|less|sass|json|svg|png|jpe?g|gif|webp|woff2?)$/.test(spec)) continue;
      // Try relative, then root (baseUrl) resolution — package names resolve nowhere and drop out
      const resolved = resolveImport(projectRoot, join(current, ".."), spec);
      if (resolved) queue.push(resolved);
    }
  }

  // ---- component inventory ----
  const componentFiles: AnalysisReport["componentFiles"] = [];
  for (const sf of project.getSourceFiles()) {
    const rel = relative(projectRoot, sf.getFilePath()).split("\\").join("/");
    const hasJsx = sf.getDescendantsOfKind(SyntaxKind.JsxElement).length + sf.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement).length > 0;
    if (!hasJsx) continue;
    // Declaration names are truth; the default-export SYMBOL is always "default".
    const defaultFn =
      sf.getFunctions().find((f) => f.isDefaultExport()) ??
      sf.getFunctions().find((f) => f.isExported());
    const defaultClass =
      sf.getClasses().find((f) => f.isDefaultExport()) ??
      sf.getClasses().find((f) => f.isExported());
    const defaultVar = sf.getVariableStatements().find((v) => v.isDefaultExport() || v.isExported())?.getDeclarations()[0]?.getName();
    const componentName =
      defaultFn?.getName() ??
      defaultClass?.getName() ??
      defaultVar ??
      basename(rel).replace(/\.(tsx|jsx|ts|js)$/, "");
    componentFiles.push({
      path: rel,
      loc: sf.getEndLineNumber(),
      componentName,
      approxProps: approxProps(sf, componentName),
    });
  }

  // ---- route discovery via AST (<Route path="/x" element={<X/>}/>) ----
  const routes: AnalysisReport["routes"] = [];
  for (const sf of project.getSourceFiles()) {
    for (const el of sf.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement)) {
      const tag = el.getTagNameNode().getText();
      if (tag !== "Route") continue;
      const pathAttr = el.getAttribute("path");
      const elementAttr = el.getAttribute("element");
      const pathInit = pathAttr?.isKind(SyntaxKind.JsxAttribute) ? pathAttr.getInitializer() : undefined;
      const elementInit = elementAttr?.isKind(SyntaxKind.JsxAttribute) ? elementAttr.getInitializer() : undefined;
      const path = pathInit?.getText().replace(/^["'{]|["'}]$/g, "") ?? "*";
      const elementMatch = elementInit?.getText().match(/<\s*([A-Za-z0-9_.]+)/);
      routes.push({ path, element: elementMatch?.[1] ?? null });
    }
  }
  if (framework === "next") {
    const seen = new Set(routes.map((r) => r.path));
    for (const r of discoverNextAppRoutes(projectRoot, componentFiles)) {
      if (!seen.has(r.path)) routes.push(r);
    }
  }
  if (routes.length === 0) routes.push({ path: "/", element: "App" });

  // ---- state libraries ----
  const stateLibraries: AnalysisReport["stateLibraries"] = [];
  for (const { match, label } of STATE_LIBS) {
    const files: string[] = [];
    for (const sf of project.getSourceFiles()) {
      const hit = sf.getImportDeclarations().some((i) => i.getModuleSpecifierValue().includes(match));
      if (hit) files.push(relative(projectRoot, sf.getFilePath()).split("\\").join("/"));
    }
    if (files.length) stateLibraries.push({ library: label, files });
  }

  // ---- web-only API inventory ----
  const webOnlyApis: AnalysisReport["webOnlyApis"] = [];
  for (const sf of project.getSourceFiles()) {
    const code = stripToCode(sf); // browser globals must be CODE, not prose
    const rel = relative(projectRoot, sf.getFilePath()).split("\\").join("/");
    for (const { pattern, api } of WEB_ONLY) {
      const matches = code.match(pattern);
      if (matches && matches.length > 0) webOnlyApis.push({ file: rel, api, count: matches.length });
    }
  }

  return {
    root: projectRoot,
    stack,
    entry,
    reachableComponents: [...reachable].sort(),
    routes,
    componentFiles,
    stateLibraries,
    webOnlyApis,
  };
}

function resolveImport(projectRoot: string, fromDir: string, spec: string): string | null {
  // baseUrl-style absolute imports ("components/x" when tsconfig baseUrl is ".")
  if (!spec.startsWith(".") && !spec.startsWith("/") && !spec.startsWith("@")) {
    const rooted = resolveImport(projectRoot, projectRoot === fromDir ? projectRoot : projectRoot, `./${spec}`);
    if (rooted) return rooted;
  }
  const base = join(fromDir, spec);
  // extension candidates first — a plain directory match would swallow its index.*
  const candidates = [`${base}.tsx`, `${base}.jsx`, `${base}.ts`, `${base}.js`, join(base, "index.tsx"), join(base, "index.jsx"), join(base, "index.ts"), join(base, "index.js")];
  for (const c of candidates) if (existsSync(c)) return c;
  return null;
}
