# AGENTS.md — packages/emitter

Repo rules live in `../../AGENTS.md`; this file is the delta.

- IR → complete, compilable Expo Router app tree via `ocex-emit` (`./dist/cli.js`).
- Build/test: `pnpm --filter @oneclick/emitter build|test`
- Depends on `packages/ir` + tokens; the emitted tree must pass `ocex verify` clean.
- Deterministic projection, not interpretation — do not add generation heuristics; they break the audit story.
