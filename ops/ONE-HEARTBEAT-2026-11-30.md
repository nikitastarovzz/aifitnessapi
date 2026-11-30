# One Heartbeat — plan and build spec (2026-11-30)

One page, `/one-heartbeat`: follow a single heartbeat from the sensor to a
database row, in every format it is written in on the way, and show which
properties of the beat each format keeps. The beat is the reader's own when
they tap it, pair a strap or use the camera; a synthetic beat otherwise.

This file is the plan the owner asked for and the spec the implementation
agents build from. Status is at the foot.

## 1. Why this, now

- Google, 2026-10-29 to 2026-11-25: 30,726 impressions, 308 clicks, 722 pages.
  The index governor is closed (3 of 21 recent pages shown within a week). More
  pages are not the lever; a page people link to and remember is.
- Every hop of the journey is a dataset this repository already generates from
  primary sources: the Bluetooth SIG structure for 0x2A37, Apple's HealthKit
  types and metadata keys, Jetpack's Health Connect records, Google's Health
  API discovery document, the vendor coverage matrix, the documented webhook
  payloads and the unified schema. The page renders from them; it does not
  restate them.
- It is a standalone page with its own review stamp, so it is dated in
  `src/data/publishedStamped.ts`, not `published.ts`. It does not spend the
  governor's weekly allowance.

## 2. What the reader sees

Six stations, top to bottom, joined by one line down the left edge. A dot
travels the line once per beat, at the reader's rate.

| # | Station | Format shown | What it is rendered from |
|---|---|---|---|
| 1 | The beat | the gap between two beats, in ms | arithmetic: 60,000 ÷ bpm |
| 2 | Radio | Heart Rate Measurement (0x2A37) bytes, field by field | `compileHrmLayout` + `encodeHrm` / `decodeHrm` over `src/data/bluetoothGatt.ts` |
| 3 | Phone health store | HealthKit sample · Health Connect record (tabs) | `healthkitIdentifiers.ts`, `healthkitMetadataKeys.ts`, `healthConnectRecords.ts`, `unifiedSchema.ts` |
| 4 | Cloud API | Google Health API data point (JSON) + a resolution ladder: Google 1 second, Oura and Polar 5 minutes, WHOOP per cycle | `googleHealthApi.ts`, `vendorCoverage.mjs` |
| 5 | Webhook | Polar's documented `CONTINUOUS_HEART_RATE` notification, verbatim | `webhookPayloads.ts` |
| 6 | Your database | unified-schema `heartRate` row | `unifiedSchema.ts` + `unifiedConvert.mjs` |

Beside the line, six properties of the original beat, the ledger:

| id | Label |
|---|---|
| `interval` | Beat-to-beat interval |
| `rate` | Rate, beats per minute |
| `time` | Time of the reading |
| `offset` | UTC offset |
| `contact` | Sensor contact |
| `location` | Sensor location |

Each format gives each property one state, and every state carries the source
sentence it was derived from:

| state | Shown as | Meaning |
|---|---|---|
| `kept` | kept | a required field of the format |
| `optional` | optional | a field that may be absent or null |
| `elsewhere` | kept elsewhere | not in this type; the platform has another object for it |
| `reduced` | averaged | present, at a coarser step than one reading |
| `gone` | not carried | the format's full field list has no such field |
| `unread` | not read here | this site has not read the format's full field list |

`gone` is only ever derived from a complete field list held in the data
(SIG structure fields, a record's property list, a discovery schema's fields,
a documented payload's fields, the unified record's fields). Where the list is
not held, the state is `unread`. Never guess one.

A sticky bar inside the journey shows the pulse (bpm, source) and the six
lamps for the station in view; the lamps change as the reader scrolls. The
page ends with the full matrix (properties × formats) as a plain table, a
share card, the limits of the page, the privacy statement and five questions.

### Pulse sources

