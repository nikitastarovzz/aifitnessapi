# Measurement — what the site sends and how to read it

Added 2026-11-04 (ops/NEXT-10-2026-11-04.md item 2). Before this, no AI
referral was measured, CTA clicks went only to Plausible or a GTM dataLayer
that the site never loads (so they were counted nowhere), and links to
kinestex.com carried no UTM.

Everything is client-side, through `trackEvent` in `src/lib/track.ts`, into
the Vercel Web Analytics the site already mounts (`SiteInstrumentation.tsx`).
No API route, no middleware, no new dependency. None of it runs under
`/embed/`. The rules live in one tested module, `src/lib/measure.mjs`
(`npm run test:measure`).

## Events

| Event | When | Properties |
|---|---|---|
| `landing` | first page view of a browser session (a `sessionStorage` flag, `aifa_landed`) | `source_class`, `source`, `landing_path`, `persona` (of `landing_path`) |
| `cta_click` | a click on any `[data-cta]` element (CtaLink and the delegated backstop) | `id`, `source` (the CtaSource placement), `page`, `persona` (of `page`), and `picker` when the session reached a picker answer |
| `funder_click` | a click on any link to kinestex.com or a subdomain | `placement`, `page`, `persona` (of `page`), and `picker` when the session reached a picker answer |

`source_class` is one of:

- `ai_assistant` — `source` is `chatgpt`, `perplexity`, `claude`, `copilot`,
  `gemini`, `you`, `phind`, `kagi_assistant`, `duckduckgo_ai`, `deepseek`,
  `grok`, `meta_ai` or `mistral`. Matched on the referrer host (path or query
  where the host is shared with a search product: bing.com/chat,
  kagi.com/assistant, duckduckgo.com/?ia=chat) or on `utm_source`
  (ChatGPT appends `utm_source=chatgpt.com`). An AI match from either signal
  wins over everything else.
- `search` — `google` (any `google.<tld>`), `bing`, `duckduckgo`, `kagi`,
  `yahoo`, `ecosia`, `brave`, `yandex`, `baidu`.
- `other` — `source` is the referrer's host without `www.`, or `utm` for an
  unrecognised utm_source with no referrer.
- `internal` — same-site referrer on a new session (a link opened in a new tab).
- `direct` — no referrer, no utm_source.

Known undercount: browsers trim cross-site referrers to the origin by
default, so Bing chat, Kagi Assistant and DuckDuckGo's AI chat usually arrive
as plain `bing.com` / `kagi.com` / `duckduckgo.com` and count as `search`.
Assistants that open links with `noreferrer` and no utm tag count as
`direct`. Treat `ai_assistant` as a floor.

`picker` is the last picker answer this browser session reached, as
`<job>.<platform>.<priority>` (e.g. `ai-motion.ios.ship-fast`; the option
values in `src/lib/picker.ts`). The property is absent, never empty, when the
session saw no answer. See "Picker answer on clicks" below.

`placement` on `funder_click` is `kinestex_note` (the contextual
KinestexNote), `footer_funding` (the sitewide credit), `methodology`, or
`citation` for a "Sources checked" link to a kinestex.com page.

`persona` is the audience label of the page path, one of seven fixed values.
See "Persona" below.

## Persona

Added 2026-11-19. The Search Console and Bing pulls of 8 Jul – 16 Nov 2026
split the site's search audience by the section people land in: readers after
one wearable brand's data (Garmin, WHOOP, Oura, Strava, Polar, Fitbit), readers
shopping for an exercise or food catalogue, readers choosing a pose model,
HealthKit / Health Connect / Google Health engineers, and people who do not
know the category yet and land on the homepage. `persona` names which of these
a page serves, so the events can be read by audience instead of path by path.

It is computed by `personaOf(pathname)` in `src/lib/measure.mjs` from the path
alone (a leading `/pt-br` set aside, query and fragment ignored), never from
anything the reader did or typed, and it can only be one of:

