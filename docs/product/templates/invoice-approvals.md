# Invoice Approvals (scheme: invoice-approvals)

Pitch: for AP managers and finance-ops leads who approve invoices against budget and PO, who need the approval to take 30 seconds on a phone and leave an audit trail.

## Audience and job-to-be-done

Finance operations at 50–500 person companies where invoices wait in an inbox and approvals expire in it. The job: see the queue ranked by urgency, decide with policy context on screen, and record who decided what — without granting AP clerks payment authority. B2B internal; not a consumer app; not a full AP automation suite.

## Screens

| # | Route | Name | Purpose |
|---|---|---|---|
| 1 | / | Queue | Pending invoices, oldest first |
| 2 | /invoice | Invoice | One invoice with policy context; approve or reject |
| 3 | /history | History | Decided invoices with outcome and actor |
| 4 | /policy | Policy | Thresholds and two-person rule, displayed verbatim |
| 5 | /settings | Settings | OOO delegation and reminders |

_Sketches show one representative child per list; real rows bind at build time. The algebra has no `list`/`card` node — rows are stacks._

## IR sketches

### / — Queue
```json
{
  "kind": "screen", "name": "Queue", "route": "/",
  "children": [
    { "kind": "text", "value": "Awaiting approval", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "INV-2041 — Maersk Freight — 4,800.00", "variant": "body" },
        { "kind": "button", "label": "Review", "intent": "primary", "action": { "type": "navigate", "route": "/invoice" } }
      ]},
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "INV-2042 — WeWork — 12,150.00", "variant": "body" },
        { "kind": "button", "label": "Review", "intent": "primary", "action": { "type": "navigate", "route": "/invoice" } }
      ]}
    ]},
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Policy", "intent": "secondary", "action": { "type": "navigate", "route": "/policy" } },
      { "kind": "button", "label": "Decided", "intent": "secondary", "action": { "type": "navigate", "route": "/history" } },
      { "kind": "button", "label": "Settings", "intent": "secondary", "action": { "type": "navigate", "route": "/settings" } }
    ]}
  ]
}
```

### /invoice — Invoice
```json
{
  "kind": "screen", "name": "Invoice", "route": "/invoice",
  "children": [
    { "kind": "text", "value": "INV-2041 — Maersk Freight", "variant": "title" },
    { "kind": "text", "value": "4,800.00 · PO-8817 · due Nov 28 · budget: logistics", "variant": "body", "color": { "group": "ink", "shade": "600" } },
    { "kind": "input", "name": "decision_note", "label": "Note (required to reject)", "type": "text" },
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Approve", "intent": "primary", "action": { "type": "custom", "id": "approve_invoice" } },
      { "kind": "button", "label": "Reject", "intent": "destructive", "action": { "type": "custom", "id": "confirm_reject" } }
    ]}
  ]
}
```

### /history — History
```json
{
  "kind": "screen", "name": "History", "route": "/history",
  "children": [
    { "kind": "text", "value": "Decided", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "INV-2038 — approved — A. Rahman — Nov 11", "variant": "body" },
      { "kind": "text", "value": "INV-2035 — rejected — M. Chen — Nov 7", "variant": "body" }
    ]},
    { "kind": "button", "label": "Export decisions", "intent": "secondary", "action": { "type": "custom", "id": "export_decisions" } }
  ]
}
```

### /policy — Policy
```json
{
  "kind": "screen", "name": "Policy", "route": "/policy",
  "children": [
    { "kind": "text", "value": "Approval policy", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "Under 5,000 — one approver", "variant": "body" },
      { "kind": "text", "value": "5,000 and over — two approvers", "variant": "body" },
      { "kind": "text", "value": "No PO — rejected regardless of amount", "variant": "body" }
    ]},
    { "kind": "text", "value": "Displayed verbatim from the signed policy doc, v3.2.", "variant": "caption", "color": { "group": "ink", "shade": "600" } }
  ]
}
```

### /settings — Settings
```json
{
  "kind": "screen", "name": "Settings", "route": "/settings",
  "children": [
    { "kind": "text", "value": "Settings", "variant": "title" },
    { "kind": "button", "label": "Weekly digest of my decisions", "intent": "secondary", "action": { "type": "custom", "id": "toggle_digest" } },
    { "kind": "button", "label": "Delegate while I am away", "intent": "secondary", "action": { "type": "custom", "id": "set_delegation" } }
  ]
}
```

## a11y floor (app-wide)

- Tap targets ≥ 48dp: emitted buttons/inputs carry `minHeight: 48`; `Review` per queue row is the tap target.
- Screen-reader labels bind the primary controls: `Approve`, `Reject`, `Review` (per invoice), `Export decisions`, `Delegate while I am away`, plus input `Note (required to reject)` — required-ness is enforced by the handler, not the flag, since the flag is advisory.
- Contrast: ink.900/base (19.2:1), ink.600/base (10.7:1), primary surface.base/brand.500 (5.3:1), destructive surface.base/status.danger (4.8:1), secondary ink.600/surface.alt (9.9:1). ink.400 unused; status.warning avoided for actions.
- Dynamic Type: amounts and PO numbers wrap; the policy list is vertical stack text and reflows without truncation.
- Reduced motion: zero emitted animation; no badge pulse, ever.

## Risky screens

/invoice is the spend-control screen. `Reject` is `intent: "destructive"` (surface.base on status.danger, 4.8:1) and fires `confirm_reject`, never an immediate rejection — the handler must collect the note and present a typed confirmation with the invoice number before finalizing. `Approve` on a two-person-rule invoice must not finalize on one tap; the second approver sees the same screen with their own `Approve`. The screen itself stays inside the closed algebra; the confirm flow is handler scope, not new IR nodes.

## Token discipline

Spacing: gaps 2 for queue rows and policy lines, 3 for the decision cluster, 4 screen rhythm (shell padding 6). ColorRefs: ink.900 body, ink.600 invoice meta lines and caption, surface.base screen, surface.alt secondary buttons, brand.500 `Approve`, status.danger `Reject` only. Raw hex forbidden (E_COLOR_UNTOKENED); all colors resolve through `packages/design-tokens`. No other status colors in v1.

## Why this one sells

Late invoices cost early-pay discounts and goodwill; loose approvals cost actual money. This template turns invoice adjudication into a 30-second phone decision with the policy visible at the moment of decision and an immutable decision log behind it. The paid outcome is error avoidance (no PO, no pay — enforced in flow, not in email), audit readiness (who approved what, when, against which policy), and finance hours returned from inbox archaeology.

## Open questions for the owner

- Two-person rule enforcement: client-side affordance or server-side invariant? (Client-side is theater.)
- ERP/AP integration (NetSuite, QuickBooks, Tipalti) in Phase 2, or is this a standalone sign-off layer feeding the AP inbox?
- Is the signed policy doc the source of /policy, and who owns its verbatim text?
