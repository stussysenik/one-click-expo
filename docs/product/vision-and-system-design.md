# OneClick Expo — Product & System Design

**Status:** Owner decisions recorded 2026-11-13 — **DR-18** (this repo becomes the product monorepo), **DR-19** (both modes in parallel), **DR-20** (services-first bootstrap), **DR-21** (Valoric IR ported to TypeScript in `packages/ir`). Remaining sign-offs in §10. No production code until §10 closes and the phase plan is approved.

**One-line thesis:** *Lovable ships a prompt. We ship an app that survived the gate — your tokens, your code, owned, with a receipt.*

---

## 1. What exists today (grounded in this repo)

This is not a greenfield pitch. The engine is real and exercised:

- `packages/pipeline` — `ocex`: Analyzer (ts-morph) → Planner → Token Extractor → Transformer → Verifier → Healer, persisted per artifact to `.ocex/ledger.json`, idempotent runs, bounded heal loop, explicit escalation.
- `packages/design-tokens` — DTCG-flavored token SSOT → dual emission (web CSS + native TS). Uno `p-6` and native `spacing["6"]` are the same number by construction.
- `apps/fixture-web` → `apps/mobile` — a full migration demo: strangled native screens, DOM-component boundary (`/dom-demo`), SecureStore auth seam closed, audit report with sign-off block.
- Service model already encoded: Audit ($500–$1.5k) → Core Migration ($5–15k) → SWE Handoff ($15–30k+) → Retainer ($1.2–3k/mo). Apple Guideline 4.2 (no repackaged websites) is used as the closer.
- Gates are honest: `ocex run` exits 1 on the fixture **on purpose** — it escalates what a human must decide rather than faking green.

What does **not** exist yet: multi-tenant hosting, accounts/billing, a web portal, a hosted preview farm, prompt→app generation, a released iOS/Android App Store binary, distribution. This document proposes the path from *service engine* to *product*.

## 2. Market landscape (as of 2026-11)

| Player | Shape | Scale signal | The gap it leaves open |
|---|---|---|---|
| **Lovable** | Chat → full-stack **web** app, cloud-hosted, credits | ~$200M ARR (Nov 2025, Bloomberg); Series C Aug 2026 at **$13.3B**; 60M projects, 900M monthly visitors (Wikipedia/Crunchbase record) | Web-only. Output is unverified — generation loops are the shared user complaint. No native. Wrapper ambitions (Lovable apps in store) are 4.2-shaped. |
| **Vercel v0** | Chat/Design Mode → web UI, Vercel deploy, per-seat + token credits | v0 Mini/Pro/Max token pricing ($1.20–$50/1M out); free tier, Plus/Business seats | Web-only. Component-quality, not app-quality. No native target, no mobile pipeline. |
| **Bolt.new / bolt.diy** | Web full-stack in-browser (StackBlitz); bolt.diy is the OSS fork | Large, opaque; strong OSS momentum | Web-only. Same unverified-generation problem. |
| **Rork** | Chat → **mobile-first**: SwiftUI / Kotlin+Compose / React / web. Rork Max $20→$1,800/mo (credits), Design mode vs Build mode, App Store publishing, Rork Web, Rork AI Cloud | The only credible chat→mobile builder; real paid tier traction | (a) No fidelity migration of an *existing* web app. (b) No deterministic verification — output is model-emitted; "stuck in the loop" is a documented mode. (c) No audit trail, no ownership story beyond "Dev mode: edit the code". |
| **base44** | Chat → business web apps | Acquired by Wix (2025, reported ~$80M) | Web-only; acquihire-shaped exit, not a native play. |
| **Dyad / bolt.diy / OSS** | Local/open-source v0/Lovable clones | Steady OSS adoption | Web-only, no verification spine, hobby-grade maintenance. |
| **Median.co / GoNative / Capacitor / Despia** | **WebView wrappers**: URL → app binary | Mature, $20–$100/mo | Apple 4.2 rejection bait; one-motion scroll feel; not "native". Our README markets against exactly this. |
| **Expo itself** | "Agentic Mobile Infrastructure" (expo.dev, Nov 2026): CLI, Skills, MCP, Expo Go, EAS Build/Submit/Update, web export | The substrate we stand on — and a potential landlord | Expo could add an AI builder; Expo tools are for *building natively with agents*, not a hosted consumer product, and not a migration-from-web service. Still a strategic dependency (see §8). |

