# OneClick Expo — the startup operating system

**Status:** Proposal for owner review, 2026-11-14. Companion to `docs/product/business-plan.md`. Does not change approved scope. The one scope change (defer A3/A4) still needs DR-27.

**Purpose:** decide which YC/Startup School documents are worth writing, fix the 80% of the plan that should not move, name the 20% that should, and answer the enterprise question honestly.

---

## 1. What YC actually asks for

YC does not ask for a 40-page business plan. It asks for clarity, evidence, and speed. The documents are a means to those three things.

### The document stack, in the order that matters

| Layer | Document | Question it answers | Do we need it now? |
|---|---|---|---|
| **Clarity** | One-liner / 10-word pitch | What is this, in one breath? | **Yes — this week** |
| Clarity | Problem → customer → solution → why now (1 page) | Why does this exist, and why now? | **Yes — this week** |
| Clarity | Lean Canvas (9 boxes) | What is the business model, on one page? | **Yes — this week** |
| Clarity | ICP + anti-ICP | Who is the customer, and who is not? | **Yes — this week** |
| Clarity | Competitive matrix | What do they use today, and why switch? | **Yes — this week** |
| **Evidence** | 10 customer interview notes | What do they actually do, not what they say? | **Yes — next 2 weeks** |
| Evidence | Demo / showcase | Can they see the effect in 90 seconds? | **Mostly exists** |
| Evidence | Paid audit receipts / LOIs | Will anyone pay? | **Next 30 days** |
| Evidence | Case study (before/after, time, cost, gate) | Does it work for someone real? | **After migration #1** |
| Evidence | Unit economics + weekly metrics | Is the business default-alive? | **Yes — simple version** |
| **Fundraising** | 10–12 slide deck | Would an investor fund this? | Only if raising |
| Fundraising | Financial model (18–24 months) | How much runway, what milestones? | Only if raising |
| Fundraising | SAFE / cap table / data room | What are they buying? | Only if raising |
| **Legal/ops** | Incorporation, IP assignment, NDA, MSA/SOW, contractor agreements | Can we sign and deliver? | **Before first paid audit** |
| Legal/ops | Privacy policy, terms, insurance | Can we handle client code? | **Before first paid audit** |
| Legal/ops | SOC 2 Type II | Can an enterprise trust us? | Later — enterprise trigger |

### What YC would tell you to skip right now

- The 40-page business plan.
- TAM/SAM/SOM theater. You need 20 clients a year, not a $50B TAM slide.
- A 5-year financial model. Build an 18-month model only if you raise.
- Org chart, brand book, 30-slide deck, detailed 12-month roadmap.
- Any document that delays the first customer conversation.

### The three documents that actually decide the next quarter

1. **The one-liner** — if you cannot say it in one sentence, the customer cannot repeat it.
2. **The 10 interview notes** — past behavior, current spend, trigger event, what they tried, who decides.
3. **The first paid audit receipt** — evidence that the problem is worth $1,000 before it is worth $15,000.

Everything else is supporting material.

### YC Startup School lectures worth the time

From the Startup School curriculum:

- **How to Plan Your MVP** — Michael Seibel. Scope the smallest thing that proves demand.
- **How to Get Users and Grow** — Gustaf Alströmer. Do things that don't scale; talk to users; iterate.
- **How to Launch Your Company in the Press** — Kat Manalac. Only relevant after the first case study.
- **How and When to Apply to YC** — Dalton Caldwell. Apply when you have progress, not when you have a plan.
- **Modern Startup Funding** — Carolynn Levy. Only if you raise; SAFE mechanics.

Adjacent canon that matters more for this business:

- **Paul Graham, "Do Things That Don't Scale"** — sell audits one at a time; run the analyzer live on the call; recruit the first clients manually.
- **Paul Graham, "Default Alive or Default Dead"** — know the month you become cash-flow positive; this business can be default-alive from audit #1.
- **Paul Graham, "Startup = Growth"** — a services business grows by referrals and retainers, not by a launch.
- **The Mom Test** — ask about past behavior and money spent, never "would you use this?"
- **Lean Canvas** — the one-page model in §3.
- **YC's "make something people want"** — for a service, that means "make something people will pay for before you build the platform."

---

## 2. The one-liner and the narrative

**Five words:** Verified web-to-native migration.

**One sentence:** OneClick Expo turns your existing web app into a native Expo app — fixed price, fixed date, owned source, with a receipt that proves it survived the gate.

