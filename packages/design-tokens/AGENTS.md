# AGENTS.md — packages/design-tokens

Repo rules live in `../../AGENTS.md`; this file is the delta.

- Owns the DTCG token source (`tokens/tokens.json`) and the emitters → web CSS vars + native TS.
- Build/test: `pnpm --filter @oneclick/design-tokens build|test`
- `apps/mobile/src/theme/tokens.native.ts` and `showcase/commerce-native/src/theme/tokens.native.ts` are GENERATED via `pnpm tokens` — never hand-edit.
- `dist/` is generated and untracked; token changes flow tokens.json → `pnpm tokens` → re-verify both apps.
