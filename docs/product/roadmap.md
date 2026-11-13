# OneClick Expo — roadmap to a live showcase and first revenue

**Decided framing (DR-20..24, story.md):** OneClick Expo is the native-app layer for B2B web software — evidence-backed web→Expo migration, audit-first, guarantee-enabled by the gate. Create-mode parked. Expo is the only target. Nothing here dilutes that.

**The effect to get:** a stranger can watch a real web app become a native Expo app — side-by-side, tokens provable, receipt in hand — and know within five minutes exactly what OneClick Expo sells.

---

## M0 — Stop the bleeding (½ day, this session)
1. Initial commit + push `one-click-expo` to a private GitHub remote. *(Blocked on your word.)*
2. Tag CI: GitHub Actions — `build && test && typecheck` on every PR.
3. `.nvmrc` + `packageManager` pinned.

**Done when:** `git log` has one commit, remote exists, CI green badge.

## M1 — The showcase (1–2 weeks) — *the thing we don't have yet*
The only artifact that makes cold prospects believe. Fork **`vercel/commerce` (MIT)** → migrate it with the pipeline → publish both sides.

| Step | Deliverable | Gate |
|------|-------------|------|
| 1 | Fork + pin `vercel/commerce` as `showcase/web` (web "before") | builds on Vite/Next as-is |
| 2 | Capability matrix for *its* codebase — first real run of the diagnosis feature (`analyze` gains matrix output) | matrix reviewed by human; verdicts make sense |
| 3 | Migration: product grid, product page, cart, checkout states → native Expo screens | `.ocex/ledger.json` heart: no unhandled escalations, human decisions on-grid or documented |
| 4 | Token parity proof: web vs native screenshot pair, 48dp sweep, reduced-motion noted | side-by-side image, machine-checked `tokens.spacing` on both |
| 5 | EAS preview build (`preview` profile) → Expo Go / TestFlight-internal install | app runs on a real device |
| 6 | Receipt for the showcase: real pipeline output, pdf | PDF exists, numbers sourced from `.ocex/audit-report.md` |
| 7 | Showcase page: 1 screen — embedded recording of the effect (web scroll → native swipe), the receipt, one sentence | page exists at a URL (static) |

**Done when:** the "watch a real app become native" effect exists at a URL + on a device. This is the whole answer to your question.

## M2 — The offer becomes choosable (3–4 days, parallel with M1 step 6)
8. Receipt generator: HTML→PDF from real report JSON. No hand-typed numbers.
9. Offer one-pager: pitch line + guarantee language (milestones tied to gates; 4.2 pre-flight or we fix it free; change orders in writing first; scope locked to signed matrix).
10. Stripe Payment Links: **Audit $500** (credited) · **Pilot $1,500** · **Migration bands** · **Retainer/mo**.
11. Landing v0: static, one screen — headline, the effect clip, the link. No auth, no signup.

**Done when:** a stranger can pay $500 from a cold click, and receives a real receipt path.

## M3 — First revenue (weeks 3–4)
12. 5 agency emails — one paragraph + the receipt — you edit voice only.
13. Partner #0 = you: audit the commerce showcase fully, then the fixture; each ends in a signed escalation list.
14. Any warm intros (Fulala/Nuxt, prior clients, your network) get the one-pager + the effect clip.
15. Goal: **first $500 cleared.** Log every reply in a simple pipeline note (who, when, what objected).

**Kill criterion:** if 5 serious conversations yield zero "yes" to the $500 audit, the funnel or the pitch is wrong — we change the pitch, not the product, and re-run.

## M4 — First migration → retainer (month 2+)
16. Deliver migration #1 at audit-band price (credit applied). Deliverable = source + EAS internal track build + 4.2 pre-flight bundle + runbook.
17. Retainer proposal at handoff: $1,200–3,000/mo (OTA parity, OS bumps, monthly drift report).
18. Case study #1 (anonymized if the client won't go public): before/after, escalations count, days, price band.

## Not on the roadmap — "not yet" register
Portal (sign-in/job list/report) · hosted worker queue · self-serve upload · self-serve billing automation · fleet OTA tooling · Flutter emit target · Create-mode/chat · universal engine · docs site · profile reorg · launch day. Each needs its own trigger: first 2 paid migrations (portal), first demand-segment ask (target expansion), ≥$5k MRR (product company decision).

## Risks & kill switches
- **Scope creep in M1** → showcase ships at 4 screens; cut checkout if cart proves too deep.
- **EAS delays need credentials** → your accounts; I stop when blocked, ask for one token at a time.
- **Vercel/commerce drift (upstream)** → pin fork at a commit tagged in the showcase page.
- **You start a new repo instead** → this document is the detour guard. Only M0–M4 exist.

## Decisions this roadmap inherits
story.md (the one-sentence) · DR-18..24 (repo/monorepo, modes, services-first, TS IR, Expo-only, name) · vision §10 · phase-1.md Track A/B ordering. Phase-1 plan stays valid; this file is the **order of operations**, and the effect (M1) comes before the offer (M2) because demos close, PDFs don't.
