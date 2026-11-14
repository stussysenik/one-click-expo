#!/usr/bin/env node
/**
 * ocex-emit — IR document (JSON) → complete Expo Router app tree in --out.
 * Deterministic. Exits 2 on invalid IR (all problems printed), 0 on success.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { buildDocument } from "@oneclick/ir";
import { emitApp } from "./emit-app.js";

const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  options: {
    out: { type: "string", short: "o" },
    tokens: { type: "string" },
  },
  allowPositionals: true,
});

const docPath = positionals[0];
if (!docPath || !values.out) {
  process.stderr.write("usage: ocex-emit <document.json> --out <dir> [--tokens <design-tokens-path>]\n");
  process.exit(2);
}

const here = dirname(fileURLToPath(import.meta.url));
const designTokensPath = resolve(values.tokens ?? join(here, "..", "..", "design-tokens"));
const outDir = resolve(values.out);

let raw: unknown;
try {
  raw = JSON.parse(readFileSync(docPath, "utf8"));
} catch (err) {
  process.stderr.write(`E_STAGE_FAILED cannot read document: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(2);
}

let doc: ReturnType<typeof buildDocument>;
try {
  doc = buildDocument(raw);
} catch (err) {
  const problems = (err as { problems?: string[] }).problems ?? [err instanceof Error ? err.message : String(err)];
  for (const p of problems) process.stderr.write(`IR invalid: ${p}\n`);
  process.exit(2);
}

const { files } = emitApp(doc, { designTokensPath });
for (const file of files) {
  const dest = join(outDir, file.path);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, file.content);
}
process.stdout.write(`emitted ${files.length} file(s) → ${outDir}\n`);
