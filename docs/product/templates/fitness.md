# Fitness (scheme: fitness)

Pitch: for HR and wellness leads at frontline-heavy employers who want participation in company activity challenges — measured, not hoped for.

## Audience and job-to-be-done

HR/wellness managers at manufacturers, logistics operators, hospital systems, and large retailers running corporate wellness for deskless staff. The job: give a workforce that never sees a laptop an easy daily log and a team-based challenge, then hand HR a participation summary they can take to the benefits renewal. B2B internal; not a consumer tracker and not a medical device.

## Screens

| # | Route | Name | Purpose |
|---|---|---|---|
| 1 | / | Today | Today's challenge and quick log |
| 2 | /log | LogWorkout | Log an activity |
| 3 | /challenges | Challenges | Browse and join active challenges |
| 4 | /leaderboard | Leaderboard | Team ranking for the current challenge |
| 5 | /settings | Settings | Reminders and visibility |

_Sketches show one representative child per list; real rows bind at build time. The algebra has no `list`/`card` node — rows are stacks._

## IR sketches

### / — Today
```json
{
  "kind": "screen", "name": "Today", "route": "/",
  "children": [
    { "kind": "text", "value": "Today", "variant": "title" },
    { "kind": "text", "value": "Fleet Week — 9,240 of 10,000 steps (team)", "variant": "body", "color": { "group": "ink", "shade": "600" } },
    { "kind": "stack", "direction": "vertical", "gap": "3", "children": [
      { "kind": "button", "label": "Log activity", "intent": "primary", "action": { "type": "navigate", "route": "/log" } },
      { "kind": "button", "label": "See challenges", "intent": "secondary", "action": { "type": "navigate", "route": "/challenges" } },
      { "kind": "button", "label": "Leaderboard", "intent": "secondary", "action": { "type": "navigate", "route": "/leaderboard" } },
      { "kind": "button", "label": "Settings", "intent": "secondary", "action": { "type": "navigate", "route": "/settings" } }
    ]}
  ]
}
```

### /log — LogWorkout
```json
{
  "kind": "screen", "name": "LogWorkout", "route": "/log",
  "children": [
    { "kind": "text", "value": "Log activity", "variant": "title" },
    { "kind": "input", "name": "activity_type", "label": "Activity (walk, lift, swim)", "type": "text", "required": true },
    { "kind": "input", "name": "duration_minutes", "label": "Minutes", "type": "number", "required": true },
    { "kind": "button", "label": "Save activity", "intent": "primary", "action": { "type": "submit", "form": "log_activity" } }
  ]
}
```

### /challenges — Challenges
```json
{
  "kind": "screen", "name": "Challenges", "route": "/challenges",
  "children": [
    { "kind": "text", "value": "Challenges", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "Fleet Week — ends Nov 21", "variant": "body" },
        { "kind": "button", "label": "Join", "intent": "primary", "action": { "type": "custom", "id": "join_challenge" } }
      ]},
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "Stair Month — floors climbed", "variant": "body" },
        { "kind": "button", "label": "Join", "intent": "secondary", "action": { "type": "custom", "id": "join_challenge" } }
      ]}
    ]}
  ]
}
```

### /leaderboard — Leaderboard
```json
{
  "kind": "screen", "name": "Leaderboard", "route": "/leaderboard",
  "children": [
    { "kind": "text", "value": "Fleet Week — teams", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "1. North dock — 41,200", "variant": "body" },
      { "kind": "text", "value": "2. West yard — 38,750", "variant": "body" },
      { "kind": "text", "value": "3. Returns — 22,910", "variant": "body" }
    ]},
    { "kind": "text", "value": "Team totals only; individual logs are private.", "variant": "caption", "color": { "group": "ink", "shade": "600" } }
  ]
}
```

### /settings — Settings
```json
{
  "kind": "screen", "name": "Settings", "route": "/settings",
  "children": [
    { "kind": "text", "value": "Settings", "variant": "title" },
    { "kind": "button", "label": "Lunchtime nudge", "intent": "secondary", "action": { "type": "custom", "id": "toggle_reminder" } },
    { "kind": "button", "label": "Hide my name from leaderboard", "intent": "secondary", "action": { "type": "custom", "id": "toggle_private" } }
  ]
}
```

## a11y floor (app-wide)

- Tap targets ≥ 48dp: emitted buttons/inputs carry `minHeight: 48`; `Join` per challenge row is the tap target.
- Screen-reader labels bind the primary controls: `Log activity`, `Save activity`, `Join` (per challenge), `Lunchtime nudge`, `Hide my name from leaderboard`, plus inputs `Activity (walk, lift, swim) (required)` and `Minutes (required)`.
- Contrast: ink.900/base (19.2:1), ink.600/base (10.7:1), primary button surface.base/brand.500 (5.3:1), secondary ink.600/surface.alt (9.9:1). ink.400 unused for text.
- Dynamic Type: numbers-only progress strings scale; the leaderboard wraps without collision because rows are vertical stacks, not tables.
- Reduced motion: zero emitted animation; challenge progress never animates on update.

## Risky screens

None destructive. /leaderboard carries a privacy edge: the caption states individuals are hidden by default; `toggle_private` exists for those who want off the board entirely. That is a product promise, not a style choice.

## Token discipline

Spacing: gaps 2 for challenge/leaderboard rows, 3 for CTA clusters, 4 screen rhythm (shell padding 6). ColorRefs: ink.900 body, ink.600 secondary (progress sums, privacy caption), surface.base screen, surface.alt secondary buttons, brand.500 primary actions only. Raw hex forbidden (E_COLOR_UNTOKENED); all colors resolve through `packages/design-tokens`. No status colors — a warning-colored leaderboard invites HR complaints.

## Why this one sells

Wellness programs for deskless staff fail on measurement: participation lives in a spreadsheet the vendor emails quarterly, and the benefits broker asks for proof nobody has. This template gives the employer a live, per-challenge participation record they own, with team-level competition as the engagement engine. The paid outcome is a benefits renewal packet backed by real numbers and a program that survives the audit committee — not another wellness portal license nobody opens.

## Open questions for the owner

- Logging sources: manual entry only, or Apple/Google Health sync in Phase 2 (needs a native module and a privacy review)?
- Is the participation report an exportable artifact (PDF/CSV) for the benefits broker, and who signs it?
- Team or individual aggregates on the HR dashboard — and does the individual ever leave the device?
