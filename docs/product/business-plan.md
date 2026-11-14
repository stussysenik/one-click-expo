# OneClick Expo — the business plan (proposal)

**Status:** Proposal for owner review, 2026-11-14. Consistent with **DR-20** (services-first, bootstrap). Proposes one scope change — defer Phase 1 A3/A4 until three paid audits exist — which needs a new DR. Nothing here is approved until you say so.

**The one sentence:** OneClick Expo is a productized migration firm: the deterministic engine does the work, a human signs the escalations, and the receipt is what you sell.

---

## 1. The recommendation, in five moves

1. **Sell the migration before you build the platform.** The engine is already ahead of the market; demand is not proven. The next dollar comes from a sales conversation, not a feature.
2. **Productize the service.** Free triage → paid audit (credited) → fixed-band migration → handoff → retainer. Fixed scope, fixed price, 50% upfront. No hourly billing.
3. **Keep the engine private; sell the evidence.** The client owns the output. You own the engine, the escalation corpus, and the benchmark data. Trade secret + contract, not patents.
4. **Build three things in the next 90 days:** a one-page migration scorecard, a PDF receipt, a monthly drift report. Defer the portal, billing automation, and Create mode.
5. **Stay solo and bootstrap.** The honest ceiling is a $250k–400k/yr boutique with 80%+ margins, not a venture-scale platform. More than that requires leverage (agency white-label, a monitor product, a second delivery person), not more code.

The rest of this document is the math and the mechanics behind those five moves.

---

## 2. What is actually being sold

Not "an app." Not "AI code generation." The client is buying four things, in this order:

| What they buy | Why they pay | What proves it |
|---|---|---|
| **A migration that survives review** | Their web app is the product; the store is the distribution; a wrapper gets rejected under Apple 4.2 | The gate verdict + the receipt |
| **A fixed price and date** | A rewrite is $50k–250k and a quarter; a mobile hire is $150k–250k/yr; an agency retainer is open-ended | Signed scope + bands |
| **Ownership** | They keep the code, the repo, the App Store account, the design system | Work-for-hire + handoff |
| **Accountability** | Someone signs the escalation list and stands behind the green gate | The guarantee, keyed to the exit code |

**Positioning, honestly:**

- vs **Lovable / v0 / Rork**: "They generate a new app and hope. We migrate the one you already have — with a receipt." Never "better than Codex."
- vs **Codex / Claude Code**: "They write code and you review it. We migrate the app and you sign the escalations." A generator vs a delivery guarantee; both statements are true.
- vs **Median / Capacitor wrappers**: "Your App Store rejection letter, but with a receipt."
- vs **a native rewrite**: "Weeks, not quarters. Your tokens, your code, owned."

The phrase "better than Codex" should not ship. It is a comparison the buyer can falsify in an afternoon, and it sells the wrong thing: generation, not accountability.

---

## 3. Who pays, and why now

**Primary ICP:** a B2B software company with a React-family web app (Next.js, Vite, CRA), roughly 20–200 screens, paying customers, no mobile team, and a trigger event:

- An App Store rejection under **4.2 Minimum Functionality** after trying a wrapper.
- An enterprise buyer requires a mobile app, offline mode, or native auth.
- Sales needs a mobile demo to close deals.
- A competitor shipped an app; mobile became table stakes.
- A funded company needs a native presence before a launch or a board milestone.

**Secondary ICP:** web agencies that build client apps and get asked for mobile. They own the client relationship; you own the engine. This is the distribution lever, not the first sale.

**Not ICP:** consumer social, games, Flutter/Swift/Kotlin codebases, pre-product startups, apps under ~10 screens (the fixed cost eats the deal), and anything requiring deep native SDK work in v1.

**Why now:** the generation market is crowded and funded; the migration market is empty and service-shaped. Apple 4.2 keeps wrapper demand alive, and Expo is the standard substrate. You do not need a large TAM; you need 20 clients a year at $15k. That is a $300k business, which is the actual target.

---

## 4. The offer ladder

