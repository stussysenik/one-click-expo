
## 2026-11-14 — AGENTS.md decision protocol (owner-approved, this commit's parent)
Owner-approved insertion after the outranking rule: multi-part asks are a queue — enumerate once, ask one decision at a time as a short numbered list with my pick inline; every decision closes on yes/no; approval never carries across decisions; AGENTS.md overwrites are quoted diffs first. Why: the owner directs the process; one decision per reply is the control surface.

## 2026-11-14 — pnpm migration (decision 2 of the tooling pass)
npm → pnpm workspaces, owner-approved. Removals: package-lock.json (its pending diff was only @oneclick/emitter workspace-link churn). Added: pnpm-workspace.yaml (`packages/*`, `apps/*`, `showcase/commerce-native` + `linkWorkspacePackages: true` — pnpm 12 reads it from pnpm-workspace.yaml in camelCase, not from .npmrc), .npmrc with node-linker=hoisted (Metro), packageManager pnpm@12.18.0. pnpm forwards a literal `--` into argv, so root scripts use `pnpm ocex run …`, never `pnpm ocex -- run`. Why: deterministic installs + one lockfile across 10 workspaces; repo already half-used pnpm ad hoc in showcase scripts. Gates after: build / test (worker 9/9 suite shown, chain exit 0) / typecheck green; `ocex run` still exit 1, E_WEB_API ×18, same four escalations as npm baseline.

## 2026-11-14 — turborepo wiring (decision 3 of the tooling pass)
Owner picked turbo over staying on `pnpm -r`. Added turbo@^2 (2.11.11) as root devDep; turbo.json: build (dependsOn ^build, outputs dist/**), test + typecheck (dependsOn ^build); root build/test/typecheck are now `turbo run …`; .gitignore += .turbo/. No remote cache, daemon config, or watch tasks — local cache only. Why: token→IR→emitter→pipeline graph is real; cached no-op builds across 10 workspaces. Evidence: first build 6/6 tasks 1.8s; second build "FULL TURBO" 6/6 cached in 10ms; test 8/8 pass, typecheck 12/12 pass.

## 2026-11-14 — biome lint gate (decision 4 of the tooling pass)
Recommended linter, vcs.useIgnoreFile (.ocex/dist/.expo ignored via .gitignore), `biome lint .` as root `lint`, formatter disabled by design (no repo-wide reformat; gate = errors only). Owner picked fix-all: 94 → 0 errors. Sweep: perl added type="button" (46) and aria-hidden="true" to decorative icons (22) in the two HTML mockups — one data-URI favicon caught by the sweep and restored (internal quotes broke the href attribute); 5 callback-return sites braced; 3 process.exit switch cases got dead-code break; while-regex exec loops split declaration/re-assignment out of the condition; commerce-native Link→nested <Text> with the same style prop (pixels unchanged); array index key → img.url; 'use dom' dom-demo.tsx silenced for noReactNativeRawText via biome.json override (web-only by design). Biome safe-fix itself touched 3 files (babel.config.js ×2, CartContext.tsx). Gates after: build 6/6, test 8/8, typecheck 12/12, lint exit 0, ocex exit 1 by design. Remaining: 48 warnings + 37 infos are advisory (noDescendingSpecificity, useTemplate, noImportantStyles) — logged in tasks/todo.md, not silently dropped.

## 2026-11-14 — per-workspace AGENTS.md (decision 5 of the tooling pass)
Owner-approved option 1: nine files, ≤6 lines each, deltas only — root AGENTS.md keeps the repo-wide rules. Purpose, commands, one gotcha each. Untracked anomalies observed this session (docs/JOURNAL.md snapshot, stray vitest.config.ts pointing at nonexistent apps/api|app) deliberately left untouched pending owner call.

## 2026-11-14 — CI pnpm swap (decision 6 of the tooling pass)
ci.yml: pnpm/action-setup@v4 (reads packageManager from package.json), setup-node cache: pnpm, both jobs install via `pnpm install --frozen-lockfile`, npm→pnpm commands, added `pnpm lint` step to verify job; ocex gate invocation dropped the `--` separator. Not proven on GitHub runners yet — first CI run is the verification.

## 2026-11-14 — AGENTS.md commands → pnpm (decision 8 of the tooling pass)
Owner-approved quoted diff: npm→pnpm in the Commands block, pnpm-separator note added, lint added. Gate and AX contract untouched.

## 2026-11-14 — GitHub remote created (M0.1 unblocked)
Owner said push. Created private `stussysenik/one-click-expo`; pushed main (6f1ec97, as-is, no merge) and feat/showcase-vercel-commerce (all commits). main's existing npm-based ci.yml runs on push to main; pnpm+turbo+biome CI becomes live after the feat branch merges — merge itself is a separate owner decision. Failure of the legacy main CI is signal, not sabotage; the feat branch is the verified state.

## 2026-11-14 — docs/mocks convention (decision 9 of the tooling pass)
Owner: "create the docs/mocks" — option 1: README codifies mock-first layout (dated slug, self-contained, owner visual gate before production code, fiction labeling, never a fake `verified`); biome.json gains `!!docs/mocks`; pre-convention mockups remain in `docs/product/` (relocation is a separate decision — references are spread across ledger/journal/decisions). Why: same doctrine the owner runs in sentence-selection-expo — one decision per artifact, review happens on pixels.

## 2026-11-14 — feat merged to main (owner: "Merge it")
Fast-forward: main 6f1ec97 → 79609ce8 (all 38+ commits — showcase, strategy docs, tooling pass, remote setup, docs/mocks). No merge commit — linear history kept. pnpm CI runs on this push; main now carries the gate (pnpm/turbo/biome), not the old npm workflow. The feat branch remains on the remote for reference; deletion is a separate decision.

## 2026-11-14 — CI gate: bash -e trap (found via the old main-CI failure, 43602158304)
GitHub Actions runs steps with `bash -e`; `ocex run` exits 1 by design, so the -e shell dies before `code=$?` — the gate step never actually asserted. Same trap in the just-pushed pnpm workflow; fixed with `set +e … set -e` around the ocex invocation. Root cause of the legacy main CI red run. The iron law holds: the fixture gate must exit 1, and now CI proves it instead of dying on it.

## 2026-11-14 — CI supply-chain gate: lockfile vs minimumReleaseAge (run 43602667427)
GitHub's pnpm enforces a ~24h minimum release age; committed lockfile carried postcss@8.5.33 and react-fast-compare@3.2.3 (published 2026-11-13 22:4x) → ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION. Fresh resolution re-selects the fresh versions, so the resolver must be told explicitly: overrides pinned to the newest age-compliant releases (postcss@8.5.32, react-fast-compare@3.2.2). In pnpm 12, `overrides` (like linkWorkspacePackages) belong in pnpm-workspace.yaml, NOT package.json#pnpm — package.json placement was silently ignored. Local default (minimum-release-age=0) hid this; never relax a supply-chain policy — pin, don't loosen. Gates after: build 6/6, test FULL TURBO, typecheck 12/12, lint 0.
