# AGENTS.md — apps/mobile

Repo rules live in `../../AGENTS.md`; this file is the delta.

- Expo showcase app (expo-router); native counterpart of the web showcase.
- Run: `pnpm --filter @oneclick/mobile start`; gate: `pnpm --filter @oneclick/mobile typecheck`
- `src/theme/tokens.native.ts` is GENERATED (`pnpm tokens`) — never hand-edit.
- Web-only escape hatches live in `'use dom'` files (e.g. `app/dom-demo.tsx`) — react-native rules do not apply there; biome.json carries the one override that matters.