**One paragraph:** Companies have a web app their customers need on their phones. The alternatives are a $50k–250k rewrite, a $30/mo WebView wrapper that Apple rejects under 4.2, or nothing. OneClick Expo runs a deterministic pipeline over the existing codebase, migrates it to Expo with token parity, and refuses to call it done until the verification gate has nothing severity-E left to confess. What the machine cannot prove, a human signs. The output is the client's: the repo, the design system, the App Store account. The receipt is ours.

**Why now:** Apple 4.2 keeps wrapper demand alive; Expo is the standard substrate; AI generation is abundant and unverified; buyers are tired of loops and want accountability. The rewrite alternative has never been more expensive relative to the migration.

**Why you:** 300-odd repos across React/Svelte/Flutter/Nuxt; one repo that compressed the whole problem into a token SSOT, a deterministic AST pipeline, a ledger FSM, and an evidence-first gate; a working showcase with a real receipt. The credibility is the artifact, not the pitch.

---

## 3. The Lean Canvas

| Box | OneClick Expo |
|---|---|
| **Problem** | The web app is the product; mobile is expected. Wrappers get rejected under Apple 4.2. Rewrites cost $50k–250k and a quarter. Nobody verifies the migration. |
| **Customer segments** | Beachhead: mid-market B2B SaaS with a React-family web app, 20–200 screens, no mobile team, a trigger event. Secondary: web agencies that need a mobile delivery partner. Later: enterprise with private deployment. |
| **Unique value proposition** | The native app your web app deserves — migrated, verified, owned, with a receipt. Fixed price, fixed date. |
| **Solution** | Deterministic analyze → plan → transform → verify → heal; human escalations; Expo output; receipt; retainer. |
| **Channels** | Agency partners; direct outreach to 4.2 rejection stories; Expo community; evidence content; warm intros. |
| **Revenue streams** | Audit; migration bands; handoff; retainer; later Drift Monitor and agency white-label. |
| **Cost structure** | Expo builds ($1–4/build), compute, 15–25 human hours per migration, sales, legal, insurance. |
| **Key metrics** | Triage→audit, audit→migration, migration→retainer, human hours/migration, gate pass rate, store acceptance. |
| **Unfair advantage** | The migration corpus + the receipt + the niche focus + the willingness to do $10k deals. Not the code. |

---

## 4. Problem and value

### The job to be done

| Layer | What the buyer is really buying |
|---|---|
| **Functional** | "Get our web app into the App Store as a real native app without a rewrite." |
| **Emotional** | "Don't waste a quarter. Don't get rejected. Don't bet the roadmap on a wrapper." |
| **Social** | "Look competent to the board, the CTO, and the team. Ship something we're proud of." |
| **Economic** | "Cheaper than a rewrite or a mobile hire; faster than hiring; fixed price; no surprise invoice." |

### The alternatives, honestly

| Alternative | Cost | Time | What goes wrong |
|---|---|---|---|
| Full rewrite | $50k–250k | 3–6 months | Expensive, risky, competes with the roadmap |
| WebView wrapper | $20–100/mo | Days | Apple 4.2 rejection; bad UX; rebuild later |
| Mobile hire | $150k–250k/yr | 3–6 month ramp | Expensive; one person; still needs a migration plan |
| Codex / Claude Code in-house | Tokens + engineer time | Weeks–months | You own the verification, the escalations, and the store risk; no accountability |
| Do nothing | Lost deals | — | Competitor app; enterprise buyer walks |
| **OneClick Expo** | **$7.5k–25k** | **2–6 weeks** | **Fixed scope, signed escalations, receipt** |

### The value, in one sentence per buyer

- **CTO:** "You get a native app with your design system, owned source, and a gate report your team can audit."
- **CEO:** "You get the mobile app without a quarter-long rewrite or a mobile hire."
- **Head of Product:** "You get the store submission evidence and a fixed date."
- **Agency:** "You get a mobile delivery partner without hiring a mobile team."

---

## 5. Ideal customer profile

### Beachhead: mid-market B2B SaaS

