/**
 * Stage 3 — Token extractor. Scans CSS custom properties and Uno/Tailwind/Tachyons
 * configs for design tokens. Output is a CANDIDATE (.ocex/extracted-tokens.json):
 * advisory input for a human-reviewed tokens.json patch, never auto-applied
 * (decision DR-4: extraction suggests; the token contract stays deliberate).
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, relative } from "node:path";
import { walkFiles } from "./util.js";
import type { ExtractedTokens } from "./types.js";

const HEX_RE = /#(?:[0-9a-fA-F]{3,8})\b/g;
const CSS_VAR_RE = /--([a-zA-Z0-9-]+)\s*:\s*([^;}\n]+)\s*;/g;

export function extractTokens(projectRoot: string): ExtractedTokens {
  const colors: Record<string, string> = {};
  const spacingPx: Record<string, number> = {};
  const sources: string[] = [];

  // ---- CSS custom properties ----
  for (const cssPath of walkFiles(projectRoot, [".css"])) {
    const text = readFileSync(cssPath, "utf8");
    let m: RegExpExecArray | null;
    let touched = false;
    m = CSS_VAR_RE.exec(text);
    while (m !== null) {
      const [, name, raw] = m;
      if (!name || raw === undefined) continue;
      const value = raw.trim();
      if (/^#[0-9a-fA-F]{3,8}$/.test(value)) {
        colors[kebabBase(name)] = value.toLowerCase();
        touched = true;
      } else {
        const px = /^(\d+(?:\.\d+)?)px$/.exec(value);
        if (px && px[1]) {
          spacingPx[kebabBase(name)] = Number(px[1]);
          touched = true;
        }
      }
      m = CSS_VAR_RE.exec(text);
    }
    if (touched) sources.push(relative(projectRoot, cssPath).split("\\").join("/"));
  }

  // ---- config files (Uno / Tailwind / Tachyons): hex colors + numeric spacing ----
  for (const confName of ["uno.config.ts", "uno.config.js", "tailwind.config.js", "tailwind.config.ts"]) {
    const confPath = join(projectRoot, confName);
    if (!existsSync(confPath)) continue;
    const text = readFileSync(confPath, "utf8");
    let m: RegExpExecArray | null;
    let i = 0;
    m = HEX_RE.exec(text);
    while (m !== null) {
      colors[`config-${i++}`] = m[0].toLowerCase();
      m = HEX_RE.exec(text);
    }
    sources.push(confName);
  }

  const result: ExtractedTokens = {
    colors,
    spacingPx,
    sources,
    note: "Candidate tokens. Review and merge into packages/design-tokens/tokens/tokens.json deliberately — extraction never rewrites the contract.",
  };

  const outDir = join(projectRoot, ".ocex");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "extracted-tokens.json"), JSON.stringify(result, null, 2) + "\n");
  return result;
}

function kebabBase(name: string): string {
  return name.replace(/^--/, "").replace(/-/g, "_");
}
