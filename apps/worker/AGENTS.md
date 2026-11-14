# AGENTS.md — apps/worker

Repo rules live in `../../AGENTS.md`; this file is the delta.

- Crash-resumable file-queue worker for the audit pipeline; the filesystem IS the queue, the ledger is the recovery state. No external services.
- Run/test: `pnpm --filter @oneclick/worker start|test`
- Job dirs under `.ocex/` are generated, untracked; a kill -9 followed by reap + rerun must converge (tested).
- Worker bugs are pipeline bugs — fix at the seam, not by hand-editing `.ocex/jobs/*.json`.
