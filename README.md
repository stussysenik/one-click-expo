# OneClick Expo

**We turn your web app into a real Expo app — same design system, native feel, owned source. Not a wrapper. Not a rewrite. A fidelity migration.**

This repo is the working engine behind that service, plus the demo that proves it:

- **`packages/pipeline`** — `ocex`, the auditable migration CLI. Analyzer → Planner → Token Extractor → Transformer → Verifier → Healer, persisted per artifact to `.ocex/ledger.json`. The pipeline **is** a state machine; the Healer is bounded; what it cannot prove, it escalates — it never guesses.
- **`packages/design-tokens`** — the single source of truth for the design system (`tokens.json`, DTCG-flavored). Emits both the web CSS variables and the native TS object. Uno's `p-6` and native `spacing["6"]` are the same 24px number because both come from here.
- **`apps/fixture-web`** — a realistic Acme web app (Vite + React Router + UnoCSS) used as the migration input.
- **`apps/web-shell`** — that same app running on the web via Vite + UnoCSS, styled by the compiled tokens (the "before" half of the 1:1 comparison).
- **`apps/mobile`** — the migrated Expo app ("after"): strangled native screens (`/`, `/pricing`, `/settings`), plus `/dom-demo`, a DOM-component boundary (day-one escape hatch), plus a real `expo-secure-store` auth migration demo.

## Quickstart

```bash
npm install          # npm workspaces (hoisted — chosen for RN/Metro resilience)
npm run build        # tokens → pipeline → both web apps
npm test             # 68 unit tests across three workspaces (node:test)
npm run typecheck    # all workspaces, incl. the Expo app
npm run ocex -- run --project apps/fixture-web   # the migration, end to end
                     # alias: npm run demo
```

`ocex run` performs the full pipeline on the fixture and writes:

- `apps/fixture-web/.ocex/audit-report.md` — routes → Expo files, migratability score, verification gate, fidelity checklist, sign-off block
- `apps/fixture-web/.ocex/ledger.json` — per-file state machine (`pending → analyzed → planned → transformed → verified | healed | escalated`)
- `apps/fixture-web/.ocex/out/` — the deterministic transform output

**Exit code is honest:** `0` only if the gate passes with zero severity-E diagnostics and zero escalated artifacts. On the fixture it exits `1` on purpose — it escalates the four things a human must decide (react-router rewrite ×2, off-grid `p-[13px]`, and the `localStorage` auth seam) instead of silently "fixing" them.

**Two commands to the client artifact** — the audit becomes a print-ready PDF:

```bash
npm run ocex -- run --project apps/fixture-web    # analysis + gate + ledger + audit-report.md
npm run ocex -- report --project apps/fixture-web --pdf   # receipt → .ocex/audit-receipt.pdf
```

The receipt contains only real pipeline output (score, route verdicts, every severity-E diagnostic with file:line, gate verdict, sign-off block). No figure is hand-typed; missing fields abort generation (exit 3), a missing browser aborts with install instructions (exit 2), and the PDF's text layer is self-checked against the score, project and ≥1 diagnostic code before it is allowed to leave the tool (exit 4 otherwise).

## The mobile app

```bash
npm run dev:mobile                      # expo start
cd apps/mobile && npx expo export --platform web   # production Metro bundle (verified green)
cd apps/mobile && npx eas build --platform all --profile preview   # requires your Expo account
```

`eas.json` ships `development` / `preview` / `production` profiles. Set `extra.eas.projectId` in `apps/mobile/app.json` (or run `eas init`) and `EXPO_TOKEN` for CI's `eas-preview` job (manual trigger, `.github/workflows/ci.yml`). No store credentials are committed; iOS/Android submission is intentionally yours.

## Architecture (the spec, implemented)

