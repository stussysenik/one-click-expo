# Tasks

## Task 1 — Showcase web fork (the "before" side)

- [x] 1.1 Vendor `vercel/commerce` at a pinned SHA via `git subtree add showcase/commerce-web --squash`; commit `showcase/commerce-web/NOTICE` (pinned SHA, MIT text, upstream URL) with the subtree. Verify: `git log --oneline -1 showcase/commerce-web` shows the squash and `npm pkg get name` in that dir reads upstream's name.
- [x] 1.2 Snapshot the catalog to `showcase/shared/catalog.json` (products, images as plain URLs, no remote fetch fallback required) from the fork's sample env; verify: JSON parses, ≥6 products, matches fork's demo data fields.
- [x] 1.3 Add root scripts `showcase:web` (build) and `showcase:web:dev` in `package.json` workspace-independent (plain scripts, not workspaces globs); verify: `npm run showcase:web` exits 0 on this machine and prints the local URL.

## Task 2 — Capability matrix — `analyze` stage (`capability-matrix` spec)

- [x] 2.1 Add `CapabilityMatrix` type + classifier module in `packages/pipeline/src/analysis/matrix.ts`; unit tests for verdict mapping (storage→RECIPE, payments→BLOCKED, native-pure route→NATIVE, SSR route→BLOCKED). Verify: `npm test -w packages/pipeline` green including the new matrix suite (≥8 cases).
- [x] 2.2 Emit matrix from `analyze` into findings + `--host` manifest `matrix: true` path (default off; hosted path opts in); verify: fixture run against `apps/fixture-web` prints a matrix section in `.ocex/audit-report.md` listing ≥4 verdicts and matching codes appear in the fixture's JSON output.
- [x] 2.3 Round-trip check: human-readable matrix section matches structured findings field-for-field; add a test that parses the rendered section and asserts equality against the structured object. Verify: test fails if a verdict drifts between formats.
- [x] 2.4 Add `docs/matrix.md` (operator doc: verdict definitions, codes, how to override with a documented decision in the ledger). Verify: doc commands run as written on this machine.

## Task 3 — Receipt generator — `report --pdf` (`receipt-pdf` spec)

- [x] 3.1 Add `packages/pipeline/src/report/receipt-template.html` + `receipt.ts` generator (HTML from structured audit JSON; fail-fast on missing score/identifier/diagnostics with exit 3 and named missing field). Verify: generation against fixture report succeeds; generation with deliberately stripped report fails with the named-field error and exit 3.
- [x] 3.2 Shell to system browser for PDF (`google-chrome`/`chromium`/`chrome`, detection in order; exit 2 with install line if none). Verify: on this machine the PDF is produced; temporarily renaming PATH lookup yields exit 2 (unit-test the detector with an injected missing-path).
- [x] 3.3 Self-check embedded: assert text layer contains score line, project id, ≥1 diagnostic code; invalidate artifact otherwise. Verify: corrupted-template test case yields non-zero and no PDF retained.
- [x] 3.4 Wire `ocex report --pdf [--out <path>]`; update README quickstart with the two-command receipt flow; verify: `npm run ocex -- report --project apps/fixture-web --pdf` produces a printable file end-to-end.

## Task 4 — The migration — proof, not theater

- [x] 4.1 Spike: run `ocex analyze` on the pinned commerce fork; record raw matrix + top 10 extraction issues in `showcase/notes/spike.md` (not committed evidence — working notes). Verify: file exists and names the 4 routes to migrate with per-route extraction risk.
- [x] 4.2 Extract catalog grid route to client components + token-mapped styles; transform via pipeline; verify: route passes `verify` for the NATIVE path or escalations are listed with human decisions recorded.
- [x] 4.3 Same for product detail, cart, checkout-stub: one route at a time, each through `ocex run`; escalations signed by hand (12px/16px-type calls never auto-resolved). Verify: each route's ledger entries end in `verified`/`healed→verified`/`escalated` with notes — nothing silently green.
- [x] 4.4 Build `showcase/commerce-native` (Expo Router, static `catalog.json`, cart context, checkout stub clearly labeled); run pipeline verification over both sides; verify: `expo export --platform web` from the native app succeeds and `ocex verify` exits 0 for migrated routes.
- [x] 4.5 Commit `showcase/commerce-native/docs/audit-summary.md` (score, counts, escalation list, decisions with dates) — the reviewable evidence bundle. Raw `.ocex/` stays gitignored per repo convention. Verify: summary numbers match `.ocex/audit-report.md` from the final verified run.

## Task 5 — The effect, captured

- [ ] 5.1 EAS `preview` profile: extend `eas.json` (or stub pending user `eas init`); produce device-installable build + QR screenshot set (web-vs-native side by side, 3 screens). Verify: artifact exists or the blocker is recorded as a tracked issue naming exactly what the user must run.
- [ ] 5.2 Showcase static page (`showcase/index.html`): loop video (web scroll → native swipe), receipt embed, MIT attribution + pins; verify: page opens locally, video plays, every number on it is grep-able in the committed audit summary.
- [ ] 5.3 Publish step documented (`docs/showcase-publish.md`: subtree-split commands to the public pair, checklist with license verification); verify: dry-run subtree split resolves on a scratch branch.

## Workflow follow-up

- Archive the change with `/openspec-archive-change` once tasks complete and the showcase page is reviewed by the owner.
- Render review artifact: re-screenshot all 4 migrated routes at both surfaces for owner sign-off before M2 (receipt/offer) work begins.
