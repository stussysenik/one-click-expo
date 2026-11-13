# Inventory Audit (scheme: inventory-audit)

Pitch: for warehouse and retail-ops leads who run recurring cycle counts and need variance found early — before the annual write-off, the insurance dispute, or the lender visit.

## Audience and job-to-be-done

Inventory controllers, warehouse managers, and retail area managers at 20–500 person companies with physical stock. The job: execute assigned counts on a phone in the aisle, surface variances immediately, and sign off a defensible count record — without stopping the operation or hiring auditors for a week. B2B internal; not a WMS replacement; not consumer stock tracking.

## Screens

| # | Route | Name | Purpose |
|---|---|---|---|
| 1 | / | Counts | Count sessions assigned to you |
| 2 | /count | Count | Enter counted quantities for one session |
| 3 | /variance | Variance | Discrepancies with sign-off and recount |
| 4 | /history | History | Completed counts and variance trend in words |
| 5 | /settings | Settings | Count reminders and freeze rules |

_Sketches show one representative child per list; real rows bind at build time. The algebra has no `list`/`card` node — rows are stacks._

## IR sketches

### / — Counts
```json
{
  "kind": "screen", "name": "Counts", "route": "/",
  "children": [
    { "kind": "text", "value": "Your counts", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "Aisle 3 — fasteners — due Nov 21", "variant": "body" },
        { "kind": "button", "label": "Start", "intent": "primary", "action": { "type": "navigate", "route": "/count" } }
      ]},
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "Aisle 7 — seasonal — due Nov 25", "variant": "body" },
        { "kind": "button", "label": "Start", "intent": "secondary", "action": { "type": "navigate", "route": "/count" } }
      ]}
    ]},
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Completed", "intent": "secondary", "action": { "type": "navigate", "route": "/history" } },
      { "kind": "button", "label": "Settings", "intent": "secondary", "action": { "type": "navigate", "route": "/settings" } }
    ]}
  ]
}
```

### /count — Count
```json
{
  "kind": "screen", "name": "Count", "route": "/count",
  "children": [
    { "kind": "text", "value": "Aisle 3 — fasteners", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "input", "name": "counted_hex_m8", "label": "M8 hex bolts (book 240)", "type": "number", "required": true },
      { "kind": "input", "name": "counted_washer_m8", "label": "M8 washers (book 510)", "type": "number", "required": true }
    ]},
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Submit count", "intent": "primary", "action": { "type": "submit", "form": "count_form" } },
      { "kind": "button", "label": "Review variance", "intent": "secondary", "action": { "type": "navigate", "route": "/variance" } }
    ]}
  ]
}
```

### /variance — Variance
```json
{
  "kind": "screen", "name": "Variance", "route": "/variance",
  "children": [
    { "kind": "text", "value": "Variance — aisle 3", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "M8 hex bolts — counted 196 — book 240 — -44", "variant": "body" },
      { "kind": "text", "value": "M8 washers — counted 512 — book 510 — +2", "variant": "body" }
    ]},
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Recount", "intent": "secondary", "action": { "type": "navigate", "route": "/count" } },
      { "kind": "button", "label": "Sign off variance", "intent": "primary", "action": { "type": "custom", "id": "signoff_variance" } }
    ]}
  ]
}
```

### /history — History
```json
{
  "kind": "screen", "name": "History", "route": "/history",
  "children": [
    { "kind": "text", "value": "Completed counts", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "Aisle 3 — fasteners — signed — Nov 13 — 1 open variance", "variant": "body" },
      { "kind": "text", "value": "Aisle 5 — packing — signed — Nov 6 — clean", "variant": "body" }
    ]},
    { "kind": "button", "label": "Export count report", "intent": "secondary", "action": { "type": "custom", "id": "export_count_report" } }
  ]
}
```

### /settings — Settings
```json
{
  "kind": "screen", "name": "Settings", "route": "/settings",
  "children": [
    { "kind": "text", "value": "Settings", "variant": "title" },
    { "kind": "button", "label": "Count due reminders", "intent": "secondary", "action": { "type": "custom", "id": "toggle_reminder" } },
    { "kind": "button", "label": "Freeze items after sign-off", "intent": "secondary", "action": { "type": "custom", "id": "toggle_freeze" } }
  ]
}
```

## a11y floor (app-wide)

- Tap targets ≥ 48dp: emitted buttons/inputs carry `minHeight: 48`; `Start` per count row is the tap target; number keyboard (`type: "number"`) is correct for counted quantities.
- Screen-reader labels bind the primary controls: `Start` (per session), `Submit count`, `Recount`, `Sign off variance`, `Export count report`, plus inputs `M8 hex bolts (book 240) (required)` and `M8 washers (book 510) (required)` — book quantity is in the label so the counter hears the expectation without looking.
- Contrast: ink.900/base (19.2:1), ink.600/base (10.7:1), primary surface.base/brand.500 (5.3:1), secondary ink.600/surface.alt (9.9:1). ink.400 unused.
- Dynamic Type: variance lines with signed deltas wrap; `-44` never detaches from its item.
- Reduced motion: zero emitted animation.

## Risky screens

/variance is the money screen — it is where shrinkage gets a name. `Sign off variance` (`custom`, `id: signoff_variance`) must write an immutable record with actor, timestamps, both quantities, and the book value; once signed, `toggle_freeze` is server-enforced — the client must not offer an edit path. `Recount` navigates back to /count; a recount re-opens the same session, never creates a shadow record. No destructive intent anywhere; the audit trail is append-only by design.

## Token discipline

Spacing: gaps 2 for count rows and variance lines, 3 for the decision cluster, 4 screen rhythm (shell padding 6). ColorRefs: ink.900 body, ink.600 book-vs-counted meta lines, surface.base screen, surface.alt secondary buttons, brand.500 `Start` / `Submit count` / `Sign off variance`. Raw hex forbidden (E_COLOR_UNTOKENED); all colors resolve through `packages/design-tokens`. Variances are words and numbers, never color-coded.

## Why this one sells

Cycle counts done on paper fail silently: the sheet is signed, the variance is transcribed wrong, and the write-off lands in Q4 where nobody expects it. This template makes the count a live record — deltas computed on screen, sign-off explicit, and every variance attributed to a person and a moment. The paid outcome is error avoidance on inventory value, insurance-grade evidence for the annual count, and shrink discovered weeks after the event instead of years.

## Open questions for the owner

- Barcode/camera scanning in Phase 2 as a native module, or is typed entry the supported path?
- WMS of record (NetSuite, Dynamics, Katana): read book quantities in, write variances out — or standalone until v2?
- Is the signed variance record the legal inventory record, and who may unfreeze it?
