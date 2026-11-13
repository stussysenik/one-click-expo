# Habit (scheme: habit)

Pitch: for front-line ops leads who need recurring team routines (safety walks, closing duties, stand-ups) completed on time and provable, without paper sign-off sheets.

## Audience and job-to-be-done

Shift leads and ops managers at 20–200 person companies, typically plant, warehouse, kitchen, or branch settings. The job: run daily recurring routines with a visible chain of completion, escalate misses, and produce a record on demand — replacing the clipboard in the break room and the spreadsheet nobody updates. B2B internal tool; not a consumer streak app.

## Screens

| # | Route | Name | Purpose |
|---|---|---|---|
| 1 | / | Overview | This week at a glance; jump into today, team, history |
| 2 | /today | Today | Check off today's routines |
| 3 | /new | NewRoutine | Create a routine |
| 4 | /history | History | Eight weeks of completion roll-up |
| 5 | /team | Team | Per-person roll-up for the lead |
| 6 | /settings | Settings | Reminders and quiet mode |

_Sketches show one representative child per list; real rows bind at build time. The algebra has no `list`/`card` node — rows are stacks._

## IR sketches

### / — Overview
```json
{
  "kind": "screen", "name": "Overview", "route": "/",
  "children": [
    { "kind": "text", "value": "This week", "variant": "title" },
    { "kind": "text", "value": "4 of 6 routines complete", "variant": "body", "color": { "group": "ink", "shade": "600" } },
    { "kind": "stack", "direction": "vertical", "gap": "3", "children": [
      { "kind": "button", "label": "Today's routines", "intent": "primary", "action": { "type": "navigate", "route": "/today" } },
      { "kind": "button", "label": "Team roll-up", "intent": "secondary", "action": { "type": "navigate", "route": "/team" } },
      { "kind": "button", "label": "History", "intent": "secondary", "action": { "type": "navigate", "route": "/history" } },
      { "kind": "button", "label": "Settings", "intent": "secondary", "action": { "type": "navigate", "route": "/settings" } }
    ]}
  ]
}
```

### /today — Today
```json
{
  "kind": "screen", "name": "Today", "route": "/today",
  "children": [
    { "kind": "text", "value": "Today", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "Safety walk-through", "variant": "body" },
        { "kind": "button", "label": "Done", "intent": "primary", "action": { "type": "custom", "id": "mark_routine" } }
      ]},
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "Closing checklist", "variant": "body" },
        { "kind": "button", "label": "Done", "intent": "primary", "action": { "type": "custom", "id": "mark_routine" } }
      ]}
    ]},
    { "kind": "button", "label": "New routine", "intent": "secondary", "action": { "type": "navigate", "route": "/new" } }
  ]
}
```

### /new — NewRoutine
```json
{
  "kind": "screen", "name": "NewRoutine", "route": "/new",
  "children": [
    { "kind": "text", "value": "New routine", "variant": "title" },
    { "kind": "input", "name": "routine_name", "label": "Routine name", "type": "text", "required": true },
    { "kind": "input", "name": "target_days", "label": "Days per week", "type": "number", "required": true },
    { "kind": "button", "label": "Save routine", "intent": "primary", "action": { "type": "submit", "form": "new_routine" } }
  ]
}
```

### /history — History
```json
{
  "kind": "screen", "name": "History", "route": "/history",
  "children": [
    { "kind": "text", "value": "History", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "Week of Nov 9 — 6 of 6", "variant": "body" },
      { "kind": "text", "value": "Week of Nov 2 — 5 of 6", "variant": "body" },
      { "kind": "text", "value": "Week of Oct 26 — 6 of 6", "variant": "body" }
    ]},
    { "kind": "button", "label": "Back to overview", "intent": "secondary", "action": { "type": "navigate", "route": "/" } }
  ]
}
```

### /team — Team
```json
{
  "kind": "screen", "name": "Team", "route": "/team",
  "children": [
    { "kind": "text", "value": "Team this week", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "M. Alvarez — 6 of 6", "variant": "body" },
      { "kind": "text", "value": "J. Okafor — 4 of 6", "variant": "body" }
    ]},
    { "kind": "text", "value": "Leads see counts only, never notes.", "variant": "caption", "color": { "group": "ink", "shade": "600" } }
  ]
}
```

### /settings — Settings
```json
{
  "kind": "screen", "name": "Settings", "route": "/settings",
  "children": [
    { "kind": "text", "value": "Settings", "variant": "title" },
    { "kind": "button", "label": "Morning reminder", "intent": "secondary", "action": { "type": "custom", "id": "toggle_reminder" } },
    { "kind": "button", "label": "Quiet mode after hours", "intent": "secondary", "action": { "type": "custom", "id": "toggle_quiet" } }
  ]
}
```

## a11y floor (app-wide)

- Tap targets ≥ 48dp: emitted `Pressable` and `TextInput` carry `minHeight: 48`; the Done button per row keeps the floor without extra tokens. No interactive element smaller than 48dp ships.
- Screen-reader labels bind the primary controls: `Done` (per routine row), `Save routine`, `Morning reminder`, `Quiet mode after hours`, plus input labels `Routine name (required)` and `Days per week (required)` — the emitter suffixes ` (required)` from the `required` flag.
- Contrast: body text ink.900 on surface.base (19.2:1), secondary text ink.600 on base (10.7:1) and captions ink.600 on alt (9.9:1), primary button surface.base on brand.500 (5.3:1), secondary button ink.600 on surface.alt (9.9:1). ink.400 (3.5:1) is not used for text.
- Dynamic Type: RN `Text` scales with the system setting by default; rows wrap, nothing clips. variant xs is 12px — reserve it for nothing; captions stay at variant caption with ink.600.
- Reduced motion: the emitter produces zero animation; any future motion must honor `tokens.motion.reducedMotion` (duration 0).

## Risky screens

None destructive. The closest call is /team: per-person completion is semi-sensitive inside a crew — reads as counts only, never routine contents; that boundary is a product rule, not a UI hint.

## Token discipline

Spacing: stack gaps 2/3 for rows, 4 screen rhythm (emitter shell padding 6), no step above 6 inside content. ColorRefs: ink.900 (default body), ink.600 (secondary/caption), surface.base (screen), surface.alt (row fill via secondary buttons), brand.500 (primary actions only). Raw hex is forbidden (E_COLOR_UNTOKENED); every color above resolves through `packages/design-tokens`.

## Why this one sells

Routine misses are what an insurer, auditor, or landlord asks about after an incident. This template gives a lead a dated, per-person record of recurring controls with near-zero training, and gives the business an evidence trail it currently maintains on a clipboard that gets photocopied, lost, or backfilled. The paid outcome is error avoidance and audit readiness — fewer missed walks, no reconstruction after the fact — not engagement metrics.

## Open questions for the owner

- Solo-team scope in v1, or is manager roll-up (/team) table stakes for the sale?
- Reminders: local notifications only, or server-push at shift change with delivery receipts?
- Which three routine packs ship in-box (safety, closing, quality)?
