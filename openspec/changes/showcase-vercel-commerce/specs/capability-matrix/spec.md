# Spec Delta

## Purpose

Determines, for any target web app, exactly which capabilities can ship as native Expo code, which need DOM quarantine, and which block — deterministically, with named reasons, as part of the audit report every client receives.

## ADDED Requirements

### Requirement: Per-route verdict
The audit SHALL classify every route in the target app with exactly one verdict: NATIVE, DOM-QUARANTINE, or BLOCKED, with a named reason and the diagnostic code(s) that produced it.

#### Scenario: Native-eligible route
- **WHEN** a route uses only client-side state, design tokens, and platform-agnostic components
- **THEN** the route receives NATIVE with zero blocking diagnostics listed

#### Scenario: Route with browser-only dependency
- **WHEN** a route imports a browser-only API (e.g. localStorage, raw canvas, document.*) with no native recipe attached
- **THEN** the route receives DOM-QUARANTINE or BLOCKED with the offending import named and its diagnostic code (e.g. `E_WEB_API`) cited

### Requirement: Per-capability verdict
The audit SHALL classify each detected product capability (storage, auth, camera, payments, media, realtime, SSR-only) independently of routes, with verdict NATIVE, RECIPE, DOM-QUARANTINE, or BLOCKED plus a required action.

#### Scenario: Storage seam detected
- **WHEN** analysis finds `localStorage` usage behind an interface
- **THEN** the capability matrix lists STORE with verdict RECIPE and action naming the secure-store replacement path

#### Scenario: Payments blocked
- **WHEN** analysis finds a web-payment provider SDK with no native purchase alternative shipped in the app
- **THEN** the capability entry is BLOCKED with the required action noting the separate-quote rearchitecture; the migration is not quoted over it

### Requirement: Escalation integrity
The matrix SHALL never convert a BLOCKED or severity-E finding into a NATIVE verdict without a recorded human decision in the ledger.

#### Scenario: Attempt to silently pass
- **WHEN** a route is BLOCKED and no human rearm decision exists for any of its diagnostics
- **THEN** the audit report marks the route BLOCKED and the overall gate stays red; no tool invocation may override this

### Requirement: Machine-and-human readable output
The matrix SHALL be emitted both as structured data (consumed by report generation) and as a human-readable section in the audit report, with identical verdicts and codes in both.

#### Scenario: Dual-format consistency
- **WHEN** the audit report is generated
- **THEN** every verdict, code, and file path in the human-readable matrix matches the structured output exactly, verifiable by round-trip check
