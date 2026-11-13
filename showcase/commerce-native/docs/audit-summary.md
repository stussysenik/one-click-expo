# Audit summary — vercel/commerce → OneClick Expo showcase

Evidence bundle for the showcase pair. Every number below is copied from a real run on this branch; raw `.ocex/` output is gitignored and regenerates deterministically. Nothing here is typed by hand from impression.

- Date of runs: 2026-11-13 (pipeline report timestamp), working tree of `feat/showcase-vercel-commerce`
- Fork pinned at upstream `vercel/commerce` SHA `f7521d57d29f0eb3d23c1399cf9bb299d61fcd21` (subtree `4314efae`, NOTICE in `showcase/commerce-web/NOTICE`)
- Reproduce: `npm run build && npm run test && npm run typecheck`; then `ocex run --project showcase/commerce-web` and `ocex run --project showcase/commerce-native`

## Before — web fork under `ocex run` (what the pipeline found)

Report: `showcase/commerce-web/.ocex/audit-report.md` (gitignored; regenerate to reproduce)

- Overall migratability: **94/100**
- 42 component files · 30 reachable from entry `app/layout.tsx`
- Route discovery (Next App Router): `/` (HomePage), `/[page]`, `/product/[handle]`, `/search`, `/search/[collection]`
- Capability matrix — routes: **1 NATIVE / 0 DOM_QUARANTINE / 4 BLOCKED**
  - `dangerous-dom` → **DOM_QUARANTINE**: `mobile-menu.tsx`, `dropdown.tsx`, `welcome-toast.tsx` (window/document)
  - `ssr-only` → **BLOCKED** (RSC by construction): `app/[page]/page.tsx`, `app/product/[handle]/page.tsx`, `app/search/page.tsx`, `app/search/[collection]/page.tsx`, `components/cart/actions.ts`
  - `storage` → **RECIPE**: `welcome-toast.tsx` (`document.cookie`)
  - The `/` NATIVE verdict is provisional by heuristic (no server markers, but it fetches at request time); the honest reading is "all RSC routes are BLOCKED until extracted" — see `showcase/notes/spike.md`
- Verification: **gate FAIL** — files checked 64 · **Errors: 18 (13 × E_OFFGRID_PX, 5 × E_WEB_API) · Warnings: 20**
- Ledger: **verified 46 · escalated 12 · heal exhausted after 2 attempts (maxAttempts) — never auto-rounded, never auto-guessed**
- Escalation list (12): `components/cart/delete-item-button.tsx` (`mx-[1px]`), `components/cart/modal.tsx` (`md:w-[390px]`), `components/cart/open-cart.tsx` (`text-[11px]`), `components/carousel.tsx` (`max-h-[275px]`, `max-w-[475px]`), `components/layout/footer.tsx` (`w-[1px]`), `components/product/gallery.tsx` (`max-h-[550px]`), `app/product/[handle]/page.tsx` (`max-h-[550px]`, `min-[475px]:w-1/2`), `app/search/layout.tsx` (`md:max-w-[125px]` ×2), `components/layout/navbar/search.tsx` (`w-max-[550px]` ×2), `components/layout/navbar/mobile-menu.tsx` (window ×3), `components/welcome-toast.tsx` (document ×2, window ×1, cookie ×2), `components/layout/search/filter/dropdown.tsx` (window ×2)

## After — native app under `ocex run` (what the gate proves)

Report: `showcase/commerce-native/.ocex/audit-report.md`

- Overall migratability: **100/100**
- Files checked: **6 · Errors: 0 · Warnings: 0 · Gate: PASS**
- Ledger: **verified 3** (of 8 component files; remainder are JSX-free modules) — no escalations, nothing silently green
- Capability matrix: provisional single `/` NATIVE (analyzer does not yet discover Expo Router routes — see limitation below)
- Routes migrated — 4 routes: grid `/` (`app/index.tsx`), product detail `/product/[handle]`, cart `/cart`, checkout stub `/checkout` (hand-extracted, client components, token-mapped)

## Human decisions (never auto-resolved; dated)