| Dimension | Fit | Why |
|---|---|---|
| Company size | 10–200 employees, $1M–$50M ARR | Can decide in <30 days; has budget; pain is acute |
| Stack | React, Next.js, Vite, modern CSS/tokens | The pipeline handles it; the audit can prove it |
| Surface | 20–200 screens, 4–20 routes | Enough value to pay; not so large it becomes a program |
| Mobile state | No mobile team, or a backlogged one | The buy case is speed, not capability |
| Trigger | 4.2 rejection, enterprise buyer, launch deadline, competitor app | Urgency creates the budget |
| Buyer | CTO / VP Eng / Head of Product; CEO for smaller deals | One or two decision makers |
| Code access | Willing to share under NDA | The audit needs the repo |
| Budget | $10k–30k discretionary | Fits the band; no procurement committee |

### Secondary: web agencies

- They have 10–50 client web apps and get asked for mobile.
- They own the client relationship; you own the engine.
- They can white-label or co-sell.
- This is the highest-leverage channel because one agency can bring five deals.

### Later: enterprise / Fortune 500

- Large deal size ($50k–150k+), but 6–12 month sales cycles, security review, procurement, private deployment.
- Not the first customer. Earn it with case studies and a private deployment option.

### Anti-ICP (say no)

- Pre-product startups with no paying customers.
- Apps under ~10 screens; the fixed cost eats the deal.
- Flutter, Swift, Kotlin, or legacy non-React codebases.
- Consumer social, games, marketplaces with heavy native SDK needs.
- Companies that want a $49 wrapper, equity-only, or an open-ended hourly engagement.
- Enterprise procurement before you have a security package.

---

## 6. The 80/20 plan

The 80% is the thesis that should not move without a fundamental reason. The 20% is the business experiment that should move on evidence.

### The fixed 80% (change only with a written DR)

| # | Fixed decision | Why it must stay |
|---|---|---|
| 1 | **Problem:** existing web app → native app; wrappers fail; rewrites are expensive | This is the only wedge that is not crowded |
| 2 | **Gate:** deterministic verification, stable diagnostic codes, human escalations, no silent fixes | This is the trust engine and the receipt |
| 3 | **Output:** Expo / React Native, owned source, token parity | The client's ownership is the trust lever |
| 4 | **Offer shape:** audit → migration → handoff → retainer | Each step funds the next; the audit is the sales instrument |
| 5 | **IP split:** client owns output; OneClick owns engine/corpus/benchmarks | Protects the business and gives the client confidence |
| 6 | **Honesty:** no overclaiming, no auto-green, no "better than Codex" | One silent wrong output kills the brand |
| 7 | **Unit economics:** fixed price, 50% upfront, 80%+ margin | Cash is the constraint; hourly billing kills the model |
| 8 | **Beachhead:** mid-market B2B SaaS with a trigger | The only segment that can decide fast and pay |

### The flexible 20% (test, measure, keep or kill)

| # | Variable | Test | Signal |
|---|---|---|---|
| 1 | Vertical | B2B SaaS vs agencies vs field service vs commerce | Which replies, books, and pays fastest |
| 2 | Price | $7.5k vs $15k vs $25k; audit $500 vs $1k | Conversion and margin per band |
| 3 | Channel | Outbound vs agency partners vs content vs Expo community | CAC and cycle time |
| 4 | Delivery shape | Done-for-you vs done-with-you vs white-label | Human hours and margin |
| 5 | Product surface | CLI-only vs hosted scorecard vs portal | Where the client drops off |
| 6 | Guarantee | Fix-free vs audit credit vs both | Close rate and dispute rate |
| 7 | Geography | Local vs US vs English-speaking remote | Payment friction and time zone |
| 8 | Retainer | $1.5k vs $2.5k vs $3k/mo | Attach rate and churn |

### The pivot rule

**Change the who or the how, not the what or the why.**

- A **20% pivot** changes the segment, price, channel, delivery shape, or surface. Run it as a 2-week experiment; record the result in the ledger.
- An **80% pivot** changes the problem, the gate, the output, the offer shape, the IP split, or the honesty. That is a new company thesis; stop, write a DR, and re-plan.
- If the evidence says "the problem isn't painful," that is an 80% signal. Do not paper over it with a new landing page.
- If the evidence says "this segment doesn't buy," that is a 20% signal. Change the segment and re-run.

### Pivot triggers

