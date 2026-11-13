# Compliance Checklist (scheme: compliance-checklist)

Pitch: for quality and compliance managers who need audit-ready proof of recurring checks — food safety, GMP, ISO, warehouse safety — from paper to a defensible record.

## Audience and job-to-be-done

QA/compliance managers at food production, labs, warehouses, and light manufacturing running recurring control checks. The job: run today's checklists on a phone on the floor, flag non-conformances with photo-grade detail, and export evidence an auditor or insurer accepts — without an IT project. B2B internal; not consumer; not a document-management system.

## Screens

| # | Route | Name | Purpose |
|---|---|---|---|
| 1 | / | Checklists | Checklists due today, overdue flagged in text |
| 2 | /checklist | Checklist | Run one checklist item by item |
| 3 | /defect | Defect | Report a non-conformance |
| 4 | /history | History | Signed submissions and open findings |
| 5 | /settings | Settings | Reminders, floor mode, retention |

_Sketches show one representative child per list; real rows bind at build time. The algebra has no `list`/`card` node — rows are stacks._

## IR sketches

### / — Checklists
```json
{
  "kind": "screen", "name": "Checklists", "route": "/",
  "children": [
    { "kind": "text", "value": "Due today", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "HACCP — line 2 start-up · overdue", "variant": "body" },
        { "kind": "button", "label": "Run", "intent": "primary", "action": { "type": "navigate", "route": "/checklist" } }
      ]}
    ]},
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Past submissions", "intent": "secondary", "action": { "type": "navigate", "route": "/history" } },
      { "kind": "button", "label": "Settings", "intent": "secondary", "action": { "type": "navigate", "route": "/settings" } }
    ]}
  ]
}
```

### /checklist — Checklist
```json
{
  "kind": "screen", "name": "Checklist", "route": "/checklist",
  "children": [
    { "kind": "text", "value": "HACCP — line 2 start-up", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "1. Probe calibration 74.0C", "variant": "body" },
        { "kind": "button", "label": "Pass", "intent": "secondary", "action": { "type": "custom", "id": "mark_item_pass" } },
        { "kind": "button", "label": "Fail", "intent": "destructive", "action": { "type": "custom", "id": "mark_item_fail" } }
      ]},
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "2. Sanitizer at 200 ppm", "variant": "body" },
        { "kind": "button", "label": "Pass", "intent": "secondary", "action": { "type": "custom", "id": "mark_item_pass" } },
        { "kind": "button", "label": "Fail", "intent": "destructive", "action": { "type": "custom", "id": "mark_item_fail" } }
      ]}
    ]},
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Report a defect", "intent": "secondary", "action": { "type": "navigate", "route": "/defect" } },
      { "kind": "button", "label": "Submit checklist", "intent": "primary", "action": { "type": "submit", "form": "checklist_form" } }
    ]}
  ]
}
```

### /defect — Defect
```json
{
  "kind": "screen", "name": "Defect", "route": "/defect",
  "children": [
    { "kind": "text", "value": "Non-conformance", "variant": "title" },
    { "kind": "input", "name": "defect_location", "label": "Where", "type": "text", "required": true },
    { "kind": "input", "name": "defect_description", "label": "What you found", "type": "text", "required": true },
    { "kind": "button", "label": "File finding", "intent": "primary", "action": { "type": "submit", "form": "defect_form" } }
  ]
}
```

### /history — History
```json
{
  "kind": "screen", "name": "History", "route": "/history",
  "children": [
    { "kind": "text", "value": "Submissions", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "HACCP line 2 — pass — Nov 13 — M. Alvarez", "variant": "body" },
      { "kind": "text", "value": "Cold storage — fail — Nov 12 — J. Park — CAPA-114", "variant": "body" }
    ]},
    { "kind": "button", "label": "Export for auditor", "intent": "secondary", "action": { "type": "custom", "id": "export_audit_pack" } }
  ]
}
```

### /settings — Settings
```json
{
  "kind": "screen", "name": "Settings", "route": "/settings",
  "children": [
    { "kind": "text", "value": "Settings", "variant": "title" },
    { "kind": "button", "label": "Shift-start reminder", "intent": "secondary", "action": { "type": "custom", "id": "toggle_reminder" } },
    { "kind": "button", "label": "Floor mode (large targets)", "intent": "secondary", "action": { "type": "custom", "id": "toggle_floor_mode" } }
  ]
}
```

## a11y floor (app-wide)

- Tap targets ≥ 48dp: emitted buttons/inputs carry `minHeight: 48`; with gloves on, `toggle_floor_mode` is the affordance — it must not shrink below 48.
- Screen-reader labels bind the primary controls: `Run` (per checklist), `Pass` / `Fail` (per item), `Submit checklist`, `File finding`, `Export for auditor`, plus inputs `Where (required)`, `What you found (required)`.
- Contrast: ink.900/base (19.2:1), ink.600/base (10.7:1), secondary ink.600/surface.alt (9.9:1), destructive surface.base/status.danger (4.8:1), primary surface.base/brand.500 (5.3:1). ink.400 unused; status.success (3.4:1) is never used to mean "pass" as text — a pass row is plain body text with an actor and a date, not a green word.
- Dynamic Type: item strings are long (probe calibration values); stacks wrap; no fixed row heights.
- Reduced motion: zero emitted animation.

## Risky screens

/checklist is the evidence-generation screen. `Fail` is `intent: "destructive"` — it files a non-conformance and cannot be edited after submit; `Pass` is `secondary` so a tired thumb cannot file a pass as easily as a fail. `mark_item_fail` must capture the item id server-side; the client is presentation. /history shows `export_audit_pack` — the export must be the authoritative signed record, and the screen must not imply entries are editable.

## Token discipline

Spacing: gaps 2 for items and history rows, 3 for the submit cluster, 4 screen rhythm (shell padding 6). ColorRefs: ink.900 body, ink.600 overdue flags (text + words, never color alone), surface.base screen, surface.alt secondary buttons, brand.500 `Submit checklist`, status.danger `Fail` only. Raw hex forbidden (E_COLOR_UNTOKENED); all colors resolve through `packages/design-tokens`. Overdue is communicated in words ("overdue"), not color — color-only signaling fails both CVD and grease-covered-glove usability.

## Why this one sells

Audit findings on paper controls are findings about your paper, not your process: an auditor who cannot trace a check to a person and a moment will write it up. This template makes every routine control a dated, named, signed submission with non-conformances wired to CAPA — the file the auditor asks for, the insurer asks for, and the recall committee asks for at 2 a.m. The paid outcome is audit readiness without an audit prep month, and error avoidance with regulator-grade evidence.

## Open questions for the owner

- Which control sets ship in-box (HACCP, GMP, ISO 9001/22000, warehouse safety), and who signs that content?
- Export format for auditors: PDF pack from the server, or raw CSV — and is that in Phase 2 scope?
- Signature: typed attestation is in the algebra today; drawn signature is a native module — Phase 2 or never?
