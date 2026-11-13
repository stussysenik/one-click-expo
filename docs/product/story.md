# OneClick Expo — the story, one page

*(for saying out loud when someone asks "what are you doing?" — edit until it feels true, then never improvise it again)*

---

**The problem.** Companies have a web app their customers need on their phones. Their options: (a) a $50k–$250k rewrite, (b) a $30/mo WebView wrapper that Apple rejects and users feel every scroll, (c) nothing.

**The insight.** A React web app and a React Native app are the same component model with different skins. If you compile the tokens and rewrite the AST instead of "converting," fidelity isn't a fantasy — it's auditable. And auditing is the missing step in every "AI builds your app" pitch.

**The product.** OneClick Expo turns your web app into a real Expo app — same design system, native navigation, SecureStore, owned source. Everything passes a gate: typecheck, tokens, off-grid check, 48dp touch targets, Apple 4.2 evidence. What it can't prove, it says so. **Not a wrapper. Not a rewrite. A migration with a receipt.**

**The business.** B2B. You have a web app → we audit it ($500–$1.5k, credited) → we migrate it ($5–15k) → we keep it alive ($1.2–3k/mo OTA + OS bumps). Apple 4.2 is the closer. Agencies resell it; we operate it.

**Why me.** 300-odd GitHub repos taught this in every language — React, Svelte, Flutter, Nuxt, Haxe — and then one repo compressed it: token SSOT, deterministic AST pipeline, ledger FSM, evidence-first escalation. That repo is `one-click-expo`. Still 100% yours, still zero commits shipped, still one person, still very finishable.

**What I'm doing for 30 days.** Commit and push the work rusting on this laptop → host the audit (`ocex run --host` → receipt PDF) → send it to 5 agencies → sign partner #0 → first $500 clears.

**What I am never doing (not yet / not ever):** Flutter, universal multi-target launch, consumer app builder, profile reorg, new framework, new repo. Not before the first paid audit. Not this quarter. Not ever again for this business.

**The honest odds.** Unvalidated demand — but validated craft, validated need (rewrites happen at scale daily), and a cheap test: $500 and 30 days. If the first five audits convince no one, this page is where we learn that — cheaply, on purpose, instead of in month six after a rewrite of the abstraction.

---

*The Glacier rule: if it reverses in five minutes, it's reversible. Commit now; refine the story after the first call.*
