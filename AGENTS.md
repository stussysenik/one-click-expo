# AGENTS.md — how agents operate this repo
> Governance: project deltas from the global bases (`~/Desktop/opencode-setup/AGENTS.md` for OpenCode, `~/Desktop/claude-md/CLAUDE.md` for Claude Code); this file wins on conflict. This file is a design decision — propose, quote the diff, wait for yes, then edit.


## The one rule that outranks all others

**Never mark an artifact `verified` while a severity-E diagnostic exists, and never "fix" a fidelity issue by silently changing the design.** Escalate instead. Escalation is a valid, terminal, honest outcome — `verified` is not yours to declare, it is the verifier's.

## Decision protocol (owner's mode)

- Multi-part asks are a queue, never a batch. Enumerate the full queue once up front, then ask one decision at a time, in order.
- Each decision is a short numbered list of concrete options with my pick marked inline; no multiple-choice forms; each closed by your yes/no.
- Nothing for a decision gets built before its yes. A no shrinks scope; approval never carries to the next decision.
- When you ask to overwrite an AGENTS.md, I propose the full change as a quoted diff and wait for the yes — I never edit first.

## Commands

```bash
pnpm install           # pnpm workspaces (pnpm-workspace.yaml), hoisted linker
pnpm build             # tokens → pipeline → web apps (turbo)
pnpm test              # node:test suites (turbo)
pnpm typecheck         # all workspaces (turbo)
pnpm lint              # biome lint gate — errors only
pnpm ocex <cmd> --project apps/fixture-web
                       # analyze | extract-tokens | plan | transform | verify | heal
                       # run | status | report | rearm <file> | init
                       # add --json for machine-readable output
                       # no `--` separator under pnpm
```

## Agent contract (AX)

- **`--json` everywhere.** `ocex verify --json`, `ocex run --json`, `ocex status --json` emit structured diagnostics with stable codes. Parse those; do not scrape human output.
- **Diagnostic codes are the API.** `E_DOM_REMNANT`, `E_WEBONLY_IMPORT`, `E_OFFGRID_PX`, `E_COLOR_UNTOKENED`, `E_WEB_API`, `W_CLASS_UNMAPPED`, `W_TACHYONS_CLASS`, `W_ASSET_MANUAL`, `E_STAGE_FAILED`. Codes never change meaning; add new ones instead.
- **The ledger is shared memory.** `.ocex/ledger.json` records per-file state (`pending→analyzed→planned→transformed→verified|healed|escalated`). After interruption, re-run `ocex run` — it is idempotent per run. History survives in `notes`.
- **Rearming is a human act.** `ocex rearm <file>` moves an escalated artifact back to `analyzed` *after a root-cause fix*. Do not rearm without fixing the cause.
- **Fix the root, not the symptom.** Off-grid spacing → change the token or the design, never the number to make the gate green.
- **Run the gates before claiming done:** `npm run build && npm test && npm run typecheck`, then `ocex run --project apps/fixture-web`. `exit 1` there is expected — verify the report lists exactly the intended escalations.

## Layout & generated files

- `apps/mobile/src/theme/tokens.native.ts` — GENERATED (`npm run tokens`). Do not hand-edit.
- `apps/*/.ocex/` — GENERATED. Do not commit; regenerate with `npm run demo`.
- `packages/design-tokens/dist/` — GENERATED.
- Decision records: `docs/decisions.md` (append-only). Task ledger: `tasks/todo.md`.

## Troubleshooting patterns

- **"Cannot find module" after fresh clone** → `npm install && npm run build` (workspaces link via hoisting).
- **Gate fails on a new screen** → read `.ocex/audit-report.md` §3/§4; fix the *cause*; re-run.
- **Escalated artifact** → read its `notes`; each line is a concrete human action. REA is not wired in (no tokens burned); if you ever add it, it goes behind an explicit unparsable-artifact trigger and returns evidence to the Planner, never code to the Transformer.
- **Token change** → edit `packages/design-tokens/tokens/tokens.json` only, then `npm run tokens` and re-verify both apps.