| Evidence | Read | Action |
|---|---|---|
| 30 triages → <3 paid audits | Offer or segment is wrong | Change one variable; re-run 2 weeks |
| 3 audits → 0 migrations | Audit doesn't convert | Fix price hold, scope, or guarantee |
| 2 migrations → 0 retainers | Retainer value is invisible | Add drift report + SLA; ask at handoff |
| CAC > 25% of deal | Channel is wrong | Move to partners or referrals |
| >40 human hours per migration | Band is wrong or client is out of scope | Raise floor or decline |
| One segment converts 3× | Product-market fit signal | Double down; stop spreading |
| A funded competitor enters | Market validation | Specialize deeper or partner; do not broaden |
| A client asks for on-prem | Enterprise signal | Build private deployment only after 3 asks |

### Review cadence

- **Weekly:** triages, audits, migrations, retainers, cash, human hours.
- **Monthly:** one 20% experiment; keep or kill; update the Lean Canvas.
- **Quarterly:** re-read the fixed 80%; if it still holds, do not touch it; if it doesn't, write a DR.

---

## 7. Fortune 500 and the enterprise question

### Why enterprises cannot just use it internally

There are two different questions here, and they have different answers.

#### A. Why they cannot build it themselves (build vs buy)

They can. The question is whether they should.

- **Opportunity cost:** an internal platform team is backlogged on the product roadmap; a one-off migration is not a repeatable competency.
- **Hiring cost:** a mobile team is $500k–1M+/yr fully loaded; a fixed migration is $15k–50k.
- **Time:** a rewrite is 2–4 quarters; the migration is weeks.
- **Risk:** the internal team owns the store rejection, the accessibility floor, and the 4.2 evidence; a specialist owns the outcome.
- **The Notion/Cisco signal:** even well-funded companies with elite teams spend years on rewrites, or dedicate a special team with unlimited AI tokens. Most companies are not Notion or Cisco. The buy case is speed and accountability, not capability.

#### B. Why they cannot use a hosted solo-founder service today (the real blockers)

This is the honest part. A Fortune 500 will not send its source code to an unknown hosted analyzer. The blockers are:

| Blocker | What it means | What it takes |
|---|---|---|
| **Code residency / IP** | Source is among their most sensitive assets; a third-party service is a vendor-risk review | NDA, DPA, private deployment / on-prem, no code retention |
| **Security review** | SOC 2 Type II, ISO 27001, pen test, insurance, incident response | 12–18 months and real money; not a solo-founder first step |
| **Procurement** | MSA, legal, infosec, references, SLAs, business continuity, escrow | 6–12 month cycle; a $15k deal can cost $50k+ to sell |
| **Compliance** | Financial services, healthcare, government; data residency, accessibility, audit logs, SSO/SCIM | Industry-specific evidence and contracts |
| **Technical fit** | Monorepos, custom design systems, micro-frontends, GraphQL, native SDKs, feature flags | The audit must say no honestly; scope to React-family |
| **Organization** | Design system owners, mobile team, legal, Apple account, multiple budget owners | An executive sponsor and a fixed outcome |
| **Apple 4.2.6** | Apps from commercialized template/app generation services must be submitted by the content provider | The client owns and submits under its own account; you provide pre-flight evidence |

**The one-line answer:** the enterprise cannot use a black-box migration on confidential code, and it cannot buy a $15k outcome through a $50k procurement process. The product must become a private-deployment, auditable, contracted engagement before the enterprise will touch it.

### Why they might buy anyway

- A specific app with a hard deadline: an enterprise customer, a conference, a regulatory requirement.
- A wrapper rejection under 4.2.
- A backlogged mobile team and an executive sponsor.
- A fixed-price, fixed-date outcome with a receipt for the board.
- A design-partner pilot with a private deployment and a named operator.

### What the enterprise offer looks like (later)

| Element | Shape |
|---|---|
| Deployment | Private VPC or dedicated machine; code never leaves; local CLI under NDA |
| Security | SOC 2 Type II, DPA, pen test, insurance, references |
| Contract | MSA, SOW, IP assignment, indemnity, SLA, support |
| Price | $50k–150k+ pilot/migration; $5k–15k/mo retainer |
| Sales | 6–12 months; executive sponsor; proof of value; industry case study |
| Partner | Systems integrator or agency; enterprise procurement prefers a known vendor |

### Why not start there

- The sales cycle kills a solo founder.
- The security work is a full-time job.
- The technical fit is narrower (custom stacks, native SDKs).
- The cash comes later, after the legal and security spend.
- Start mid-market and agencies, earn the case studies, then go enterprise with a private deployment.

