# AGENTS.md — packages/ir

Repo rules live in `../../AGENTS.md`; this file is the delta.

- Closed-algebra IR — invalid trees are unrepresentable; every emitted byte is a projection of one document.
- Build/test: `pnpm --filter @oneclick/ir build|test`
- `packages/emitter` consumes this package; coordinate any schema change across both and their tests.
- Deterministic: same document in, byte-identical output out — no heuristics, ever.
