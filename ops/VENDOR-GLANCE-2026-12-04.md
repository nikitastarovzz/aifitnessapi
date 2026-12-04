# Vendor pages at a glance — plan and build spec (2026-12-04)

A phone-first panel near the top of each vendor integration guide that shows,
from data this repository already sources, what the vendor's API gives you and
what it takes to use it. Chosen by the owner on 2026-12-04 from four options.

## 1. Why this, now

Search Console, read 2026-12-04:

- Last 28 days (2026-11-05 to 2026-12-02): 40,644 impressions, 301 clicks.
  The 28 days before: 26,460 and 269.
- The growth is US mobile and starts 2026-11-25. Mobile impressions by week:
  1,068, then 2,904, then 12,092. Mobile clicks: 14, 15, 17.
- It lands on the vendor guides. `/integrate/oura-api` went from 111 to 1,118
  impressions week over week with no click; Polar, Terra, COROS, Strava and
  WHOOP have the same shape. The `/integrate` section: 7,874 impressions and
  25 clicks in 28 days.
- The queries are hidden (14 of 1,397 impressions on the Oura guide have a
  visible query), so the intent behind them is not known. The likeliest
  reading is that Google's AI answers cite the pages; Search Console cannot
  confirm it.
- The index governor is closed (2 of 17 recent pages shown within a week), so
  a new page is the wrong tool. These pages are already shown.

On a phone the Oura guide is about 3,100 words and 22,000 px tall, with no
visual summary. A reader who does arrive meets a breadcrumb, a title, a
paragraph and a list of quotations.

What this change can and cannot do: it gives the reader who arrives the
answer in one screen and one tap into a tool set up for that vendor. Whether
it earns more clicks from impressions whose queries are hidden is not known,
and nothing here claims it.

## 2. What the reader sees

On the 13 vendor guides that the coverage dataset covers (Oura, WHOOP, Garmin,
Polar, Withings, Strava, Suunto, COROS, Wahoo, Dexcom, Concept2, Terra,
Samsung Health), after the answer capsule and its key facts:

| Block | Shows | Rendered from |
|---|---|---|
| Header | "Oura API at a glance", the vendor kind, the dates its sources were read | `vendorCoverage.mjs`, `coverageView.ts` |
| Data | the 13 tracked metrics, each documented (with its resolution where the vendor states one), "the docs say no", or "not found in the pages read" | `COVERAGE_VENDORS[].cells` and `.no` |
| Delivery | webhook, push, pull or on-device, in the vendor's words | `COVERAGE_VENDORS[].delivery` |
| History | how far back, or that no page read states it | `COVERAGE_VENDORS[].history` |
| Rate limit | the documented limits, "not rate limited", or "not documented" with the vendor sentence that shows it | `RATE_LIMIT_VENDORS`, `NOT_DOCUMENTED` |
| Developer basics | the eight openness checks (self-serve start, sandbox, public pricing, published limits, signed webhooks, PKCE, refresh, deletion) | `opennessVendors()` |
| Try it with this vendor | one-tap links into the tools that hold this vendor, opened on it | tool datasets (below) |
| Sources | every fact's quoted sentence, its link and the evidence file | each dataset's `src` |

Three states, never a guess: `yes` (a quoted sentence says so), `no` (a quoted
sentence says the API does not), `unknown` (no page read says either way).
A block with no data for a vendor says so in one line instead of disappearing
(Samsung Health has no request limit to document: it reads on the device).

Tool links, each only where the tool's own dataset holds the vendor:

- OAuth playground (`OAUTH_VENDORS`), opened on the vendor
- Webhook verifier (`WEBHOOK_VENDORS` with a verifier), opened on the vendor
- Starter scaffold (`SCAFFOLD_VENDORS`), opened with the vendor picked
- Documented webhook payloads, `/webhooks#<vendor>`
- Coverage matrix filtered to the vendor, `/tools/api-coverage-matrix?v=<id>`
- Rate-limit calculator
- Openness index row

The first three tools do not read a vendor from the URL today. This change
adds `?vendor=<id>` to each (unknown ids dropped, never guessed).

## 3. Rules

- No new fact. Every sentence in the panel is a field of an existing dataset
  or a count of such fields. No `*.entries.ts` body, `updated` stamp or
  translation is touched; the panel is English only, like the other
  per-vendor blocks (`!tr` in `ClusterPage`).
- No client JavaScript in the panel: a server component and `<details>`. The
  page's JS weight must not move.
- A short compile fails the build: 13 vendors, 13 metrics each, every `yes`
  and `no` with a quote and a URL.
- Counts are stated as counts of what the pages read document, not as scores.
- First-party rule (ops/GEO.md): no KinesteX mention is added.

## 4. Files

### Agent A — core (first, alone)

