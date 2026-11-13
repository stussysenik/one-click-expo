# Decisions (append-only)

Newest last. Each record: context → decision → what must stay true.

**DR-1 · The pipeline is a persisted state machine, not a script.**
Context: migrations are days long; scripts lose progress and auditability.
Decision: per-artifact FSM (`pending→analyzed→planned→transformed→verified|healed|escalated`), persisted to `.ocex/ledger.json`, atomic writes (tmp+rename). Illegal transitions throw.
Must stay true: no stage writes state it does not own; `healed` must re-verify, never self-promote.

**DR-2 · Uno step N → N×4 px; Tachyons is a separate table; both are compiler-checked.**
Context: rem→px drift is the #1 source of web→native design-system decay. Uno's base is 0.25rem, so `p-6` = 24px; Tachyons `pa3` = 16px, *not* 12px.
Decision: `px(step)` and `TACHYONS_STEP_TO_PX` live in `packages/design-tokens/src/spacing.ts`. Verifier flags `p-[13px]` class arbitrary values and off-grid numeric style spacing (`padding/margin/gap/top/…`).
Must stay true: spacing gates run on both class vocabulary and inline style objects.

**DR-3 · Never silently round off-grid values.**
Context: "fixing" `13px → 12px` changes the client's design to make our tool look green.
Decision: `E_OFFGRID_PX` escalates to a human; the value is preserved in the output.
Must stay true: no auto-snap anywhere in transform or heal.

**DR-4 · Token extraction is advisory; the contract is deliberate.**
Context: extracting hex from CSS is easy; deciding palette semantics is design judgment.
Decision: `ocex extract-tokens` writes `.ocex/extracted-tokens.json` only. Tokens enter `tokens.json` by human edit + `npm run tokens`.
Must stay true: extraction never writes `tokens.json`.

**DR-5 · npm workspaces with hoisting, not pnpm.**
Context: pnpm is not installed in the build environment; RN/Metro resolution is happiest hoisted; Expo SDK 52+ autodetects monorepos.
Decision: `package.json` workspaces `packages/* apps/*`; `"*"` for internal deps (npm has no `workspace:*` protocol).
Must stay true: `node_modules/` layout stays hoisted; `metro.config.js` keeps `watchFolders` for resilience.

**DR-6 · DOM components are the day-one strangulation boundary.**
Context: shipping a full native rewrite before any web parity is a bad bet.
Decision: `/dom-demo` ships the original markup in a DOM component; `/` etc. strangle to native; ledger `mode` records per screen.
Must stay true: anything under `'use dom'` is web-only by definition; nothing web-only ships to the native tier unmarked.

**DR-7 · Deterministic-first; no LLM in the transform/verify path.**
Context: auditable, fast, cheap migrations beat probabilistic cleverness.
Decision: ts-morph AST transforms only; every diagnostic carries a stable code and a hint.
Must stay true: any future LLM stage must sit behind an explicit trigger and emit *evidence*, never unaudited rewrites.

**DR-8 · Scans for browser globals run on code, not prose.**
Context: `"Stored in localStorage"` in JSX copy failed the gate (false positive).
Decision: `stripToCode()` blanks string literals, template literals, JSX text and comments (offsets preserved) before `E_WEB_API` scans.
Must stay true: prose can never fail the gate; raw `document.`/`localStorage.` in code always does.

**DR-9 · `react-router-dom` is never mechanically rewritten.**
Context: `useNavigate` call shapes differ from `useRouter().push` in ways AST cannot prove.
Decision: transformer leaves the import in place, emits `E_WEBONLY_IMPORT` with the exact rewrite recipe; healer refuses to touch it.
Must stay true: navigation rewrites are human-written; the gate stays red until they are.

**DR-10 · Runs are idempotent.**
Context: without a reset, an escalated file stays escalated forever with stale evidence.
Decision: `runPipeline` calls `resetRun()` — diagnostics/attempts are per-run facts; history survives in `notes` (capped 20).
Must stay true: any behavioral change to flow must survive `ocex run` twice in a row.

