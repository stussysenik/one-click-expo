# Web → Expo migration playbook

**Status:** Proposal for owner review, 2026-11-14. Companion to `docs/product/business-plan.md` and `docs/product/startup-operating-system.md`. Does not change approved scope.

**Purpose:** the repeatable engagement protocol for a real client app. Not a demo script. Every phase has inputs, outputs, a gate, a decision, and evidence. If a phase has no evidence, it does not pass.

**The thesis:** **migrate the job, not the app.** Find the workflow that needs to be native — camera, offline, push, gestures, background, speed — and migrate that workflow end-to-end. Expand from proof, not from ambition.

---

## 1. The method on one page

```
Qualify → Audit → Foundation → Vertical slice → Horizontal migration → Native integration → Verify & handoff → Retain
  30 min    1–2 days    1 week        1–2 weeks         2–4 weeks            1–2 weeks            1 week          monthly
```

| Phase | Question | Output | Gate |
|---|---|---|---|
| 0. Qualify | Is this a fit? | One-page scorecard + band | Stack, size, trigger, budget, code access |
| 1. Audit | What exactly will migrate? | Receipt + capability matrix + proof slice | Owner signs scope + escalation list |
| 2. Foundation | Can the shell stand? | Expo app, tokens, navigation, CI | Shell boots; token parity; gate pass |
| 3. Vertical slice | Does the hardest screen work? | One real screen on device | Device smoke; a11y floor; owner review |
| 4. Horizontal migration | Does every screen work? | Ledger of verified artifacts | Batch gate; zero silent fixes |
| 5. Native integration | Does it feel native? | Camera, offline, push, auth, store assets | 4.2 pre-flight; device matrix |
| 6. Verify & handoff | Can the client own it? | Signed receipt + handoff bundle | Client accepts; store submission by client |
| 7. Retain | Does it stay green? | Monthly drift report + OTA parity | Drift gate; SLA |

**The proof slice is the sale.** The audit does not end with a PDF. It ends with one representative screen migrated from the client's own codebase, running on a phone, with their tokens and their data. They see the real thing before they commit to the full migration. That is how you de-risk a $15k decision.

---

## 2. What "real" means for this repo

The pipeline is real, but its input envelope is narrow. Say so before a client does.

| Input | Today | What to sell | What to build |
|---|---|---|---|
| React / Next / Vite (TSX) | Deterministic transform, gate, receipt | Engine-led migration | Nothing new |
| Vue 3 / Nuxt | **Not supported by the transformer** | Manual-assisted migration + gate; audit can inventory it | Vue adapter: SFC parse → template AST → JSX/IR; 2–4 weeks |
| Svelte / Angular | Out of scope | Decline or partner | Not now |
| Flutter / native | Out of scope | Decline | Not now |

**Do not sell Vue as a switch.** The first Vue engagement is a **manual-assisted migration** with the gate applied to the output. Price it at the top of the band because the human hours are higher, or take it as a design partner at a discount in exchange for a public case study and the right to build the adapter from the work.

**The Vue adapter is a product bet, not a sales promise.** Build it only after one paid Vue audit or two serious Vue prospects. The adapter is: `@vue/compiler-sfc` → template AST → a normalized component tree → JSX/IR; script setup → function component; props/emits → props/callbacks; slots → children; scoped CSS → tokenized StyleSheet; Vue Router → Expo Router; Pinia/Vuex → Zustand/Context. The gate verifies the output either way.

**The 1000-user MVP is the triage, not the migration.** See §12. A single worker can handle 1000 analyses; it cannot handle 1000 migrations. The product-led wedge is the scorecard; the paid delivery stays human.

---

## 3. Phase 0 — Qualify (30 minutes, free)

**Inputs:** public repo or URL, stack, screen count, trigger event, budget range, decision maker, timeline.

**Run:** `ocex analyze` (or a manual inventory for Vue) → routes, screens, components, tokens, seams, blockers, predicted band.

**Output:** one-page scorecard + a band + a go/no-go.

**Gate:**

- React-family or Vue 3 with a credible manual plan.
- 10–200 screens; below 10 the fixed cost eats the deal; above 200 it is a program, not a migration.
- A trigger with a date: 4.2 rejection, enterprise buyer, launch, competitor app.
- Code access under NDA.
- Budget ≥ $7.5k; if not, decline or sell the $1k audit only.
- A decision maker in the room; if not, ask who signs.

