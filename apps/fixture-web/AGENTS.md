# AGENTS.md — apps/fixture-web

Repo rules live in `../../AGENTS.md`; this file is the delta.

- Vite fixture the deterministic gate probes: react-router dep, `localStorage` seam, `p-[13px]` — all intentional.
- Do not fix or delete the violations to make the gate green; the escalations ARE the fixture's output.
- Build/typecheck: `pnpm --filter @oneclick/fixture-web build|typecheck`
- Any change to the fixture's violations is a design decision — propose, rearm, and watch the gate move; never edit silently.