Recommended changes from the current README tiers are marked **↑**. The reason for every increase is the same: the sales cycle and the human gate time, not the code.

| Step | Offer | Price | What they get | Terms |
|---|---|---|---|---|
| 0 | **Triage** | Free | 20-minute `ocex analyze` run → one-page scorecard: routes, screens, tokens, top blockers, migratability score, band estimate | No repo retained; NDA optional; this is the data engine |
| 1 | **Fidelity Audit** | **$1,000 flat** (first 5: $500) **↑** | Full analysis, hardest-screen proof, escalation list with `file:line`, PDF receipt, 30-minute walkthrough, price hold | Paid upfront; 100% credited against migration within 30 days |
| 2 | **Core Migration S** | **$7,500** **↑** | ≤80 artifacts / ≤20 screens, 2 weeks, token SSOT, native navigation, EAS preview build, 4.2 pre-flight, handoff docs, 30 days of fixes | 50% upfront, 50% at green gate; fixed scope from the signed audit |
| 3 | **Core Migration M** | **$15,000** | 80–150 artifacts / 20–50 screens, 4 weeks, same deliverables | Same |
| 4 | **Core Migration L** | **$25,000** **↑** | 150+ artifacts / 50+ screens, 6 weeks, same deliverables | Same |
| 5 | **Full Handoff** | **+$5,000–10,000** | CI/CD, tests, runbook, 60 days support, store submission support (client submits under their own account) | Added to the migration |
| 6 | **Native Care retainer** | **$1,500–3,000 / mo / app** | OTA parity updates, OS-bump rebuilds, monthly drift report, 2-hour response on store-blocking issues | Monthly or annual prepay; 3-month minimum |
| 7 | **Drift Monitor** (later) | **$300–800 / mo / app** | Automated monthly drift report + alerts; no human in the loop | After 5+ retainers exist; this is the productized retainer |
| 8 | **Agency white-label** (later) | **$5,000–10,000 / migration** + $500/mo platform | The agency sells; you deliver under their brand; the receipt carries your gate | After 3 case studies; this is the distribution leverage |

**Pricing rules:**

- Price the **artifact count and risk**, never the hours. The audit produces the band; the band is the quote.
- **50% upfront** on every migration. No net-30, no "pay when it ships." Cash is the constraint.
- **Scope is the signed audit.** Anything outside it is a written change order, priced before work starts.
- **No equity, no revenue share, no "we'll figure it out."** Cash or decline.
- **The guarantee:** green gate or we fix it free; if the store rejects the app for a defect the gate should have caught, the audit fee is credited and the fix is free. The guarantee is honest because the exit code is objective. Do not guarantee App Store approval — Apple is not yours to promise.

**The first-two discount:** the first two migrations can go at $7,500 in exchange for a named case study and a testimonial. That is a marketing expense, not a price cut. After the second case study, the floor is $10,000.

---

## 5. The math (honest, not a pitch)

**Marginal cost per migration:**

| Cost | Amount | Source |
|---|---|---|
| Expo Build (Android / iOS) | $1 / $2 per build (medium), $4 iOS large | expo.dev/pricing, fetched 2026-11-14 |
| Builds per migration | 10–20 | 2 platforms × dev/preview/prod × retries |
| EAS plan | $19/mo Starter or $199/mo Production | expo.dev/pricing |
| LLM (advisory only; the gate is deterministic) | $5–20 per migration | current pipeline design |
| Human gate time | 15–25 hours | estimate from the fixture + showcase runs |
| **Cash cost** | **~$50–150 per migration** | excluding your time |

The cash margin is 95%+. The real cost is **calendar time and sales attention**, not compute.

**Capacity:**

- 1 audit = 1–2 days.
- 1 migration = 2–6 weeks calendar, 15–25 human hours at gates.
- 1 retainer = 2–4 hours/month.
- Solo sustainable capacity: **8–10 migrations/year, 20 audits/year, 8–12 retainers** — roughly 30–40 hours/week, with sales folded in.

**Year 1 (realistic, starting from zero):**