**Decision:** paid audit, or decline with a one-line reason. Do not do free custom scoping beyond the scorecard.

---

## 4. Phase 1 — Audit (1–2 days, paid)

**Inputs:** repo access, the scorecard, the trigger.

**Work:**

1. **Inventory.** Routes, screens, components, state, data fetching, auth, storage, assets, tokens, third-party SDKs, navigation, analytics, payments, deep links, push, offline.
2. **Capability matrix.** Every screen gets one verdict: **native**, **DOM-quarantined**, **out of scope**, or **needs a bridge**. No screen is unclassified.
3. **Hardest-screen proof.** Migrate the riskiest screen end-to-end — auth, data, gestures, media, checkout, or scanning. Run it on a device. This is the proof slice.
4. **Band + price hold.** S/M/L; timeline; assumptions; exclusions; change-order rule.
5. **Escalation list.** Every decision a human must make, with `file:line`, code, why, and the proposed decision.

**Output:** PDF receipt + capability matrix + proof slice + price hold + escalation list.

**Gate:** the owner signs the escalation list and the scope. The proof slice runs on a device. The price hold has an expiry date.

**Decision:** go/no-go. If no-go, the audit is still paid; the receipt is the deliverable.

**Do not skip:** the audit is the sales instrument and the contract. A migration without a signed audit is a change order waiting to happen.

---

## 5. Phase 2 — Foundation (week 1)

**Work:**

- Expo Router app shell, TypeScript, strict mode.
- Token SSOT: extract CSS variables/theme → DTCG tokens → native emission.
- Fonts, icons, splash, app icon, safe area, status bar.
- Navigation skeleton: every in-scope route exists, even if empty.
- CI: `tsc`, gate, build; a failing gate blocks the branch.
- Decide the strangulation boundary: native screens vs `'use dom'` components.

**Output:** a shell that boots, navigates, and passes the gate.

**Gate:** `tsc` clean; token gate clean; shell boots on iOS and Android; owner visual review of the shell (typography, spacing, color, navigation).

**Decision:** confirm the route map and the DOM boundary before any screen work. Changing it later is a change order.

---

## 6. Phase 3 — Vertical slice (week 1–2)

**Work:**

- Migrate the hardest screen from the audit, not the easiest. If it works, the rest is repetition; if it fails, you learn before the client commits the full scope.
- Build the seams: auth (SecureStore), storage (AsyncStorage/MMKV/SecureStore), network (fetch/react-query), navigation (Expo Router), deep links, analytics.
- Match the web behavior: loading, empty, error, success, permissions, edge cases.
- Run the gate; escalate what cannot be proven.

**Output:** one real screen on a device, with real data, owned by the client.

**Gate:** device smoke; no redbox; a11y floor; token gate; owner sign-off on the slice.

**Decision:** proceed to the horizontal migration or re-scope. If the slice took more than 40% of the estimated human hours, the band is wrong; re-price before continuing.

---

## 7. Phase 4 — Horizontal migration (weeks 2–5)

**Work:**

- Artifact-by-artifact ledger: `pending → analyzed → planned → transformed → verified | healed | escalated`.
- Batch by route/feature, not by file type. Each batch ends with a gate run.
- Escalations are human decisions with `file:line`, code, why, decision, date. No silent fixes.
- Weekly written status: verified, escalated, decisions needed, days to green.

**Output:** all in-scope screens migrated; ledger; audit report.

**Gate:** gate pass on every batch; escalation count trending down; no severity-E left unclassified.

**Decision:** continue, re-scope, or stop. A batch that keeps escalating the same class of issue is a missing abstraction, not a client problem; fix the engine or the template.

---

## 8. Phase 5 — Native integration (weeks 3–5)

**Work:**

- Auth: provider, token storage, refresh, biometrics if needed.
- Push notifications: permission, token registration, deep link handling.
- Camera/QR: scanning, permissions, fallback.
- Offline: queue, retry, conflict resolution, sync indicator.
- Payments: only if the app sells digital goods; Apple IAP rules apply; do not route around them.
- Platform differences: safe area, keyboard, gestures, back button, status bar, app lifecycle.
- Store assets: icon, splash, screenshots, privacy manifest, metadata, demo account.

