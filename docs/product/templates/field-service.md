# Field Service (scheme: field-service)

Pitch: for small field-service companies (HVAC, plumbing, electrical) who need techs dispatched, documented, and signed off — replacing paper work orders and phone-tag dispatch.

## Audience and job-to-be-done

Owners and dispatchers at 5–50 tech service businesses. The job: get the right job to the right tech, capture what happened on site, and get a customer signature the office can bill against — without building a second IT department. Tech-facing, offline-tolerant in practice, internal B2B; not a consumer app and not a full FSM replacement on day one.

## Screens

| # | Route | Name | Purpose |
|---|---|---|---|
| 1 | / | Today | Assigned jobs for the day |
| 2 | /job | Job | Current job detail and site notes |
| 3 | /job/signoff | Signoff | Customer sign-off at the door |
| 4 | /history | History | Completed jobs this month |
| 5 | /settings | Settings | Dispatch preferences |

_Sketches show one representative child per list; real rows bind at build time. The algebra has no `list`/`card` node — rows are stacks._

## IR sketches

### / — Today
```json
{
  "kind": "screen", "name": "Today", "route": "/",
  "children": [
    { "kind": "text", "value": "Today's jobs", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "09:30 — B. Whitmore, No-heat call", "variant": "body" },
        { "kind": "button", "label": "Open", "intent": "primary", "action": { "type": "navigate", "route": "/job" } }
      ]}
    ]},
    { "kind": "image", "src": "asset:empty-jobs.png", "alt": "Illustration of an empty route sheet" },
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "History", "intent": "secondary", "action": { "type": "navigate", "route": "/history" } },
      { "kind": "button", "label": "Settings", "intent": "secondary", "action": { "type": "navigate", "route": "/settings" } }
    ]}
  ]
}
```

### /job — Job
```json
{
  "kind": "screen", "name": "Job", "route": "/job",
  "children": [
    { "kind": "text", "value": "No-heat call", "variant": "title" },
    { "kind": "text", "value": "B. Whitmore · 1418 Alder St · unit RTU-2", "variant": "body", "color": { "group": "ink", "shade": "600" } },
    { "kind": "input", "name": "site_note", "label": "Site note", "type": "text" },
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Add photo", "intent": "secondary", "action": { "type": "custom", "id": "add_photo" } },
      { "kind": "button", "label": "Get signature", "intent": "primary", "action": { "type": "navigate", "route": "/job/signoff" } }
    ]}
  ]
}
```

### /job/signoff — Signoff
```json
{
  "kind": "screen", "name": "Signoff", "route": "/job/signoff",
  "children": [
    { "kind": "text", "value": "Customer sign-off", "variant": "title" },
    { "kind": "text", "value": "Confirm the work was completed as described.", "variant": "body", "color": { "group": "ink", "shade": "600" } },
    { "kind": "input", "name": "customer_name", "label": "Customer name", "type": "text", "required": true },
    { "kind": "button", "label": "Sign off", "intent": "primary", "action": { "type": "submit", "form": "signoff_form" } }
  ]
}
```

### /history — History
```json
{
  "kind": "screen", "name": "History", "route": "/history",
  "children": [
    { "kind": "text", "value": "This month", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "text", "value": "Nov 12 — B. Whitmore — signed", "variant": "body" },
      { "kind": "text", "value": "Nov 10 — D. Osei — signed", "variant": "body" }
    ]},
    { "kind": "button", "label": "Back to today", "intent": "secondary", "action": { "type": "navigate", "route": "/" } }
  ]
}
```

### /settings — Settings
```json
{
  "kind": "screen", "name": "Settings", "route": "/settings",
  "children": [
    { "kind": "text", "value": "Settings", "variant": "title" },
    { "kind": "button", "label": "Auto-advance to next job", "intent": "secondary", "action": { "type": "custom", "id": "toggle_autoadvance" } },
    { "kind": "button", "label": "Offline sync when on Wi-Fi", "intent": "secondary", "action": { "type": "custom", "id": "toggle_wifi_sync" } }
  ]
}
```

## a11y floor (app-wide)

- Tap targets ≥ 48dp: emitted buttons and inputs carry `minHeight: 48`; the job-row `Open` button does the same — rows are the tap target.
- Screen-reader labels bind the primary controls: `Open` (per job row), `Get signature`, `Add photo`, `Sign off`, `Back to today`, plus inputs `Site note` and `Customer name (required)`.
- Contrast: ink.900 on surface.base (19.2:1) body, ink.600 on base (10.7:1) secondary, primary button surface.base on brand.500 (5.3:1), secondary button ink.600 on surface.alt (9.9:1). ink.400 is never used for text.
- Dynamic Type: default allowFontScaling; address strings wrap freely, nothing is fixed-height except the 48dp controls.
- Reduced motion: zero emitted animation; check-layout transitions must be instant under reduced motion.
- Image node note: `image` accepts local `asset:` refs only — it cannot embed job-site photos. `add_photo` is a `custom` action wired to native capture in Phase 2; the empty-state illustration is a static asset with a required `alt`.

## Risky screens

/job/signoff is the legal-adjacent screen — typed customer name is the attestation. `Sign off` is `intent: "primary"` with no destructive sibling, but mis-taps create billing disputes: the flow must require `customer_name` (required flag) before the submit action fires, and the handler is responsible for confirming the exact typed string on the record. /job `Add photo` is a `custom` capture action, not an `image` node — no user photo is representable in IR v1.

## Token discipline

Spacing: gaps 2 for job rows, 3 for the job detail cluster, 4 screen rhythm (shell padding 6). ColorRefs: ink.900 body, ink.600 secondary (address, history rows caption-weight), surface.base screen, surface.alt secondary buttons, brand.500 primary CTA (`Open`, `Sign off`). Raw hex forbidden (E_COLOR_UNTOKENED); all colors resolve through `packages/design-tokens`. No status colors are used in v1 — job status is plain text until the owner ratifies a status vocabulary.

## Why this one sells

The signed work order is the artifact the whole business runs on: it gates invoicing, it ends the "they said they weren't there" dispute, and it is the record an auditor or insurer asks for after a claim. Today that artifact is a carbon-copy sheet in a truck cab. Capturing it on the tech's phone turns dispatch and billing into one loop and removes the re-keying the office does every evening. The paid outcome is hours saved at the office and fewer unpaid disputed jobs.

## Open questions for the owner

- Sits on top of a CRM/FSM (read-only jobs pushed in), or standalone until v2?
- Offline scope: tech in a basement with zero signal — local-first queue, or "online required to sign"?
- Are job-site photos in Phase 2 scope as native capture, or deferred entirely?
