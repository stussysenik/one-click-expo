import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { buildDocument } from "@oneclick/ir";
import { emitApp } from "../dist/emit-app.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const tokensPath = join(here, "..", "..", "design-tokens");

const loadFixture = (name) => JSON.parse(readFileSync(join(here, "fixtures", name), "utf8"));
const HEX = /#[0-9a-fA-F]{3,8}\b/;

for (const fixture of ["habit-mini.json", "settings-form.json", "field-notes.json"]) {
  describe(fixture, () => {
    const doc = buildDocument(loadFixture(fixture));
    const { files } = emitApp(doc, { designTokensPath: tokensPath });
    const byPath = new Map(files.map((f) => [f.path, f.content]));

    it("emits the complete project skeleton", () => {
      for (const path of ["app/_layout.tsx", "package.json", "app.json", "tsconfig.json", "babel.config.js", "metro.config.js", ".gitignore", "README.md"]) {
        assert.ok(byPath.has(path), `missing ${path}`);
      }
    });

    it("emits every screen at its route path", () => {
      for (const s of doc.screens) {
        const expected = s.route === "/" ? "app/index.tsx" : `app/${s.route.slice(1)}/index.tsx`;
        assert.ok(byPath.has(expected), `missing screen ${expected}`);
      }
    });

    it("contains no raw hex anywhere in the tree (E_COLOR_UNTOKENED by construction)", () => {
      for (const [path, content] of byPath) {
        assert.ok(!HEX.test(content), `${path} contains a raw hex literal`);
      }
    });

    it("references the token SSOT, never inlined token values", () => {
      const layout = byPath.get("app/_layout.tsx");
      assert.match(layout, /from "@oneclick\/design-tokens"/);
      for (const [path, content] of byPath) {
        if (!path.endsWith(".tsx")) continue;
        assert.match(content, /tokens\./, `${path} does not reference tokens`);
      }
    });

    it("is deterministic — same document, byte-identical tree", () => {
      const again = emitApp(doc, { designTokensPath: tokensPath });
      assert.deepEqual(
        again.files.map((f) => [f.path, f.content]),
        files.map((f) => [f.path, f.content]),
      );
    });

    it("routes compile: no DOM remnants, no web-only APIs in emitted screens", () => {
      for (const [path, content] of byPath) {
        if (!path.endsWith(".tsx")) continue;
        for (const remnant of ["<div", "<span", "<p>", "localStorage", "document.", "window."]) {
          assert.ok(!content.includes(remnant), `${path} contains ${remnant}`);
        }
      }
    });
  });
}

describe("emitted package wiring", () => {
  it("package.json is valid JSON with the scheme as identity and main=expo-router/entry", () => {
    const doc = buildDocument(loadFixture("habit-mini.json"));
    const { files } = emitApp(doc, { designTokensPath: tokensPath });
    const pkg = JSON.parse(files.find((f) => f.path === "package.json").content);
    assert.equal(pkg.name, "@oneclick-emitted/habit-mini");
    assert.equal(pkg.main, "expo-router/entry");
    assert.match(pkg.dependencies["@oneclick/design-tokens"], /^file:/);
    assert.equal(pkg.dependencies["expo"], "~58.0.25");
  });

  it("app.json is valid JSON with scheme and name from the IR", () => {
    const doc = buildDocument(loadFixture("settings-form.json"));
    const { files } = emitApp(doc, { designTokensPath: tokensPath });
    const app = JSON.parse(files.find((f) => f.path === "app.json").content);
    assert.equal(app.expo.scheme, "settings-form");
    assert.equal(app.expo.name, "Settings Form");
  });

  it("metro.config.js watches the real path of the file: design-tokens dep", () => {
    const doc = buildDocument(loadFixture("field-notes.json"));
    const { files } = emitApp(doc, { designTokensPath: tokensPath });
    const metro = files.find((f) => f.path === "metro.config.js").content;
    assert.match(metro, /watchFolders/);
    assert.match(metro, /field-notes|tokensRealPath/);
  });
});
