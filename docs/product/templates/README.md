# Template gallery — B3 specs

Phase 1 B3 is **spec-only**: ten token-driven starter templates, one markdown each, written against the closed IR in `packages/ir` (types.ts / schema.ts) and the emitter's actual output (emit.ts). **The owner picks the final 3 to build in Phase 2.** Nothing in this directory is code; nothing here is `verified`; raw hex and implementation details are deliberately out of scope. Every sketch is a closed-IR fragment: one representative child per list, everything else binds at build time.

Naming convention: the kebab-case slug is the Expo URL scheme (`app.json` / `ocex` project slug); the human app name lives in the spec header next to it. Example: `invoice-approvals.md` → scheme `invoice-approvals`, app name "Invoice Approvals".

## Index

| Slug | Pitch (one line) | Screens | Primary buyer | Why it sells |
|---|---|---|---|---|
| [habit](habit.md) | Recurring team routines, done and provable | 6 | Ops / shift lead | Audit-ready routine record; error avoidance |
| [field-service](field-service.md) | Dispatch, on-site notes, door-signoff | 5 | Field-service owner, 5–50 techs | Signed work order gates invoicing; disputes drop |
| [internal-crm](internal-crm.md) | Spreadsheet CRM replacement for small teams | 5 | Head of ops / founder, 10–80 seats | Renewals stop falling through; onboarding in minutes |
| [fitness](fitness.md) | Corporate wellness challenge with HR reporting | 5 | HR / wellness lead | Benefits-renewal participation proof |
| [reading-list](reading-list.md) | Company reading program with tracked completion | 5 | Enablement / L&D lead | Ramp-time evidence; IP survives attrition |
| [invoice-approvals](invoice-approvals.md) | 30-second phone approval with policy context | 5 | AP manager / finance ops | Decisions with an audit trail; discounts captured |
| [compliance-checklist](compliance-checklist.md) | On-floor control checks with signed evidence | 5 | QA / compliance manager | Audit-ready proof; regulator-grade records |
| [shift-handoff](shift-handoff.md) | Handoff notes with mandatory acknowledged receipt | 5 | Plant / ward / front-desk manager | Near-miss liability ends; defensible records |
| [expense-triage](expense-triage.md) | Approve / flag / reject with policy on screen | 5 | Finance-ops manager | Spend leakage caught before reimbursement |
| [inventory-audit](inventory-audit.md) | Aisle cycle counts with signed variance | 5 | Inventory controller / warehouse manager | Shrink found early; insurance-grade count file |

## What every template shares (and why)

- **Closed algebra only.** Nodes: `screen`, `stack`, `text`, `button`, `image`, `input`. There is **no `list` or `card` node** — repeating rows are `stack` trees. Actions are only `navigate`, `submit`, `custom`. No exceptions anywhere in these specs.
- **Static IR routes.** The IR v1 route pattern (`^/([a-z0-9-]+(/[a-z0-9-]+)*)?$`, schema.ts) rejects Expo Router dynamic segments, so every route in these specs is static and lowercase. Where a template wants a detail screen (`/invoice`, `/contact`, `/item`), it uses a concrete static route and `navigate` targets that match. If the owner wants true `[id]` parameterized routes represented in the IR, that is an IR change (owner decision), not a spec edit.
- **`image` is local-asset only** (`asset:<name>.<png|jpg|webp>`, `alt` required by the contract). User-captured photos (field-service job sites, expense receipts, defect evidence) are **not** representable as IR nodes; each spec that needs them uses a `custom` action (e.g. `add_photo`) wired to native capture in Phase 2.
- **Emitter behavior assumed, not re-specified.** The emitted screen shell is `padding: spacing["6"]`, `gap: spacing["4"]`, `backgroundColor: surface.base`; buttons and inputs carry `minHeight: 48` (the 48dp floor is compiled, not remembered); primary button = brand.500 on surface.base, secondary = surface.alt on ink.600, destructive = status.danger on surface.base; variant → size map title→xl/700, body→base/400, caption→xs/400, label→sm/600.
- **ColorRefs only.** Groups limited to `brand` (500/600/700), `ink` (400/600/900), `surface` (base/alt), `status` (success/warning/danger). Raw hex is forbidden — **E_COLOR_UNTOKENED**. Measured against `packages/design-tokens/tokens/tokens.json`: ink.900/base 19.2:1, ink.600/base 10.7:1, ink.600/alt 9.9:1, brand.500/base 5.3:1, brand.600/base 6.6:1, brand.700/base 8.2:1, surface.base/brand.500 5.3:1, surface.base/status.danger 4.8:1, status.warning/base 5.2:1, status.danger/base 4.8:1. Two refs fail normal text: **ink.400 (3.5:1)** and **status.success (3.4:1)** — specs use them for icons, oversized text (≥3:1), or non-text affordances only; captions use ink.600.
- **Dynamic Type & reduced motion.** Emitted `Text` keeps RN defaults (allowFontScaling); stacks wrap, controls hold `minHeight: 48`. The emitter ships zero animation; `tokens.motion.reducedMotion` = 0, and any motion added later must pin duration 0 under reduced motion.
- **Spacing** steps from the SSOT union only: `0,1,2,3,4,5,6,8,10,12,16,20,24` (×4px). Screen-internal steps in these specs: 2 (rows), 3 (clusters), 4 (screen rhythm); shell padding 6 is the emitter's, not the spec's.

## How to read a spec

Each file: title + pitch → audience/JTBD → 4–7 screens (route, PascalCase name, one-line purpose) → one closed-IR sketch per screen (≤ ~25 lines, valid against types.ts enums) → a11y floor (48dp, named SR labels, contrast by token ref, Dynamic Type, reduced motion) → risky-screen a11y where applicable → token discipline (exact steps + ColorRefs) → why it sells → 1–3 open questions only the owner can answer.

## Status and next step

- B3 deliverable is these 11 files only; no implementation exists.
- `ocex run` is not in play here — B3 gates on owner review, not the verifier.
- Owner picks the 3 to build → Phase 2 scopes handlers (`submit`/`custom` wiring), native modules (camera), and any IR changes (`[id]` routes) as separate decisions.
