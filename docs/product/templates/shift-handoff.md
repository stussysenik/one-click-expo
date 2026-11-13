# Shift Handoff (scheme: shift-handoff)

Pitch: for plant, ward, and front-desk managers who need the incoming shift to actually read the outgoing shift's notes — with proof they did.

## Audience and job-to-be-done

Shift supervisors and ward/plant managers in 24/7 operations: manufacturing, logistics, hospitality, clinical units. The job: capture open items at shift change, guarantee the incoming shift saw them, and keep a rolling record of who knew what — without another meeting that could have been text. B2B internal; not consumer messaging; not a full EHR/MES.

## Screens

| # | Route | Name | Purpose |
|---|---|---|---|
| 1 | / | Current | Latest handoff with acknowledge state |
| 2 | /compose | Compose | Write the outgoing handoff |
| 3 | /item | Item | One open item — resolve or escalate |
| 4 | /history | History | Past handoffs with acknowledgment receipts |
| 5 | /settings | Settings | Shifts, reminders, quiet hours |

_Sketches show one representative child per list; real rows bind at build time. The algebra has no `list`/`card` node — rows are stacks._

## IR sketches

### / — Current
```json
{
  "kind": "screen", "name": "Current", "route": "/",
  "children": [
    { "kind": "text", "value": "Shift handoff — nights", "variant": "title" },
    { "kind": "text", "value": "3 open items · posted by R. Iyer, 22:05", "variant": "body", "color": { "group": "ink", "shade": "600" } },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "Forklift #4 hydraulic leak — tagged out", "variant": "body" },
        { "kind": "button", "label": "Open", "intent": "secondary", "action": { "type": "navigate", "route": "/item" } }
      ]}
    ]},
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Compose handoff", "intent": "secondary", "action": { "type": "navigate", "route": "/compose" } },
      { "kind": "button", "label": "History", "intent": "secondary", "action": { "type": "navigate", "route": "/history" } },
      { "kind": "button", "label": "Settings", "intent": "secondary", "action": { "type": "navigate", "route": "/settings" } }
    ]},
    { "kind": "button", "label": "Acknowledge handoff", "intent": "primary", "action": { "type": "custom", "id": "acknowledge_handoff" } }
  ]
}
```

### /compose — Compose
```json
{
  "kind": "screen", "name": "Compose", "route": "/compose",
  "children": [
    { "kind": "text", "value": "Compose handoff", "variant": "title" },
    { "kind": "input", "name": "shift_summary", "label": "What the next shift needs to know", "type": "text", "required": true },
    { "kind": "input", "name": "open_items", "label": "Open items (one per line)", "type": "text", "required": true },
    { "kind": "button", "label": "Post handoff", "intent": "primary", "action": { "type": "submit", "form": "compose_handoff" } }
  ]
}
```

### /item — Item
```json
{
  "kind": "screen", "name": "Item", "route": "/item",
  "children": [
    { "kind": "text", "value": "Forklift #4 — hydraulic leak", "variant": "title" },
    { "kind": "text", "value": "Tagged out 04:10. Maintenance ETA Tuesday 08:00. Do not clear the tag.", "variant": "body", "color": { "group": "ink", "shade": "900" } },
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Resolve", "intent": "primary", "action": { "type": "custom", "id": "resolve_item" } },
      { "kind": "button", "label": "Escalate", "intent": "secondary", "action": { "type": "custom", "id": "escalate_item" } }
    ]}
  ]
}
```

### /history — History
```json
{
  "kind": "screen", "name": "History", "route": "/history",
  "children": [
    { "kind": "text", "value": "Past handoffs", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "Nights Nov 12 — posted R. Iyer — acked D. Osei 06:31", "variant": "body" },
      { "kind": "text", "value": "Days Nov 12 — posted M. Chen — acked S. Vidal 18:02", "variant": "body" }
    ]},
    { "kind": "button", "label": "Back to current", "intent": "secondary", "action": { "type": "navigate", "route": "/" } }
  ]
}
```

### /settings — Settings
```json
{
  "kind": "screen", "name": "Settings", "route": "/settings",
  "children": [
    { "kind": "text", "value": "Settings", "variant": "title" },
    { "kind": "button", "label": "Shift-change reminder", "intent": "secondary", "action": { "type": "custom", "id": "toggle_reminder" } },
    { "kind": "button", "label": "Require acknowledge before close", "intent": "secondary", "action": { "type": "custom", "id": "toggle_require_ack" } }
  ]
}
```

## a11y floor (app-wide)

- Tap targets ≥ 48dp: emitted buttons/inputs carry `minHeight: 48`; `Acknowledge handoff` is a full-width primary — high-stakes, one-hand, at 6 a.m.
- Screen-reader labels bind the primary controls: `Acknowledge handoff`, `Post handoff`, `Resolve`, `Escalate`, `Open` (per item), plus inputs `What the next shift needs to know (required)` and `Open items (one per line) (required)`.
- Contrast: ink.900/base (19.2:1), ink.600/base (10.7:1) and ink.600/alt (9.9:1), primary surface.base/brand.500 (5.3:1), secondary ink.600/surface.alt (9.9:1). ink.400 unused.
- Dynamic Type: item bodies are long-form; stacks wrap; nothing truncates — a truncated safety note is a defect, not an aesthetic.
- Reduced motion: zero emitted animation; acknowledgment state changes are instant.

## Risky screens

/ is the accountability screen. `Acknowledge handoff` (`custom`, `id: acknowledge_handoff`) must record actor, timestamp, and handoff id server-side; a handler that silently fails is worse than none. `Resolve` on /item closes an open safety item — it must confirm the item id, and closed items stay in /history verbatim, never deleted. No destructive-intent buttons here by design: the data loss path is in the backend, and the UI must not offer an easier way to lose a record.

## Token discipline

Spacing: gaps 2 for item rows and history lines, 3 for action clusters, 4 screen rhythm (shell padding 6). ColorRefs: ink.900 body and item bodies, ink.600 meta lines (poster, timestamp, ack receipt), surface.base screen, surface.alt secondary buttons, brand.500 acknowledgment/post CTAs. Raw hex forbidden (E_COLOR_UNTOKENED); all colors resolve through `packages/design-tokens`. No status colors in v1 — receipt state is words, not color.

## Why this one sells

Every 24/7 operation has a failure mode that is not malice and not incompetence: two shifts, one unread note, one reset breaker. This template makes the handoff a signed artifact with an acknowledgment receipt, so the manager can prove the night shift knew about the forklift before it moved it — the exact sentence that ends a liability conversation and shortens the investigation of every near-miss. The paid outcome is incident avoidance and defensible records, sold to operations leadership, not to I&E budget committees.

## Open questions for the owner

- Acknowledgment: tap-to-ack is in scope; drawn signature or PIN re-entry — Phase 2 or never?
- Role visibility: do execs see every handoff enterprise-wide, or per-site only?
- Retention: regulated sites need 7-year records — is this app the system of record or a mirror of one?
