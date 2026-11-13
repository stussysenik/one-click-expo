# Reading List (scheme: reading-list)

Pitch: for enablement and L&D teams who run a company reading program and need proof people actually read — and a place where the good ideas don't leave with the leaver.

## Audience and job-to-be-done

Enablement managers, chiefs of staff, and L&D leads at 30–300 person B2B companies running onboarding libraries and team book rotations. The job: assign one shortlist per cohort, track completion without nagging, and capture what the company took from each title into a shared notes corpus. Internal; B2B; not a consumer Goodreads clone.

## Screens

| # | Route | Name | Purpose |
|---|---|---|---|
| 1 | / | Shelf | Current shortlist and your place in it |
| 2 | /reading | Reading | Current title, notes in one place |
| 3 | /add | AddTitle | Add a title to the company shelf |
| 4 | /notes | Notes | Shared annotations across the library |
| 5 | /history | History | Titles finished by the team |

_Sketches show one representative child per list; real rows bind at build time. The algebra has no `list`/`card` node — rows are stacks._

## IR sketches

### / — Shelf
```json
{
  "kind": "screen", "name": "Shelf", "route": "/",
  "children": [
    { "kind": "text", "value": "Company shelf", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "The Qualified Sales Engineer — Ch. 3", "variant": "body" },
        { "kind": "button", "label": "Read", "intent": "primary", "action": { "type": "navigate", "route": "/reading" } }
      ]}
    ]},
    { "kind": "button", "label": "Add a title", "intent": "secondary", "action": { "type": "navigate", "route": "/add" } },
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Shared notes", "intent": "secondary", "action": { "type": "navigate", "route": "/notes" } },
      { "kind": "button", "label": "Finished", "intent": "secondary", "action": { "type": "navigate", "route": "/history" } }
    ]}
  ]
}
```

### /reading — Reading
```json
{
  "kind": "screen", "name": "Reading", "route": "/reading",
  "children": [
    { "kind": "image", "src": "asset:cover-placeholder.png", "alt": "Book cover placeholder" },
    { "kind": "text", "value": "The Qualified Sales Engineer", "variant": "title" },
    { "kind": "input", "name": "note", "label": "Note this chapter", "type": "text" },
    { "kind": "button", "label": "Save note", "intent": "primary", "action": { "type": "submit", "form": "save_note" } }
  ]
}
```

### /add — AddTitle
```json
{
  "kind": "screen", "name": "AddTitle", "route": "/add",
  "children": [
    { "kind": "text", "value": "Add a title", "variant": "title" },
    { "kind": "input", "name": "book_title", "label": "Title", "type": "text", "required": true },
    { "kind": "input", "name": "author", "label": "Author", "type": "text" },
    { "kind": "button", "label": "Add to shelf", "intent": "primary", "action": { "type": "submit", "form": "add_title" } }
  ]
}
```

### /notes — Notes
```json
{
  "kind": "screen", "name": "Notes", "route": "/notes",
  "children": [
    { "kind": "text", "value": "What the company took from it", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "QSE — discovery is the demo\n— Priya, Sales", "variant": "body" },
      { "kind": "text", "value": "QSE — price only after value\n— Tom, AE", "variant": "body" }
    ]},
    { "kind": "button", "label": "Export notes", "intent": "secondary", "action": { "type": "custom", "id": "export_notes" } }
  ]
}
```

### /history — History
```json
{
  "kind": "screen", "name": "History", "route": "/history",
  "children": [
    { "kind": "text", "value": "Finished", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "$100M Offers — 11 finished", "variant": "body" },
      { "kind": "text", "value": "The Challenger Sale — 14 finished", "variant": "body" }
    ]},
    { "kind": "button", "label": "Back to shelf", "intent": "secondary", "action": { "type": "navigate", "route": "/" } }
  ]
}
```

## a11y floor (app-wide)

- Tap targets ≥ 48dp: emitted buttons/inputs carry `minHeight: 48`; `Read` per shelf row is the tap target; the cover image is decorative (`alt` names it, not interactive).
- Screen-reader labels bind the primary controls: `Read` (per shortlist row), `Save note`, `Add to shelf`, `Export notes`, plus inputs `Note this chapter`, `Title (required)`, `Author`.
- Contrast: ink.900/base (19.2:1), ink.600/base (10.7:1) and ink.600/alt (9.9:1), primary surface.base/brand.500 (5.3:1), secondary ink.600/surface.alt (9.9:1). ink.400 (3.5:1) unused.
- Dynamic Type: multi-line notes and attribution strings wrap; the 16/9 cover keeps its ratio at all scales.
- Reduced motion: zero emitted animation.

## Risky screens

None. `Export notes` leaves the building with company IP — flag for owner review, but not destructive. No timers, no irreversible actions.

## Token discipline

Spacing: gaps 2 for shelf/notes rows, 3 for CTA clusters, 4 screen rhythm (shell padding 6). ColorRefs: ink.900 body, ink.600 attribution and secondary lines, surface.base screen, surface.alt secondary buttons, brand.500 primary CTA only. Raw hex forbidden (E_COLOR_UNTOKENED); all colors resolve through `packages/design-tokens`. The cover image uses `asset:cover-placeholder.png` with a required `alt` — IR images are local assets only.

## Why this one sells

Onboarding libraries exist everywhere and are measured nowhere. Managers want one answer: did the new cohort read the four titles that explain how we sell? This template gives the program an owner, a completion count per title, and a shared notes corpus that survives attrition — the enablement lead's actual job. The paid outcome is faster ramp evidence and an IP asset (the annotated library) the company keeps when people leave.

## Open questions for the owner

- Per-cohort shelves with expiry, or one permanent company shelf?
- Completion = opened, or = note saved? Only one of those is honest and the owner has to pick.
- Is `export_notes` a bulk export for the LMS/Notion, or per-reader share links?
