# Capability matrix — operator guide

Stage 1.5 of the OneClick Expo pipeline. Runs right after `analyze` on every `ocex analyze` and `ocex run`; written to `.ocex/matrix.json` and rendered into `.ocex/audit-report.md` §1.5. The client sees exactly this — no more, no less — before any migration quote is binding.

## The verdicts

| Verdict | Meaning | Gate |
|---|---|---|
| `NATIVE` | Nothing in the dependency closure requires a web API | Ships as-is (after transform + verify) |
| `RECIPE` | Mechanical native replacement exists and is proven | Ledger decision required; then migration recipe applies |
| `DOM_QUARANTINE` | Screen can only run inside `'use dom'` | Never faked native; the gate stays red for the screen until a human chooses DOM mode explicitly |
| `BLOCKED` | No provably-safe transform exists (payment SDKs, server-only code) | Migration not quoted over it; rescope the engagement first |

Route verdicts ∈ `NATIVE / DOM_QUARANTINE / BLOCKED`. Capabilities are closed-set: `storage · auth · media · payments · realtime · ssr-only · dangerous-dom`.

The entry file (`src/main.tsx` / `app/_layout.*`) is excluded from product capability verdicts — it is replaced by Expo's entry, not migrated. It appears in notes, never in verdicts.

## The codes

| Code | Level | In matrix | Remediation |
|---|---|---|---|
| `E_WEB_API` | E | storage, auth, dangerous-dom | SecureStore recipe / DOM removal or `'use dom'` quarantine |
| `E_WEBONLY_IMPORT` | E | payments, ssr-only | native IA rearchitecture (IAP/RevenueCat) or client-boundary extraction |
| `E_OFFGRID_PX` | E | (not matrix; transform stage) | human picks on-grid value — never auto-rounded |

Severity-W warnings never gate (DR-16). Severity-E never passes silently (DR-3): a BLOCKED finding with no human decision keeps the gate red forever — that is the feature.

## Reading it — what matters to a client

- **Any BLOCKED capability?** The migration has not been scoped. The audit stands on its own as a deliverable; do not let anyone proceed to implementation.
- **Storage as RECIPE?** Cheap: one interface, two implementations, one hour of testing. Safe to quote.
- **Several DOM_QUARANTINE screens?** Each runs as DOM-mode islands inside native nav — legitimate, but design and perf implications must be signed off in writing.
- **Zero RECIPE/BLOCKED?** Clean bill — quote aggressively.

## Overriding — the human-in-the-loop path

Never override a verdict by editing the output. Overrides exist and are legal, in exactly two moves:

1. **Fix the root cause** (dependency closure changes): extract the client boundary, remove the DOM side-effect, add the SecureStore recipe, quarantine intentionally via `'use dom'`.
2. **Re-arm with a recorded decision**: `npm run ocex -- rearm <file>` after the root-cause fix. The ledger (`.ocex/ledger.json`) records the notes; the audit report re-renders green when — and only when — the gate verifies it.

If a verdict is wrong because the classification is wrong, that is a pipeline bug: file it with the fixture repro, attach `npm test -w packages/pipeline` output, and it gets fixed in the tool, not argued away on the call.

## Local runs

```bash
npm run ocex -- analyze --project apps/fixture-web                          # human output (matrix summary line)
node packages/pipeline/dist/cli.js analyze --project apps/fixture-web --json  # machine JSON (npm banner pollutes stdout — use the node path)
cat apps/fixture-web/.ocex/matrix.json                                      # persisted structured matrix
npm run ocex -- run --project apps/fixture-web              # exits 1 on the fixture — by design; read the report
```
