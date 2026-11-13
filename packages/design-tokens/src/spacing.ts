/**
 * Spacing math — the single biggest source of web→native design drift, so it
 * lives here, once, compiler-checked.
 *
 * Invariants (decision record DR-2):
 *  - UnoCSS / Tailwind step N maps to N × 4 px on the 4px grid.
 *  - Arbitrary pixel values (e.g. `p-[13px]`) must land ON the grid (÷4 === 0).
 *  - Tachyons is not linear (pa3 = 16px, not 12px), so its own table is the
 *    only legal translation path — never N × 4.
 */

export const GRID_BASE_PX = 4;

/** Uno/Tailwind step → px. `px(6)` → 24. Throws on fractional/negative steps. */
export function px(step: number | string): number {
  const n = typeof step === "string" ? Number(step) : step;
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
    throw new RangeError(`spacing step must be a non-negative integer, got: ${String(step)}`);
  }
  return n * GRID_BASE_PX;
}

/** Tachyons spacing classes → px. Source: tachyons-css documentation scale. */
export const TACHYONS_STEP_TO_PX: Readonly<Record<string, number>> = {
  pa0: 0, pa1: 4, pa2: 8, pa3: 16, pa4: 32, pa5: 64, pa6: 128, pa7: 256,
  ma0: 0, ma1: 4, ma2: 8, ma3: 16, ma4: 32, ma5: 64, ma6: 128, ma7: 256,
};

export function tachyonsToPx(cls: string): number | null {
  const hit = TACHYONS_STEP_TO_PX[cls];
  return hit === undefined ? null : hit;
}

/** True iff a raw pixel value sits on the 4px grid (fidelity gate). */
export function isGridPx(value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value % GRID_BASE_PX === 0;
}

/**
 * Parse an arbitrary-value class like `p-[13px]`.
 * Returns the px number or null if not an arbitrary px value.
 */
export function arbitraryPx(cls: string): number | null {
  const m = /\[(-?\d+(?:\.\d+)?)px\]/.exec(cls);
  return m ? Number(m[1]) : null;
}

/** Spacing-like utility prefixes we enforce the grid on. */
export const SPACING_PREFIXES = [
  "p", "px", "py", "pt", "pr", "pb", "pl",
  "m", "mx", "my", "mt", "mr", "mb", "ml",
  "gap", "gap-x", "gap-y", "space-x", "space-y",
] as const;
