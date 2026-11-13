/**
 * Stage 5 — Verifier. The product IS this pass: a migration that cannot be
 * checked is a demo. Runs on the transformed output (or any source tree) and
 * emits stable-code diagnostics. Severity E blocks the gate; W is advisory.
 */
import { relative } from "node:path";
import { Project, SyntaxKind } from "ts-morph";
import { stripToCode, walkFiles } from "./util.js";
import { arbitraryPx, isGridPx, paletteHexSet } from "@oneclick/design-tokens";
import { KNOWN_UTILITY, TACHYONS_RE } from "./classnames.js";
import type { Diagnostic, VerificationResult } from "./types.js";

const DOM_TAGS = new Set([
  "div", "span", "p", "h1", "h2", "h3", "h4", "h5", "h6", "img", "a", "button", "input", "textarea",
  "select", "option", "ul", "ol", "li", "section", "header", "footer", "main", "nav", "form", "label",
  "table", "tr", "td", "th", "hr", "br", "article", "aside",
]);

const WEB_ONLY_IMPORT = /^(react-dom|next\/|next$|react-router-dom|react-router)/;
const WEB_ONLY_API = [
  { pattern: /\blocalStorage\b/, api: "localStorage" },
  { pattern: /\bsessionStorage\b/, api: "sessionStorage" },
  { pattern: /\bdocument\./, api: "document" },
  { pattern: /\bwindow\./, api: "window" },
  { pattern: /\bnavigator\./, api: "navigator" },
  { pattern: /\bdocument\.cookie\b/, api: "document.cookie" },
];
const HEX_RE = /#[0-9a-fA-F]{3,8}\b/g;
/** Spacing-ish style keys the 4px grid applies to. Radius is deliberately excluded. */
const SPACING_STYLE_KEY = /^(padding|paddingTop|paddingRight|paddingBottom|paddingLeft|margin|marginTop|marginRight|marginBottom|marginLeft|gap|rowGap|columnGap|top|left|right|bottom)$/;

