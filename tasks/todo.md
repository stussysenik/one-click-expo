# Ledger — one-click-expo build

## Deliverable

A working, audit-backed web→Expo fidelity-migration pipeline + demo: token SSOT, all six stages of the spec, persisted per-artifact state machines, a migrated Expo app, and the web "before" on shared tokens.

## The 10 implicit state machines → explicit artifacts

| # | Implicit FSM (from the brief) | Where it went explicit | Status |
|---|---|---|---|
| 1 | Pipeline stage machine (Analyzer→…→Healer) | `packages/pipeline/src/machine.ts` | ✅ built + exercised |
| 2 | Per-artifact lifecycle (`analyzed→…→verified/escalated`) | `state-machine.ts` + `ledger.ts` (`.ocex/ledger.json`, atomic) | ✅ built + tested |
| 3 | Strangulation boundary (DOM shell → native) | ledger `mode`; `apps/mobile/app/dom-demo.tsx` vs `app/index.tsx` | ✅ built + rendered |
| 4 | Token compilation (DTCG → web CSS / native TS) | `packages/design-tokens/src/emit.mjs`; 68 CSS vars; `shadowNative` | ✅ built + consumed by both apps |
| 5 | Verify→heal loop (bounded, escalates) | `verify.ts` + `heal.ts`; `maxAttempts=2`; `ocex rearm` | ✅ built + exercised on fixture |
| 6 | Build/release machine | `eas.json` (dev/preview/prod) + CI `eas-preview` (manual, `EXPO_TOKEN`); web via Metro (`expo export --platform web` green) | ✅ configured / native builds pending user's EAS auth |
| 7 | Auth migration (localStorage → secure-store) | verifier `E_WEB_API` blocks it; demo `apps/mobile/app/settings.tsx` (SecureStore load/save/delete) | ✅ built + typechecked |
| 8 | Client engagement (Audit → Migration → Handoff → Retainer) | `/pricing` screen + README tier table + DR-17 | ✅ presented |
| 9 | Sales conversation (Fit → Package → Decision) | encoded as the report's sign-off section (§6) + price-hold copy in pricing screen | ✅ presented |
| 10 | REA escalation (unparsable artifacts only) | DR-14: not wired; documented escalation path in AGENTS.md | ✅ decided + documented |

## Verification log (real runs, 2026-11-13)

- `npm run build` — tokens, pipeline, fixture-web (vite), web-shell (vite) ✅
- `npm test` — design-tokens 8/8, pipeline 18/18 ✅
- `npm run typecheck` — all five workspaces incl. Expo app ✅
- `npx expo export --platform web` — 8 bundles, 6 static routes rendered ✅
- `ocex run --project apps/fixture-web` — plan 100/100, NATIVE modes; gate **FAIL (exit 1) by design**: escalates `App.tsx`, `main.tsx` (react-router — DR-9), `Pricing.tsx` (off-grid `p-[13px]` — DR-3), `services/storage.ts` (localStorage seam — DR-11). `Home.tsx` + `Settings.tsx` + primitives verify clean (W: `holo-shimmer` only) ✅
- web-shell dist CSS contains all 68 emitted `--oce-*` variables ✅
- report at `apps/fixture-web/.ocex/audit-report.md` regenerates deterministically ✅

## Bugs found & fixed by the verifier during the build

1. Route→file resolution used the default-export *symbol* (`"default"`) — screens never resolved. Fixed: declaration names.
2. `<br/>` remnant in output. Fixed: `<br/>` → `{"\n"}` in transformer + healer.
3. `.ts` service modules (the actual auth seam) were invisible to transform/verify. Fixed: DR-11 src/ mirror + `.ts` scanning.
4. Prose ("Stored in localStorage") failed the gate. Fixed: DR-8 code-only scans.
5. Warnings consumed heal attempts and forced escalation. Fixed: DR-16.
6. `index.css` counted as a reachable component (phantom artifact). Fixed: import graph skips non-code.
7. Runs were not idempotent — stale escalations forever. Fixed: DR-10 `resetRun`.
8. `@import tokens.css` one dir level short in web-shell (vars silently absent). Fixed; bundle verified to contain 68 vars.

