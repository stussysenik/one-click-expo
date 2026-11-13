# Proposal

## Why

OneClick Expo has a tested migration engine and zero believable proof for a skeptical buyer. We need a public, reproducible showcase — a real open-source web app migrated to Expo through our own gates — plus the diagnostic artifact (capability matrix) that turns "trust us" into "here is exactly what migrates and why," so the audit service has something concrete to sell and demos close.

## What Changes

- Fork `vercel/commerce` (MIT) as the showcase web app ("before" side), pinned to a commit, at `showcase/web`.
- Extend `analyze` to emit a **capability matrix**: per-route and per-capability verdicts (NATIVE / DOM-QUARANTINE / BLOCKED) with reasons and required actions. **BREAKING (internal):** `--host` manifest gains an optional `matrix` section; existing behavior unchanged without it.
- Add a **receipt PDF generator** (`ocex report --pdf`) rendering the audit report *only* from real pipeline output data — never hand-typed numbers.
- Migrate the showcase's core storefront journey (catalog grid → product detail → cart → checkout states) into Expo as `showcase/native`, run through `ocex run`, with all escalations resolved by human decision, none by silent edit.
- Wire an EAS `preview` profile for the native app and document the side-by-side parity proof (web URL vs device build, same token SSOT).

## Capabilities

### New Capabilities
- `capability-matrix`: automated per-route, per-capability migration diagnosis — what can be native, what needs quarantine, what blocks — emitted as part of the audit report.
- `receipt-pdf`: deterministic, print-ready PDF rendering of an audit report sourced exclusively from pipeline output.

### Modified Capabilities
- None (no existing specs).

## Impact

- `packages/pipeline` (`analyze`, `report`), CLI (`ocex`), `apps/` and new `showcase/` workspace layout, `openspec/` itself, CI (`.github/workflows`), `docs/decisions.md` (DR-25 recorded separately), root `package.json` workspaces.
- Forked third-party code stays MIT with upstream attribution; no changes to upstream.
- Requires Expo/EAS account for the device build step (user-provided credentials only at that step).
