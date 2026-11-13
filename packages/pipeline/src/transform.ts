/**
 * Stage 4 — Transformer. Deterministic AST transforms via ts-morph:
 * DOM tags → RN primitives, expo-router Link for anchors, RN import injection,
 * react-dom/CSS import stripping, static <img> → require() with the asset copied
 * alongside the output. Anything it cannot prove is left untouched and flagged —
 * never guessed.
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative, basename } from "node:path";
import { Project, SyntaxKind, type SourceFile } from "ts-morph";
import { walkFiles } from "./util.js";
import { arbitraryPx, isGridPx, tachyonsToPx } from "@oneclick/design-tokens";
import { KNOWN_UTILITY, TACHYONS_RE } from "./classnames.js";
import type { Diagnostic } from "./types.js";

/** Shared with the healer — must stay the single tag table. */
export const TAG_MAP: Record<string, string> = {
  div: "View", section: "View", header: "View", footer: "View", main: "View", nav: "View",
  form: "View", ul: "View", ol: "View", li: "View",
  span: "Text", p: "Text", h1: "Text", h2: "Text", h3: "Text", h4: "Text", h5: "Text", h6: "Text",
  label: "Text", strong: "Text", em: "Text", small: "Text",
  img: "Image",
  a: "Link",
  button: "Pressable",
  input: "TextInput",
  textarea: "TextInput",
  hr: "View",
};

const PRIMITIVE_FOR: Record<string, string> = {
  View: "View", Text: "Text", Image: "Image", Pressable: "Pressable", TextInput: "TextInput",
};

export interface TransformOutcome {
  diagnostics: Diagnostic[];
  outFiles: Array<{ from: string; to: string }>;
  /** Static asset copied into the output tree (path relative to project root). */
  copiedAssets: string[];
}

/**
 * What gets migrated: the app source tree (`src/` when present), never build
 * tooling. Configs and declaration files are not app code — copying them into
 * the native output would be pollution, not fidelity. (DR-11)
 */
const SKIP_FILE = /(uno|tailwind|vite|next|postcss|babel|jest)\.config\.(ts|js|mjs|cjs)$|\.d\.ts$|\.(test|spec)\.(tsx|jsx|ts|js)$/;