## Open / next (not silently dropped)

- [ ] **PRODUCT:** `docs/product/vision-and-system-design.md` — owner answered 2026-11-13 (same repo DR-18, both modes DR-19, services-first DR-20, TS port of Valoric IR DR-21, Expo Router portal stack DR-22, EAS-not-farm builds DR-23, name stays DR-24). Phase 1 plan: `docs/product/phase-1.md` (Track A hosted Drop-in + Track B scaffolding).
  - [x] B1 — `packages/ir` closed-algebra IR (validators, schema, deterministic emitter) — 26/26 tests ✅
  - [x] Product mockup — `docs/product/mockup-one-click-expo.html` (9 stations, click-through, screenshot-verified) — **owner visual review pending**
  - [x] Vision-lock mock — `docs/mocks/2026-11-14-vision-lock/mock.html` (2026-11-14) — owner rejected v1/v2 (dark, not product screens); new direction picks the product as four light screens (offer · workspace · gate · receipt); fiction labeled; interactive rearm 94→100; print CSS. **owner review pending**
  - [x] Product mockup v2 — `docs/product/mockup-one-click-expo-v2.html` (2026-11-14) — app-shell workbench, not a scroll page: Drop-in front door, live audit stream, rearm-able escalations (ring flips 94→100), printable receipt, FSM migration replay, full roadmap rail (P1 gates A3/A4 locked-on-blockers; P2+ Create/Preview/Templates locked-by-design). v1 kept for history. **owner visual review pending**
  - [x] Business plan proposal — `docs/product/business-plan.md` (2026-11-14) — productized migration firm: $1k audit → $7.5k/15k/25k bands → $1.5–3k retainers; 90-day sales test (30 triages / 5 audits / 2 migrations / 1 retainer); IP = client owns output, OneClick owns engine/corpus/benchmarks; proposes deferring A3/A4 until 3 paid audits (needs DR-27). **owner review pending**
  - [x] Startup operating system — `docs/product/startup-operating-system.md` (2026-11-14) — YC/Startup School document stack mapped to OneClick, one-liner, Lean Canvas, problem/value, beachhead ICP, 80/20 fixed-vs-flexible plan with pivot triggers, Fortune 500 build-vs-buy + security/procurement analysis, document checklist. **owner review pending**
  - [x] Migration playbook — `docs/product/migration-playbook.md` (2026-11-14) — 8-phase engagement protocol (Qualify → Audit → Foundation → Vertical slice → Horizontal → Native integration → Verify/handoff → Retain), proof-slice sale mechanism, Vue 3→Expo mapping, D1–D12 decisions, bands, 1000-user scorecard MVP, Attendu-like check-in wedge. **owner review pending**
  - [ ] B2 — `packages/emitter`: IR → full `out/` tree; emitted output compiles in a scratch app
  - [ ] B3 — template gallery *spec* (8–12 starters); owner picks 3 to build
  - [x] A1 — `ocex run --host` job manifest; default CLI unchanged — `jobs/<id>/host.json`, schema-validated, `--host` opt-in only; fixture gate still exits 1 by design
  - [x] A2 — `apps/worker` crash-resumable file queue — atomic rename claim, lease-expiry reap, tmp+rename writes, 9/9 tests; kill -9 → reap → rerun converges verified on this machine
  - [ ] A3 — `apps/portal` Expo Router/Clerk; **owner visual review gate before styling hardens** — blocked on Clerk keys (free app, owner creates) + owner review of `docs/product/mockup-one-click-expo.html` (still pending); no portal UI hardens before both
  - [ ] A4 — Stripe audit-tier checkout + webhook provisioning — blocked on Stripe test-mode keys + owner's test purchase; code can be written but not verified without them
  - [x] B2 — `packages/emitter`: IR → full compilable Expo Router app (`ocex-emit`) — 3 fixture docs, 21/21 tests, emitted tree compiles in a scratch app (`npx tsc` exit 0), `ocex verify` PASS on emitted tree
  - [x] B3 — template gallery spec — 10 starters + README at `docs/product/templates/`; sketches validated against `ir.buildDocument`; owner picks the 3 to build
