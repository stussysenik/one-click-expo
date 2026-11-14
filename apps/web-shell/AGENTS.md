# AGENTS.md — apps/web-shell

Repo rules live in `../../AGENTS.md`; this file is the delta.

- The web "before" surface — fixture-web's calm sibling; consumes the 68 emitted `--oce-*` CSS vars.
- Build/dev: `pnpm --filter @oneclick/web-shell build|dev`; token import path matters — check `@import "tokens.css"` one dir level up if vars go missing.
- `dist/` untracked; parity side-by-side with `apps/mobile` is a human/device review, never a claim.