export function transformProject(projectRoot: string): TransformOutcome {
  const outRoot = join(projectRoot, ".ocex", "out");
  const project = new Project({ skipAddingFilesFromTsConfig: true });
  const diagnostics: Diagnostic[] = [];
  const outFiles: TransformOutcome["outFiles"] = [];
  const copiedAssets: string[] = [];

  const absOut = (rel: string) => join(outRoot, rel);
  const assetsDir = join(outRoot, "assets");
  const sourceRoot = existsSync(join(projectRoot, "src")) ? join(projectRoot, "src") : projectRoot;

  for (const src of walkFiles(sourceRoot, [".tsx", ".jsx", ".ts"])) {
    if (SKIP_FILE.test(src)) continue;
    const rel = relative(projectRoot, src).split("\\").join("/");
    const sf = project.addSourceFileAtPath(src);
    const fileDiags: Diagnostic[] = [];
    const usedPrimitives = new Set<string>();
    let usedLink = false;

    // ---- 0) <br /> → {"\n"} — valid inside <Text>, the only RN newline ----
    for (const el of [...sf.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement)]) {
      if (el.getTagNameNode().getText() === "br") {
        el.replaceWithText('{"\\n"}');
      }
    }

    // ---- 1) tag substitution (AST-safe) ----
    const replaceTag = (node: { getText(): string }, from: string, to: string) => {
      // ts-morph: replaceWithText handles the node range precisely
      (node as unknown as { replaceWithText(t: string): void }).replaceWithText(to);
      const prim = PRIMITIVE_FOR[to];
      if (prim) usedPrimitives.add(prim);
      if (to === "Link") usedLink = true;
    };

    for (const el of sf.getDescendantsOfKind(SyntaxKind.JsxOpeningElement)) {
      const tag = el.getTagNameNode().getText();
      const to = TAG_MAP[tag];
      if (to) replaceTag(el.getTagNameNode(), tag, to);
    }
    for (const el of sf.getDescendantsOfKind(SyntaxKind.JsxClosingElement)) {
      const tag = el.getTagNameNode().getText();
      const to = TAG_MAP[tag];
      if (to) replaceTag(el.getTagNameNode(), tag, to);
    }
    for (const el of sf.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement)) {
      const tag = el.getTagNameNode().getText();
      const to = TAG_MAP[tag];
      if (to) replaceTag(el.getTagNameNode(), tag, to);
    }

    // ---- 2) <img src> → <Image source={require('…')} /> with copied asset ----
    for (const el of sf.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement)) {
      const tag = el.getTagNameNode().getText();
      if (tag !== "Image") continue;
      const srcAttr = el.getAttribute("src");
      const jsxSrcAttr = srcAttr?.isKind(SyntaxKind.JsxAttribute) ? srcAttr : undefined;
      const init = jsxSrcAttr?.getInitializer();
      if (init && init.getKind() === SyntaxKind.StringLiteral) {
        const literal = init.getText().slice(1, -1);
        const copied = copyAsset(projectRoot, literal, assetsDir, copiedAssets);
        const outFileDir = dirname(absOut(rel));
        const relRequire = copied ? relative(outFileDir, copied).split("\\").join("/") : null;
        if (relRequire) {
          init.replaceWithText(`{require('${relRequire.startsWith(".") ? relRequire : "./" + relRequire}')}`);
          jsxSrcAttr!.setName("source");
        } else {
          fileDiags.push(diag("W_ASSET_MANUAL", "W", rel, lineOf(sf, init), `asset not found for src="${literal}" — copy it into the app and wire source manually`, "check public/ and src/ for the file"));
        }
      } else if (init) {
        fileDiags.push(diag("W_ASSET_MANUAL", "W", rel, lineOf(sf, init), "dynamic <img src={expr}> — RN Image needs a static require or {uri}", "convert to <Image source={{ uri }}> or register the asset"));
      }
    }

    // ---- 3) className audit: grid + vocabulary ----
    for (const attr of sf.getDescendantsOfKind(SyntaxKind.JsxAttribute)) {
      if (attr.getNameNode().getText() !== "className") continue;
      const init = attr.getInitializer();
      if (!init || init.getKind() !== SyntaxKind.StringLiteral) continue;
      const cls = init.getText().slice(1, -1);
      for (const token of cls.split(/\s+/).filter(Boolean)) {
        const offGrid = arbitraryPx(token);
        if (offGrid !== null && !isGridPx(offGrid)) {
          fileDiags.push(diag("E_OFFGRID_PX", "E", rel, lineOf(sf, attr), `off-grid arbitrary spacing "${token}" (${offGrid}px breaks the 4px grid)`, "change the design token, never silently round the value"));
        }
        if (TACHYONS_RE.test(token)) {
          fileDiags.push(diag("W_TACHYONS_CLASS", "W", rel, lineOf(sf, attr), `tachyons class "${token}" — verify it maps to ${tachyonsToPx(token) ?? "?"}px`, "prefer Uno preset (N×4px); keep tachyons only if compiled by tachyons-native"));
        } else if (!KNOWN_UTILITY.test(token)) {
          fileDiags.push(diag("W_CLASS_UNMAPPED", "W", rel, lineOf(sf, attr), `unmapped utility class "${token}"`, "confirm the Uno preset covers it, or promote to a token"));
        }
      }
    }

    // ---- 4) import surgery ----
    for (const imp of [...sf.getImportDeclarations()]) {
      const spec = imp.getModuleSpecifierValue();
      // DR-9: react-router is NOT mechanically rewritable (call shapes differ);
      // refuse and escalate rather than ship silently broken navigation.
      if (/^(react-dom|next\/|next$)/.test(spec)) {
        fileDiags.push(diag("E_WEBONLY_IMPORT", "E", rel, lineOf(sf, imp), `web-only import "${spec}" removed`, "native has no DOM — deeper usage may remain"));
        imp.remove();
        continue;
      }
      if (/^(react-router-dom|react-router)$/.test(spec)) {
        fileDiags.push(diag("E_WEBONLY_IMPORT", "E", rel, lineOf(sf, imp), `router import "${spec}" cannot be rewritten mechanically (call shapes differ)`, "rewrite to expo-router: useRouter() + router.push(…); see AGENTS.md escalation protocol"));
        // deliberately NOT removed — partial removal hides the breakage
        continue;
      }
      if (spec.endsWith(".css") || spec.endsWith(".scss") || spec.endsWith(".less")) {
        fileDiags.push(diag("W_CSS_IMPORT_STRIPPED", "W", rel, lineOf(sf, imp), `stylesheet import "${spec}" stripped (no native cascade)`, "styles must come from tokens + Uno preset"));
        imp.remove();
      }
    }
    if (usedPrimitives.size > 0) {
      sf.insertImportDeclaration(0, {
        moduleSpecifier: "react-native",
        namedImports: [...usedPrimitives].sort(),
      });
    }
    if (usedLink) {
      sf.insertImportDeclaration(0, { moduleSpecifier: "expo-router", namedImports: ["Link"] });
    }

    // ---- 5) write output ----
    const dest = absOut(rel);
    mkdirSync(dirname(dest), { recursive: true });
    const text = sf.getFullText();
    writeFileSync(dest, text);
    outFiles.push({ from: rel, to: relative(projectRoot, dest).split("\\").join("/") });
    diagnostics.push(...fileDiags);
  }

  return { diagnostics, outFiles, copiedAssets };
}

function copyAsset(projectRoot: string, srcRef: string, assetsDir: string, copied: string[]): string | null {
  const rel = srcRef.replace(/^\//, "");
  const candidates = [join(projectRoot, "public", rel), join(projectRoot, "src", rel), join(projectRoot, rel)];
  for (const c of candidates) {
    if (existsSync(c)) {
      mkdirSync(assetsDir, { recursive: true });
      const dest = join(assetsDir, basename(c));
      copyFileSync(c, dest);
      copied.push(rel);
      return dest;
    }
  }
  return null;
}

function lineOf(sf: SourceFile, node: { getStartLineNumber?(): number }): number | null {
  try {
    return typeof node.getStartLineNumber === "function" ? node.getStartLineNumber() : null;
  } catch {
    return null;
  }
}

function diag(code: Diagnostic["code"], severity: Diagnostic["severity"], file: string, line: number | null, message: string, hint?: string): Diagnostic {
  return { code, severity, file, line, message, hint };
}