- [ ] User runs `eas init` + `eas build` (needs their Expo auth) — config is ready
- [ ] Fix fixture `p-[13px]` by design decision (12 or 16), rearm, watch gate move
- [ ] Decide remaining `dom`-mode screens for a real client; wire REA only behind the DR-14 trigger
- [ ] Optional: NativeWind in the client template (DR-12), EAS Update path filter in CI
- [ ] Visual side-by-side (web-shell vs mobile) — needs a device/simulator session

## Showcase change — evidence + capture (2026-11-14)

- [x] Tasks 4.1–4.5 landed (spike → extraction → native app → audit-summary); commit trail on `feat/showcase-vercel-commerce`
- [x] `showcase/commerce-native/eas.json` — preview profile (internal distribution, APK on Android, iOS internal)
- [x] Review artifact for owner sign-off — `showcase/media/review/`: both surfaces per route (grid, PDP, cart, checkout), method + caveats in its README
- [x] Native app fix: tile navigation via `router.push` — RNW anchor chain collapsed image heights to 0; caught by the review stills, fixed, re-verified (gate 100/100)
- [ ] **5.2 device capture blocker:** showcase page + video shipped honestly, but the right-hand clip is the native app exported to web (react-native-web), not an on-device swipe — the iOS build exceeded disk headroom (2.1 GB free; `pod install` failed ENOSPC; iOS 26.5 platform not installed). Tick 5.2 only after the right half is re-recorded on a device/simulator and `showcase/media/parity-loop.mp4` + `parity-loop.jpg` are swapped. Page + poster + ledger then stay unchanged.
- [ ] **BLOCKED (user action, `eas init` + first build):** native preview build on a physical device + QR/side-by-side screenshot set not produced. To unblock, the owner runs, in `showcase/commerce-native/`:
  1. `npx --yes eas-cli init --account senik456` (creates the EAS project, writes `extra.eas.projectId`)
  2. `npx --yes eas-cli build --platform android --profile preview` (free; APK installable directly) and/or
     `npx --yes eas-cli build --platform ios --profile preview` (needs Apple Developer Program membership for device install)
  3. Share the build URL; screenshot set then lands in `showcase/media/`
- [x] **GitHub remote (M0.1):** `stussysenik/one-click-expo` (private) created 2026-11-14; `main` + `feat/showcase-vercel-commerce` pushed; feat ff-merged into `main` 2026-11-14 (6f1ec97 → 79609ce8), pnpm CI live on `main`; feat branch kept for reference
- [ ] `ocex analyze` does not discover Expo Router routes (provisional `/` fallback, see audit-summary decision 17) — pipeline follow-up, not a fix-by-hand
- [ ] Fixture `p-[13px]` — owner's design call (12 or 16); gate escalation is intentional until then
- [ ] **Biome triage backlog (2026-11-14, decision 4):** 48 warnings + 37 infos repo-wide — 11 noDescendingSpecificity + 3 noImportantStyles + useTemplate sites in docs mockups/worker/src/emit.mjs/emit-app.ts/report.ts, noUnusedImports/noUnusedVariables in worker + tests, useLiteralKeys/useOptionalChain in analyze.ts + emitter test; all advisory; `pnpm lint` exits 0 (errors only) until triaged; CSS ones need cascade-safe reorder, not mechanical fix
- [x] **docs/mocks convention (2026-11-14):** mock-first rule codified from `sentence-selection-expo` — UI pixels land as `docs/mocks/<YYYY-MM-DD>-<slug>/mock.html` for owner visual review before production code; biome ignores `docs/mocks`; the two `docs/product/mockup-one-click-expo*.html` stay put until a separate relocation yes