| persona | first rule that matches the path |
|---|---|
| `aggregator` | a whole word segment `terra`, `rook`, `junction`, `spike`, `thryve`, `sahha`, `human-api`, `validic`, `aggregator`, `wearable-data-apis`, `open-wearables` or `vital` (e.g. `/compare/terra-vs-vital`, not `vitality`) |
| `content` | contains `exercisedb`, `exercise-database` / `-video` / `-library`, `wger`, `nutrition`, `nutritionix`, `edamam`, `spoonacular`, `food`, `free-exercise`, `meal`, `gymvisual`, `your-move` or `api-ninjas` |
| `motion` | under `/motion` or `/pose-keypoints`, or contains `pose`, `mediapipe`, `movenet`, `yolo`, `rtmpose`, `openpose`, `blazepose`, `keypoint`, `ai-workout-tracking`, `rep-counter`, `challenge`, `sency`, `quickpose` or `kinestex` |
| `compliance` | under `/compliance` or `/accessibility` |
| `platform` | under `/healthkit`, `/health-connect`, `/google-health-api`, `/google-fit-shutdown`, `/fitbit-api-shutdown`, `/migrate`, `/wear-os`, `/watch-apps`, `/workout-types` or `/test`, or contains `healthkit`, `health-connect`, `google-fit` or `samsung-health` |
| `wearable` | under `/integrate`, `/pricing`, `/fix`, `/devices`, `/bluetooth-fitness`, `/libraries`, `/data`, `/apis` or `/own-your-data`, or contains `garmin`, `whoop`, `oura`, `strava`, `polar`, `coros`, `fitbit`, `withings`, `suunto`, `wahoo` or `dexcom` |
| `explorer` | everything else, the homepage, `/paths`, `/picker`, `/tools` and the blog included |

"Under" is a whole leading segment (`/data` and `/data/…`, not `/datasets`).
The order is the rule: `/integrate/terra-api` is `aggregator`,
`/fix/health-connect-no-data` is `platform`, `/fix/garmin-api-approval` is
`wearable`. Change a rule in `measure.mjs` and its tests
(`npm run test:measure`), then here, in the same PR.

How to read it in Vercel Analytics: Events → `landing`, break down by
`persona` for the audience mix of new sessions (add a `source_class` filter for
search or AI only). Events → `cta_click` or `funder_click`, break down by
`persona` for which audience clicks; filter one persona and break down by `id`
or `page` to see what that audience clicks. A `persona` on a click names the
page the click happened on, not the page the session landed on, so a reader
who lands on a wearable page and clicks on the homepage counts as `explorer`
for that click. The property starts on 2026-11-19: read before/after by its
presence, and expect events before that date to have none.

## Picker answer on clicks

Added 2026-11-14 (ops/GROWTH-PLAN-IMPRESSIONS-CTR-CONVERSION.md §4.4,
ops/NEXT-10-2026-11-04.md item 2). Before this, a `funder_click` or
`cta_click` could not be traced to the picker recommendation that preceded
it.

When a picker result is on screen (the `/picker` result box, or a shared
`/s?t=picker&…` page that resolves to an answer), `components/PickerSeen`
stores the answer id in `sessionStorage` under `aifa_picker`. It sends no
event of its own. Every later `cta_click` and `funder_click` in that tab adds
it as `picker` (`withPickerProp` in `src/lib/track.ts`, rules in
`pickerAnswerId` / `parsePickerId` / `withPicker` in `src/lib/measure.mjs`).
The latest answer wins: start over and get another, and later clicks carry the
new one. The id is built only from the picker's fixed option values and is
re-checked on read, so free text cannot reach it; when storage is blocked the
clicks simply go without it. Nothing is stored or added under `/embed/`.

How to read it in Vercel Analytics: Events → `funder_click`, filter `picker`
(or break down by `picker`) to see which recommendations precede a KinesteX
click; add `placement` or `page` to see where the click happened. The same on
`cta_click` (with `id`) for newsletter and kit clicks. A click with no
`picker` came from a session that never reached an answer. `picker-result`
clicks (a link inside the result box) always carry it, so exclude that id when
reading downstream CTAs. There are 144 possible ids (6 jobs × 4 platforms × 6
priorities); to group by job, read the part before the first dot. Compare
before/after 2026-11-14 by presence of the property, not by its values.