| source | How | Notes |
|---|---|---|
| `synthetic` | default, 72 bpm | what the server renders; labelled synthetic |
| `tap` | button or Space, 4+ taps | median of the last 8 gaps; gaps outside 250–2000 ms ignored |
| `strap` | Web Bluetooth, service 0x180D, characteristic 0x2A37 | station 2 then shows the strap's own bytes |
| `camera` | fingertip over the lens, `getUserMedia` | experimental; shown only when a steady periodic signal is found; never a measurement |

Nothing about the pulse leaves the tab: the pulse code makes no request and
stores nothing. The site's ordinary analytics (page view, link clicks, a
2%-sampled page-speed beacon) run as on every page and carry no pulse data;
the privacy text says exactly that. The e2e check asserts that no request
fired during interaction carries a pulse value.

## 3. Facts and where each comes from

Rendered from data modules, each with the module's own read date:

- SIG: 0x2A37 structure, flag bits, RR-interval presence and 1/1024 s scale;
  0x2A38 Body Sensor Location (`BT_FETCHED`).
- Apple: `HKQuantityTypeIdentifierHeartRate` abstract, count/time, discrete
  (`healthkitIdentifiers.ts`); `HKMetadataKeyHeartRateSensorLocation`,
  `HKMetadataKeyTimeZone` (`healthkitMetadataKeys.ts`); `HKSample.startDate`
  and the no-offset reason (`unifiedSchema.ts`).
- Jetpack: `HeartRateRecord` description, properties, zone offsets
  (`healthConnectRecords.ts`); `HeartRateRecord.Sample` time and
  beatsPerMinute (`unifiedSchema.ts`).
- Google Health API: `HeartRate`, `ObservationSampleTime`,
  `HeartRateMetadata` schemas, storage resolution (`googleHealthApi.ts`).
- Vendors: Oura "Heart rate is provided at 5-minute increments."; Polar
  "Samples are recording in 5 minute intervals. …"; WHOOP "… average heart
  rate during a physiological cycle." (`vendorCoverage.mjs`, each with its
  `checked` date).
- Webhooks: documented examples and field lists (`webhookPayloads.ts`).
- Unified schema `heartRate` record (`unifiedSchema.ts`).

Read this session (2026-11-30) and held in
`ops/sources/evidence/one-heartbeat.json`:

- Apple, `HKHeartbeatSeriesSample`: "A sample that represents a series of
  heartbeats." and "Use a HKHeartbeatSeriesQuery to access the underlying
  heartbeat data." iOS 13.0.
- Jetpack, `HeartRateRecord.Sample` public properties: `beatsPerMinute`,
  `time` and no other.
- Jetpack, `Metadata` public properties: `clientRecordId`,
  `clientRecordVersion`, `dataOrigin`, `device`, `id`, `lastModifiedTime`,
  `recordingMethod`; none is a sensor location or contact.
- The Oura, Polar and WHOOP sentences above are repeated in the evidence file
  so `source-quotes.yml` re-reads them on this pull request.

Not claimed anywhere on the page: how an optical or electrical sensor turns a
signal into a rate, any device's accuracy, how often a strap notifies, the
length of a WHOOP cycle, any vendor response field this site has not read.
The waveform in the hero is an illustration and says so.

## 4. Files

Owner of each file is the agent that writes it; nobody else edits it.

### Agent A — core (first, alone)

- `src/lib/heartbeatJourney.mjs` + `.d.mts` — pure, no imports from data:
  `PROPS`, `STATES`, `beatFromBpm`, `tapTempo`, `estimatePulse` (camera),
  `rrTo1024`, `rrFrom1024`, `renderGatt`, `renderHealthKit`,
  `renderHealthConnect`, `renderGoogleHealth`, `renderUnified`,
  `beatsPerValue`, `survival`, `shareText`.
- `src/lib/heartbeatFacts.ts` — server only. Compiles one JSON-serialisable
  `HEARTBEAT_FACTS` from the data modules, with every ledger cell, evidence
  quote, source URL, site link and read date. Throws when anything it needs is
  missing or a count is short (6 stations, 6 properties, every cell present).
- `src/lib/oneHeartbeatPage.ts` — `PATH`, `UPDATED`, `TITLE`, `DESCRIPTION`,
  `H1`, capsule, station copy, limits, FAQs, built from the facts so a moved
  fact moves the sentence. Shared by the page, the mirror and qa.
