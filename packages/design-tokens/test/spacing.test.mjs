import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { px, isGridPx, tachyonsToPx, arbitraryPx, GRID_BASE_PX } from "../dist/spacing.js";
import { tokens, paletteHexSet } from "../dist/index.js";

describe("spacing math (DR-2: Uno step N → N×4 px)", () => {
  it("maps integer steps to 4px multiples", () => {
    assert.equal(px(0), 0);
    assert.equal(px(1), 4);
    assert.equal(px(6), 24);   // the spec's headline footgun: NOT 6px
    assert.equal(px(24), 96);
    assert.equal(px("6"), 24); // string form from class parsing
  });

  it("rejects fractional and negative steps", () => {
    assert.throws(() => px(2.5), RangeError);
    assert.throws(() => px(-1), RangeError);
    assert.throws(() => px("abc"), RangeError);
  });

  it("grid check accepts only 4px multiples", () => {
    assert.equal(isGridPx(0), true);
    assert.equal(isGridPx(12), true);
    assert.equal(isGridPx(1000), true);
    assert.equal(isGridPx(13), false);
    assert.equal(GRID_BASE_PX, 4);
  });

  it("tachyons is its own scale — never N×4", () => {
    assert.equal(tachyonsToPx("pa1"), 4);
    assert.equal(tachyonsToPx("pa3"), 16); // 6× grid base would have been 12 — wrong
    assert.equal(tachyonsToPx("pa5"), 64);
    assert.equal(tachyonsToPx("zzz"), null);
  });

  it("parses arbitrary px from utility classes", () => {
    assert.equal(arbitraryPx("p-[13px]"), 13);
    assert.equal(arbitraryPx("mt-[24px]"), 24);
    assert.equal(arbitraryPx("p-6"), null);
  });
});

describe("token contract", () => {
  it("spacing scale exists and is 4px multiples", () => {
    for (const [step, value] of Object.entries(tokens.spacing)) {
      assert.equal(isGridPx(value), true, `spacing.${step} = ${value} breaks grid`);
    }
  });

  it("palette includes brand colors (lowercased, hex-normalized)", () => {
    const palette = paletteHexSet();
    assert.equal(palette.has("#6c4cf1"), true); // brand.500
    assert.equal(palette.has("#0f0d1a"), true); // ink.900
    assert.equal(palette.has("#123456"), false);
  });

  it("motion respects reduced motion", () => {
    assert.equal(tokens.motion.reducedMotion, 0);
  });
});