## CTA ids (`cta_click` → `id`)

Added 2026-11-05 (ops/MORE-30-2026-11-05.md items 27–29). Each is a plain
element with `data-cta` and `data-cta-source`, counted by the delegated
listener in `CtaTracker`; none adds a click handler of its own. `page` on the
event says which page the click came from.

| id | source | Where | What the click is |
|---|---|---|---|
| `next-step-<target path, slashes as dashes>`, e.g. `next-step-fitness-apis-health-data-aggregator-apis`, `next-step-integrate` | `tool-next-step` | The "Next step" block at the foot of every tool page: the twelve `/tools/*` tools, `/challenge`, `/daily`, `/play/ship-it`, `/graveyard`, `/market-map`, `/fitness-api-index` (`components/ToolNextStep`, targets in `data/toolNextSteps.ts`) | a link to a money page |
| `newsletter-pricing`, `newsletter-alternatives`, `newsletter-compare`, `newsletter-integrate` | `money-newsletter` | The "Get the newsletter" button on every English page in those four sections (`components/InlineSignup`), in place of the `cta-<slug>` link those pages carried before | opening (or closing) the inline signup form; it is a `<details>` summary, not a navigation |
| `kit-checklist`, `kit-scorecard`, `kit-zip` | `money-kit` | The decision-kit block on every English `/pricing` and `/alternatives` page (`components/DecisionKitCta`); `kit-scorecard` only on motion-SDK pages | a direct download of `/kit/api-selection-checklist.md`, `/kit/motion-sdk-scorecard.csv` or `/kit/fitness-api-decision-kit.zip`, ungated |
| `glance-<tool>-<vendor>`, e.g. `glance-oauth-oura`, `glance-scaffold-strava`; tool is one of `oauth`, `webhook-verifier`, `scaffold`, `webhook-payloads`, `coverage`, `rate-limits`, `openness` (added 2026-12-04) | `vendor-glance` | The "Try it with <vendor>" links of the "at a glance" panel on the 13 vendor guides the coverage dataset covers (`components/VendorGlance`, ops/VENDOR-GLANCE-2026-12-04.md) | an internal link into that tool opened on the vendor (`?vendor=<id>`, `?v=<id>` or an anchor) |

Added 2026-11-05 (ops/AUDIENCE-30-2026-11-05.md items 24–26):

| id | source | Where | What the click is |
|---|---|---|---|
| `search-to-answers-search` | `search-results` | The result count line on `/search` (`components/SearchResults`) | a link to `/answers-search?q=<the same query>` |
| `embed_countdown_copy` | the page path | The copy button in every "Embed a countdown" control (`components/CountdownEmbed`): `/badges`, `/graveyard`, `/changes/<vendor>`, `/fitbit-api-shutdown`, `/google-fit-shutdown` | a successful copy of a countdown widget's iframe code (fired by `CopySnippet`, not a navigation) |

Added 2026-11-06 (ops/VIRAL-20-2026-11-06.md items 6–8). Share rows
(`components/ShareRow`) build plain compose URLs (`lib/shareIntents.mjs`); the
id is fixed in code, so no event carries a reader's answers, inputs or stack.
`<target>` is `copy`, `x`, `linkedin`, `bluesky` or `reddit`.