| Line | Volume | Revenue |
|---|---|---|
| Audits | 12 × $750 avg | $9,000 |
| Migrations | 2 × $7,500 + 2 × $12,000 | $39,000 |
| Handoffs | 2 × $7,500 | $15,000 |
| Retainers | 3 × $2,000 × 6 months avg | $36,000 |
| **Total** | | **~$99,000** |

**Year 2 (with 2 case studies and higher prices):**

| Line | Volume | Revenue |
|---|---|---|
| Audits | 20 × $1,000 | $20,000 |
| Migrations | 2 × $10,000 + 4 × $15,000 + 2 × $25,000 | $130,000 |
| Handoffs | 4 × $7,500 | $30,000 |
| Retainers | 8 × $2,500 × 6 months avg | $120,000 |
| **Total** | | **~$300,000** |

**The ceiling:** ~10 migrations + 10 retainers + 20 audits is a **$400k–500k/yr** solo business at capacity. That is a good business. It is not a venture outcome, and pretending otherwise leads to the wrong decisions. To exceed it, add leverage: white-label delivery for agencies, the Drift Monitor product, or a second engineer. Those are year-3 decisions, not year-1 builds.

**What the buyer compares against:**

- A rewrite: $50k–250k, 3–6 months, plus a mobile hire.
- A mobile hire: $150k–250k/yr, plus benefits and ramp.
- A wrapper: $20–100/mo, plus a 4.2 rejection and a rebuild.
- Doing nothing: lost enterprise deals and a competitor's app in the store.

At $15k, the migration is a rounding error against the alternatives. That is the anchor. Never anchor against $49 wrapper tools or against Codex; those are different categories.

---

## 6. How the money arrives

**The motion, in order:**

1. **Free triage.** "Send me the repo. I'll send a one-page migration scorecard in 24 hours. No call required." This costs you 20 minutes, filters tire-kickers, and produces the demand dataset. The analyzer output is routes, tokens, seams, and blockers — not the engine.
2. **Live screenshare audit.** In the sales call, run the analyzer on their repo while they watch. They see the output, never the internals. This closes harder than any deck because it is their code, not a demo.
3. **Paid audit.** $1,000, credited. Deliver the PDF receipt and a 30-minute walkthrough. The receipt contains the escalation list, the band, the price hold, and the guarantee. Ask for the migration decision at the end of the walkthrough.
4. **Migration.** 50% upfront. One migration at a time. Weekly written status: artifacts verified, escalations open, decisions needed, days to green. The client signs escalations; you never auto-resolve them.
5. **Handoff.** Source, EAS build, 4.2 pre-flight bundle, runbook, README verdict ("verified by OneClick, date, score"). The client submits under their own Apple/Google account — Apple 4.2.6 requires the content provider to submit, and it protects both sides.
6. **Retainer.** Proposed at handoff, not after. "The app is green today; here is what keeps it green: OTA parity, OS bumps, a monthly drift report." 3-month minimum.

**Channels that fit solo:**

- **Agency partnerships** (10–20 web/React agencies): they have clients asking for mobile; you have the engine. White-label or referral fee. This is the highest-leverage channel.
- **Expo ecosystem**: community, docs, and eventually a partner listing. Do not depend on Expo's roadmap; use its distribution.
- **Evidence content**: "We migrated a 64-artifact Vercel Commerce fork; here is the receipt." Not thought leadership — artifacts.
- **Direct outreach to 4.2 rejection stories**: search the App Store review forums, LinkedIn, X, and agency Slack groups. The rejection letter is the warmest lead in the market.
- **Warm intros**: prior clients, GitHub followers, the Nuxt/Flutter communities you already know.

**Channels that do not fit yet:** paid ads, SEO, Product Hunt, a self-serve launch, high-volume cold email. You do not have the brand or the budget, and the deal size does not support the CAC.

**The 90-day validation plan:**