**Output:** feature-complete app on TestFlight / Play internal track.

**Gate:** 4.2 pre-flight; device matrix (small phone, large phone, tablet if supported); a11y floor; performance budget (cold start, list scroll, image loading).

**Decision:** submit for internal review; the client submits to the store under their own account.

---

## 9. Phase 6 — Verify & handoff (week 6)

**Work:**

- Full gate: typecheck, token, AST, build, runtime smoke, a11y/HIG, store pre-flight, heal/escalate.
- Receipt: score, diagnostics, decisions, build links, store evidence, runbook.
- Handoff: repo, CI, docs, tokens, EAS project, App Store account (client-owned), 30-day support.
- README verdict: "verified by OneClick, date, score."

**Output:** signed receipt + handoff bundle.

**Gate:** the client accepts the escalation list and the green gate; the client can build and run the app without you; the store submission is theirs.

**Decision:** retainer proposal at handoff, not later.

---

## 10. Phase 7 — Retain (monthly)

**Work:**

- OTA parity updates when the web app changes.
- OS-bump rebuilds.
- Monthly drift report: routes, tokens, dependencies, screenshots.
- Store-blocking SLA.

**Output:** monthly drift report; no silent drift.

**Gate:** drift check + gate run; the report is generated, not typed.

**Decision:** renew, expand to another app, or hand off cleanly. A retainer without a monthly report is a subscription to nothing.

---

## 11. Vue 3 → Expo mapping

Use this when the client is on Vue. The goal is not a 1:1 transliteration; it is a native component that preserves behavior and tokens.

| Vue | Expo / React Native | Decision |
|---|---|---|
| `.vue` SFC (template + script + style) | Function component + `StyleSheet` | Parse SFC; split template, script, style |
| `<template>` | JSX | Convert template AST; preserve conditionals/lists |
| `v-if` / `v-else` | `condition ? <A/> : <B/>` | Direct |
| `v-for` | `.map()` with keys | Direct; keys required |
| `v-model` | controlled `value` + `onChangeText` | Direct; watch input types |
| `props` / `emits` | `props` / callbacks | Direct |
| `slots` | `children` / render props | Direct; named slots need a convention |
| `provide` / `inject` | React Context | Direct |
| `ref` / `reactive` | `useState` / `useReducer` | Direct; watch deep mutation |
| `computed` | `useMemo` | Direct |
| `watch` / `watchEffect` | `useEffect` | Direct; watch cleanup |
| `onMounted` | `useEffect(..., [])` | Direct |
| Vue Router | Expo Router | Route map; deep links; typed routes |
| `router.push` / `replace` | `router.push` / `router.replace` | Direct |
| route params | `useLocalSearchParams` | Direct |
| Pinia / Vuex | Zustand / Redux / Context | Choose one; do not mix |
| VueUse | hooks / `react-native` APIs | Re-implement the used subset |
| `<Transition>` | Reanimated | Direct; respect reduced motion |
| `<Teleport>` | Modal / portal | Direct |
| `<Suspense>` | React Suspense | Direct; check data layer |
| `axios` | `fetch` / `react-query` | Direct |
| `localStorage` | `AsyncStorage` / SecureStore / MMKV | **Escalation**: browser storage is a seam |
| `window` / `document` | native APIs or DOM component | **Escalation**: no browser globals in native code |
| CSS variables / scoped CSS | tokens + `StyleSheet` | **Token gate**: no raw hex/off-grid px |
| Vuetify / Quasar / Element Plus | token-driven RN primitives | Rewrite the used components; do not port the library |
| Nuxt pages/layouts | Expo Router layouts | Route map; server data via API |
| `vue-i18n` | i18n library | Direct; check pluralization |
| `<img>` | `expo-image` | Direct; sizing/caching |
| `<video>` | `expo-video` | Direct |
| `<canvas>` / rich editor / complex chart | DOM component (`'use dom'`) or native library | **Decision**, not a default |
| Marketing pages / SEO | Out of scope | Link to web |

**The three-way decision for every screen:**