**What the market proves:**

1. The web generation market is won. Do not fight it head-on.
2. Mobile-first chat generation exists (Rork) and people *pay*. It is not polished; it is unverified; nobody does fidelity migration from an existing web codebase.
3. WebView wrappers are a commodity, not a moat — and Apple's 4.2 keeps them from stores at the margin.
4. "AI builds the app" is table stakes. **"The app is verified before a human sees it"** is unclaimed ground.

## 3. Honest thesis — what we can actually win

**The generation-loop problem is a verification problem, not a model problem.** Every competitor loops because the model's output is unconstrained: any plausible JSX is accepted, then the human re-prompts. The counter is not a better model; it is a narrower output language + a compiler + a gate. That is precisely what Valoric (`stussysenik/valoric`, private) argues at the IR level — *"one document, three verbs; the type system disposes of invalid edits"* — and what this repo proves at the migration level — *"we don't guess, we escalate."* Those are the same idea at two altitudes. The product is their marriage:

```
   chat intent ──► closed-algebra IR (Valoric kernel) ──► Expo emitter ──► gate
        ▲                                                            │
        └──────────── evidence (diagnostics, not vibes) ◄─────────────┘
```

**Defensible position:** Expo-only, verified-only, owned-source, audit-receipted. Narrow enough to be perfect, wide enough to matter.

**What "better than Lovable/Rork" honestly means — and what it does not:**

| Claim | True? |
|---|---|
| Apps that survive store review & on-device QA | Yes — gate + escalation + a11y/touch/safe-area checks compiled in |
| Existing web app → native app without a rewrite | Yes — this is the migration pipeline; nobody else ships it |
| Apple-level polish | **Conditionally** — polish is a property of the design system + templates + gate, not of codegen. We compile the *floor* (touch targets, motion, contrast, radii); *taste* ships as curated templates. |
| No generation loops ever | **No** — loops shrink and become *legible* (bounded retries, evidence, escalation), never zero. Anyone promising zero is lying. |
| Faster/broader than Lovable for web | No — deliberately. Web is theirs. |
| Not a wrapper | Yes — native screens by construction (strangulation), DOM components quarantined under `'use dom'` and visible in the report |

## 4. The product — two modes, one spine

### Mode A — **Drop-in** ("Paste the URL")
Point at an existing web app (URL or repo). Produces a fidelity-migrated Expo app: route map, token extraction (advisory → human contract), AST transform, verification gate, audit report, EAS builds. Output: your web app, natively, owned.

- ICP: SaaS/internal-tool owners, agencies migrating client apps, venture-backed consumer products whose web app outruns their mobile org.
- Motion: **audit-first** (the existing $500–$1.5k audit is the scoping instrument) → migration → handoff → retainer. Productized service first; the software is the delivery engine and the receipt.
- Competitive frame: "not a wrapper, not a rewrite — a migration with a receipt." Apple 4.2 is the closer.

### Mode B — **Create** ("Describe the app")
Prompt → constrained plan inside a closed component vocabulary (Valoric IR) → Expo app emitted → same gate. Chat experience comparable to Lovable/Rork, but the artifact is verified before preview, and failures surface as evidence, not apologies.

- ICP: indie founders/2-person teams who want a *shipped* Expo app, not a demo.
- Motion: design-partner cohort → credit-metered self-serve → agencies for team plans.
- Constraint: Mode B ships only behind a curated **template gallery** (token-driven, accessibility-compiled). No blank-canvas codegen — that is how loops die and taste survives.

### The shared spine (this is the whole product)
One artifact (the IR document or the migrated module graph) → many projections: live web preview, Expo Go QR preview on your phone, native build, store submission, audit report, OTA update. **Apps are data.** Canvas, text, and the running app are projections of one thing.

