# AGENTS.md — packages/pipeline

Repo rules live in `../../AGENTS.md`; this file is the delta.

- The auditable web→Expo fidelity pipeline: analyze → plan → extract-tokens → transform → verify → heal, with a per-artifact ledger (state machine).
- Build/test: `pnpm --filter @oneclick/pipeline build|test`; root: `pnpm ocex <cmd>` (no `--` separator under pnpm).
- `ocex run --project apps/fixture-web` exits 1 by design — the fixture carries intentional violations; CI asserts exactly the known escalations. Never "fix" them or paper over the gate.
- `.ocex/` output is generated, untracked; report changes must regenerate deterministically.