1. **Native** — data display, forms, lists, detail, settings, auth, scanning. Default.
2. **DOM-quarantined** — a complex web-only widget (rich editor, canvas, heavy chart) with no native equivalent. Must be marked `'use dom'`, visible in the ledger, and listed in the receipt. Never hide it.
3. **Out of scope** — marketing pages, SEO content, admin back office. Say so in the audit.

**The rule:** if the screen's value depends on a browser API, it is a DOM component or out of scope. If it depends on a device capability, it is native. Do not split a screen across both unless the boundary is explicit.

---

## 12. The 1000-user MVP

**What it is:** a public **Migration Scorecard**. A prospect submits a public GitHub repo or a sample app; a worker runs `analyze` only, produces a one-page scorecard (routes, screens, components, tokens, seams, blockers, band), and emails a link. No auth. No database. No code retention. One worker, one queue, rate-limited.

**What it is not:** a self-serve migration, a portal, a multi-tenant SaaS, a code host. The paid audit and the migration stay human.

**Why this is the right 1000 users:** 1000 analyses is trivial for the existing A1/A2 worker; the constraint is human delivery (~10 migrations/year solo). The scorecard is the top of the funnel and the data engine. It is also a real product a stranger can use without a call.

**Build (1–2 weeks):**

- `ocex analyze --scorecard <out.json>` + one-page HTML.
- A tiny static site + serverless endpoint (or a local CLI + email) that accepts a public repo URL.
- A job queue using the existing A1/A2 manifest; one worker; timeout; cleanup.
- Rate limit per IP/email; public repos only; no retention; a privacy note.
- A booking link and a Stripe Payment Link for the $1k audit.
- Metrics: triage→audit, audit→migration, top blockers, band distribution.

**Capacity target:** 1000 analyses/month (≈33/day) on one worker; the worker is CPU-light because analysis only parses the repo. If a repo is huge, cap the clone size and time; return a "needs a human audit" response.

**Security envelope for v1:** public repos only, no secrets, no private code, no persistent clone, no auth. Private repos are a later feature with NDA + private deployment.

---

## 13. The worked example — a Vue event platform (Attendu-like)

**Caveat:** the public marketing site (attendu.com, checked 2026-11-14) is Framer/Next, not Vue; the product app's stack is asserted by the owner, not independently verified. Do not send this brief to the prospect without an audit. The point is the shape of the deal, not a claim about their code.

**What they have (public surface):** event management for brands — guest lists, invitations, event pages, check-in with QR, a guest app, AI event setup, API. They already have a guest-facing mobile app. The native gap is not the guest app; it is the **organizer's on-site workflow**: check-in staff, guest search, badge printing, VIP access, offline sync, live counts.

**The wedge:** migrate the **on-site check-in workflow**, not the whole platform.

- Screens: login → event list → guest list/search → guest detail → QR scan → check-in confirm → badge/share → offline queue → settings. 8–10 screens.
- Native advantages: camera/QR, offline-first, haptics, fast lists, secure auth, push for live updates.
- Integrations: existing API, auth provider, badge printer/share sheet, analytics.
- Why it fits: one workflow, clear ROI, a small band, a real device use case, and a proof slice the client can hold in their hand.
- Estimated band: S/M (8–10 screens, one integration seam), 2–4 weeks, $7.5k–15k, audit credited.
- The audit would confirm: API shape, auth, offline requirements, device matrix, badge printing, and whether the check-in flow is reusable from the web code or needs a rewrite.

**The pitch:** "Your check-in works at the desk. The floor needs a native app that scans, works offline, and syncs. We'll migrate that workflow — not your whole platform — and prove it on one screen before you commit."

**Why this is better than "migrate the whole app":** a whole-platform migration is a program with a long sales cycle and a large scope. A workflow migration is a fixed-price, fixed-date outcome with a proof slice. It gets you in, proves the engine, and earns the expansion.

**If the app is Vue 3:** the first engagement is manual-assisted (see §2). The audit inventories the check-in flow; the proof slice is hand-migrated with the gate applied; the Vue adapter is built only if the deal and the pipeline justify it. Do not promise a deterministic Vue transform.

---

## 14. The decision records (D1–D12)

Every engagement writes these. Each is one page: context, options, decision, why, owner, date, must-stay-true.