**DR-11 · The out tree mirrors `src/` only.**
Context: copying root configs (`uno.config.ts`) into the native output is pollution.
Decision: `transformProject` migrates `src/` (or project root minus configs); skips `*.config.*`, `.d.ts`, tests; `.ts` service modules migrate too (import surgery, no JSX retag) — this is how the storage seam is found.
Must stay true: `services/*.ts` must reach the verifier.

**DR-12 · Demo app uses token-object styles, not NativeWind.**
Context: NativeWind would give class parity for free but adds babel/metro moving parts that cannot be device-verified here; tokens are compiler-checked by construction.
Decision: `apps/mobile` consumes `tokens.native.ts` directly; `shadowNative` added to the contract. Client app templates may adopt NativeWind for shared vocabulary — that is an integration decision per client.
Must stay true: no style value in `apps/mobile` bypasses `tokens.native.ts`.

**DR-13 · Reduced motion is a token, not an afterthought.**
Decision: `motion.duration` + `motion.reducedMotion: 0` in tokens; web derives `@media (prefers-reduced-motion)` from the same source.
Must stay true: any animated strangled screen checks `AccessibilityInfo.isReduceMotionEnabled()`.

**DR-14 · REA (reverse engineering anything) is not wired into the pipeline.**
Context: REA is probabilistic, heavy (~229 tools), and solves source-less cases — not our default.
Decision: not a dependency, not a stage. If ever needed: explicit trigger on unparsable artifacts; advisory evidence to the human Planner; never transformer input.
Must stay true: no reverse-engineering tool enters the default path.

**DR-15 · Releases via EAS; CI is path-filtered and manual for native builds.**
Context: native builds need signing credentials; they are not repo material.
Decision: `eas.json` profiles (development/preview/production); CI builds web/tests/gates on every PR; `eas-preview` runs only via `workflow_dispatch` with `EXPO_TOKEN`.
Must stay true: no secrets in-repo; `apps/mobile/app.json#extra.eas.projectId` filled per client.

**DR-16 · Warnings never escalate.**
Context: `W_CLASS_UNMAPPED` ("holo-shimmer") consumed heal attempts and marked a healthy file escalated.
Decision: healer partitions by severity; only `E` drives attempts and escalation; `W` is report output.
Must stay true: gate status depends exclusively on severity E.

**DR-17 · The engagement model is the product.**
Context: "one-click" sells a fantasy; fidelity migration sells a receipt.
Decision: Audit ($500–1.5k, credited) → Core Migration ($5–15k) → Full SWE Handoff ($15–30k+) → Retainer ($1.2–3k/mo). Apple 4.2 is the closer, not the objection.
Must stay true: the audit report exists *before* any migration quote (it is the scoping instrument).

**DR-18 · This repo becomes the product monorepo.**
Context: Mode A productization (hosted pipeline) and Mode B (Create) need a home; a second repo guarantees drift between the gate and its hosts.
Decision: fold portal, workers, `packages/ir`, `packages/emitter`, `packages/templates` into this workspace alongside `packages/pipeline` and `packages/design-tokens`.
Must stay true: the pipeline remains usable standalone (`npm run ocex`); the portal/workers are consumers, never co-owners, of the gate.

**DR-19 · Both modes are built in parallel — Track A (hosted Drop-in) and Track B (Create) — on one spine.**
Context: owner decision 2026-11-13, against the recommendation. Parallel only works if the modes share the spine, not each other's codebases.
Decision: two tracks converge on `packages/design-tokens` + the verification gate + the ledger FSM. Track A ships the first public milestone; Track B ships behind a design-partner flag. A track stalling >2 weeks pauses the other for replan — out loud, recorded, never silently.
Must stay true: Track B never forks the gate; it feeds it. No user-facing surface hardens without the gate green on both tracks' outputs.

**DR-20 · Services-first, bootstrap.**
Context: README tiers are the cash engine and the reference-corpus factory; the product is the delivery engine + the receipt.
Decision: no fundraise until §9 metrics in `docs/product/vision-and-system-design.md` exist (≥2 audit→migration conversions, 1 named case study, ≥$2k retainer MRR).
Must stay true: services cap at ~50% of build time by month 3 of the product build; the ledger enforces the split.