| Week | Action | Output |
|---|---|---|
| 1 | Build `ocex analyze --scorecard` (JSON + one-page HTML) and `ocex report --pdf` | The two sales artifacts |
| 1 | Put the showcase + booking link on one URL; record a 90-second before/after | The one link you send |
| 2 | 30 triages: 10 agencies, 5 Expo community, 5 VC portfolio ops, 5 4.2 rejection stories, 5 warm intros | `triage.csv` with stack, screens, blockers, score, band, trigger, budget, timeline |
| 2–3 | 5 live screenshare audits | 5 audit conversations |
| 3–4 | 5 paid audits at $500–1,000 | 5 receipts, 5 migration proposals |
| 4–8 | 2 migrations signed and delivered | 2 case studies + 2 retainer proposals |
| 8–12 | 1 retainer signed; raise prices for the next cohort | First recurring revenue |

**Kill criteria:**

- 30 triages → fewer than 3 paid audits: the offer or the ICP is wrong. Change the segment or the price, not the engine.
- 3 audits → 0 migrations: the audit is not converting. Fix the price hold, the scope, or the guarantee — not the code.
- 2 migrations → 0 retainers: the retainer value is invisible. Add the monthly drift report and the store-blocking SLA.
- Time per migration > 40 human hours: the band is wrong or the client is out of scope. Raise the floor or decline.
- 90 days with no paid audit: stop building and take 20 more conversations. The engine is not the problem.

---

## 7. The data engine (what "user needs some data" actually means)

Three datasets, all generated by the work you are already doing:

| Dataset | What you record | What it buys you |
|---|---|---|
| **Demand** | Every triage: stack, routes, screens, blockers, score, band, trigger, budget, decision timeline, objection | ICP precision, pricing power, the sales script |
| **Delivery** | Per migration: artifacts, escalations, human minutes, build cost, days to green, rework | Which band is profitable; which clients to refuse |
| **Outcome** | Store acceptance, time to first build, crash-free sessions, retainer incidents | Case studies, benchmarks, the guarantee's track record |

**Instrumentation to build (small, high-leverage):**

- `ocex analyze --scorecard <out.json>` — the triage artifact. JSON plus a one-page HTML render.
- `ocex report --pdf` — the receipt, generated from the report. No hand-typed numbers.
- `ocex drift --web <dir> --native <dir>` — token/route drift, the monthly retainer report.
- `ocex stats` — aggregate, anonymized delivery stats. Only with client consent.

**The compounding asset:** after 20 migrations, you own the only benchmark of **web→Expo migratability**: median score by stack, the top 20 blockers, time-to-green by artifact count, the escalation rate by framework. Publish it twice a year as a report. It is marketing, pricing power, and a moat at the same time. Anonymize; never publish client names or code.

---

## 8. Defensibility: why a funded firm will not take this

The engine is necessary but not the moat. A funded competitor can clone a deterministic transformer in months. What they cannot clone quickly:

| Moat | Why it holds | What weakens it |
|---|---|---|
| **Market shape** | $10k–30k fixed-scope, high-touch deals are below a funded firm's minimum ACV; their sales cost exceeds the deal | A funded firm decides to buy the market with a loss leader |
| **Evidence corpus** | Every migration adds escalation recipes, healer rules, and benchmark data. A competitor starts at zero | You stop delivering; the corpus goes stale |
| **Trust / brand** | The receipt, the guarantee, "verified by OneClick" in READMEs. Trust is slow to build, fast to lose | One silent wrong output; one overclaimed guarantee |
| **Distribution** | Agency partnerships and Expo ecosystem relationships; a big firm will not manage 20 small agencies | You depend on one agency or one platform |
| **Switching costs** | The retainer, the ledger, the monthly drift report. The client owns the code; you own the ongoing verification | The client hires in-house and drops the retainer |
| **Speed** | Solo + deterministic = weekly iteration; a big firm has process and a roadmap | You burn out or build the wrong thing |

**The honest answer to "won't big firms take it":** they might add a generic "migrate from web" feature to a funded AI builder (Rork or Lovable are the likely ones). Your defense is not secrecy or speed of code; it is **depth in Expo, the receipt, the guarantee, and the agency distribution**. If a big firm enters, the best outcome is that they acquire you or route the specialist work to you — not that you out-build them. Build to be the default specialist, not the biggest platform.