- `src/lib/vendorGlance.mjs` + `.d.mts`: pure. `compileVendorGlances(inputs)`
  returns one glance per vendor guide path; throws on anything missing.
  `glanceSummary(glance)` returns the header counts. `toolLinks(...)`.
- `src/lib/vendorGlanceData.ts`: server wiring of the data modules;
  `glanceFor(path)`.
- `scripts/vendor-glance.test.mjs`: unit tests, with the full expected state
  table for the 13 × 13 metric grid pinned.

### Agent B — interface (after A, parallel with C)

- `src/components/VendorGlance.tsx` (server component) and its mount in
  `src/components/ClusterPage.tsx`.
- `?vendor=` in `OAuthPlayground.tsx`, `WebhookVerifier.tsx`,
  `StarterScaffold.tsx`, read after hydration.

### Agent C — gates (after A, parallel with B)

- `scripts/qa.mjs`: new `VENDOR-GLANCE` gate; its row in `src/data/gates.ts`.
- `scripts/vendor-glance-e2e.mjs` and `package.json` scripts.

### Main session

- This plan, review of every file, the visual pass on a phone, an independent
  adversarial review, the commit, the pull request, the production check.

## 5. DOM contract

- root: `section[data-vendor-glance="<vendor id>"]`, one per page, with an
  `<h2>` whose text is "<vendor name> at a glance"
- metric: `li[data-glance-metric="<metric id>"][data-state="yes|no|unknown"]`,
  13 of them in dataset order
- blocks: `[data-glance-block="delivery|history|rate|access|tools|sources"]`
- access check: `li[data-glance-check="<check id>"][data-status]`
- tool link: `a[data-glance-tool="<tool id>"]`
- every quoted sentence is a `<q>` inside an `<a rel="noopener">` to its source

## 6. Tests

| # | What | When |
|---|---|---|
| T1 | unit tests: compile from the real data, pinned 13 × 13 state table, every quote traced, tool links only where the tool holds the vendor, URL parsing | after A |
| T2 | gates: `tsc`, `npm test`, `build`, `qa` with the new `VENDOR-GLANCE` | after B and C |
| T3 | e2e pass 1 on the production build: all 13 pages, panel present and complete, JavaScript off, no console error | after T2 |
| T4 | visual review by the main session: phone and desktop, light and dark | after T3 |
| T5 | e2e pass 2, three times: six viewports, no sideways scroll, 44 px targets, contrast, each tool link lands on the tool with the vendor selected, panel absent on pt-BR and non-vendor pages | after fixes |
| T6 | responsive audit and perf audit; JS weight of a vendor guide unchanged | after T5 |
| T7 | independent adversarial review: every panel fact against its dataset and quote, the three tools' URL handling, the gate for vacuous passes | after T6 |
| T8 | gates from a clean build on the final tree | before the last commit |
| T9 | CI on the pull request | before merge |
| T10 | production: the 13 live pages and the e2e against the live site | after deploy |

## 7. Out of scope

- Titles and descriptions of the guides (entry data; under the daily loop's
  28-day measurement hold).
- The gym-software, exercise-database, HealthKit and Health Connect guides:
  the coverage dataset does not hold them.
- Reordering the capsule, key facts or other existing blocks.

## Status

- 2026-12-04: plan written; build starting.
- 2026-12-04, built and tested. In order: unit tests after the core (T1);
  gates green on the first assembled tree (T2); e2e pass 1 on the production
  build, 8 of 10, which found a real intermittent bug in an existing tool
  (the coverage matrix could overwrite a deep link's filter before reading it;
  fixed there and in the rate-limit calculator) and a wrong weight baseline
  (T3); visual review on a phone, which cut the panel from about 2,100 px to
  about 1,450 px by folding the developer-basics notes and shortening the tool
  buttons (T4); e2e three times in a row, 10 of 10 (T5); an independent
  adversarial review (T7).
- What the review found, all fixed: ticks that said more than their rows
  (notes were dropped on vendors with more than three documented metrics, so
  COROS's MCP-only metrics sat above Partner API delivery and limits); a
  Samsung line that contradicted its own guide; calculator wording on the
  rate tile and Wahoo's limit scope stated where no source states it; tool
  descriptions false for Suunto and Concept2; a compile date printed as a
  read date; tool links whose accessible names did not contain their labels;
  seven links that would prefetch heavy pages; a gate that matched values by
  neighbouring text; and a false reason for the weight baseline (mine). With
  every note shown the panel is about 1,280 to 1,680 px at 390 wide.
- The gate now matches each value as an element of its own and checks in
  source that the three tools read `?vendor=`. The e2e has 12 scenarios.
- Changed from section 2: Suunto has no webhook-payloads link and Concept2
  no calculator link; the panel is in the page's Contents menu; `?vendor=`
  is removed from the address after a pick by hand.
- Not tested, and why: real phones (emulated viewports only); whether the
  panel changes click-through from search, which only Search Console can
  show, weeks later.

