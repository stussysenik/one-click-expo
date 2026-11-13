# Publishing the showcase pair (`oneclickexpo-showcase-{web,native}`)

Status: **documented, not executed.** Execution is owner-gated (public repos under the owner's namespace). The dry-run below resolves locally and is safe to re-run; nothing is pushed by any command here.

## What gets published

| Repo | Source prefix | Contents | License |
|---|---|---|---|
| `oneclickexpo-showcase-web` | `showcase/commerce-web/` | Pinned `vercel/commerce` fork at SHA `f7521d57d29f0eb3d23c1399cf9bb299d61fcd21`, plus the OneClick showcase seam (`STATIC_CATALOG`, static catalog import) | MIT (upstream, see NOTICE) + MIT (OneClick seam) |
| `oneclickexpo-showcase-native` | `showcase/commerce-native/` | The migrated Expo Router app + `docs/audit-summary.md` | MIT (OneClick) |
| shared input | `showcase/shared/catalog.json` | Static catalog snapshot both sides read | MIT, fictional demo data — not upstream, not real products |

The pin is recorded in each repo's README (`fork of vercel/commerce @ f7521d5, MIT, upstream LICENSE and NOTICE preserved`).

## Layout decision at publish time

`showcase/shared/catalog.json` lives outside both prefixes. Each public repo embeds its own copy at the same relative depth the source assumes (`../shared/catalog.json` from `commerce-web/lib/shopify/index.ts` and `../../shared/catalog.json` from `commerce-native/src/lib/catalog.ts`) — i.e. both repos keep the `<root>/shared/catalog.json` sibling layout. The publish script copies it into each staged tree; the monorepo remains the single edit point (edit `showcase/shared/catalog.json` → re-run publish).

## Dry-run (resolve only — no push)

```bash
# from the monorepo root, on a clean tree
git subtree split --prefix=showcase/commerce-web -b scratch/showcase-web-split
git log --oneline -3 scratch/showcase-web-split      # must resolve; fork squash + NOTICE on top
git branch -D scratch/showcase-web-split             # scratch, delete
```

Verified resolving on 2026-11-14: 1458 commits of upstream history, deterministic across runs (two invocations produced `c2d3add8…`).

**The native prefix does not subtree-split in this git** (`fatal: no new revisions were found`, reproducible on the prefix and its subdirs — the prefix entered as regular files, with no grafted subtree history for the split algorithm to anchor to). That is expected and harmless: the native app has no upstream history to preserve. It publishes as a **fresh import** instead, verified locally 2026-11-14:

```bash
# snapshot extract — what the fresh import publishes (stripped to repo root)
git archive HEAD showcase/commerce-native | tar -t --strip-components=2 | wc -l   # 29 entries
```

The fresh import is the correct method there; forcing subtree history for it would fabricate provenance that never existed.

## Full publish (owner, per repo)

```bash
# web fork: subtree split preserves upstream provenance
git subtree split --prefix=showcase/commerce-web -b publish/web
git remote add showcase-web git@github.com:<owner>/oneclickexpo-showcase-web.git   # owner's namespace
git push showcase-web publish/web:main

# native side: fresh import (no upstream history exists to preserve)
rm -rf /tmp/oneclickexpo-showcase-native && mkdir -p /tmp/oneclickexpo-showcase-native
git archive HEAD showcase/commerce-native | tar -x -C /tmp/oneclickexpo-showcase-native --strip-components=2
cd /tmp/oneclickexpo-showcase-native && git init -b main && git add -A && git commit -m "showcase: native side of the vercel/commerce → OneClick Expo migration"
git remote add showcase-native git@github.com:<owner>/oneclickexpo-showcase-native.git
git push -u showcase-native main
```

Then, per repo:

1. Copy `showcase/shared/catalog.json` to `shared/catalog.json` in the staged tree (keeps both imports resolving).
2. Copy `NOTICE` (web repo: upstream pin + MIT text; native repo: OneClick copyright + fork attribution).
3. README: one paragraph ("what this is", upstream pin, screenshots/GIF, link to the other repo, link to audit-summary.md).
4. License files: web keeps upstream MIT verbatim + adds OneClick seam notice; native carries OneClick MIT.

## Checklist (license verification — every box or do not publish)

- [ ] Upstream license is MIT and the pinned SHA is in NOTICE + README (`git log --oneline -1 showcase/commerce-web` = the squash of `f7521d5`)
- [ ] No OneClick trademark claims on upstream code ("vercel/commerce" named as upstream, not endorsed)
- [ ] catalog.json discloses fictional demo data + Unsplash images (already in its header — keep it)
- [ ] Native repo links the web fork with its pin, and vice versa
- [ ] Audit summary numbers grep-match `.ocex/audit-report.md` in the monorepo (source of truth)
- [ ] checkout stub label survives intact (`/checkout` route, STUB banner)
- [ ] No `.ocex/` directories committed; no secrets (`SHOPIFY_STOREFRONT_ACCESS_TOKEN` absent — never existed in-repo)
- [ ] Both repos public only after the owner reads the audit-summary and the side-by-side