**What is not a moat:** the idea, the UI, the prompt, the model, the IR, the chat experience. Do not spend time hiding the idea; hide the implementation and the client data.

### IP posture

- **Trade secret + contract, not patents.** A patent costs $15k–30k, publishes the method, and is hard to enforce solo. Use NDA, work-for-hire, no-reverse-engineering, no-benchmark-publication-without-consent, and a clear IP clause.
- **The split:** the client owns the migrated app, the repo, the design tokens, and the App Store account. OneClick Expo owns the engine, the pipeline, the healer corpus, the diagnostic taxonomy, and the anonymized benchmark data. Say this in one sentence in every proposal; it is a trust lever, not a legal chore.
- **Never submit apps on the client's behalf.** Apple 4.2.6 (fetched 2026-11-14) says apps created from a commercialized template or app generation service will be rejected unless submitted directly by the provider of the app's content. The client owns the developer account and submits; you provide the pre-flight evidence. This protects the client and keeps your guarantee honest.
- **Public showcase = output only.** The repo stays private. The showcase publishes the receipt, the before/after, and the verdict — never the transformer, the IR, the prompt, or the client code. Anonymize receipts; get written permission for names.
- **Open standard, closed implementation (later).** After 10+ migrations, publish the receipt schema and diagnostic codes as a spec. It makes you the reference and builds trust; competitors can copy the codes but not the corpus. Do not open-source the pipeline in the next 12 months.
- **Contracts:** mutual NDA before a repo is shared; work-for-hire for the output; a limited license for the engine; no benchmark use without consent; no reverse engineering; no solicitation of your subcontractors. Have a lawyer review the template once; do not reinvent it per deal.

---

## 9. The solo operating model

The constraint is not code; it is **your calendar**. Protect it:

- **One migration at a time.** Two only if one is in handoff.
- **Two audits per week maximum.** Audits are sales, not delivery; they must not eat the migration.
- **Sales before noon, delivery after.** The pipeline is asynchronous; the client conversation is not.
- **A weekly written status** for every active engagement: verified, escalated, decisions needed, days to green. This is the product's trust mechanism and your defense against scope creep.
- **A hard stop on custom work** outside the signed audit. Change order or decline.
- **A monthly P&L** with four lines: audits, migrations, handoffs, retainers. If a line is below plan for two months, cut the offer, not the price.
- **A "do not build" list** on the wall: portal, billing automation, Create mode, template gallery, build farm, multi-tenant hosting. Each has a trigger; none is now.

**The founder trap to name:** building infrastructure feels productive and is socially acceptable; selling feels exposing and is not. The engine is already good enough to sell. Every hour on the portal is an hour not talking to a client. The next 90 days are a sales test, not a build test.

---

## 10. What to build next, and what to defer

**Build now (in this order):**

1. `ocex analyze --scorecard` — the triage artifact. This is the top of the funnel and the data engine.
2. `ocex report --pdf` — the receipt. This is the sales artifact.
3. `ocex drift` — the monthly retainer report. This is the recurring-revenue artifact.
4. The one-page site: showcase, 90-second before/after, receipt, booking link. No auth, no signup.
5. The sales kit: proposal template, SOW, NDA, redaction rules, guarantee language. One file each, not a legal department.

**Defer, with triggers:**

| Defer | Trigger to build |
|---|---|
| Portal / sign-in (A3) | 3 paid audits, or manual provisioning > 2 hours/week |
| Stripe automation (A4) | 5 paid audits; until then, Payment Links + manual provisioning |
| Create mode / IR emitter / templates | $5k MRR from services, or a design-partner cohort of 10 |
| Build farm / self-hosted runners | EAS queue time > 24 hours, or a client requires private builds |
| Multi-tenant hosting | A client requires a hosted preview; use a local export until then |
| Benchmark report | 20 migrations; publish the first one after the corpus exists |

