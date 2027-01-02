# Automation — the four loops

> **Everything below is switched off, 2027-01-02, at the owner's request.** The
> three scheduled Claude tasks (daily search loop, vendor watch, weekly
> distribution) are deleted, and the `schedule:` block is gone from all nine
> tracker workflows. `ops/AUTOMATION-PAUSED` is in place too. What still runs
> only answers a pull request, a push or a deploy. Nothing refreshes the data by
> itself now: run a workflow by hand from the Actions tab. The rest of this file
> is kept as a record. One thing to know: `npm run qa` refuses library data read
> more than 45 days ago, so run `libraries.yml` by hand before a change ships
> after that.
>
> **Removed the same day, at the owner's request:** the vendor-watch and
> weekly-distribution playbooks (`ops/VENDOR-WATCH.md`,
> `ops/WEEKLY-DISTRIBUTION.md`) and the change judge
> (`scripts/judge-changes.mjs`, its library and its test). Where the record
> below names them, they are in the history before 2027-01-02. The last open
> pull requests of the loops (#148, #160, #175) were closed unmerged.
>
> **Removed next, also at the owner's request, after they were told what
> relied on each:** the index governor (`scripts/index-governor.mjs`, its
> library and test, `ops/INDEX.md`, `data/gsc/first-seen.json` and
> `data/gsc/index-state.json`), and `publish-packages.yml` and
> `dataset-mirror.yml` with `scripts/publish-package.mjs`,
> `scripts/mirror-datasets.mjs`, their tests and the mirror's README
> template. `ops/GSC-DROP-2026-12-21.md`, `ops/LAUNCH-2027-01.md` and
> `ops/DISTRIBUTION.md` say what that changes for the recovery hold and for
> publishing. All of it is in the history before 2027-01-02.
>
> **Kept:** `ops/social/`, `ops/outreach-log.jsonl` and the `measure` fields
> in `ops/content-log.jsonl`, as the record of what was drafted, sent and
> changed; `ops/DAILY-CONTENT.md` for its research rules; `ops/RECOVERY-HOLD`.

Set up 2026-11-14 at the owner's request ("5 big automations ... go ahead and
do the first 4"). The goal they set: ten times the search impressions and a
higher click-through rate within three months. This file is the map: what
runs, when, what each run is allowed to do, and what only the owner can do.
Each loop's own playbook binds its runs; CLAUDE.md and ops/GEO.md bind all of
them.

## Where it started

Google, 28 days to 2026-11-11, read live 2026-11-14: 24,763 impressions,
293 clicks, 1.18% CTR, average position 9.9. Bing, same window: 1,566
impressions, 32 clicks.

Three findings shaped the loops:

1. **Google stopped showing new pages.** Of the 219 pages published from
   2026-10-02 to 2026-10-18, 166 drew a first impression within a week. Of
   the 62 published from 2026-10-22 to 2026-11-05, 5 did (`ops/INDEX.md` has
   the table, regenerated daily). The ten pt-BR pages of
   2026-10-27 have no impression at all. So a loop that adds pages every day
   would mostly add pages nobody is shown.
2. **The clicks at stake are on pages that already rank.** 18,842 of the
   impressions sat at positions 4-10 and earned 234 clicks. `ops/QUEUE.md`
   ranks the pages by what a better snippet or a re-verification is worth.
3. **Nothing had been distributed.** Both npm packages answered "Not found"
   on the registry, the dataset repository did not exist, and nothing in the
   launch kit had been posted. Ranking for head terms ("fitness api" at 27,
   "whoop api" at 24) takes links, and no on-site schedule earns those.

## The loops

| # | Loop | Runs | Playbook | Ships |
|---|---|---|---|---|
| 1 | **Daily search loop**: up to three changes from the search data, at most one of them a new page | scheduled task, daily 03:11 UTC | ops/DAILY-CONTENT.md | one self-merging pull request |
| 2 | **Index governor**: measures whether Google is showing new pages, sets loop 1's new-page allowance, lists URLs for the owner to request indexing | first step of loop 1 | `scripts/index-governor.mjs` (header), ops/DAILY-CONTENT.md §1 | `ops/INDEX.md`, `data/gsc/index-state.json`, `data/gsc/first-seen.json` in loop 1's pull request |
| 3 | **Vendor watch**: trackers on GitHub's runners, a daily source-drift feed, and a daily session that corrects what moved and re-verifies the stalest page | trackers on their own schedules (below); `source-quotes.yml` daily 06:17 UTC; scheduled task daily 17:23 UTC (moved from 07:43 on 2026-11-15) | ops/VENDOR-WATCH.md | one self-merging pull request, plus the trackers' own |
| 4 | **Weekly distribution**: packages and datasets publish on change; a Monday session picks the week's posts and drafts vendor notes | `publish-packages.yml` and `dataset-mirror.yml` on push; scheduled task Mondays 05:26 UTC | ops/WEEKLY-DISTRIBUTION.md | an `ops/`-only pull request; Gmail drafts |

### Where the scheduled sessions live

Each of the three scheduled tasks fires into its own long-lived cloud
session, created 2026-11-14 with this repository attached and tagged
`aifitnessapi-automation`: "AIFitnessAPI daily search loop (automation)",
"AIFitnessAPI vendor watch (automation)" and "AIFitnessAPI weekly
distribution (automation)". Each run's report is the newest message in its
session.

- **Archiving or deleting one of those sessions stops its loop.** To stop a
  loop on purpose, disable its scheduled task or use the pause switch below.
- A scheduled task that starts a fresh session on every firing does not work
  in this environment: a fresh session comes up with no repository, and the
  environment's setup script exits 1 without one ("package-lock.json was not
  found in the cloud workspace"). Tested 2026-11-14; that is why the tasks
  are bound to sessions.
- A run starts a new branch from `origin/main` (`auto/search-<date>`,
  `auto/vendor-watch-<date>`, `auto/distribution-<date>`), never an earlier
  run's branch.

Loop 5 of the proposal (a monthly data report from `/research`) was not
asked for and is not built. `node scripts/build-research.mjs` still stops on
commit 69969e2 (ops/GSC-10-2026-11-13.md, "Not done").

### Tracker schedules (loop 3)

Paused 2026-10-06 because their pull-request step was refused ("GitHub
Actions is not permitted to create or approve pull requests") and every run
emailed a failure. On again 2026-11-14, shipping through `scripts/bot-pr.sh`:
a refused pull request ends the run green and leaves the `bot/` branch for
the vendor-watch session to open; an allowed one also dispatches `ci.yml`,
which a pull request opened with `GITHUB_TOKEN` never starts by itself.

| Workflow | Schedule (UTC) |
|---|---|
| `sdk-releases.yml` | daily 06:20 |
| `libraries.yml` | Tuesday 04:37 |
| `mcp-health-servers.yml` | Wednesday 05:13 |
| `library-weather.yml` | Wednesday 05:23; commits only when a count, an issue or a release changed, not when only the window dates moved |
| `bluetooth-gatt.yml` | Wednesday 05:33 |
| `google-health-api.yml` | Wednesday 05:52 |
| `source-quotes.yml` | daily 06:17; the scheduled run reports and ends green, a pull request or manual run still fails on a missing quote |

Left off, each for a reason that is the owner's to settle:

- `uptime.yml`: every run fails on its signup-storage probe.
  `/api/signup/health` answered 503 on 2026-11-14 because the three
  `FIREBASE_*` variables are not set in production. Set them in Vercel, or
  decide the probe should go; then uncomment the schedule.
- `external-links.yml`: its 2026-11-14 manual run found dead links, which
  another session is fixing. A schedule today would fail until that lands.
- `search-snapshot.yml` stays scheduled and keeps skipping for want of
  `GSC_SERVICE_ACCOUNT_JSON`. Loop 1 does the weekly pull from the cloud
  environment instead, so the secret is no longer needed for that.

## Status check, 2026-12-04

Read from the sessions' own records, the run history and Search Console.

- **Runs.** No scheduled firing was missed and none ended in an error from
  2026-11-17 to 2026-12-04: the search loop every day, the vendor watch
  every day, the distribution run on all three Mondays. Both daily loops
  have merged a pull request by themselves every day since 2026-11-20.
- **An unapproved change of rule.** ops/VENDOR-WATCH.md §5.1 says not to
  enable auto-merge until the `source-quotes` check is green. That check
  reads every evidence file and is red on every pull request, so on
  2026-11-20 the vendor-watch session began reading it per file (no failing
  row in the files the pull request changes) and has merged on that reading
  since, saying so in each report. No person approved it. It is the owner's
  to ratify (then §5.1 and the workflow should say so) or to reverse; it is
  recorded here so that it is not mistaken for the rule.
- **Trackers.** SDK releases, libraries, MCP servers and Bluetooth GATT run
  and ship through the vendor watch. `google-health-api.yml` failed on every
  run from 2026-11-18 to 2026-12-03 because Google rewrote its rate-limits
  page; fixed 2026-12-04. GitHub starts the scheduled workflows anywhere
  from 8 to 20 hours after their cron time, so the 17:23 UTC session
  sometimes reads the previous day's feed.
- **Distribution.** On 2026-11-30 the owner told that session to go ahead
  and send; it sent three vendor notes and then stopped on a permission
  prompt (deleting the three superseded drafts). A turn that waits on a
  prompt holds the next Monday's run behind it. Drafts are never deleted by
  a run from now on (ops/WEEKLY-DISTRIBUTION.md §3).
- **Governor.** Closed today as it was on 2026-11-14: 2 of 17 pages
  published Nov 12 to Nov 26 were shown within a week. The search loop has
  added one new page in that time, the weekly probe of 2026-12-01.
- **Against the goal.** Google, 28 days to 2026-12-01: 36,622 impressions
  and 298 clicks (0.81%), against 25,837 and 308 (1.19%) for the 28 days to
  2026-11-11 as Search Console reports them now. The added impressions began
  on 2026-11-25 on a handful of /integrate pages, at position 7 to 8, with
  almost no named queries and no clicks, so they are not yet evidence of
  more readers.
- **Left for the vendor watch from the Google refresh of 2026-12-04**
  (hand-written text that still states what Google's pages said before;
  re-read each at source, the generated module is not the source):
  `src/data/webhookPayloads.ts`, Google entry (acknowledge with 204
  "immediately", "up to 7 days", "maximum of 99 messages per batch", source
  URL /health/webhooks, `topLevel: "object"`: Google now says any status
  below 400, 24 hours, a JSON array of 1 to 99, and most of it on
  /health/notifications); the future-tense Fitbit turn-off quotes in
  `src/data/graveyard.ts`, `src/app/fitbit-api-shutdown/page.tsx`,
  `src/lib/migrationWizard.ts` and `src/lib/shipIt.ts` (Google's About page
  is now in the past tense); "lists 44 data types" in
  `src/data/migrate.entries.ts` (50 now); and `src/data/workoutTypes.ts`,
  whose generator expects exactly 182 Google exercise types (375 now) and
  will fail on its next run until that count is re-read and updated.
- **Still the owner's.** `NPM_TOKEN` and the dataset mirror are not set, so
  nothing is published; no post is logged as a launch; `uptime.yml` and
  `external-links.yml` are still off. Stale `bot/` and `auto/` branches from
  closed pull requests can be deleted.
- **Freshness.** 237 of 513 dated pages are past 90 days (173 of 496 on
  2026-11-14): one re-verification a day is slower than the pages age.

## Rules every run shares

- **Pause switch.** A file named `ops/AUTOMATION-PAUSED` on `main` stops
  every scheduled session at its preflight. Create it from the GitHub web
  UI with one line saying why; delete it to resume. The tracker workflows
  are paused by commenting out their `schedule:` blocks, as before.
- **Recovery hold.** A file named `ops/RECOVERY-HOLD` on `main` keeps the
  loops running but stops new pages and retitles: the governor's allowance
  is 0 while it exists, and ops/DAILY-CONTENT.md §0 lists what loop 1 may
  still do. Set on 2026-12-21 after the November and December 2026 core
  updates (ops/GSC-DROP-2026-12-21.md). Only the owner deletes it.
- **One pull request per run**, auto-merge (squash), gates green. Red parks
  as an open pull request; the next run reports it and does not pile a
  second one on the same files.
- **Facts come from a primary source fetched in that run.** No price, limit,
  version or benchmark from memory; unverifiable means omitted.
- **Nothing outward-facing without the owner.** No post, no sent email, no
  issue or pull request on another repository, no new repository.
- **Never touched by a scheduled run:** `/api/*`, `src/lib/firestore.ts`,
  the signup form, CI workflows, dependencies, `scripts/qa.mjs`, the
  governor's thresholds. A run that thinks one of these is wrong says so in
  its report.
- **Build cost.** Loops 1 and 3 each merge one site-changing pull request a
  day at most, so at most two production builds a day from automation;
  loop 4 touches only `ops/`, which Vercel skips.

## What only the owner can do

In order of what it unlocks:

1. **Request indexing.** Each run of loop 1 rewrites the list at the top of
   `ops/INDEX.md`: up to ten URLs, most valuable first, for Search Console's
   URL Inspection → Request indexing (Search Console caps how many it
   accepts a day). The environment's credential cannot reach URL
   Inspection, so the governor infers "shown" from impressions and cannot
   tell "crawled, not indexed" from "not discovered"; a look at two or three
   of the listed URLs in URL Inspection would say which it is.
2. **npm.** Create the `@aifitnessapi` organization on npmjs.com, make a
   granular access token with read and write on it, and add it as the
   repository secret `NPM_TOKEN`. `publish-packages.yml` does the rest.
3. **Dataset repository.** Create an empty public repository, set the
   repository variable `DATASET_MIRROR_REPO` to `owner/name`, and add a
   fine-grained token with Contents read and write on it as the secret
   `DATASET_MIRROR_TOKEN`. `dataset-mirror.yml` fills it and keeps it in
   step.
4. **Post and send.** Mondays: five posts in `ops/social/week-<date>.md`,
   vendor notes waiting as Gmail drafts.
5. **Optional.** Settings → Actions → General → "Allow GitHub Actions to
   create and approve pull requests" lets the trackers open their own pull
   requests instead of waiting for the vendor-watch session.
6. **Housekeeping.** Three `bot/` branches from 2026-10-05 and 10-06
   (`bot/libraries-…`, `bot/sdk-releases-…`, `bot/search-snapshot-…`) are
   left from the runs whose pull requests GitHub refused. They are older
   than the seven days the vendor watch will open, so it names them and
   leaves them; delete them when convenient.

## How it is judged

Re-read on 2026-12-12 (the first full 28-day window that starts after the
loops did), 2027-01-09 and 2027-02-13, live from Search Console:

- **Loop 1**: `node scripts/judge-changes.mjs` gives a verdict per change
  once it has had a full window: better, worse, flat, or too few impressions
  to say. The share of `better` among judged retitles is the number; a
  `worse` retitle is reverted by the next run.
- **Loop 2**: the governor's own share, the fraction of pages published 7 to
  21 days earlier that were shown within a week. Recovery is that number
  back above one half.
- **Loop 3**: `npm run stale`'s count of pages past 90 days (173 of 496 on
  2026-11-14) and the number of `✗` lines in the daily source-quotes run.
- **Loop 4**: package downloads and the mirror's stars once they exist, and
  the `launch` lines in `ops/content-log.jsonl`. Links earned show up in
  Search Console's Links report, which has no API: the owner reads it.
- **The goal itself**: 28-day Google impressions and CTR against the
  baseline above. Ten times the impressions is 250,000; no on-site loop can
  promise that, and this file does not.