| Spec concept | Where it lives |
|---|---|
| Conversion pipeline as a state machine | `packages/pipeline/src/machine.ts`, `state-machine.ts`, `ledger.ts` |
| Analyzer (ts-morph AST, entry trace, route discovery) | `packages/pipeline/src/analyze.ts` |
| Planner (conversion map, priority queue, migratability score) | `packages/pipeline/src/plan.ts` |
| Token extractor (advisory — never rewrites the contract) | `packages/pipeline/src/extract-tokens.ts` |
| Transformer (deterministic AST; no LLM; assets copied) | `packages/pipeline/src/transform.ts` |
| Verifier (stable codes: `E_OFFGRID_PX`, `E_COLOR_UNTOKENED`, `E_WEB_API`, …) | `packages/pipeline/src/verify.ts` |
| Healer (bounded, provably-safe fixes only, then escalate) | `packages/pipeline/src/heal.ts` |
| Design-token SSOT, dual emission, N×4px grid | `packages/design-tokens/` |
| DOM-component strangulation boundary | `apps/mobile/app/dom-demo.tsx` |
| Auth migration (localStorage → expo-secure-store) | `apps/mobile/app/settings.tsx` |

### Implicit state machines, made explicit

1. **Pipeline stage machine** → `machine.ts` (persisted, resumable, idempotent per run)
2. **Per-artifact migration lifecycle** → `state-machine.ts` (closed transition table; illegal transitions throw)
3. **Strangulation boundary** → `mode: "dom" | "native"` on every ledger artifact (demo: `/dom-demo` vs `/`)
4. **Token compilation flow** → `design-tokens/src/emit.mjs` (`tokens.json` → `tokens.native.ts` + `tokens.css` + `emit-manifest.json`)
5. **Verification–heal loop** → `verify.ts` + `heal.ts` (bounded `maxAttempts`, terminal `escalated` state, human re-arm via `ocex rearm`)
6. **Build/release machine** → `eas.json` + CI `eas-preview` (manual) + OTA via `eas update` (documented, not automated here)
7. **Auth migration** → `services/storage.ts` is the *only* browser-storage seam; the verifier fails any native output that touches it
8. **Client engagement machine** → the Pricing screen + `docs/decisions.md` tier table (Audit → Migration → Handoff → Retainer)
9–10. **Sales conversation & REA escalation** → documented in `AGENTS.md` (REA is deliberately not wired in)

## Design-system parity: what's actually enforced

- Uno/Tailwind step `N` → `N × 4px` (`px()` in `@oneclick/design-tokens`). Tachyons is its own table (`pa3 = 16px`), never N×4.
- Arbitrary off-grid values (`p-[13px]`, inline `paddingTop: 13`) → `E_OFFGRID_PX`. **Never auto-rounded** — an escalation, not a silent edit.
- Raw hex outside the palette → `E_COLOR_UNTOKENED`.
- Browser globals in native output (`localStorage`, `document`, `window`) → `E_WEB_API` — they compile and then crash on device; prose ("Stored in `localStorage`") does **not** trigger it (scans run on code, not strings/comments).
- `react-router-dom` in native output → `E_WEBONLY_IMPORT` with a deliberate refusal (DR-9); navigation rewrites are written by a human, not guessed call shapes.
- Touch targets ≥ 48dp, roles/labels via `accessibilityRole`, token-driven radius/spacing/shadow — Apple HIG + Laws of UX floors, compiled rather than eyeballed.

## Deliberate non-goals

- **No LLM in the transform/verify path.** Determinism first; models earn their place only where a human explicitly opts in (not implemented here by design).
- **No silent fidelity.** If the machine can't prove it, the report says so.
- **No store credentials in the repo.** EAS auth is yours.
- **REA is not wired into the pipeline** (DR-14). It belongs, if anywhere, behind an explicit escalation trigger for unparsable third-party bundles — as advisory input to a human Planner, never as transform input.

## The service this repo backs

| Tier | Scope | Guidance |
|---|---|---|
| Fidelity Audit | Bucketing, token extraction, feasibility report, hardest-screen proof | $500–$1,500 (credited) |
| Core Migration | Expo app, 1:1 design system, native navigation, store-ready builds | $5,000–$15,000 |
| Full SWE Handoff | + docs, tests, CI/CD, 30-day support (this repo is the shape of that handoff) | $15,000–$30,000+ |
| Retainer | OTA updates, OS bumps, feature parity | $1,200–$3,000/mo |

Anchor against the alternative — a from-scratch native rebuild — never against $49 wrapper tools. Apple Guideline 4.2 (no wrapper-only apps) is a sales asset: the audit report and side-by-side demo are the proof.
