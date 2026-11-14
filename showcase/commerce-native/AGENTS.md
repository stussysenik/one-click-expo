# AGENTS.md — showcase/commerce-native

Repo rules live in `../../AGENTS.md`; this file is the delta.

- Native counterpart of the pinned vercel/commerce fork — the migration receipt shown to prospects.
- All catalog/order data is fictional demo data (see `showcase/shared/catalog.json`); checkout is a labeled stub; never present these as a real commerce system.
- `src/theme/tokens.native.ts` is GENERATED (`pnpm tokens`) — never hand-edit.
- Run: `pnpm --filter @oneclick/commerce-native start`; gate: `pnpm --filter @oneclick/commerce-native typecheck`; eas preview builds are owner-triggered.
