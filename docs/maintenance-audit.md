# Public storefront maintenance audit — 2026-12-13 UTC

Read-only inventory taken before changes. Node fetch reached the origin; Python
urllib received 403 throughout, and search-reader copies of some pages were stale.
The statuses below are direct Node fetch results, not cached search snippets.

| Public path | HTTP | Finding before changes |
| --- | --- | --- |
| `/` | 200 | Static featured price is `$—`; pricing requires JS. Guide link 404; carousel advertises unsupported image/reference input modes. |
| `/studio/` | 200 | $1.33 standard and $1.05 fast agree with catalog; carousel labels unsupported input modes. |
| `/compare/` | 200 | Guide link 404; prices agree with catalog. |
| `/custom/` | 200 | Guide link 404; initial audio label says ×1.1 although catalog multiplier is 1. |
| `/hailuo/` | 200 | Coming soon, noindex; already correct. |
| `/kling/` | 200 | Not available yet, noindex; already correct. |
| `/seedance/` | 200 | Guide link 404; fixed and custom prices agree with catalog. |
| `/use-cases/` | 200 | Guide link 404; claims 20 fast clips cost under $10, despite $1.05/clip; empty previews claim generation is underway and expose a maintainer command. |
| `/what-is-x402/` | 200 | Guide link 404; describes image generation as available despite unshipped image page. |
| `/llms.txt` | 200 | Prices agree; guide link 404. |
| `/sitemap.xml` | 200 | Lists the seven shipped indexable pages, correctly omits unavailable models and image preview. |
| `/image/` | 404 | Deliberately excluded by Dockerfile; no public links or sitemap entry. Keep unshipped. |
| `/docs`, `/api`, `/status`, `/try`, `/pricing` | 404 | No public links target these paths. Navigation uses anchors or the API host. No new pages needed. |

API `/`, `/status`, `/.well-known/x402`, `/llms.txt`, `/openapi.json` all return
200. Catalog fixed prices: mini $0.67, fast $1.05, standard $1.33. These are different
SKUs, not conflicting prices. `node scripts/gen-pricing.mjs --check` passes before
changes. Status reports two delivered jobs. No paid request was made.

GitHub guide URL `/x402-video/web/blob/main/GETTING-STARTED.md` returns 404 and the
file is absent from main. MCP repository returns 200. Footer and documentation
links are checked by the maintenance verification script. No public page contains
the unrelated brands prohibited by the brief.

Fetched origin/main; checkout matches 3ea25dc. Historical PR #4 is already merged
as 8458dfd, so its availability work must not be repeated. GitHub CLI PR lookup
fails with HTTP 401 (Bad credentials).

## Release handoff

Review the changes and publish the static assets through the existing Cloudflare
Workers process separately. No deployment, DNS, production environment, wallet,
or receiving-address changes are part of this task. Railway is stopped; it is not
the current publishing route. The original deployment reference is
`/workspace/deploy/x402video-web-dist/DEPLOY.md` (read from its staged copy).

Website changes become public only after a separately authorized deployment.
The restored GitHub guide links resolve after the guide is merged to main.
After publication, rerun the public inventory and verify the featured price,
guide links, unavailable-model labels, and calculator audio quote.

## Completed changes and verification

- Featured standard price now has a generated $1.33 static reference and uses
  reference SKUs while the catalog is loading. Browser verification confirmed the
  original live page fills the price after JS; this was a static/loading-state
  gap, not an outage in the catalog. Agent/status links also work without JS.
- Restored the missing getting-started document at the existing GitHub target.
- Corrected carousel input labels and the explainer's image-generation claim to
  match the public text-to-video catalog. Unavailable-model pages remain unchanged.
- Removed the unsupported under-$10 batch claim, stale wallet funding estimate,
  and misleading “sample generating” messages; no samples were purchased.
- Audio label waits for the quote rather than advertising an invented surcharge.
- Pricing generator now checks the static featured prices, Studio carousel prices,
  and the illustrative raw quote amount as well as existing price fragments.

Verification on 2026-12-13:

- `node scripts/gen-pricing.mjs --check`: all prices match the live gateway.
- `node scripts/check-site.mjs`: nine shipped pages pass local links, anchors,
  sitemap, llms, guide-target, and brand checks.
- `node scripts/check-site.mjs --live`: all linked external destinations return
  200 except the expected pre-merge guide 404. No other dead links found.
- Headless Chromium: home with live API, failed API, delayed API, and JS disabled
  always displays a numeric featured price; reference label appears before live
  data and during failure. No page errors on the nine public HTML pages.
- Calculator's unpaid quote returns $1.68 at 8s/720p Fast, with ×1 audio multiplier.
- `git diff --check` and Node syntax checks pass. No build is required.

PR publication is blocked: `gh auth status` reports the configured GitHub token
is invalid, and PR lookup returns HTTP 401. Changes are left uncommitted for Bob;
no push or PR was made. A ready-to-use description is in `pr-description.md`.
