# Design

## Context

See proposal.md — Why. Current state: `packages/pipeline` runs `analyze → plan → transform → verify → heal` with an FSM ledger; `ocex` CLI exists with `--host` planned (A1); `packages/ir` (B1) green; tokens SSOT shared. `apps/fixture-web` proves the loop on a toy fixture. There is no hosted audit, no receipt PDF, and no believable demo. The showcase forces the pipeline to run on a real codebase once, end to end, honestly.

## Goals / Non-Goals

**Goals:**
- Real, public, reproducible proof: a pinned MIT-licensed web app becomes an Expo app through our gates.
- The two capabilities in the specs land as reusable product surface (matrix in every audit; PDF from real data).
- Every number in the showcase page traces to pipeline output.

**Non-Goals:**
- Not a general "we support Next.js" claim — showcase proves React storefronts, nothing broader.
- Not hosted audit infrastructure (worker, queue) — M2/M3 scope.
- Not commerce feature parity (no real payments, no real backend) — screens, tokens, navigation, cart logic only; checkout stub is explicitly labeled non-functional.

## Decisions

**1. Pin the showcase to a commit, vendor as subtree, keep non-workspace.** `git subtree add showcase/commerce-web <vercel/commerce> <sha> --squash` keeps the monorepo buildable without inheriting Next.js/Turbo's dependency graph and CI matrix; attribution + MIT LICENSE preserved. Alternative considered: independent `oneclick-expo-showcase` repo now — rejected for phase 1 (doubles CI surface); split into public showcase repo at publish time via `git subtree split`.

**2. Native side is `showcase/commerce-native`, Expo Router app under root `apps/`? No — keep `showcase/` self-contained.** Both sides live under `showcase/` so deletion or extraction is one directory move. Native consumes a static catalog snapshot (`showcase/shared/catalog.json`) so the demo runs with zero backend; the web fork reads the same snapshot for catalog parity of what we migrate (upstream stays untouched otherwise).

**3. Migration scope is 4 routes: catalog grid, product detail, cart, checkout(stub).** Measured after the spike task (Week 1), not negotiated mid-sprint. Vercel/commerce uses Next App Router + RSC; our pipeline is React-generic ts-morph, so RSC server components need client-boundary extraction by hand with escalation records — expected, and it's the *point* of the demo: real code, human-signed escalations.

**4. Capability matrix is a new `analyze` stage admission, not a post-processor.** `analyze.ts` already walks the AST; the matrix classifier (routes × capabilities → verdicts + actions + codes) is additive, pure, and returns `CapabilityMatrix` alongside existing findings; `--host` manifest gains optional `matrix: true` (default on for hosted runs, off keeps output stable for existing tests). Alternative: separate `ocex diagnose` command — rejected (duplicates traversal, guarantees drift).

**5. Receipt PDF = HTML template + Chrome headless print-to-pdf.** Deterministic, text-extractable, no new heavy runtime; template is `report.receipt.html` (inline CSS, token-independent, single 80mm-class column); generator fails loudly on missing fields (spec: `receipt-pdf`). Alternative: puppeteer-core auto-download — rejected (network-dependent CI); generator shells to system Chrome (`which google-chrome chromium chrome`), exits 2 with a clear message if absent; docs state the requirement. CI smoke uses GitHub's ubuntu-latest Chrome path.

**6. Monorepo gates stay authoritative.** Showcase code lands only through the same `.ocex/ledger.json` flow: fixtures → human-signed escalations → verification green on the routes in scope. No hand-authored "it works" claims; the showcase page embeds the emitted audit JSON fields (score, counts, escalations) as the proof artifact.

## Risks / Trade-offs

- **Fork licensing drift** → pin SHA + NOTICE file; never modify upstream history; MIT preserved verbatim.
- **Week-1 spike shows RSC extraction cost is bigger than estimated** → scope cut order is checkout → PDP → grid; floor is 2 routes (grid + cart), still a valid showcase; recorded in the ledger, never hidden.
- **Chrome absent locally/CI** → `receipt:pdf` fails with exit 2 and exact install doc line; receipt JSON is still produced (gate artifact never blocked by PDF absence).
- **Cart/checkout code quality upstream** → we ship migration of 4 routes with named limitations (static catalog, stub checkout) instead of pretending parity; showcase page discloses them.
- **Showcase becomes a tar pit ("but make it real e-commerce")** → non-goals above are binding; next routes are a new OpenSpec change, never this one.

## Migration Plan

1. Land `showcase/commerce-web` (subtree, pinned, CI untouched) — rollback: `git rm -r showcase/`.
2. Land `analyze` matrix stage + `report --pdf` (additive; default-off for existing tests) — rollback: feature-flag off via `matrix: false` / drop the template.
3. Migrate showcase routes → `showcase/commerce-native` via `ocex run`; every escalation human-signed; ledger at `showcase/commerce-native/.ocex/ledger.json` committed **only** for the final verified state (raw `.ocex/` is gitignored per repo convention; a fixture snapshot is committed as `showcase/commerce-native/docs/audit-summary.md` for review).
4. EAS `preview` profile (user-run `eas init`) → device install; side-by-side shots.
5. Receipt PDF + showcase static page.

## Open Questions

- Public publish venue for the showcase pair (subtree-split into two public repos vs. keeping it visible in a private repo until first revenue) — deferred to M3, no build dependency.
