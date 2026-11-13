/**
 * Token emission — DTCG JSON → (a) native TS object, (b) web CSS variables.
 * Deterministic; no network; the auditable heart of "compiler-level parity".
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const tokens = JSON.parse(readFileSync(join(root, "tokens", "tokens.json"), "utf8"));
const dist = join(root, "dist");
mkdirSync(dist, { recursive: true });

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** Flatten nested token groups to dot/kebab paths: color.brand.500 → { path, value } */
function flatten(node, prefix = []) {
  const rows = [];
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      rows.push(...flatten(value, [...prefix, key]));
    } else {
      rows.push({ path: [...prefix, key], value });
    }
  }
  return rows;
}

const flat = flatten(tokens);

// ---- (a) tokens.native.ts -------------------------------------------------
const nativeCssVars = [];
const body = `// AUTO-GENERATED from tokens/tokens.json — do not edit. Run: npm run tokens
export const tokens = ${JSON.stringify(tokens, null, 2)} as const;
export type Tokens = typeof tokens;
export default tokens;
`;
writeFileSync(join(dist, "tokens.native.ts"), body);

// ---- (b) tokens.css --------------------------------------------------------
const lines = ["/* AUTO-GENERATED from tokens/tokens.json — do not edit. Run: npm run tokens */", ":root {"];
for (const { path, value } of flat) {
  const name = ["oce", ...path].map(kebab).join("-");
  const cssValue = typeof value === "number" && (path[0] === "spacing" || path[0] === "radius" || path[0] === "motion")
    ? `${value}px`
    : String(value);
  lines.push(`  --${name}: ${cssValue};`);
  nativeCssVars.push(`--${name}`);
}
lines.push("}", "");
writeFileSync(join(dist, "tokens.css"), lines.join("\n"));

// ---- (c) manifest for the verifier (audit trail of what was emitted) -------
writeFileSync(
  join(dist, "emit-manifest.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), cssVariables: nativeCssVars, source: "tokens/tokens.json" }, null, 2) + "\n",
);

// ---- (d) optional copies into the Expo app theme dirs ----------------------
const copyIdxs = process.argv.flatMap((a, i) => (a === "--copy-to" ? [i] : []));
for (const i of copyIdxs) {
  const destArg = process.argv[i + 1];
  if (!destArg) continue;
  const dest = resolve(process.cwd(), destArg);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(join(dist, "tokens.native.ts"), dest);
  console.log(`copied tokens.native.ts → ${dest}`);
}

console.log(`emitted: tokens.native.ts, tokens.css (${nativeCssVars.length} css vars), emit-manifest.json`);