| # | Date | Decision |
|---|---|---|
| 1 | 2026-11-14 | **Checkout is a stub.** Upstream hands off to Shopify-hosted checkout; `/checkout` renders a labeled "STUB — not a real checkout" banner, order summary, and a no-op completion. No payment is processed, no order is created; the screen is excluded from the fidelity claim. |
| 2 | 2026-11-14 | **Welcome toast dropped.** `document.cookie` consent toast is cosmetic; nothing native is faked. Upstream file stays in the fork untouched. |
| 3 | 2026-11-14 | **Search surface not migrated.** `/search`, `/search/[collection]`, `/[page]`, navbar Search, mobile-menu, filter dropdown, collections list — out of scope (design decision 3, 4-route scope). Listed as NOT migrated on the showcase page. |
| 4 | 2026-11-14 | **Cart model rewritten, not ported.** Server actions + `useOptimistic` + cart cookies + Shopify `cartCreate`/`cartLinesAdd` → in-memory `useReducer` context (`src/context/CartContext.tsx`). Same actions and totals math as upstream `cartReducer`; nothing persists (offline demo). |
| 5 | 2026-11-14 | **Cart drawer → `/cart` route + header badge.** headlessui `Dialog`/`Transition` have no RN analog; mobile idiom is a screen. Quantity badge mirrors the fork's `OpenCart` badge. |
| 6 | 2026-11-14 | **Checkout handoff → `/checkout` stub.** `redirectToCheckout()` (external URL) has no native equivalent inside the demo; replaced by route 1. |
| 7 | 2026-11-14 | **Variant URL state → local `useState`.** `useSearchParams`/`router.replace('?color=…')` is web navigation; selection lives in component state. |
| 8 | 2026-11-14 | **`dangerouslySetInnerHTML` dropped twice.** (a) PDP JSON-LD script — machine-readable web SEO, no RN analog; (b) `Prose` HTML description → plain `description` text via `plainDescription()`. Raw HTML injection does not ship. |
| 9 | 2026-11-14 | **`generateMetadata` dropped** — no RN analog; screen titles via `Stack.Screen options.title`. |
| 10 | 2026-11-14 | **Off-grid upstream px are not silently rounded — they are not carried.** The fork's arbitrary values (`max-h-[550px]`, `md:w-[390px]`, `text-[11px]`, `mx-[1px]`, `w-[1px]`, `max-w-[475px]`, `min-[475px]:w-1/2`, `max-h-[275px]`, `md:max-w-[125px]`, `w-max-[550px]`) are web-CSS artifacts of upstream's design; the native rebuild composes fresh on the 4px token grid (e.g. label chip text at `sizes.xs` = 12). No number was edited to make a gate green; nothing was rounded. |
| 11 | 2026-11-14 | **Footer replaced by an attribution strip.** Upstream `footer.tsx` (escalated: `w-[1px]`) is not ported; the native grid renders a minimal divider + one-line MIT note. The full footer menu is out of scope (decision 3). |
| 12 | 2026-11-14 | **Font.** Fork uses GeistSans (`next/font`); native renders the platform system font. `tokens.typography.families.sans` is not wired to a bundled font in this phase (no network font fetch). |
| 13 | 2026-11-14 | **Palette.** Native styles reference the deliberate `color.showcase` token group (DR-26: Tailwind values, showcase-only, not the OneClick product palette). No raw hex anywhere in the native source; the verifier's color gate passes by construction. |
| 14 | 2026-11-14 | **Images.** `next/image` → `expo-image` (`contentFit="contain"` grid, `"cover"` cart thumb). All image URLs come from `showcase/shared/catalog.json` (plain https, Unsplash) — no Shopify CDN dependency. |
| 15 | 2026-11-14 | **Featured row.** The fork reads the `hidden-homepage-featured-items` collection; the static seam cannot. Native shows first 3 products by `updatedAt` — same visual role, documented. |
| 16 | 2026-11-14 | **Cart is in-memory only.** Nothing persists across restarts (upstream persisted via Shopify cart cookie + `createCartAndSetCookie()`). Documented offline-demo limit. |
| 17 | 2026-11-14 | **Known analyzer limitation.** `ocex analyze` discovers routes for Next App Router / react-router shapes only; for the native tree it emits a provisional `/` entry (mode `DOM` label is a fallback, verdict provisional). Verification ran over all 6 source files regardless — see §3 of the native report. Follow-up recorded in `tasks/todo.md`. |

## Not migrated (explicit)

`/search` and `/search/[collection]` (incl. filter dropdown, collections rail), `/[page]` catch-all, sitemap/robots/OG-image routes, navbar search, mobile menu, `api/revalidate` (Shopify webhook), all `lib/shopify` mutations/queries (Shopify backend), welcome toast, JSON-LD, metadata APIs, dark mode (fork renders one; native showcase ships light only — `userInterfaceStyle: "light"`).

## Verification commands (run on this machine)

```
npm run build && npm test && npm run typecheck   # all green 2026-11-14
ocex run --project showcase/commerce-web          # exit 1 by design — report above
ocex run --project showcase/commerce-native       # exit 0 — report above
cd showcase/commerce-native && npx expo export --platform web   # 8 web bundles, 6 static routes
```

## Sign-off (open)

- [ ] Owner visual review — web fork vs native side-by-side (grid, PDP, cart, checkout-stub)
- [ ] Owner sign-off on decisions 1–17 as recorded
- [ ] EAS preview build on a device (blocked on `eas init` / EXPO_TOKEN — see `tasks/todo.md`)