- `scripts/one-heartbeat.test.mjs` — unit tests (runs under `npm test`).
- `ops/sources/evidence/one-heartbeat.json`.

### Agent B — interface (after A, parallel with C and D)

- `src/components/play/OneHeartbeat.tsx` and `src/components/play/heartbeat/*`
  — the client component.
- a scoped block in `src/app/globals.css` (`.ohb-*` only).

### Agent D — page and mirror (after A, parallel with B and C)

- `src/app/one-heartbeat/page.tsx`, `src/app/one-heartbeat/opengraph-image.tsx`.
- `src/lib/pageMirrors/oneHeartbeat.ts`, `src/app/one-heartbeat.md/route.ts`,
  the entry in `src/lib/pageMirrors/index.ts`.

### Agent C — registration and gates (after A, parallel with B and D)

- `src/data/pageTitles.ts`, `src/lib/sitemap.ts`, `src/lib/llmsFull.ts`,
  `src/lib/llmsIndex.ts`, `src/app/search-index.json/route.ts`,
  `src/app/site-index/page.tsx`, `src/lib/toolRegistry.ts`,
  `src/data/toolNextSteps.ts`, `src/components/SeeAlsoCallout.tsx`.
- `scripts/qa.mjs`: a new `ONE-HEARTBEAT` gate. No existing gate is loosened.
- `scripts/one-heartbeat-e2e.mjs` (Playwright) and `package.json` scripts.
- Inbound links only through link maps and registries. No `*.entries.ts` body
  is edited: that would move translation hashes and review stamps.

### Main session

- This plan, the copy, review of every file, the visual pass, the commit, the
  pull request, the post-deploy check.
- After the first commit: `node scripts/backfill-published.mjs`,
  `node scripts/build-awesome.mjs`, `ops/content-log.jsonl`.

## 5. DOM contract (B renders it, C's gate and e2e read it)

- root: `section[data-one-heartbeat][data-source][data-bpm][data-rr-ms][data-camera][data-live]`
- station: `article[data-station="beat|radio|phone|cloud|webhook|database"]`
- output: `pre[data-format="gatt|healthkit|health-connect|google-health-api|polar-webhook|unified"]`; the gatt one also carries `data-hex`
- chip: `li[data-ledger-prop][data-ledger-state]` inside each station
- lamps: `[data-lamps] [data-lamp-prop][data-lamp-state]`
- controls: `button[data-action="tap|pair|camera|reset|share-download|share-copy"]`
- tabs: `button[role="tab"][data-tab-format]`
- matrix (server-rendered in the page, not the client component):
  `table[data-ledger-matrix] td[data-prop][data-format][data-state]`

The server render uses the synthetic beat and a fixed instant
(`2026-11-30T09:00:00Z`, offset `+00:00`), so the HTML is deterministic. The
reader's clock and offset are used only after they start a pulse source.

## 6. Design

- The site's tokens (`--bg`, `--fg`, `--muted`, `--border`, `--surface`,
  brand emerald) in both colour schemes. One added accent, a rose for the
  living beat. The line cools as the beat is abstracted: rose at the beat,
  amber for bytes, emerald for samples, slate where it is averaged, dashed
  slate for the notification, foreground colour for the row.
- Each station's stretch of line has its own form: wave, bits, dots, plateau,
  dashes, solid. The travelling dot is CSS only, duration `var(--rr)`, delayed
  per station so the beat cascades down.
- `prefers-reduced-motion`: no travelling dot, no pulsing; values still update.
- Phone first: rail 20 px, cards full width, sticky bar wraps to two lines,
  no horizontal page scroll at 320 px. Code blocks scroll inside themselves.
- Keyboard: every control is a button, tabs follow the ARIA tab pattern,
  Space taps only when focus is not in a control that uses Space.
- No new dependency.

## 7. Tests

