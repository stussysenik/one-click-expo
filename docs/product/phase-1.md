# Phase 1 — Track A + Track B scaffolding (approved 2026-11-13)

**Scope (owner-approved):** portal stack = Expo Router universal app + Clerk (DR-22); builds via EAS, no farm (DR-23); name = OneClick Expo (DR-24); both tracks in parallel (DR-19); services-first (DR-20); `packages/ir` TypeScript port (DR-21).

Two tracks, one spine. Both converge on `packages/design-tokens` + the verification gate + the ledger FSM. **No UI hardens without owner visual review.** Track B artifacts land in the same ledger states as Track A's.

## Track A — hosted Drop-in (audit → migration → delivery)

| # | Task | Acceptance | Verify |
|---|---|---|---|
| A1 | `ocex run --host`: emits `jobs/<id>/host.json` manifest (paths to ledger, plan, out/, report) — default CLI behavior unchanged | `npm run demo` output identical; `--host` writes manifest schema-validated | `npm run ocex -- run --project apps/fixture-web --host /tmp/oce-job` |
| A2 | `apps/worker` (Node, no external services): file-queue (`jobs/queue/*.json`), claim/lease lease-expiry resume, runs pipeline, writes report + `host.json` | Crash mid-job resumes via ledger idempotency; double-claim impossible (atomic rename); unit test | `node --test` worker suite; kill -9 + rerun converges |
| A3 | `apps/portal` (Expo Router universal): unlisted `/app` — Clerk auth (email), project list, paste `git URL` or pick local path, job status polling, audit-report renderer. Web export only this phase | Signed-in user submits a job; sees live status; report renders | **Owner visual review gate before styling hardens**; Playwright smoke after review |
| A4 | Stripe Checkout link for Fidelity Audit ($500–1.5k); webhook → `paid: true` on the job record (manual provisioning, no accounts DB yet — jobs on disk + report email) | Owner can sell and provision without touching code | Stripe test-mode E2E by owner |

## Track B — Create scaffolding (headless; converges on the gate)

| # | Task | Acceptance | Verify |
|---|---|---|---|
| B1 | `packages/ir`: closed-algebra IR — types, validating constructors, JSON Schema export, deterministic Expo Router TSX emitter, round-trip preservation | Invalid trees rejected at construction by construction; raw hex → `IR_COLOR_RAW_HEX`; bad action grammar → `IR_ACTION_GRAMMAR`; property tests | `npm test --workspace @oneclick/ir` |
| B2 | `packages/emitter`: IR → full `out/` tree (routes, `_layout.tsx`, token imports), snapshot-tested against 3 fixture docs | Snapshots stable; `tsc` clean on emitted code (compile the output!) | Emit → copy into scratch Expo app → `npx tsc` green |
| B3 | Template gallery spec (8–12 token-driven starters: habit, field-service, internal CRM, fitness, reading-list…) — spec only this phase | Each template: 4–7 screens, closed IR shape, a11y floor, 48dp — one markdown per template | Owner picks the 3 to build first |

## Explicitly not in Phase 1

- Build farm / macOS runners (DR-23), store submission automation, OTA fleet
- LLM in transform/verify/heal (never — DR-7); LLM only proposes IR in Phase 2+
- Template implementation beyond B3 spec; Mode B public launch; billing beyond A4
- README rewrite (views rewritten when the product is real); naming (DR-24)

## Milestones & gates

- **M1 (Track A local):** A1+A2 done → `ocex` runs as a crash-resumable job. Gate: existing pipeline suite green + worker suite.
- **M2 (Portal visible):** A3 staging. Gate: owner visual review; a11y floor; no auth bypasses.
- **M3 (Sellable):** A4 + M2. Gate: owner completes a test purchase end-to-end.
- **B1 done:** `packages/ir` green. **B2 done:** emitted output compiles. **B3:** owner picks 3 starters → Phase 2.

## Risks (watch, don't guess)

- Portal UI quality — mitigated by review gate; if it looks like a generated template, stop and re-cut.
- Track A auth/PII — jobs on disk contain client repo paths; Phase 2 moves to per-tenant storage + encryption.
- Scope creep into Mode B public launch — B3 is a *spec*; code waits for M3.
