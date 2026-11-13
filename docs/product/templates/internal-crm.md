# Internal CRM (scheme: internal-crm)

Pitch: for ops and sales teams at companies outgrowing a shared spreadsheet, who need one working memory of accounts without Salesforce weight or pricing.

## Audience and job-to-be-done

Founders and heads of ops/sales at 10–80 person companies where deals and renewals live in a spreadsheet two people edit badly. The job: log who we talked to, what they said, and what is due next — fast enough that people actually do it, with an audit trail the owner can review. Internal-facing; B2B; not a customer portal.

## Screens

| # | Route | Name | Purpose |
|---|---|---|---|
| 1 | / | Overview | Pipeline summary; queues that need attention |
| 2 | /contacts | Contacts | All accounts, filterable at build time |
| 3 | /contact | Contact | Selected account detail and last touch |
| 4 | /contact/new | ContactNew | Add an account |
| 5 | /settings | Settings | Owner defaults and export |

_Sketches show one representative child per list; real rows bind at build time. The algebra has no `list`/`card` node — rows are stacks._

## IR sketches

### / — Overview
```json
{
  "kind": "screen", "name": "Overview", "route": "/",
  "children": [
    { "kind": "text", "value": "Pipeline", "variant": "title" },
    { "kind": "text", "value": "12 open · 3 waiting on us", "variant": "body", "color": { "group": "ink", "shade": "600" } },
    { "kind": "stack", "direction": "vertical", "gap": "3", "children": [
      { "kind": "button", "label": "Open contacts", "intent": "primary", "action": { "type": "navigate", "route": "/contacts" } },
      { "kind": "button", "label": "Add account", "intent": "secondary", "action": { "type": "navigate", "route": "/contact/new" } },
      { "kind": "button", "label": "Settings", "intent": "secondary", "action": { "type": "navigate", "route": "/settings" } }
    ]}
  ]
}
```

### /contacts — Contacts
```json
{
  "kind": "screen", "name": "Contacts", "route": "/contacts",
  "children": [
    { "kind": "text", "value": "Contacts", "variant": "title" },
    { "kind": "stack", "direction": "vertical", "gap": "2", "children": [
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "Northwind — renewal in 30d", "variant": "body" },
        { "kind": "button", "label": "Open", "intent": "secondary", "action": { "type": "navigate", "route": "/contact" } }
      ]},
      { "kind": "stack", "direction": "horizontal", "gap": "3", "align": "center", "children": [
        { "kind": "text", "value": "Bayview Roasters — demo done", "variant": "body" },
        { "kind": "button", "label": "Open", "intent": "secondary", "action": { "type": "navigate", "route": "/contact" } }
      ]}
    ]}
  ]
}
```

### /contact — Contact
```json
{
  "kind": "screen", "name": "Contact", "route": "/contact",
  "children": [
    { "kind": "text", "value": "Northwind", "variant": "title" },
    { "kind": "text", "value": "Last touch: Nov 6 — pricing sent", "variant": "body", "color": { "group": "ink", "shade": "600" } },
    { "kind": "input", "name": "touch_note", "label": "Log a touch", "type": "text" },
    { "kind": "stack", "direction": "horizontal", "gap": "3", "children": [
      { "kind": "button", "label": "Log it", "intent": "primary", "action": { "type": "submit", "form": "log_touch" } },
      { "kind": "button", "label": "Snooze 7 days", "intent": "secondary", "action": { "type": "custom", "id": "snooze_account" } }
    ]}
  ]
}
```

### /contact/new — ContactNew
```json
{
  "kind": "screen", "name": "ContactNew", "route": "/contact/new",
  "children": [
    { "kind": "text", "value": "Add account", "variant": "title" },
    { "kind": "input", "name": "account_name", "label": "Account name", "type": "text", "required": true },
    { "kind": "input", "name": "owner_email", "label": "Owner email", "type": "email", "required": true },
    { "kind": "button", "label": "Add account", "intent": "primary", "action": { "type": "submit", "form": "create_account" } }
  ]
}
```

### /settings — Settings
```json
{
  "kind": "screen", "name": "Settings", "route": "/settings",
  "children": [
    { "kind": "text", "value": "Settings", "variant": "title" },
    { "kind": "button", "label": "Export CSV", "intent": "secondary", "action": { "type": "custom", "id": "export_csv" } },
    { "kind": "button", "label": "Renewal reminders on", "intent": "secondary", "action": { "type": "custom", "id": "toggle_renewal_reminders" } }
  ]
}
```

## a11y floor (app-wide)

- Tap targets ≥ 48dp: emitted buttons/inputs carry `minHeight: 48`; `Open` row buttons are the tap target for account rows.
- Screen-reader labels bind the primary controls: `Open contacts`, `Open` (per account), `Log it`, `Snooze 7 days`, `Add account`, `Export CSV`, plus inputs `Log a touch`, `Account name (required)`, `Owner email (required)`.
- Contrast: ink.900/surface.base (19.2:1), ink.600/base (10.7:1) and ink.600/surface.alt (9.9:1), surface.base/brand.500 (5.3:1) on primary actions, ink.600/surface.alt (9.9:1) secondary. ink.400 (3.5:1) unused.
- Dynamic Type: single-line account names will wrap in rows; CTA labels stay short so they never clip at large text sizes.
- Reduced motion: zero emitted animation; any list reordering must be instant.
- Input note: `type: "email"` gives `keyboardType="email-address"` with `autoCapitalize="none"` for free — do not hand-roll keyboard handling.

## Risky screens

None. No destructive actions in v1 — `Snooze` and `Export CSV` are reversible. When delete/archive lands, it ships destructive-intent with a typed-confirm and moves into this section.

## Token discipline

Spacing: gaps 2 for account rows, 3 for CTA clusters, 4 screen rhythm (shell padding 6). ColorRefs: ink.900 body, ink.600 secondary (pipeline counts, last-touch), surface.base screen, surface.alt secondary rows/buttons, brand.500 primary CTAs only. Raw hex forbidden (E_COLOR_UNTOKENED); all colors resolve through `packages/design-tokens`. No status colors in v1; renewal urgency is text until the owner ratifies a status vocabulary.

## Why this one sells

The spreadsheet CRM does not enforce the one behavior that matters: logging the touch before context rots. This template makes the log cheaper than the workaround, gives the owner a reviewable record of who was contacted and what shipped, and ends the post-mortem of "we lost Northwind because nobody called them." The paid outcome is renewals not missed, deals not orphaned when a rep leaves, and an onboarding path for a new seller measured in minutes.

## Open questions for the owner

- Migration: is a one-time CSV import part of the offer, or is the customer expected to retype?
- Multi-user now or later — and if later, is the data model single-tenant?
- Integrations: none, or email/calendar write-back in Phase 2?