export function verifyTree(rootDir: string): VerificationResult {
  const diagnostics: Diagnostic[] = [];
  const palette = paletteHexSet();
  let files = 0;

  const project = new Project({ skipAddingFilesFromTsConfig: true });
  const sourceFiles = [...walkFiles(rootDir, [".tsx", ".jsx", ".ts"])];
  for (const p of sourceFiles) project.addSourceFileAtPath(p);

  for (const sf of project.getSourceFiles()) {
    files += 1;
    const rel = relative(rootDir, sf.getFilePath()).split("\\").join("/");
    const text = sf.getFullText();

    // ---- 1) DOM remnants ----
    for (const el of [...sf.getDescendantsOfKind(SyntaxKind.JsxOpeningElement), ...sf.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement)]) {
      const tag = el.getTagNameNode().getText();
      if (DOM_TAGS.has(tag)) {
        diagnostics.push({
          code: "E_DOM_REMNANT", severity: "E", file: rel, line: lineOf(el),
          message: `DOM element <${tag}> has no native equivalent left in output`,
          hint: "re-run the transformer on this file; if the tag is intentional, wrap the screen in a DOM component",
        });
      }
    }

    // ---- 2) web-only imports ----
    for (const imp of sf.getImportDeclarations()) {
      const spec = imp.getModuleSpecifierValue();
      if (WEB_ONLY_IMPORT.test(spec)) {
        const router = /react-router/.test(spec);
        diagnostics.push({
          code: "E_WEBONLY_IMPORT", severity: "E", file: rel, line: lineOf(imp),
          message: `web-only import "${spec}" in native output`,
          hint: router
            ? "rewrite navigation to expo-router (useRouter() + router.push …); mechanical rewrite refused on purpose (DR-9)"
            : "remove or replace with the RN/Expo equivalent",
        });
      }
      if (/\.(css|scss|less)$/.test(spec)) {
        diagnostics.push({
          code: "E_WEBONLY_IMPORT", severity: "E", file: rel, line: lineOf(imp),
          message: `stylesheet import "${spec}" in native output`,
          hint: "styles must come from design tokens + Uno preset, not CSS files",
        });
      }
    }

    // ---- 3) className audit: off-grid arbitrary px + unknown vocabulary ----
    for (const attr of sf.getDescendantsOfKind(SyntaxKind.JsxAttribute)) {
      if (attr.getNameNode().getText() !== "className") continue;
      const init = attr.getInitializer();
      if (!init || init.getKind() !== SyntaxKind.StringLiteral) continue;
      const cls = init.getText().slice(1, -1);
      for (const token of cls.split(/\s+/).filter(Boolean)) {
        const offGrid = arbitraryPx(token);
        if (offGrid !== null && !isGridPx(offGrid)) {
          diagnostics.push({
            code: "E_OFFGRID_PX", severity: "E", file: rel, line: lineOf(attr),
            message: `off-grid arbitrary spacing "${token}" (${offGrid}px; grid is 4px multiples)`,
            hint: "fix the token or the design — never silently round",
          });
        } else if (!KNOWN_UTILITY.test(token) && !TACHYONS_RE.test(token)) {
          diagnostics.push({
            code: "W_CLASS_UNMAPPED", severity: "W", file: rel, line: lineOf(attr),
            message: `unmapped utility class "${token}"`, hint: "confirm Uno preset coverage or promote to tokens",
          });
        }
      }
    }

    // ---- 4) style-object spacing values must sit on the 4px grid ----
    for (const obj of sf.getDescendantsOfKind(SyntaxKind.ObjectLiteralExpression)) {
      for (const prop of obj.getProperties()) {
        if (!prop.isKind(SyntaxKind.PropertyAssignment)) continue;
        const key = prop.getName();
        if (!SPACING_STYLE_KEY.test(key)) continue;
        const init = prop.getInitializer();
        if (!init || !init.isKind(SyntaxKind.NumericLiteral)) continue;
        const value = Number(init.getLiteralValue());
        if (!isGridPx(value)) {
          diagnostics.push({
            code: "E_OFFGRID_PX", severity: "E", file: rel, line: lineOf(prop),
            message: `style ${key}: ${value}px is off the 4px grid`,
            hint: "snap to the token scale (tokens.spacing) — e.g. 13px → 12px or 16px by design decision",
          });
        }
      }
    }

    // ---- 5) hex colors must exist in the token palette ----
    const hexHits = text.match(HEX_RE) ?? [];
    for (const hex of hexHits) {
      if (!palette.has(hex.toLowerCase())) {
        diagnostics.push({
          code: "E_COLOR_UNTOKENED", severity: "E", file: rel, line: null,
          message: `color ${hex} is not in the design-token palette`,
          hint: "add it to tokens.json deliberately (DR-4) or switch to an existing token",
        });
      }
    }

    // ---- 6) web-only runtime APIs (compile fine, crash on device) ----
    const code = stripToCode(sf); // prose ("Stored in localStorage") must not fail the gate
    for (const { pattern, api } of WEB_ONLY_API) {
      const m = code.match(new RegExp(pattern.source, "g"));
      if (m && m.length > 0) {
        diagnostics.push({
          code: "E_WEB_API", severity: "E", file: rel, line: null,
          message: `${api} ×${m.length} in native output — exists only in browsers`,
          hint: api === "localStorage" || api === "sessionStorage"
            ? "migrate to expo-secure-store (auth boundary); cookie sessions → bearer token via injected API-client strategy"
            : "rewrite behind a platform adapter (Platform.select) or remove",
        });
      }
    }
  }

  const errors = diagnostics.filter((d) => d.severity === "E").length;
  const warnings = diagnostics.length - errors;
  return { ok: errors === 0, errors, warnings, files, diagnostics };
}

function lineOf(node: { getStartLineNumber?: () => number }): number | null {
  try {
    return typeof node.getStartLineNumber === "function" ? node.getStartLineNumber() : null;
  } catch {
    return null;
  }
}