### The Notion/Cisco nuance

Notion is not a customer; it is an existence proof that rewrites are expensive, and that elite teams are using AI tools internally. Cisco giving a 27-year-old unlimited tokens to rewrite 98% of legacy code is the same signal. It validates the pain, but it also means the competitive frame is **verified migration vs internal AI rewrite**, not "we are the only way."

Your answer to "we can do this with Codex": *Codex generates; we verify and sign. The gate, the receipt, the store pre-flight, and the accountability are the product. If you have a 50-person platform team and 12 months, you can do it. Most companies don't.*

Do not overuse Notion. It was a core architecture rewrite, not a web→native migration. Use it as a cost-of-rewrite analogy, not as market proof.

---

## 8. The documents to produce now

### This week

- [ ] One-liner (this doc, §2) — edit until it feels true.
- [ ] Lean Canvas (this doc, §3) — one page, no more.
- [ ] ICP + anti-ICP (this doc, §5) — pick the beachhead.
- [ ] 10 interview script (The Mom Test: past behavior, current spend, trigger, decision maker).
- [ ] `ocex analyze --scorecard` output — the triage artifact.
- [ ] `ocex report --pdf` — the receipt.
- [ ] NDA + SOW template — one lawyer review, not a legal department.

### Next 2 weeks

- [ ] 10 customer interviews; notes in `docs/product/interviews/` (or a private file, not the repo).
- [ ] 3 free triages; `triage.csv` with stack, screens, blockers, score, band, trigger, budget, timeline.
- [ ] 1 live screenshare audit.
- [ ] Update the Lean Canvas with what you learned.

### Next 30 days

- [ ] 5 paid audits at $500–1,000.
- [ ] 2 migrations signed at $7.5k–12k.
- [ ] 1 case study (anonymized if needed).
- [ ] Simple financial model: cash in, cash out, runway, default-alive date.
- [ ] Weekly update template in use.

### Only if raising

- [ ] 10–12 slide deck.
- [ ] 18–24 month financial model.
- [ ] SAFE, cap table, data room.

### Not now

- 40-page business plan.
- TAM/SAM/SOM.
- 5-year forecast.
- Org chart.
- 30-slide deck.
- Brand book.
- Detailed 12-month roadmap.

### The weekly update template

```
Week of:
Shipped:
Learned:
Metrics: triages __ / audits __ / migrations __ / retainers __ / cash __
Blocked:
Next week:
```

YC's weekly update is not a report to investors; it is a forcing function to ship and learn every week.

---

## 9. The honest counterargument

YC would push back on this plan in three ways:

1. **Services don't scale.** True. But the service is the wedge that funds the engine and the corpus. The product is the receipt, the drift monitor, and the agency white-label. Do not pretend the service is a SaaS.
2. **The plan is too complex.** Also true. The next 90 days have one job: 30 triages, 5 audits, 2 migrations, 1 retainer. Everything else is noise.
3. **Talk to users before writing documents.** The most important document is 10 interview notes and a paid audit. If you write the deck before the receipts, you are avoiding the market.

The response is not to dismiss the critique; it is to sequence it: **sell first, write the case study second, build the platform third.** If the first five audits convince no one, the documents are irrelevant. If they do, the documents write themselves from the evidence.

---

## 10. Decisions requested

1. **Approve the one-liner and the Lean Canvas** (or edit them).
2. **Approve the beachhead:** mid-market B2B SaaS with a trigger, agencies as the second channel, enterprise later.
3. **Approve the 80/20 split** and the pivot triggers; the fixed 80% changes only by DR.
4. **Approve the document stack:** write the clarity + evidence docs now; skip fundraising docs until there is a reason.
5. **Approve the enterprise posture:** no Fortune 500 push until private deployment + security package exist; use them as a later segment, not the beachhead.

---

*Sources: YC Startup School curriculum (startupschool.org, fetched 2026-11-14); YC Startup Playbook / Paul Graham essays (canon, not fetched in full); Lean Canvas (Ash Maurya); The Mom Test (Rob Fitzpatrick); Apple App Review Guidelines §4.2 / §4.2.6 (fetched 2026-11-14); `docs/product/vision-and-system-design.md`; `docs/product/business-plan.md`; `docs/decisions.md` (DR-20). Market figures and revenue ranges are estimates, labeled as such. The Notion/Cisco references are public examples of rewrite cost, not customer proof.*
