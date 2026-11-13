import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { routeToExpoFile, migratabilityFor, plan } from "../dist/plan.js";

describe("routeToExpoFile", () => {
  it("maps web routes to Expo Router files", () => {
    assert.equal(routeToExpoFile("/"), "app/index.tsx");
    assert.equal(routeToExpoFile("/pricing"), "app/pricing.tsx");
    assert.equal(routeToExpoFile("/blog/:slug"), "app/blog/[slug].tsx");
    assert.equal(routeToExpoFile("/docs/:a/:b"), "app/docs/[a]/[b].tsx");
    assert.equal(routeToExpoFile("/legacy/*"), "app/legacy/[...rest].tsx");
  });
});

const baseAnalysis = {
  root: "/fake",
  stack: { framework: "vite", ui: ["react"], styling: ["unocss"], state: [], hasReactNativeDeps: false },
  entry: "src/main.tsx",
  reachableComponents: ["src/pages/Home.tsx"],
  routes: [{ path: "/", element: "Home" }],
  componentFiles: [
    { path: "src/components/Button.tsx", loc: 20, componentName: "Button", approxProps: 2 },
    { path: "src/pages/Home.tsx", loc: 80, componentName: "Home", approxProps: 0 },
    { path: "src/pages/Canvas.tsx", loc: 50, componentName: "Canvas", approxProps: 0 },
  ],
  stateLibraries: [],
  webOnlyApis: [],
};

describe("migratabilityFor", () => {
  it("scores localStorage as a 15pt, native-but-careful auth rewrite", () => {
    const a = { ...baseAnalysis, webOnlyApis: [{ file: "src/pages/Home.tsx", api: "localStorage", count: 2 }] };
    const { score, deductions, notes } = migratabilityFor("src/pages/Home.tsx", a);
    assert.equal(score, 85);
    assert.equal(deductions[0].points, 15);
    assert.match(notes[0], /expo-secure-store/);
  });

  it("forces DOM mode for canvas", () => {
    const a = { ...baseAnalysis, webOnlyApis: [{ file: "src/pages/Home.tsx", api: "canvas", count: 1 }] };
    const { score } = migratabilityFor("src/pages/Home.tsx", a);
    assert.equal(score, 60);
  });

  it("is clean at 100 with no web-only APIs", () => {
    const { score, deductions } = migratabilityFor("src/pages/Home.tsx", baseAnalysis);
    assert.equal(score, 100);
    assert.equal(deductions.length, 0);
  });
});

describe("plan", () => {
  it("strangles primitives before screens (by size)", () => {
    const p = plan(baseAnalysis);
    assert.equal(p.priorityQueue[0], "src/components/Button.tsx");
    assert.deepEqual(p.priorityQueue.slice(1), ["src/pages/Canvas.tsx", "src/pages/Home.tsx"]);
  });

  it("computes an overall score and routes to expo files", () => {
    const p = plan(baseAnalysis);
    assert.equal(p.screens[0].targetFile, "app/index.tsx");
    assert.equal(p.overallScore, 100);
    assert.equal(p.screens[0].mode, "native");
  });
});
