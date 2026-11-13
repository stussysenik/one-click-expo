import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { buildDocument, emitDocument, IR_JSON_SCHEMA, IrError, screenPath } from "../dist/index.js";

/** Minimal valid document used across the suite. */
function fixture() {
  return {
    version: 1,
    app: { name: "Field Service", scheme: "fieldsvc" },
    screens: [
      {
        kind: "screen",
        name: "Home",
        route: "/",
        children: [
          { kind: "text", value: "Jobs", variant: "title" },
          {
            kind: "stack",
            direction: "vertical",
            gap: "4",
            children: [
              { kind: "text", value: "Today", variant: "label" },
              { kind: "button", label: "New job", action: { type: "navigate", route: "/jobs/new" } },
            ],
          },
        ],
      },
      {
        kind: "screen",
        name: "NewJob",
        route: "/jobs/new",
        children: [
          { kind: "input", name: "customer_name", label: "Customer", required: true },
          { kind: "button", label: "Save", intent: "primary", action: { type: "submit", form: "new_job" } },
        ],
      },
    ],
  };
}

describe("closed algebra — buildDocument", () => {
  it("accepts a valid fixture and deep-freezes it", () => {
    const doc = buildDocument(fixture());
    assert.equal(doc.version, 1);
    assert.equal(doc.screens.length, 2);
    assert.ok(Object.isFrozen(doc));
    assert.ok(Object.isFrozen(doc.screens[0]));
    assert.ok(Object.isFrozen(doc.screens[0].children[1]));
  });

  it("rejects unknown node kinds with IR_NODE_KIND", () => {
    const bad = fixture();
    bad.screens[0].children.push({ kind: "marquee", value: "hi" });
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_NODE_KIND");
  });

  it("rejects raw hex colors with IR_COLOR_RAW_HEX", () => {
    const bad = fixture();
    bad.screens[0].children[0].color = "#FF0000";
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_COLOR_RAW_HEX");
  });

  it("rejects hex-ish shade strings with IR_COLOR_RAW_HEX", () => {
    const bad = fixture();
    bad.screens[0].children[0].color = { group: "ink", shade: "#fff" };
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_COLOR_RAW_HEX");
  });

  it("rejects unknown palette group with IR_COLOR", () => {
    const bad = fixture();
    bad.screens[0].children[0].color = { group: "fuchsia", shade: "500" };
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_COLOR");
  });

  it("rejects a gap that is not a token step with IR_GAP", () => {
    const bad = fixture();
    bad.screens[0].children[1].gap = "7";
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_GAP");
  });

  it("rejects navigate to a non-route with IR_ACTION_GRAMMAR", () => {
    const bad = fixture();
    bad.screens[0].children[1].children[1].action = { type: "navigate", route: "javascript:alert(1)" };
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_ACTION_GRAMMAR");
  });

  it("rejects unknown action type with IR_ACTION_GRAMMAR", () => {
    const bad = fixture();
    bad.screens[0].children[1].children[1].action = { type: "teleport", to: "/" };
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_ACTION_GRAMMAR");
  });

  it("rejects duplicate routes with IR_ROUTE_DUPLICATE", () => {
    const bad = fixture();
    bad.screens[1].route = "/";
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_ROUTE_DUPLICATE");
  });

  it("rejects images without alt text with IR_IMAGE_ALT", () => {
    const bad = fixture();
    bad.screens[0].children.push({ kind: "image", src: "asset:hero.png", alt: "" });
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_IMAGE_ALT");
  });

  it("rejects remote image URLs with IR_IMAGE_SRC", () => {
    const bad = fixture();
    bad.screens[0].children.push({ kind: "image", src: "asset:https://evil.example/x.png", alt: "x" });
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_IMAGE_SRC");
  });

  it("rejects nested screens with IR_NODE_KIND", () => {
    const bad = fixture();
    bad.screens[0].children.push({ kind: "screen", name: "Inner", route: "/inner", children: [{ kind: "text", value: "x" }] });
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_NODE_KIND");
  });

  it("rejects screens with no children", () => {
    const bad = fixture();
    bad.screens[0].children = [];
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_SHAPE");
  });

  it("rejects wrong IR version with IR_VERSION", () => {
    const bad = { ...fixture(), version: 2 };
    assert.throws(() => buildDocument(bad), (e) => e instanceof IrError && e.code === "IR_VERSION");
  });

  it("reports the JSON-pointer-ish path on failure", () => {
    const bad = fixture();
    bad.screens[1].children[0].name = "Customer Name!";
    assert.throws(
      () => buildDocument(bad),
      (e) => e instanceof IrError && e.path.includes("/screens[1]"),
    );
  });
});