**DR-21 · Valoric is ported to TypeScript as `packages/ir`; Valoric-the-canvas stays separate.**
Context: Valoric (private, 2026-08) is "one document, three verbs; the type system disposes of invalid edits"; its Swift/Nuxt/Flutter prototypes are not shippable dependencies of this product.
Decision: port the closed-algebra IR concept (typed document model, JSON-schema export, round-trip to Expo JSX) into `packages/ir`. The macOS canvas and the other framework ports are separate products and are not dependencies.
Must stay true: `packages/ir` admits no invalid tree by construction (property-tested); the LLM proposes, the IR disposes.

**DR-22 · One runtime — TypeScript everywhere; Go is an escape hatch, never a plan.**
Context: owner asked for "fastest scale, least maintenance, turborepo-style monorepo, low-end device support, proven tooling".
Decision: npm workspaces + Turborepo-style task caching (no second build system); portal is an **Expo Router universal app** (web target via static/server export), so the product ships the same runtime it produces. Auth via Clerk until enterprise SSO forces WorkOS. Low-end Android is handled output-side by the gate's compiled floor (Hermes, 48dp, tokens), not by Go or Rust. A Go worker is allowed only behind a profiler-proven hot path, recorded here before it lands.
Must stay true: no second language or runtime in the repo without a new DR citing the profile that demands it.

**DR-23 · Native builds ride EAS; Phase 1 has no build farm.**
Context: owner green-lit Phase 1 without a build-farm design; "resources we have" + "prototype loops, nothing hot".
Decision: smoke = `expo export --platform web` (CI) + owner's local simulator. EAS preview builds stay wired to the manual `eas-preview` workflow (`EXPO_TOKEN`, when the owner runs `eas init`). No macOS runner pool, no hot queue this phase; client-facing store builds come from EAS when a migration signs.
Must stay true: if EAS blocks shipping, re-decide with per-build cost and cycle-time numbers — never by bolting on hardware speculatively.

**DR-24 · The public name stays "OneClick Expo" for v1.**
Context: owner decision 2026-11-13.
Decision: brand, npm scope (`@oneclick/*`), and package ids keep the current name until a raise or the first enterprise contract.
Must stay true: a rename is a product decision (trademark, SEO, store listings) — never an ad-hoc cleanup; it gets its own DR and a migration plan.

**DR-25 · OpenSpec is the planning layer; the showcase is a real MIT-licensed app, not a fixture.**
Context: owner asked for OpenSpec (Fission-AI) + obra/superpowers discipline for the build; fixture apps are unconvincing evidence and invent nothing.
Decision: OpenSpec spec-driven workflow is the planning layer for all product work (`openspec/`); the first showcase is a fork of `vercel/commerce` (MIT, pinned) migrated to Expo through the same gates, published as a repo pair. Capability matrix and receipt PDF are the first spec'd capabilities.
Must stay true: change proposals land as small, verifiable artifacts; forks keep upstream licenses and attribution; showcase numbers come from real pipeline output, never invented.

**DR-26 · Showcase palette enters tokens.json deliberately; generated native tokens copy to both apps.**
Context: the vercel/commerce fork renders from Tailwind defaults (blue-600 #2563EB accent, neutral scale) — not the OneClick violet. The native showcase must preserve the fork's visual design, and the verifier forbids untokened hex (E_COLOR_UNTOKENED). DR-4's contract is additive: tokens enter tokens.json by deliberate human edit. Separately, `npm run tokens` only emitted tokens.css + tokens.native.ts; `apps/mobile/src/theme/tokens.native.ts` was a manual copy with no refresh path.
Decision: add a labeled `color.showcase` group to tokens.json (accent #2563EB, ink #171717, muted #737373, line #E5E5E5, subtle #D4D4D4, panel #F5F5F5, bg #FAFAFA — exact Tailwind values); it is showcase-only, not the product palette. Extend `emit.mjs` `--copy-to` to accept repeated flags; root `npm run tokens` now copies tokens.native.ts into both `apps/mobile` and `showcase/commerce-native`.
Must stay true: showcase screens reference token names, never raw hex; the palette is not reused for product UI; removing the showcase is one directory + one group deletion.
