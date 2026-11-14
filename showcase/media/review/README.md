# Review artifact — 4 migrated routes, both surfaces (2026-11-14)

For the owner sign-off gate before M2 work begins (openspec workflow follow-up).

**Method.** Before: the pinned fork (`STATIC_CATALOG=1 npx next start`, Chrome, 1280×800). After: the native app exported to web (`npx expo export --platform web`, same RN code that runs in Expo Go) driven through the client router, phone viewport 390×844 — taller equivalence of the same screens. Captured with Playwright + Google Chrome 2026-11-14. The native stills are RNW renders, not yet a device/simulator capture (iOS build exceeded disk headroom; see tasks/todo.md — the swap-in path is the same file names).

| Route | Web (fork) | Native (showcase) | Match |
|---|---|---|---|
| `/` grid | `grid-web.png` | `grid-native.png` | same hero + half tiles + carousel; native drops the welcome toast (recorded decision 2), keeps ▲ wordmark |
| `/product/halo-headphones-carbon` | `pdp-web.png` | `pdp-native.png` | gallery + title/price pill + description + primary CTA; variants not needed (single option value); related row present |
| cart | `cart-web.png` (add→auto-open modal) | `cart-native.png` (route `/cart`) | same line (Halo ×1, Carbon), stepper, Taxes $0.00, Shipping "Calculated at checkout", Total $249.00 |
| checkout stub | — (does not exist upstream; Shopify-hosted) | `checkout-native.png` | native-only; labeled STUB banner; order summary repeats the cart line |

**Known visual deltas (deliberate, all recorded in `docs/audit-summary.md`):** media queries vs native flexbox, web font (GeistSans) vs platform system font, welcome toast dropped, dark mode not shipped on native, footer replaced by the attribution strip, cart drawer→route.

Checkout has no "before" surface — that is the point of the stub label. Every other screen traces to the fork.
