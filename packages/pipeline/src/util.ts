/** Filesystem walking — the one shared traversal used by every stage. */
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { SyntaxKind, type SourceFile } from "ts-morph";

const IGNORED = new Set(["node_modules", ".git", ".ocex", "dist", "build", ".expo", "coverage", ".next", ".turbo", ".vercel", ".svelte-kit"]);

export function* walkFiles(root: string, exts: readonly string[]): Generator<string> {
  const entries = readdirSync(root, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORED.has(entry.name)) continue;
    const full = join(root, entry.name);
    if (entry.isDirectory()) {
      yield* walkFiles(full, exts);
      continue;
    }
    if (exts.some((e) => entry.name.endsWith(e))) yield full;
  }
}

export function safeStat(p: string): { size: number } | null {
  try {
    return { size: statSync(p).size };
  } catch {
    return null;
  }
}

/**
 * Source text with strings, template literals, JSX text and comments blanked.
 * Browser-global scans (localStorage, document.…) must hit CODE, not prose —
 * otherwise "Stored in localStorage" in a help string fails the gate.
 * Offsets are preserved (replaced with spaces) so line numbers stay true.
 */
export function stripToCode(sf: SourceFile): string {
  let text = sf.getFullText();
  const blanks: Array<[number, number]> = [];
  sf.forEachDescendant((node) => {
    if (
      node.isKind(SyntaxKind.StringLiteral) ||
      node.isKind(SyntaxKind.NoSubstitutionTemplateLiteral) ||
      node.isKind(SyntaxKind.TemplateExpression) ||
      node.isKind(SyntaxKind.JsxText)
    ) {
      blanks.push([node.getStart(), node.getEnd()]);
    }
  });
  for (const [s, e] of blanks) {
    text = text.slice(0, s) + " ".repeat(e - s) + text.slice(e);
  }
  // strings/JSX text are blanked above, so comment markers inside them are already gone
  text = text.replace(/\/\*[\s\S]*?\*\//g, (m) => " ".repeat(m.length));
  text = text.replace(/\/\/[^\n]*/g, (m) => " ".repeat(m.length));
  return text;
}