describe("emitDocument — deterministic IR → Expo Router source", () => {
  it("maps routes to expo-router file paths", () => {
    assert.equal(screenPath("/"), "app/index.tsx");
    assert.equal(screenPath("/settings"), "app/settings/index.tsx");
    assert.equal(screenPath("/tab/home"), "app/tab/home/index.tsx");
  });

  it("emits byte-identical output for identical input", () => {
    const doc = buildDocument(fixture());
    const a = emitDocument(doc);
    const b = emitDocument(doc);
    assert.deepEqual(a, b);
  });

  it("only imports useRouter on screens that navigate", () => {
    const doc = buildDocument(fixture());
    const files = emitDocument(doc);
    const home = files.find((f) => f.path === "app/index.tsx");
    const newJob = files.find((f) => f.path === "app/jobs/new/index.tsx");
    assert.ok(home.content.includes("useRouter"));
    assert.ok(!newJob.content.includes("useRouter"));
  });

  it("emits token references, never raw spacing/color literals", () => {
    const doc = buildDocument(fixture());
    const [home] = emitDocument(doc);
    assert.ok(home.content.includes('tokens.spacing["4"]'));
    assert.ok(home.content.includes('tokens.color["ink"]'));
    assert.doesNotMatch(home.content, /#[0-9A-Fa-f]{3,8}/);
  });

  it("emits the 48dp touch floor on buttons", () => {
    const doc = buildDocument(fixture());
    const [home] = emitDocument(doc);
    assert.ok(home.content.includes("minHeight: 48"));
  });

  it("emits asset requires as literal paths relative to the screen", () => {
    const withImage = fixture();
    withImage.screens[1].children.unshift({ kind: "image", src: "asset:site.jpg", alt: "Site photo" });
    const doc = buildDocument(withImage);
    const newJob = emitDocument(doc).find((f) => f.path === "app/jobs/new/index.tsx");
    assert.ok(newJob.content.includes('require("../../../assets/site.jpg")'));
  });

  it("escapes hostile text content safely", () => {
    const nasty = fixture();
    nasty.screens[0].children[0].value = '"><script>alert(1)</script>{`';
    const doc = buildDocument(nasty);
    const [home] = emitDocument(doc);
    assert.doesNotMatch(home.content, /<script>/);
  });
});

describe("round-trip — build ⇄ serialize ⇄ build", () => {
  it("survives JSON round-trip with identical emission", () => {
    const doc = buildDocument(fixture());
    const roundTripped = buildDocument(JSON.parse(JSON.stringify(doc)));
    assert.deepEqual(emitDocument(roundTripped), emitDocument(doc));
  });
});

describe("IR_JSON_SCHEMA — closed-world contract", () => {
  it("forbids additional properties at the document root", () => {
    assert.equal(IR_JSON_SCHEMA.additionalProperties, false);
    assert.equal(IR_JSON_SCHEMA.properties.version.const, 1);
  });

  it("covers every node kind in oneOf", () => {
    const kinds = IR_JSON_SCHEMA.$defs.node.oneOf.map((s) => s.$ref.split("/").pop());
    assert.deepEqual(kinds.sort(), ["button", "image", "input", "stack", "text"]);
  });

  it("marks every object closed (additionalProperties: false)", () => {
    const offenders = [];
    const walk = (value, trail) => {
      if (value && typeof value === "object") {
        if (value.type === "object" && value.additionalProperties !== false) offenders.push(trail);
        for (const [k, v] of Object.entries(value)) walk(v, `${trail}.${k}`);
      }
    };
    walk(IR_JSON_SCHEMA, "$schema");
    assert.deepEqual(offenders, []);
  });
});
