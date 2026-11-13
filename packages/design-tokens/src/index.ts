import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export * from "./spacing.js";

export interface Tokens {
  color: Record<string, Record<string, string>> & { status: Record<string, string> };
  spacing: Record<string, number>;
  radius: Record<string, number>;
  typography: {
    families: Record<string, string>;
    sizes: Record<string, number>;
    weights: Record<string, number>;
    lineHeights: Record<string, number>;
  };
  shadow: Record<string, string>;
  shadowNative: Record<"sm" | "md" | "lg", {
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  }>;
  motion: {
    duration: Record<string, number>;
    easing: Record<string, string>;
    reducedMotion: number;
  };
}

const here = dirname(fileURLToPath(import.meta.url));
const tokensPath = join(here, "..", "tokens", "tokens.json");

/** The one source of truth, loaded once. */
export const tokens: Tokens = JSON.parse(readFileSync(tokensPath, "utf8")) as Tokens;

/** Every hex color in the palette, lowercased — the token contract for verifiers. */
export function paletteHexSet(t: Tokens = tokens): ReadonlySet<string> {
  const out = new Set<string>();
  const walk = (node: unknown): void => {
    if (typeof node === "string") {
      if (/^#[0-9a-fA-F]{3,8}$/.test(node)) out.add(node.toLowerCase());
      return;
    }
    if (node && typeof node === "object") {
      for (const v of Object.values(node)) walk(v);
    }
  };
  walk(t.color);
  return out;
}
