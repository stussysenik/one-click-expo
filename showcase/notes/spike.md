# Spike — vercel/commerce under ocex analyze (raw, 2026-11-14)

Working notes for Task 4.1. Committed deliberately as working evidence, NOT as a claim.
Pinned upstream SHA: f7521d57d29f0eb3d23c1399cf9bb299d61fcd21. Framework: **next 15.6.0-canary.60** (App Router, React 19).

## Raw matrix (post NEXT-discovery fixes, this branch)

- framework=next · entry=`app/layout.tsx` · routes **5** (filesystem discovery — the AST `<Route>` search alone found none, it was pure react-router): `/` HomePage · `/[page]` Page · `/product/[handle]` ProductPage · `/search` SearchPage · `/search/[collection]` CategoryPage
- component files: **42** · reachable from entry: **30** (was 1 before baseUrl root resolution — `components/…` imports from tsconfig `baseUrl:"."` were invisible to the import BFS)
- capabilities: `ssr-only` **BLOCKED** ×4 pages (RSC by construction — async default export, no `use client`) · `dangerous-dom` DOM_QUARANTINE ×3 (`mobile-menu.tsx` window, `dropdown.tsx` window, `welcome-toast.tsx` document) · `storage` RECIPE ×1 (`welcome-toast.tsx` document.cookie)
- route verdicts: `/` **NATIVE** (page.tsx has no server-only markers — wait, see below) · the 4 RSC pages **BLOCKED** via closure analysis

Note on `/`: verdict NATIVE is provisional by the same rule — the homepage reads `getCollectionProducts()` (server fn) at request time, it just has no `use server`/`server-only`/async-default marker. The heuristic cannot see data fetching as a block by construction. Do not quote from this cell; treat all 5 routes as BLOCKED until extraction proves otherwise. This is the honest reading and it is consistent with what the migration must actually do.

## Top-10 extraction issues (ordered by pain)

1. **Every commerce page is an RSC.** `/`, `/product/[handle]`, `/search`, `/search/[collection]` all fetch Shopify at request time. → all four must be extracted to `'use client'` + data-props-down or static import of `catalog.json`. This IS the migration work; there is no shortcut.
2. **Import graph broken** for baseUrl projects: bare `components/cart/...` resolved nowhere; fixed in analyzer this session (30 reachable now). Do not regress this.
3. **Route discovery was react-router-shaped.** Fixed for App Router (page.{tsx,jsx}; groups/slots stripped; brackets kept as Expo `[param]` — plan.routeToExpoFile mapping verified on fixture only for colon routes).
4. **`app/api/revalidate/route.ts`** is a route handler, not a screen — excluded from route discovery by design; it is integration surface (cache revalidation) that needs a manual decision: drop, or re-point at expo-fetch polling.
5. **Shopify server actions** (`components/cart/actions.ts`) — cart create/add/remove mutations. No native analog. Plan: native cart context + local state, checkout handed off via `openURL` → Buy Buttons? For the SHOWCASE the honest move is a stubbed checkout with a clear label; for a real engagement this is a re-quote bullet (payments/cart IA).
6. **`next/image`** everywhere with remote Shopify CDN hostnames — native side needs `expo-image` + `allowedOrigins` parity; images must come from `catalog.json` plain https URLs (Unsplash) which requires `next.config.ts` `remotePatterns` addition.
7. **Tailwind v4** (CSS-first config) + container-queries/typography — styles do not port to NativeWind without a build step; route styles must be rebuilt against the token SSOT (spacing 4px grid, brand palette), with off-grid values escalated by hand (e.g. pt-[13px]-class values if any appear).
8. **`document.cookie` consent toast** (`welcome-toast.tsx`) — recipe: expo-secure-store or drop for showcase; decision: DROP in showcase (cosmetic), noted here explicitly, never faked native.
9. **window use in client widgets** (`mobile-menu`, `dropdown`) — pop/position math; extract to React state + Measure API or native-aware approach; expected `DOM_QUARANTINE` if not extracted.
10. **Unused-by-demo surface**: `/[page]` catch-all page (returns 404 dynamically), search filters (`dropdown.tsx`), sitemap/robots — migrate only the 4 scoped routes; everything else is listed as NOT migrated, in the page and in audit-summary.

## Decision (2026-11-14, honest constraint)

The showcase migration runtime work — static-catalog rewire, 4-route RSC→client extraction, native build — is real multi-hour work and is NOT done yet. The fixture-web pipeline proof (all green, tests 37/37) is ready today; the commerce proof awaits the extraction sessions. Every number above comes from `ocex analyze` on this branch.

## The 4 scoped migration units + per-route extraction risk (2026-11-14, task 4.1 verify)

1. **Catalog grid** — `app/page.tsx` + `components/grid/*` + `three-items.tsx`. RSC async fetch → client; data via STATIC_CATALOG seam (done). `next/image fill` + `object-contain` → `expo-image contentFit="contain"`; embla carousel → snap ScrollView; CSS grid → RN flexbox; token-map spacing/radius. Extraction risk: **MEDIUM** — no server actions; layout math only.
2. **Product detail** — `app/product/[handle]/page.tsx`. async RSC + `generateMetadata` (drops — no RN analog) + JSON-LD `dangerouslySetInnerHTML` (drops — web-only) + `Prose` HTML description (native: plain `description` text) + VariantSelector `searchParams`/router (URL state → local `useState`). Extraction risk: **HIGH** — three web-only idioms to remove; variant→URL wiring rewritten to state.
3. **Cart** — `components/cart/*` (context, modal, actions, open-cart). Server actions (`addItem`/`redirectToCheckout`) + cookies + Shopify cart API → in-memory reducer context (no network); headlessui `Dialog`/`Transition` → RN `/cart` screen + header badge; `useOptimistic` → plain reducer; checkout handoff (`redirectToCheckout` → external URL) → `/checkout` stub screen. Extraction risk: **HIGH** — the state machine is rewritten, not ported.
4. **Checkout-stub** — does not exist upstream (Shopify-hosted checkout). New native screen, explicitly labeled non-functional; no web-only code to extract. Extraction risk: **LOW**.

Escalation expectations recorded up front: `next/*` imports (E_WEBONLY_IMPORT) are hand-resolved to expo-router/expo-image — recorded as human decisions in audit-summary.md, never auto-resolved. Grid/radius off-grid values: none authored (native styles snap to tokens). `document.cookie` welcome-toast: DROP (documented, cosmetic).