**The scope change to approve:** Phase 1 as approved puts A3 (portal) and A4 (Stripe) before revenue. The business says invert that. The CLI + PDF + Payment Link can sell the first five audits without Clerk or Stripe keys. This is a change to approved scope; it needs a new DR (proposed DR-27 below) and your explicit yes.

---

## 11. Risks, kill criteria, and the counterargument

| Risk | Likelihood | Mitigation |
|---|---|---|
| No demand at $7.5k–25k | Medium | 30 triages before building; kill criteria above; design-partner discount for the first two |
| Apple changes 4.2 enforcement | Medium | Sell the migration, not the loophole; the app is genuinely native; track acceptance rate |
| Expo changes pricing / roadmap | Medium | EAS cost is pass-through; keep the web projection + token SSOT portable; no hard dependency on Expo AI |
| A funded AI builder adds migration | Medium | Go deeper into Expo, agencies, and the receipt; partner or be acquired, do not out-build |
| Client uses Codex/Claude Code in-house | Medium | They can generate code; they cannot sign the gate. Sell the audit and the guarantee, not the code |
| Solo burnout / key-person risk | High | One migration at a time; written runbooks; a second engineer only after $300k revenue |
| Scope creep destroys margin | High | Signed audit = scope; change orders in writing; refuse out-of-band work |
| A silent wrong output | Low but fatal | The gate never auto-resolves; escalations are signed; the receipt is the audit trail |

**The strongest counterargument to this plan:** services do not compound, and a solo consultant with a $300k ceiling is a job with extra steps. If the goal is a venture-scale company, this plan is too slow and too small, and a funded competitor could take the platform position while you deliver migrations. The answer is not to dismiss it: it is to choose. **This plan deliberately optimizes for cash, control, and a defensible niche, not for scale.** If you want the venture path, the plan changes: raise, hire sales, build self-serve, accept the burn, and compete on distribution. Do not try to do both at once.

**The Glacier rule:** if it reverses in five minutes, it is reversible. The first paid audit is reversible; a portal built before demand is not.

---

## 12. Decisions requested

1. **Approve the offer ladder and prices** (or edit the numbers): $1k audit, $7.5k/15k/25k migrations, $1.5–3k retainers.
2. **Approve the 90-day sales test** (30 triages, 5 audits, 2 migrations, 1 retainer) and the kill criteria.
3. **Approve the scope change:** defer A3/A4 until 3 paid audits; build scorecard + receipt + drift first. This needs a DR (proposed below).
4. **Approve the IP posture:** client owns output; OneClick owns engine/corpus/benchmarks; NDA + work-for-hire; no patents; no open-source pipeline in the next 12 months.
5. **Pick the first vertical** for the outreach list: B2B SaaS, agencies, or field service. The showcase is commerce; the first sales list should be one of these, not all three.

### Proposed DR-27 (append only after your yes)

> **DR-27 · Revenue before portal: the CLI + receipt + Payment Link sell the first audits.**
> Context: Phase 1 A3/A4 (portal + Stripe automation) are blocked on owner keys and do not close a deal; the first five audits can be sold and delivered with the existing CLI, a PDF receipt, and a Stripe Payment Link. The business constraint is demand, not infrastructure.
> Decision: defer A3/A4 until three paid audits exist or manual provisioning exceeds two hours per week. Build `analyze --scorecard`, `report --pdf`, and `drift` first. Revisit at the three-audit mark with real conversion data.
> Must stay true: the pipeline remains the delivery engine; the receipt is generated from real report JSON, never hand-typed; no client repo is retained without consent; the portal is a consumer of the gate, never a co-owner.

---

*Sources: `docs/product/vision-and-system-design.md` (market landscape, DR-20), `docs/product/roadmap.md` (M0–M4), `docs/product/story.md`, `docs/decisions.md` (DR-17, DR-20), Apple App Review Guidelines §4.2 / §4.2.6 (fetched 2026-11-14), Expo Services pricing (fetched 2026-11-14). Volume and revenue figures are estimates, labeled as such; no client data is used.*
