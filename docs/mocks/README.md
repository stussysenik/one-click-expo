# docs/mocks — pixels before production

Mock-first UI development, adopted from `sentence-selection-expo` (`docs/mocks/<date>-<slug>/mock.html`). Any change that alters pixels lands here **before** it has a diff in `apps/*`.

## Layout

```
docs/mocks/<YYYY-MM-DD>-<slug>/mock.html
```

- One decision per mock. Interactive is fine; self-contained (no external assets) is mandatory.
- Dated slugs sort chronologically and match the journal (`JOURNAL.md`) entries.

## The gate

A mock is the review surface: it opens in a browser, renders with real or realistically-labeled fictional data, and the owner's yes/no happens there — not after the build. Production code for the same decision references its approving mock in the commit message.

Rules every mock keeps:

- Fictional demo data is labeled fiction (the `showcase/shared/catalog.json` convention).
- Never show a `verified` artifact with a severity-E diagnostic — escalation is a valid, terminal, honest outcome (repo root `AGENTS.md`).
- Prefer real tokens when a mock needs them (`packages/design-tokens` outputs CSS variables for web).

## Pre-convention mocks (not relocated)

- `docs/product/mockup-one-click-expo-v2.html` — the v2 workbench; owner visual review pending
- `docs/product/mockup-one-click-expo.html` — v1 walkthrough; kept for history

These stay where the ledger, journal, and decision records reference them. Moving them here is a separate decision.

## Tooling

Biome ignores this directory (`!!docs/mocks` in `biome.json`) — mocks are prose-shaped artifacts; nothing reformats them.
