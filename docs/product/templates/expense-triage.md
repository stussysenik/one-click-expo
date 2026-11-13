# Expense Triage (scheme: expense-triage)

Pitch: for finance-ops managers who adjudicate a team's expenses before reimbursement — approve, flag, or reject with policy in view, in under a minute per item.

## Audience and job-to-be-done

Finance operations or department managers at 30–300 person companies fielding steady expense volume. The job: clear the triage queue daily with policy applied consistently, catch violations before money moves, and leave a decision trail for the annual spend review. B2B internal; not a corporate card; not an AP automation suite.

## Screens

| # | Route | Name | Purpose |
|---|---|---|---|
| 1 | / | Queue | Pending expense items, oldest first |
| 2 | /expense | Expense | One item with policy context; decide it |
| 3 | /policy | Policy | Spending policy, displayed verbatim |
| 4 | /history | History | Decided items with outcome and actor |
| 5 | /settings | Settings | Queue digest and escalation defaults |

_Sketches show one representative child per list; real rows bind at build time. The algebra has no `list`/`card` node — rows are stacks._

## IR sketches

### / — Queue
```json
{
  "kind": "screen", "name": "Queue", "route": "/",
  "children": [
    { "kind": "text", "value": "Awaiting triage", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "E-3091 — T. Alvarez — client dinner 240.00", "variant": "body" },
        { "kind": "button", "label": "Review", "intent": "primary", "action": { "type": "navigate", "route": "/expense" } }
      ]},
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "E-3090 — S. Vidal — lounge chair 1,180.00", "variant": "body" },
        { "kind": "button", "label": "Review", "intent": "primary", "action": { "type": "navigate", "route": "/expense" } }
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

### /expense — Expense
```json
{
  "kind": "screen", "name": "Expense", "route": "/expense",
  "children": [
    { "kind": "text", "value": "E-3090 — S. Vidal", "variant": "title" },
    { "kind": "text", "value": "1,180.00 · home-office furniture · policy cap 500.00 · submitted Nov 10", "variant": "body", "color": { "group": "ink", "shade": "600" } },
    { "kind": "input", "name": "decision_note", "label": "Note (required to reject or flag)", "type": "text" },
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Approve", "intent": "primary", "action": { "type": "custom", "id": "approve_expense" } },
      { "kind": "button", "label": "Flag", "intent": "secondary", "action": { "type": "custom", "id": "flag_expense" } },
      { "kind": "button", "label": "Reject", "intent": "destructive", "action": { "type": "custom", "id": "confirm_reject" } }
    ]}
  ]
}
```

### /policy — Policy
```json
{
  "kind": "screen", "name": "Policy", "route": "/policy",
  "children": [
    { "kind": "text", "value": "Spending policy", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "Client meals — reasonable, itemized", "variant": "body" },
      { "kind": "text", "value": "Home-office cap — 500.00 per item", "variant": "body" },
      { "kind": "text", "value": "Alcohol — never reimbursable", "variant": "body" }
    ]},
    { "kind": "text", "value": "Displayed verbatim from policy v4.1, signed Mar 2026.", "variant": "caption", "color": { "group": "ink", "shade": "600" } }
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
      { "kind": "text", "value": "E-3088 — approved — A. Rahman — Nov 11", "variant": "body" },
      { "kind": "text", "value": "E-3084 — flagged — A. Rahman — Nov 8", "variant": "body" },
      { "kind": "text", "value": "E-3081 — rejected — M. Chen — Nov 6", "variant": "body" }
    ]},
    { "kind": "button", "label": "Export decisions", "intent": "secondary", "action": { "type": "custom", "id": "export_decisions" } }
  ]
}
```

### /settings — Settings
```json
{
  "kind": "screen", "name": "Settings", "route": "/settings",
  "children": [
    { "kind": "text", "value": "Settings", "variant": "title" },
    { "kind": "button", "label": "Daily triage digest", "intent": "secondary", "action": { "type": "custom", "id": "toggle_digest" } },
    { "kind": "button", "label": "Auto-escalate over 2,000 to CFO", "intent": "secondary", "action": { "type": "custom", "id": "toggle_escalation" } }
  ]
}
```

## a11y floor (app-wide)

- Tap targets ≥ 48dp: emitted buttons/inputs carry `minHeight: 48`; `Review` per queue row is the tap target.
- Screen-reader labels bind the primary controls: `Approve`, `Flag`, `Reject`, `Review` (per item), `Export decisions`, plus input `Note (required to reject or flag)`.
- Contrast: ink.900/base (19.2:1), ink.600/base (10.7:1), primary surface.base/brand.500 (5.3:1), destructive surface.base/status.danger (4.8:1), secondary ink.600/surface.alt (9.9:1). ink.400 unused.
- Dynamic Type: amounts, caps, and policy lines wrap; the decision cluster stays legible at 200%.
- Reduced motion: zero emitted animation.

## Risky screens

/expense decides money before it moves. `Reject` is `intent: "destructive"` and fires `confirm_reject` — never an instant rejection; the handler requires the note and a typed confirmation echoing the item id. `Flag` is `secondary` by design (it is routing, not a verdict). Approve over the CFO-escalation threshold must not settle — `toggle_escalation` only arms the route; the server decides. /policy is read-only text; the app must never let an edit happen on device.

## Token discipline

Spacing: gaps 2 for queue rows and policy lines, 3 for the decision cluster, 4 screen rhythm (shell padding 6). ColorRefs: ink.900 body, ink.600 item meta and policy caption, surface.base screen, surface.alt secondary buttons, brand.500 `Approve`, status.danger `Reject` only. Raw hex forbidden (E_COLOR_UNTOKENED); all colors resolve through `packages/design-tokens`. `Flag` stays `secondary` — yellow-as-a-button trains people to ignore yellow.

## Why this one sells

Expense leakage is never one invoice; it is fifty items approved in eleven seconds each by a manager who has not read the policy since March. This template puts the policy cap on the same screen as the Approve button and makes the note mandatory on anything other than Approve — the two changes that catch the home-office lounge chair before reimbursement. The paid outcome is error avoidance on spend, an exportable decision trail for the annual review, and FP&A hours back from re-litigating receipts after the fact.

## Open questions for the owner

- Where does the item feed from — card feed (Ramp/Brex/Expensify) in Phase 2, or manual submission only?
- Receipt images: native capture in Phase 2, or is the item-note free text the whole record?
- Is `export_decisions` an auditor-facing artifact, and does it need to match the signed policy version it cites?