| # | What | When |
|---|---|---|
| T1 | unit tests: beat arithmetic, tap tempo, pulse estimator on synthetic signals with noise, GATT round trip through `decodeHrm`, renderers against the schemas, ledger recomputed from data | after A |
| T2 | gate run 1: `tsc`, `npm test`, `build`, `qa` | after B and C land |
| T3 | e2e pass 1, desktop Chromium: server render, tap, tabs, share card, lamps on scroll, zero console errors, zero network requests during interaction | after T2 |
| T4 | visual review by the main session: desktop and phone, light and dark, screenshots read one by one | after T3 |
| T5 | e2e pass 2: phone and tablet emulation, reduced motion, JavaScript off, keyboard only, mocked `navigator.bluetooth` strap, fake camera fed a video pulsing at a known rate; the whole suite three times in a row | after fixes |
| T6 | `npm run test:responsive`, `npm run test:perf` | after T5 |
| T7 | independent review by a fresh agent: the diff for bugs, and every sentence on the page against its evidence | after T6 |
| T8 | gate run 2 from a clean build on the final tree | before the commit |
| T9 | CI on the pull request: `gates`, `source-quotes` | before merge |
| T10 | production: the live page, its `.md` mirror, sitemap entry, OG image, and the e2e suite against the live URL | after deploy |

## 8. Ship

Branch `claude/lucid-davinci-qy4lq1` → one pull request into `main` →
auto-merge (squash) once `gates` is green → Vercel deploys → T10.

## 9. Out of scope for this change

- Vendor response schemas for Oura, Polar and WHOOP (their cells stay
  `unread`): needs a `source-snapshot.yml` run per vendor.
- A per-vendor "this vendor's hop" strip on the `/integrate` pages.
- A pt-BR edition.
- Launch copy for Show HN and the social kit (owner's call when to post).

## Status

- 2026-11-30: plan written; build in progress.
- 2026-11-30, after review of the core: nine formats, not eleven. The Oura and
  WHOOP webhook examples were cut because both are sleep events; Polar's
  `CONTINUOUS_HEART_RATE` is the only documented heart-rate webhook in the
  data. The matrix is 6 × 9 = 54 cells. The phone-station sentence about apps
  writing heart rate was cut: the HealthKit data holds no statement on it.
  The HealthKit absences (sensor contact, UTC offset) are now derived from
  Apple's property lists for HKQuantitySample, HKSample, HKObject and HKDevice,
  read 2026-11-30 and held in the evidence file.
- Motion rule added after reading `scripts/perf-audit.mjs`: transform and
  opacity only, and every animation pauses when the journey is off screen, the
  tab is hidden, or the reader has not interacted for 20 seconds.
- 2026-11-30, built and tested. What ran, in order: unit tests after the core
  (T1); gate run 1 green on the first assembled tree (T2); e2e pass 1, 17 of
  18, the one failure a bug in the test (T3); visual review of light and dark
  at 1280 and 390, which led to SVG state icons, one home for the vendor
  quotes and a phone overflow fix (T4); e2e three times in a row, 18 of 18
  each (T5); an independent adversarial review (T7), which found the strap
  path contradicting its own packet, HealthKit wording beyond Apple's, three
  derivations resting on incomplete field lists, a camera start race, a
  page-wide Space capture, a privacy text that left things out and a gate
  that matched quotes too loosely. All fixed; the gate now matches quotations
  exactly on `<q>` elements in both directions. The e2e grew to 22 scenarios
  and caught one more race (a double click turning the camera on and off).
  Responsive audit: 1,261 page and viewport combinations, no problem. Perf
  audit: the page idles at 0 ms per 5 s, 212 KB of JS (T6).
- Evidence file: 35 rows. Apple, Android and Google rows re-read on
  2026-11-30; the Oura, Polar, WHOOP and Wahoo rows are copied from the
  existing evidence files and are read by `source-quotes.yml` on the pull
  request, since those hosts are not reachable from the dev environment.
- Not tested, and why: a real Bluetooth strap and a real phone camera cannot
  be driven from an automated browser. Both paths run in the e2e against a
  faked `navigator.bluetooth` and a fake camera fed a video pulsing at 72 bpm.
  iOS Safari was not available; the camera's video element is kept in the DOM
  for it, untested there.