| id | source | Where | What the click is |
|---|---|---|---|
| `share-quiz-<target>` | `share-row` | The result box of `/quiz/which-wearable-api` | copying, or opening a compose page for, the static result page's URL |
| `share-quiz-result-<target>` | `share-row` | Every `/quiz/which-wearable-api/<result>` page | the same, from the result page |
| `quiz-result-page` | `quiz` | The result box of the quiz | a link to the full static result page |
| `share-picker-<target>` | `share-row` | The `/picker` result | the `/s?t=picker&…` share address, which has the answer's own card |
| `share-rate-limit-calculator-<target>` | `share-row` | `/tools/rate-limit-calculator`, under the inputs | the page's current address, read at the moment of the click |
| `share-build-plan-<target>` | `share-row` | `/tools/build-plan`, under the download buttons | the same |
| `share-compliance-wizard-<target>` | `share-row` | `/tools/compliance-wizard`, under the download button | the same |
| `share-api-coverage-matrix-<target>` | `share-row` | `/tools/api-coverage-matrix`, under the filters | the same |
| `share-aggregator-bill-<target>` | `share-row` | `/tools/aggregator-chooser`, under the bill calculator's inputs (added 2026-11-24) | the same; the address hash (`#users=…&sources=…&months=…&billing=…`) carries the inputs and is not part of the event |
| `share-privacy-labels-<target>` | `share-row` | `/tools/store-submission-checklist`, in the privacy label helper (added 2026-11-24) | the same; the address hash (`#labels=…`) carries the ticks and is not part of the event |
| `share-pose-model-chooser-<target>` | `share-row` | `/motion/pose-estimation-models-compared`, under the "Which pose model fits?" results (added 2026-11-30) | the same; the address hash (`#pose-model-chooser?platform=…&people=…&keypoints=…&scheme=…&license=…&realtime=…`) carries the picks and is not part of the event |
| `pose-chooser-sdk-roundup` | `pose-model-chooser` | The "Or use an SDK that does rep counting and form feedback on top of a model" row at the end of the same chooser's results (added 2026-11-30) | a link to `/fitness-apis/ai-workout-tracking-apis` |

`/my-stack` and `/answers-search` send no events of their own: the stack and
the query stay in the browser. The `/my-stack` share card (drawn on a canvas
in the tab) and its share row carry no `data-cta`, so they send nothing
either.

Added 2026-11-19 (the four-audience split of the 8 Jul – 16 Nov 2026 Search
Console and Bing data; see "Persona"). `<door>` is `wearable`, `content`,
`motion` or `platform`, so a breakdown by the id's second part gives clicks
per door.

| id | source | Where | What the click is |
|---|---|---|---|
| `home-door-<door>-<target path, slashes as dashes>`, e.g. `home-door-wearable-fix-garmin-api-approval`, `home-door-platform-google-fit-shutdown` | `home-doors` | The "What brought you here?" block under the homepage hero (`DOORS` in `src/app/page.tsx`): four doors, four links each | a link to one of that audience's most-clicked pages |
| `home-door-<door>-paths`, e.g. `home-door-content-paths` | `home-doors` | The last link of each door | a link to that audience's reading path on `/paths` (`#one-wearable-brand`, `#exercise-and-food-content`, `#camera-coaching`, `#escape-google-fit`) |

Added 2026-11-24 (the food-database test on `/fitness-apis/nutrition-apis`):

| id | source | Where | What the click is |
|---|---|---|---|
| `food-test-json`, `food-test-csv` | `nutrition-apis-food-test` | The license box at the foot of "The food-database test" section (`components/FoodDatabaseTest`) | a direct download of `/food-test/food-database-test-2026.json` or `.csv` (ODbL 1.0), ungated |