| # | Decision | The question | Default |
|---|---|---|---|
| D1 | Scope | Which screens are native, DOM, or out? | Native default; DOM only with a reason |
| D2 | Navigation | What is the route map and deep-link scheme? | Expo Router; typed routes |
| D3 | State/data | Server state vs client state; cache; offline? | react-query + one client store |
| D4 | Auth | Provider, token storage, refresh, biometrics? | Provider-native + SecureStore |
| D5 | Tokens | What is the source of truth; how are exceptions handled? | Token SSOT; no raw values |
| D6 | Components | Shared primitives vs per-screen; no raw styles? | Shared primitives |
| D7 | Native integrations | Push, camera, payments, maps, analytics? | Only what the workflow needs |
| D8 | Platform differences | Safe area, keyboard, gestures, back button? | Compile the floor |
| D9 | Store compliance | 4.2 evidence, privacy manifest, account deletion, IAP? | Pre-flight in the receipt |
| D10 | Release | EAS profiles, OTA policy, rollback? | Preview → production; OTA for JS |
| D11 | Handoff | Repo, CI, docs, ownership, support? | Client owns everything |
| D12 | Out of scope | What are we explicitly not doing? | Written, signed |

**The rule:** a decision that is not written is a future argument. The audit writes D1, D2, D5, D9, D12; the build writes the rest.

---

## 15. Estimation and bands

**Artifact count** = routes + screens + shared components + services + config. Count from the audit, not from the file tree.

| Band | Artifacts | Screens | Timeline | Price | Human hours (target) |
|---|---|---|---|---|---|
| S | ≤80 | ≤20 | 2 weeks | $7.5k | 15–20 |
| M | 80–150 | 20–50 | 4 weeks | $15k | 20–30 |
| L | 150+ | 50+ | 6 weeks | $25k | 30–40 |

**Risk multipliers** (add 15–25% or move up a band): auth with custom SSO, payments/IAP, offline sync, maps, camera/QR, rich text/editor, custom native SDK, monorepo, no design tokens, no tests.

**The rule:** the audit produces the band; the band is the quote. Anything outside the signed scope is a written change order priced before work starts.

**The honest constraint:** solo capacity is ~8–10 migrations/year. The band price must cover the human hours at the gates, not just the compute. If a migration exceeds 40 human hours, either the band was wrong or the client is out of scope; fix the band or decline.

---

## 16. The proof plan (next 30 days)

| Week | Work | Evidence |
|---|---|---|
| 1 | Commit the docs; build `analyze --scorecard` + `report --pdf`; pick a small MIT-licensed Vue 3 app for the spike | Scorecard on the showcase; PDF receipt |
| 2 | Vue spike: migrate 3 screens (list, detail, scan/action) to Expo; run the gate | A real Vue app running on a device; before/after; receipt |
| 3 | Publish the spike; run 10 triages; 3 live screenshare audits; send the Attendu-like brief only after an audit | 3 audit conversations; `triage.csv` |
| 4 | 1 paid audit → 1 paid migration (or a design-partner deal) | Signed audit; deposit; case study |

**Kill criteria:** 30 triages → <3 audits; 3 audits → 0 migrations; Vue spike > 3 weeks; a Vue deal cannot be priced above $7.5k. If any hit, change the segment or the offer, not the engine.

---

## 17. Decisions requested

1. **Approve the "migrate the job, not the app" thesis** and the proof-slice mechanism.
2. **Approve the Vue posture:** manual-assisted first; adapter only after a paid Vue audit or two serious prospects; no deterministic Vue claim.
3. **Approve the 1000-user MVP:** public scorecard + booking + Payment Link; no portal/auth/DB; public repos only.
4. **Pick the Vue spike target** (a small MIT-licensed Vue 3 app) and the first vertical for outreach.
5. **Approve the first Attendu-like conversation** only after a paid audit or a signed NDA; do not send a stack claim we have not verified.

---

*Sources: `docs/product/vision-and-system-design.md` (pipeline envelope, gate), `docs/product/business-plan.md` (bands, offer), `docs/product/startup-operating-system.md` (ICP, 80/20), Apple App Review Guidelines §4.2 / §4.2.6 (fetched 2026-11-14), attendu.com public site (fetched 2026-11-14; product stack not verified). Vue mapping is a migration guide, not a claim that the transformer supports Vue today. Estimates are labeled as estimates.*