**Deliberate non-goals:** web SEO sites, web full-stack, Flutter/Swift/Kotlin native targets, games, no-code drag-drop canvas (Valoric-the-mac-canvas is a separate product), arbitrary legacy stacks (React-family input or escalate — already the pipeline's answer), enterprise SSO/GLBA work in v1.

**Owner decision 2026-11-13 — both modes in parallel (DR-19).** The honest cost: two half-built fronts. The mitigation is that the modes share 80% of their machinery, so "parallel" is two tracks converging on one spine, not two products:

- **Track A (hosted Drop-in):** queue + portal + preview + billing around the *existing* pipeline. Smallest risk; proves the audit→migration→handoff motion with real clients.
- **Track B (Create):** `packages/ir` (typed IR + closed component algebra), `packages/emitter` (IR→Expo), template gallery — all closed-world artifacts, all testable without a portal.
- **Gate:** nothing user-facing hardens until both tracks pass the same verification gate (§5.3). Track B does not fork the gate; it *feeds* it.
- **Sequencing within "parallel":** Track A gets the first public milestone (a client can paste a URL today-ish); Track B ships behind a design-partner flag. If either track stalls >2 weeks, the other is paused and replanned — recorded here, not rationalized.

## 5. System design

### 5.1 Data flow (both modes converge on the gate)

```mermaid
flowchart TD
    subgraph Intake
      A1["URL / repo (Mode A)"] --> AN["Analyze: ts-morph<br/>routes · assets · tokens · seams"]
      A2["Prompt (Mode B)"] --> GEN["Planner LLM · closed IR vocabulary<br/>tool-call schema, not free text"]
    end
    AN --> IR[["Closed-algebra IR<br/>typed document model<br/>(Valoric kernel, TS port)"]]
    GEN --> IR
    IR --> LED["Planner → per-artifact ledger FSM<br/>(.ocex/ledger.json — extended, shared)"]
    LED --> XFORM["Emitter: Expo JSX/TS<br/>Mode A: deterministic AST rewrite<br/>Mode B: IR → component render"]
    TOK[("Token SSOT<br/>packages/design-tokens")] --> XFORM
    XFORM --> VER{"Verification gate<br/>severity E / W · stable codes"}
    VER -- "E: heal (max attempts)<br/>else escalate" --> HEAL["Healer — bounded, evidence-only"]
    HEAL --> VER
    VER -- "E exists" --> ESC["Escalation report<br/>human decision · ocex rearm"]
    VER -- "green" --> PREV["Preview: web canvas + Expo Go QR<br/>(simultaneous projection)"]
    PREV --> BUILD["Build: typecheck → Metro → simulator smoke<br/>→ EAS Build (dev/preview/prod)"]
    BUILD --> REL["Release: TestFlight / Play internal<br/>→ OTA via EAS Update · store pre-flight (4.2 evidence)"]
```

### 5.2 Subsystems (what gets built, in order of dependency)

| # | Subsystem | Status today | Work to productize it |
|---|---|---|---|
| 1 | Token SSOT (`packages/design-tokens`) | Built, dual emission | Hosted catalog + per-client token forks; drift check in CI |
| 2 | Migration pipeline (`packages/pipeline`) | Built, exercised | Host as jobs: queue, artifacts in object storage, idempotent resume |
| 3 | Verification gate | Built, unit-tested | Add: build gate (Metro), simulator smoke, store pre-flight checks, a11y (roles, touch, contrast) as codes |
| 4 | **IR kernel** (`packages/ir`, new — Valoric ideas, TS port per DR-21) | Closed-algebra IR + JSON-schema export; round-trip IR⇄Expo JSX; property tests: IR never admits an invalid tree; feeds Mode B (and future canvas/text projections) |
| 5 | **Expo emitter** (`packages/emitter`, new) | — | IR → Expo Router screens + token styles; deterministic, snapshot-tested |
| 6 | **Portal** (`apps/portal`, new — Next.js or Vite+React) | — | Auth (Clerk/WorkOS), projects, live preview iframe (web projection), QR handoff, reports, billing (Stripe) |
| 7 | **Build farm** (workers) | eas.json configured, not wired | macOS runner pool or EAS automation: Metro bundle → simctl/inspect → screenshots; results into ledger |
| 8 | Templates (`packages/templates`, new) | — | 8–12 curated, token-driven starter kits (fitness, field-service, habit, internal CRM…) — the "Apple polish" lives here |
| 9 | Billing/usage | — | Credit meter on LLM + build minutes; workspace seats; audit-credit redemption |

### 5.3 The gate — every generated/migrated artifact must pass, in order

1. **Typecheck** (`tsc`, both apps) — never shipped uncompiled.
2. **Token gate** — zero raw hex/off-grid px (severity E). Warnings reported, never block.
3. **Semantic AST gate** — no `react-router-dom`, no browser globals in code, assets exist.
4. **Build gate** — `expo export --platform web` + native Metro bundle succeed.
5. **Runtime smoke** — boot in simulator/Expo Go; zero redbox; navigation resolves; screenshots to ledger.
6. **A11y & HIG floor** — roles/labels, ≥48dp targets, reduced-motion respected, contrast AA on tokens.
7. **Store pre-flight** — no wrapper markers; native affordances present (haptics/safe-area/native nav); 4.2 evidence section in the receipt.
8. **Heal or escalate** — E-severity findings: bounded auto-heal with evidence, then human escalation. Never silent.

### 5.4 What deliberately stays the same

- The ledger FSM and its codes are the API. `verified ≠ declared — it is proven`.
- No LLM in transform/verify/heal. LLM is welcome in **intake (Mode B planning) and as evidence**, never as the gate.
- `ocex rearm` remains a human act after a root-cause fix.

## 6. "Apple polish," defined as checkable

| Dimension | Compiled/measured how |
|---|---|
| Touch targets ≥ 48dp | verifier code on every `Pressable`/`TouchableOpacity` |
| Safe areas, status bar | template + `SafeAreaView` enforced in emitter |
| Reduced motion | `motion.reducedMotion` token; `AccessibilityInfo` check in every animated template screen |
| Type scale & radii | token-driven only; no raw numbers (existing gate) |
| Shadows/elevation | `shadowNative` contract (already in tokens) |
| Native navigation | Expo Router; no web history APIs (existing E_WEBONLY_IMPORT) |
| Cold-start & jank | budget: first frame < 1.5s on mid-tier Android in smoke run; no list without keys; images sized |
| Haptics on meaningful actions | template convention (submit/success), checked in review, not gate v1 |
| Store readiness | pre-flight checklist in report; 4.2 evidence; assets (icon/splash) present |
| Typography | SF/System default; Dynamic Type respected in templates |

Polish = *the floor is compiled, the ceiling is curated*. Both are required; pretending codegen supplies taste is how Rork-quality happens.

## 7. Business shape

**Positioning against the field, in one line each:** vs Lovable — "we don't do web; we do the native app your web app deserves." vs Rork — "we don't guess; we verify, and we migrate what already exists." vs Median/Capacitor — "your App Store rejection letter, but with a receipt." vs a native rewrite — "weeks not quarters, owned source, your design system."

**Revenue stack (in dependency order):**
1. **Services** (existing tiers) — cash now, reference clients, corpus of real migrations.
2. **Audit-led product** — hosted Mode A: upload repo/URL → report → paid migration. The report is the demo.
3. **Create-mode SaaS** — credits (entry ~$20/mo), team plans; only after templates + gate hold quality.
4. **Retainer/OTA** — recurring; the "AppleCare" of the fleet.

**Moats, honestly:** (1) migration corpus + verified-output dataset (quality flywheel), (2) token/template IP, (3) audit receipts = trust with agencies, (4) Apple 4.2 expertise as a service, (5) optionality on Expo partnership. Not moats: the chat UI, credits, model access.

**Exit shapes:** acquihire by Expo/Vercel/Wix-class buyer (base44 precedent), or durable $1–3M ARR services+product hybrid. Do not underwrite venture-scale outcome on this doc alone.

**Unit economics sketch:** Mode A marginal cost ≈ LLM (advisory extraction only) + compute (minutes) + human review at escalation points — priced into $5–15k. Mode B marginal cost ≈ generation tokens + build minutes; credits must clear ~60–70% gross margin; deterministic stages are free. Services fund product until self-serve MRR > 2× service revenue, or the opposite — whichever the numbers say by month 6.

**Metrics that matter:** gate-pass rate per artifact · escalations/artifact · retries-to-green · time-to-first-preview · store-acceptance rate · Mode-A audit→migration conversion · MRR by line. Not vanity: sessions, tokens, projects-created.

## 8. Risks & honest limits

| Risk | Severity | Mitigation |
|---|---|---|
| Quality ceiling of "prompt→app" (design sameness, subtle bugs) | High | Template gallery + closed IR vocabulary + gate; never blank-canvas in v1 |
| Mode A input hostility (non-React stacks, ancient CSS, private registries) | Medium | Scope to React-family + escalate rest, honestly reported |
| Apple 4.2 rejection despite our claims | Medium | Pre-flight gate + DOM-boundary ledger visibility + appeal evidence; track accept rate |
| Expo platform dependency (EAS pricing, Expo AI roadmap, policy) | Medium-High | Keep web projection + token SSOT portable; open-source the gate; watch expo.dev's moves |
| Services vs product tension (time sink, identity) | Medium | Cap services at 50% time by month 3; ledger enforces it |
| LLM cost creep in Mode B | Medium | IR determinism; cache stable components; credits sized with margin |
| Single-maintainer bus factor | High | This doc + DR log + ledger are the handoff story; hire a second engineer before self-serve launch |
| "Apple polish" is a promise we can't fully keep | — | Ship the checkable floor (§6); never market "Apple-like" as a logo claim, market it as a checklist |

## 9. What success looks like (6 months)

- Mode A: 5 audits sold, ≥2 convert to migrations; 1 named public case study; report regenerated deterministically in CI.
- Mode B: 10 design partners; gate ≥ 80% green on template-conformant prompts; escalation rate < 25% of artifacts; zero silent wrong outputs (the one metric we never miss).
- Store: ≥1 app live on TestFlight/internal track via the farm; 4.2 pre-flight passed.
- Business: retainer ≥ $2k MRR; one inbound from Rork-disappointed or wrapper-rejected customer.

## 10. Open questions — sign-offs

**Decided 2026-11-13 (owner):**

1. ~~Repo strategy~~ → **This repo becomes the product monorepo** — migration engine folds in as `packages/pipeline`, portal/workers/IR fold in as new workspaces. (DR-18)
2. ~~Mode order~~ → **Both in parallel** — Track A (hosted Drop-in) + Track B (Create), one spine, gate-shared. (DR-19)
3. ~~Valoric extraction~~ → **Port the IR kernel to TypeScript as `packages/ir` in this repo** — TS-ified closed-algebra concept, not a cross-language dependency. (DR-21)
6. ~~Business posture~~ → **Services-first, bootstrap** — README tiers stay the revenue engine; product is the delivery engine + receipt; no raise until §9 metrics exist. (DR-20)
8. ~~Ledger bookkeeping~~ → **Yes** — DR-18..DR-21 appended to `docs/decisions.md`; nothing built before §10 closes.

**Still open (blocking Phase 1):**

4. **Portal stack & auth:** Vite+React (consistent with repo) vs Next.js; Clerk vs WorkOS vs custom.
5. **Build farm:** self-hosted macOS runners vs EAS automation (faster, rented) — cost, determinism, and 4.2-evidence implications.
7. **Name/brand:** "OneClick Expo" reads consumer; alternatives offered — your call (or defer).
9. **Green light for Phase 1** (Track A spike: job queue + hosted orchestration of `ocex run` + audit report delivery; portal behind a single unlisted route) — yes / not yet / changed scope?

## Appendix — source notes

- Valoric (github.com/stussysenik/valoric, private, 2026-08): "Visual compiler — failures unrepresentable. One document, three verbs. Edit by pointing (Figma), wiring (Origami), or describing motion over it (Framer). The type system disposes of invalid edits." Related: valoric-nuxt ("type intent, get a live page", typed IR kernel), valoric-flutter ("closed-algebra IR kernel; apps are data; canvas, text, and running app are projections of one artifact"), + 15 framework ports.
- Lovable: $200M ARR Nov 2025 (Bloomberg); $330M Series B Dec 2025 ($6.6B); $400M Series C Aug 2026 ($13.3B); 60M projects / 900M monthly visitors (Wikipedia, sourced there).
- Rork (rork.com, docs.rork.com, updated 2026-11-11): credits from $20/mo (100 credits) to $1,800/mo (10,000 credits); Design mode (free, 35 credits/mo) vs Build mode; SwiftUI/Kotlin/web output; Rork Web (Vite+React), Rork AI Cloud (150+ models), Rork Max (Apple Watch/Vision Pro/widgets/games).
- v0 (v0.app): Free (7 msgs/day); Plus/Business per-seat; token-priced (Mini $1.20, Pro $10, Max $25 out /1M).
- Median.co / GoNative: SOC 2 web→app wrappers; $20–$100/mo typical; Apple 4.2 exposure.
- Expo (expo.dev, 2026-11): positions as "Agentic Mobile Infrastructure — CLI, Skills, MCP".
- This repo: README.md, docs/decisions.md (DR-1..DR-17), tasks/todo.md — the pipeline reality the product stands on.