A completed signup from the inline form also fires `cta_click` with id
`signup-complete` and source `money-<section>` (the form's own event), and the
stored signup record carries `source: money-<section>`. Before 2026-11-05 the
same pages sent `cta-<slug>` / `spoke-inline` from a link to `/#subscribe`;
compare the two ids across the change date, not within one range.

Added 2026-11-19 (access reports). A plain link to a prefilled GitHub issue
(`lib/accessReportSubmission.mjs` `buildIssueUrl`); the event carries only the
fixed id, never anything the reader writes in the issue.

| id | source | Where | What the click is |
|---|---|---|---|
| `access-report-<vendor>`: `access-report-garmin`, `access-report-whoop`, `access-report-oura`, `access-report-strava`, `access-report-polar`, `access-report-coros`, `access-report-suunto`, `access-report-withings`, `access-report-fitbit`, `access-report-samsung-health`, `access-report-dexcom`, `access-report-wahoo` | `access-reports` | The "Report your application" button in the access-reports section (`components/AccessReports`) on each vendor's English `/integrate/<vendor>-api` page, and `access-report-garmin` also on `/fix/garmin-api-approval` | opening a new GitHub issue in the site's repository with the `[access-report]` title and the vendor filled in |

Added 2026-11-24 (access scoreboard, share line, badges). The scoreboard's
button and the per-report share row carry fixed ids only; the share text and
link are built in code from the accepted report (`shareText`, `shareUrl` in
`lib/accessReportSubmission.mjs`), never from anything the reader types. The
pre-flight checklist (`components/AccessPreflight`) sends nothing: its
checkboxes stay in the reader's localStorage.

| id | source | Where | What the click is |
|---|---|---|---|
| `access-report-any` | `access-scoreboard` | The empty-state button of the access scoreboard (`components/AccessScoreboard`) on `/integrate`, shown while no report is accepted | opening a new GitHub issue with the `[access-report]` title and no vendor chosen |
| `share-access-report-<vendor>-<target>`, e.g. `share-access-report-garmin-copy`, `share-access-report-garmin-linkedin` | `share-row` | The "Share" control on each accepted report's row in the access-reports section (`components/AccessReports`) | copying, or opening a compose page for, the vendor's panel (`<vendor page>#access-reports`) with a line describing that report |

Added 2026-11-24 (Open Exercises dataset). Plain links with fixed ids; the
normalizer's search box and the "Which ExerciseDB is this?" sniffer on
`/pricing/exercise-database-api-pricing` carry no `data-cta` and send nothing,
so what a reader types or pastes stays in the tab.

| id | source | Where | What the click is |
|---|---|---|---|
| `open-exercises-json`, `open-exercises-csv`, `open-exercises-card` | `exercise-normalizer` | The "Normalize a gym-floor exercise name" section of `/tools/exercise-taxonomy-crosswalk` | a direct download of `/datasets/open-exercises-2026.json` or `.csv`, or opening its dataset card `.md` |

Added 2026-11-30 (the keyless exercise API, `/api/v1/exercises`). Plain
links and copy buttons with fixed ids; a copy click is counted, the copied
command is not sent, and nothing new goes to analytics.

| id | source | Where | What the click is |
|---|---|---|---|
| `exercise-api-list`, `exercise-api-item` | `developers-exercise-api` | The "A free exercise API" section of `/developers#exercises` | opening `/api/v1/exercises` (the whole list) or the example item `/api/v1/exercises/Plank` |
| `exercise-api-copy-curl`, `exercise-api-copy-fetch` | `developers-exercise-api` | The copy buttons under the curl and fetch examples in that section | copying the example (the click is counted; the text is not sent) |
| `exercise-api-card` | `developers-exercise-api` | "dataset card" in that section's license line | opening `/datasets/open-exercises-2026.md` |
| `exercise-api-docs` | `exercise-normalizer`, `cluster-exercise-api` | "How to call it" under the normalizer on `/tools/exercise-taxonomy-crosswalk#normalize`, and "Fields, license and examples" in the "A keyless JSON copy of free-exercise-db" box (`components/OpenExercisesApiNote`) on the English `/fitness-apis/exercise-database-apis` and `/alternatives/exercisedb-alternatives` | a link to `/developers#exercises` |
| `exercise-api-copy` | `exercise-normalizer`, `cluster-exercise-api` | The "Copy the curl command" button in the same two places | copying `curl https://aifitnessapi.com/api/v1/exercises/Plank` |

Added 2026-11-24 (pose tools for the Pose Model Picker). Both are downloads
of something made or published locally; the event carries only the fixed id,
never the clip, its size or anything from the camera.

| id | source | Where | What the click is |
|---|---|---|---|
| `pose-arena-download` | `pose-arena` | The download button that appears after "Record 5 seconds" in the pose arena on `/tools/pose-benchmark` (`components/tools/PoseArena`) | saving the clip the browser just recorded (a `blob:` URL); nothing is uploaded |
| `kit-rep-counter` | `rep-counter-playground` | "Download rep-counter.html" in the one-file section of `/tools/rep-counter-playground` | a direct download of `/kit/rep-counter.html` |

Added 2026-11-24 (Health-Store Engineer features). Plain `data-cta` elements
counted by the delegated listener; none carries the code a reader pasted or
the libraries they picked.

| id | source | Where | What the click is |
|---|---|---|---|
| `code-rosetta-copy` | `identifier-translator` | The "Copy the output" button of the code translator on `/tools/identifier-translator#code` (`components/tools/CodeRosetta`) | copying the translated Swift or Kotlin (the click is counted; the code is not sent) |
| `ai-rules-<topic>-<flavor>`: `<topic>` is `healthkit`, `health-connect` or `pose-keypoints`, `<flavor>` is `cursor`, `claude` or `copilot` | `developers-ai-rules` | The rule-pack table on `/developers#ai-rules` (`components/AiRulesDownloads`) | a direct download of `/kit/ai-rules/<topic>.mdc`, `<topic>.md` or `<topic>.instructions.md` |
| `ai-rules-copy-cursor`, `ai-rules-copy-claude`, `ai-rules-copy-copilot` | `developers-ai-rules` | The copy button under each tool's install commands on `/developers#ai-rules` | copying the `curl` commands that install all three packs for that tool |

Added 2026-11-30 ("Get your own Garmin data", `components/GarminOwnData`).
Fixed ids only; the chooser's state is the URL hash and is not part of the
event, and the script runs on the reader's machine, so no email, password,
token or Garmin data ever reaches the site or an event. `<source>` is
`garmin-own-data-fix` on `/fix/garmin-api-personal-use`,
`garmin-own-data-garminconnect` on `/libraries/garminconnect` and
`garmin-own-data-garth` on `/libraries/garth`.

| id | source | Where | What the click is |
|---|---|---|---|
| `garmin-route-choose-export`, `garmin-route-choose-sync`, `garmin-route-choose-program` | `<source>` | The three chooser links at the top of the section ("A one-off copy", "An ongoing personal sync", "An app for other people") | opening that route (`#garmin-route-export`, `#garmin-route-sync`, `#garmin-route-program`) |
| `garmin-sync-copy` | `<source>` | "Copy the script" above the inline script in the sync route | copying `garmin-daily-sync.py` (the click is counted; the text is not sent) |
| `garmin-sync-download` | `<source>` | "Download .py" beside it | a direct download of `/kit/garmin-daily-sync.py` |
| `garmin-route-export-guide`, `garmin-route-export-datamanagement` | `<source>` | The export route | a link to Garmin's support article on exporting, or to Garmin Account Data Management |
| `garmin-route-personal-api` | `garmin-own-data-garminconnect`, `garmin-own-data-garth` | The sync route on the two library pages | a link to `/fix/garmin-api-personal-use` (Garmin's official Personal API) |
| `garmin-route-approval` | `<source>` | The program route | a link to `/fix/garmin-api-approval` |

The "Switching libraries?" picker on `/libraries/react-native`, `/flutter` and
`/capacitor-cordova` (`components/LibrarySwitchPicker`) sends nothing: its
links are plain navigation to this site's type pages and to GitHub.

Added 2026-11-24 (fact cards, the built-with gallery and Challenge 2.0).
Plain elements and share rows as above; every id is fixed in code, so no
event carries a fact id, a quote, a project or a score.

| id | source | Where | What the click is |
|---|---|---|---|
| `fact-share` | `key-facts` | The "Share this fact" button on each line of the "Key facts" block on English cluster pages (`components/FactShareLink`) | opening the share row for that fact; nothing is sent until a target is picked |
| `fact-card-open` | `key-facts` | "Open its card", in that share row | a link to `/s?t=fact&id=<fact id>`, the noindex fact card |
| `share-fact-<target>` | `share-row` | The share row under a key fact, and the one on the `/s?t=fact&…` page itself | copying, or opening a compose page for, the fact card's address |
| `awesome-built-with-submit` | `awesome` | The "Submit your project" button in the "Built with these APIs" section of `/awesome` | opening a new GitHub issue from the `built-with.md` template in the site's repository |
| `share-challenge-<target>` | `share-row` | The result of `/challenge`, under the score card | copying, or opening a compose page for, the "Beat my score" address (`/challenge?ex=<exercise>&beat=<score>`); the score is in the shared address, never in the event |

Added 2026-12-04 (the keypoint data converter, `components/tools/KeypointConverter`,
for the Pose Model Picker). Fixed ids only: the pasted keypoints never leave
the browser, and the address hash (`#convert?from=<scheme>&to=<scheme>`)
carries the two scheme slugs and is not part of the event.

| id | source | Where | What the click is |
|---|---|---|---|
| `keypoint-convert-copy-output` | `keypoint-converter` | "Copy the result" above the converted data in the converter on `/tools/keypoint-playground#convert` | copying the converted keypoints (the click is counted; the data is not sent) |
| `keypoint-convert-copy-py`, `keypoint-convert-copy-js`, `keypoint-convert-copy-json` | `keypoint-converter` | "Copy Python", "Copy JavaScript" or "Copy mapping JSON" under "… as code" in the same converter (the id follows the format tab) | copying the generated function or the index map |
| `keypoint-convert-download-py`, `keypoint-convert-download-js`, `keypoint-convert-download-json` | `keypoint-converter` | "Download <source>-to-<target>.py / .mjs / .json" beside it | saving the same text as a file made in the browser (a `blob:` URL); nothing is uploaded |
| `keypoint-convert-copy-link` | `keypoint-converter` | "Copy link to this pair" beside it | copying `/tools/keypoint-playground#convert?from=…&to=…` |
| `keypoint-convert-pointer` | `pose-keypoints-hub`, `pose-keypoints-scheme` | The "Convert … data" pointer under the intro of `/pose-keypoints` and of every `/pose-keypoints/<scheme>` page (`components/KeypointConvertPointer`) | a link to the converter, preset with that scheme as source on the scheme pages |

Added 2026-12-04 (the store rejection decoder on `/compliance#rejection-decoder`,
`components/RejectionDecoder`). Fixed ids only: the pasted message never
leaves the browser, and the recognized guideline ids live in the address hash
(`#decode=5.1.1(i),gp-data-safety`), which `page` does not carry, so no event
holds the message, an app name or a guideline.

| id | source | Where | What the click is |
|---|---|---|---|
| `rejection-decode` | `compliance-hub` | The "Decode" button under the message box | running the parser on the pasted text in the browser |
| `rejection-example-apple`, `rejection-example-google` | `compliance-hub` | "Try an App Review example" and "Try a Google Play example" | filling the box with a generic example message |
| `rejection-recognized` | `compliance-hub` | A guideline number or policy title in the "What the decoder recognizes" list | opening that reference's card (`#decode=<id>`), without a message |
| `rejection-share` | `compliance-hub` | "Copy share link" under the result | copying `/compliance#decode=<recognized ids>` |
| `rejection-official` | `compliance-hub` | "Read it on Apple's guidelines page" or "Read the policy on Google's page" on a card | a link to the guideline's anchor on Apple's App Review Guidelines, or to the Google Play policy page |
| `rejection-checklist-item` | `compliance-hub` | The checklist item named under each quoted rule on a card | a link to that item on `/tools/store-submission-checklist` |
| `rejection-page` | `compliance-hub` | The page title at the foot of a card | a link to the site's compliance page on that guideline or policy |
| `rejection-guidelines-apple`, `rejection-guidelines-google` | `compliance-hub` | The "not recognized" note and the nothing-found note | a link to Apple's App Review Guidelines or Google Play's Developer Program Policies |
| `rejection-appeal-apple`, `rejection-appeal-google` | `compliance-hub` | "Apple's appeal form" and "Google's appeal form" in "What to send back" | a link to Apple's appeal form (behind Apple sign-in) or Google's appeal troubleshooter |
| `rejection-decoder-open` | `compliance-hub-top`, `compliance-spoke`, `store-checklist` | The line near the top of `/compliance`, the line on each App Store and Google Play rule page in `/compliance` (`components/RejectionDecoderLink`, opening the decoder on that page's guideline where the page has one), and the line under the checklist on `/tools/store-submission-checklist` | opening the decoder |

Added 2026-12-04 (the MCP server finder on `/health-mcp-servers#finder`,
`components/McpServerFinder`). Fixed ids only: the filters live in the
address hash and are not part of the event, and no event names the server,
the config or the search text.

| id | source | Where | What the click is |
|---|---|---|---|
| `mcp-finder-copy-command` | `health-mcp-finder` | "Copy" beside the command a package's registry record implies, under "Add to your client" on a finder result | copying that command (the click is counted; the text is not sent) |
| `mcp-finder-copy-claude`, `mcp-finder-copy-cursor`, `mcp-finder-copy-vscode` | `health-mcp-finder` | "Copy config" on the Claude Desktop, Cursor or VS Code tab of the same panel | copying that client's JSON config (the click is counted; the config is not sent) |

## UTM on links to the funder

Every placement link to kinestex.com is built by `funderHref(placement, path)`
in `src/lib/measure.mjs`:

```
https://kinestex.com/?utm_source=aifitnessapi&utm_medium=referral&utm_campaign=<placement>&utm_content=<page path>
```

`utm_campaign` is the placement above, `utm_content` the linking page's
pathname (no query, no fragment). In KinesteX's own analytics, filter
acquisition by source `aifitnessapi`; campaign splits note vs footer, content
gives the page. Add a new placement to `FUNDER_PLACEMENTS`, never a hand-built
URL; `rel="sponsored"` stays on the footer credit.

Deliberately untagged: the "Sources checked" citations to kinestex.com pages
(the URL shown is the URL that was read, and evidence files quote it), the
JSON-LD `url` in `src/lib/schema.ts`, and `mailto:` addresses. Citation clicks
still fire `funder_click` with `placement: citation`.

## Reading it in Vercel Analytics

Project → Analytics → Events panel. Click an event name to break it down by a
property:

- **AI share of landings**: `landing` → `source_class`; then filter
  `source_class = ai_assistant` and break down by `source`, and by
  `landing_path` to see which pages assistants cite.
- **Funder clicks by page**: `funder_click` → `page`, or `placement` to
  compare the note against the footer. Divide by page views of the same path
  (Pages panel) for a click rate.
- **CTA clicks**: `cta_click` → `id`, `source` or `page`.
- **Which picker answer leads to a funder or CTA click**: `funder_click` or
  `cta_click` → filter or break down by `picker` (from 2026-11-14).
- **Which audience lands and clicks**: `landing`, `cta_click` or
  `funder_click` → break down by `persona` (from 2026-11-19; see "Persona").
- **Which homepage door gets used**: `cta_click` → filter `source =
  home-doors`, break down by `id`; the door is the second part of the id.

Use the panel's date range for before/after reads against the Nov 10 and
Nov 24 search pulls. Could not verify from the dev environment (vercel.com is
blocked by the proxy): which Vercel plan custom events need, and how custom
events count toward the project's analytics event allowance. Check both in
the Vercel dashboard before reading a zero as "no traffic".

## Privacy

`/privacy` states all three events, the `picker` property on clicks and the
`persona` label on all three (derived from the page path only), in plain
language. The classifier returns
labels from fixed lists and a bare host; the full referrer URL, its query and
free-text utm values never reach an event. `withPersona` overwrites any
incoming `persona` with `personaOf(path)`, so the property cannot carry
anything but one of the seven labels. Change the privacy page in the
same PR as any new event or property.
