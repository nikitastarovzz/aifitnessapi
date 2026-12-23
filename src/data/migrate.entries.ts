import type { ClusterEntry } from "@/lib/cluster";

/**
 * AUTO-ASSEMBLED migration playbooks (originally auto-assembled; since
 * hand-edited — edit here). Article + HowTo (procedural steps) + FAQPage.
 * Each page links to the /alternatives decision, /fix deprecation, and
 * /integrate target guide rather than duplicating them.
 */
export const migrateEntries: ClusterEntry[] =
[
  {
    "slug": "google-fit-to-health-connect",
    "primaryQuery": "migrate google fit to health connect",
    "h1": "How to migrate from Google Fit to Health Connect",
    "metaTitle": "Google Fit to Health Connect: Migration Playbook",
    "metaDescription": "Move off the deprecating Google Fit REST and Android APIs to on-device Health Connect: architecture shift, data mapping, re-consent, cut-over.",
    "updated": "2026-07-20",
    "answer": "Google's Fit migration guide (updated September 10, 2026) says the Google Fit API, including the REST API, will only be supported until the end of 2026, and recommends Health Connect for step tracking and mobile-first apps and the cloud Google Health API for cloud-based integrations; it states an end of support, not a switch-off date. The fundamental shift on the Health Connect path: Google Fit was cloud/REST so a backend could read it server-to-server, but Health Connect is an on-device store with no server endpoint. If you read Fit from your backend, move those reads to the Google Health API (Google's listed path for the Fit History and Session APIs), re-architect to read on-device in the app and sync to your server yourself, or use an aggregator. This is a real re-integration, not a config swap: new permission model, field-by-field data re-mapping, and users must reconnect.",
    "body": "## Why you're doing this now\n\nGoogle stopped accepting new sign-ups for the Google Fit REST and Android APIs (reported as May 1, 2024). [Google's Fit migration guide](https://developer.android.com/health-and-fitness/health-connect/migration/fit), updated September 10, 2026, carries this caution: \"The Google Fit API (including the REST API) will only be supported until the end of 2026. We recommend migrating to the Google Health API for cloud-based integrations or Health Connect for step tracking and mobile-first apps.\" That is an **end of support**, not a published switch-off date — the guide does not say on which day calls stop working. If your app or backend still depends on Fit, you are on a clock. For the symptom side of this — deprecation warnings, 403s, and shutdown notices — see [Google Fit API deprecated](/fix/google-fit-api-deprecated). If you are still weighing targets rather than committed to Health Connect, the [Google Fit API alternatives](/alternatives/google-fit-api-alternatives) page covers the decision; this page assumes you are making the move.\n\n## What actually changes\n\nThe hardest part is not the code, it is the architecture. Google Fit's REST API has **no on-device replacement**: Google's guide sends cloud-based integrations, including the Fit History and Session APIs, to the cloud Google Health API rather than to Health Connect. The guide's \"By current integration\" table maps each starting point to its successor:\n\n| Current Fit integration | Google's recommended path | Availability (per the guide) |\n| --- | --- | --- |\n| Fit History API and Fit Session API | Google Health API | Available |\n| Reading mobile steps (with Google Fit Recording API) | Health Connect | Available |\n| Fit API on Wear OS | Health Services | Available |\n| Fitbit Web API | Google Health API | Available |\n| Health Connect | Keep existing integration or add the Google Health API | Available |\n| Fit Goals API (phone and Wear) | No replacement API available (Table 5) | — |\n\nThe Goals row is the one with no successor: the guide's Table 5, \"Migration guidance for Fit Goals API\", says \"No replacement API available\" for both phone and Wear, so goal tracking moves into your own app logic. If your Fit use is the on-device kind, Health Connect is the destination, and this is what changes:\n\n| Google Fit (old) | Health Connect (new) | What it means for you |\n| --- | --- | --- |\n| Cloud store, readable via REST from your server | On-device store, no server endpoint | You read in the mobile app and sync to your backend yourself (or use an aggregator) |\n| OAuth 2.0 scopes, account-centric consent | OS-level permissions declared in the Android manifest, granted per data type | New permission model; Fit consent does not carry over, users must re-grant |\n| Datasources and datatypes (Fit schema) | Record types like `StepsRecord`, `HeartRateRecord`, `SleepSessionRecord`, `ExerciseSessionRecord` | Field-by-field re-mapping; coverage is broad but not 1:1 |\n| Cloud history tied to the account | On-device data only; history permission-gated | No full backfill of a user's Fit cloud history — expect gaps |\n\nTwo things worth calling out. First, there is a separate, newer **cloud Google Health API** (also the path Google lists for Fitbit Web API integrations) for server-side use cases — it is a different product from Health Connect, so do not conflate the two. Second, the [Recording API on mobile](https://developer.android.com/health-and-fitness/recording-api) is a Google Play services API, not part of Health Connect: it records steps, distance, and calories on-device without a Google Account, a narrow subset rather than a full replacement — and for apps that read mobile steps through the Fit Recording API, the migration guide's recommended path is Health Connect. For the on-device concept in general, see [on-device vs cloud health data](/learn/on-device-vs-cloud-health-data). This page is the move, not the setup — the full Health Connect wiring lives in the [Health Connect API integration guide](/integrate/google-health-connect).\n\n## The migration, step by step\n\n1. **Inventory your Fit usage.** List every REST endpoint and Android Fitness API call, the exact data types and datasources, and whether each read happens on-device or server-side. This map is what the rest of the migration runs on.\n2. **Split each read by architecture.** For every read, decide its new home: on-device Health Connect (mobile reads, you sync to backend), the cloud Google Health API, or an aggregator. Server-to-server reads are the ones that change most.\n3. **Register for the successor.** Set up Health Connect — the Play Console health-apps declaration plus manifest permissions — and/or the Google Health API console. Note that no new Google Fit sign-ups are possible.\n4. **Map data types field by field.** Build an explicit table from each Fit datatype/datasource to its Health Connect record type (for example steps → `StepsRecord`, sleep → `SleepSessionRecord`, workouts → `ExerciseSessionRecord`). Flag anything with no equivalent.\n5. **Build the on-device read plus sync layer.** Add the Health Connect client, request paired READ permissions, and add `READ_HEALTH_DATA_HISTORY` (for older data) or `READ_HEALTH_DATA_IN_BACKGROUND` if you need them. Because there is no server endpoint, push the results to your backend yourself.\n6. **Run old and new in parallel, then re-consent users.** Keep Fit live through its 2026 support window while the new path runs alongside, and compare values to validate the mapping. Surface the new Health Connect connection in-app, explain the benefit, and capture the OS permission grant — do not force-disconnect Fit yet.\n7. **Backfill within limits and test.** Pull whatever history the history permission allows, and accept that deep Fit cloud history may not exist on-device — document the gap for users. Test with the Health Connect Toolbox across granted, partially-granted, and denied permission states.\n8. **Cut over in waves, then decommission Fit.** Migrate cohorts with monitoring, keep a rollback path until confidence is high, and turn off the Fit path before Fit support ends at the end of 2026.\n\n## Gotchas and how to keep users connected\n\n- **Tokens and consent do not transfer.** There is no silent migration of Fit consent to Health Connect. Every user must re-grant through the OS permission flow, so design the reconnect UX from day one and migrate in cohorts, not a big-bang cutover. The cross-cutting version of this lives in [keep users connected during migration](/migrate/keep-users-connected-during-migration).\n- **Historical data is the silent gap.** Health Connect only holds what is on that device or written by connected apps — it is not a backfill of a user's entire Google Fit cloud history. Reading data older than the default window (documented as roughly 30 days — **verify current window**) requires `READ_HEALTH_DATA_HISTORY`. Be honest with users about what history survives.\n- **No server API means sync is your job.** Do not architect as if Health Connect gives you a backend endpoint. If server-side reads are core to your product, that is exactly where the cloud Google Health API or a [health-data aggregator](/fitness-apis/health-data-aggregator-apis) — which runs an on-device SDK and forwards normalized data to your server — earns its place.\n- **Coverage is broad but not 1:1.** Health Connect spans Activity, Vitals (including HRV and resting heart rate), Sleep with stages, Body Measurement, Nutrition/Hydration, Cycle Tracking, and Wellness — but names, units, and granularity differ from Fit. Verify each type before promising parity.\n\n## How much work is this, really\n\nTreat this as a re-integration measured in weeks, not a flag flip — the effort is concentrated in the architecture split (step 2) and the on-device sync layer (step 5), not in the mapping table. The safest path is parallel-run with a rollback path and a wave cutover well before Fit support ends at the end of 2026. Google's guide states an end of support rather than a switch-off date, so confirm the current timeline and history window in Google's official migration docs before you commit a schedule. [The Google Fit reading path](/paths) puts the pages for this migration in working order, starting with the shutdown timeline.",
    "steps": [
      {
        "name": "Inventory your Fit usage",
        "text": "List every Google Fit REST endpoint and Android Fitness API call, the exact data types and datasources, and whether each read happens on-device or server-side. This map drives the rest of the migration."
      },
      {
        "name": "Split each read by architecture",
        "text": "For every read, decide its new home: on-device Health Connect (mobile reads plus your own sync), the cloud Google Health API, or an aggregator. Server-to-server REST reads are the ones that change most, since Health Connect has no server endpoint."
      },
      {
        "name": "Register for the successor",
        "text": "Set up Health Connect via the Play Console health-apps declaration and manifest permissions, and/or the Google Health API console for cloud use cases. No new Google Fit sign-ups are possible."
      },
      {
        "name": "Map data types field by field",
        "text": "Build an explicit table from each Fit datatype to its Health Connect record type, for example steps to StepsRecord, sleep to SleepSessionRecord, workouts to ExerciseSessionRecord. Flag anything with no equivalent; coverage is broad but not one-to-one."
      },
      {
        "name": "Build the on-device read and sync layer",
        "text": "Add the Health Connect client, request paired READ permissions, and add READ_HEALTH_DATA_HISTORY or READ_HEALTH_DATA_IN_BACKGROUND if needed. Because there is no server endpoint, push results to your backend yourself."
      },
      {
        "name": "Run in parallel and re-consent users",
        "text": "Keep Fit live through its 2026 support window while the new path runs alongside, and compare values to validate the mapping. Surface the new Health Connect connection in-app, explain the benefit, and capture the OS permission grant without force-disconnecting Fit."
      },
      {
        "name": "Backfill within limits and test",
        "text": "Pull whatever history the history permission allows, and accept that deep Fit cloud history may not exist on-device (document the gap). Test with the Health Connect Toolbox across granted, partially-granted, and denied permission states."
      },
      {
        "name": "Cut over in waves, then decommission Fit",
        "text": "Migrate cohorts with monitoring, keep a rollback path until confidence is high, and turn off the Fit path before Fit support ends at the end of 2026 (Google states an end of support, not a switch-off date)."
      }
    ],
    "faqs": [
      {
        "q": "Can I just re-point my backend from the Fit REST API to Health Connect?",
        "a": "No. Health Connect is an on-device store with no server endpoint, so there is no URL for your backend to call. If you read Fit server-to-server, you must re-architect to read on-device inside your Android app and sync to your backend yourself, use the separate cloud Google Health API (which Google's migration guide recommends for cloud-based integrations), or use an aggregator that runs an on-device SDK and forwards normalized data."
      },
      {
        "q": "When are the Google Fit APIs actually shutting down?",
        "a": "Google's Fit migration guide (updated September 10, 2026) says the Google Fit API, including the REST API, will only be supported until the end of 2026. That is an end-of-support date, not a published switch-off date: the guide does not say on which day calls stop working. New sign-ups for the Fit REST and Android APIs reportedly closed on May 1, 2024. Plan to finish migrating before support ends rather than waiting for a shutdown notice."
      },
      {
        "q": "Will my users' Google Fit history transfer to Health Connect?",
        "a": "Not fully. Health Connect only holds data that is on that device or written by connected apps; it is not a backfill of a user's entire Google Fit cloud history. Reading data older than the default window (documented as roughly 30 days, verify) needs the READ_HEALTH_DATA_HISTORY permission, and deep cloud history may simply not be available on-device. Plan for gaps and tell users."
      },
      {
        "q": "Do users have to reconnect, or does Fit consent carry over?",
        "a": "Users must reconnect. There is no silent migration of Google Fit consent to Health Connect; Health Connect uses an OS-level permission model granted per data type, and access tokens and Fit scopes do not carry over. Design a clear in-app re-consent flow, run old and new in parallel, and migrate users in waves rather than forcing a disconnect."
      },
      {
        "q": "What replaces Google Fit for my iOS users?",
        "a": "Not Health Connect, which is Android-only. If your iOS app read a user's Google Fit data through the REST API, that path loses support along with Fit at the end of 2026, and there is no on-device Google store on iPhone to inherit it. Your options are Apple HealthKit for on-device data, the separate cloud Google Health API if the read has to happen on your server, or an aggregator that runs an on-device SDK on both platforms and forwards normalized data to your backend. Plan the iOS half as its own migration — it does not reuse the Android work."
      }
    ],
    "related": [
      {
        "href": "/google-fit-shutdown",
        "label": "Google Fit shutdown: timeline & paths"
      },
      {
        "href": "/integrate/google-health-connect",
        "label": "Integrate Google Health Connect"
      },
      {
        "href": "/fix/google-fit-api-deprecated",
        "label": "Google Fit API deprecated: what to use"
      },
      {
        "href": "/alternatives/google-fit-api-alternatives",
        "label": "Google Fit API alternatives"
      },
      {
        "href": "/migrate",
        "label": "All migration guides"
      }
    ],
    "cta": {
      "pitch": "Google Fit support ends at the end of 2026 and Google's guide gives no switch-off date, so subscribe and we'll flag new deprecation notices and Health Connect API changes before they break your build."
    }
  },
  {
    "slug": "fitbit-web-api-to-google-health",
    "primaryQuery": "fitbit web api google migration",
    "h1": "Migrating from the Fitbit Web API to the Google Health API",
    "metaTitle": "Migrate Fitbit Web API to Google Health API",
    "metaDescription": "Move a Fitbit Web API integration to the Google Health API: the Nov 2, 2026 turn-off and 410 Gone, new OAuth, mandatory re-auth, endpoint mapping.",
    "updated": "2026-11-18",
    "answer": "Google's successor to the legacy Fitbit Web API is the Google Health API, a cloud REST API that uses Google OAuth 2.0 with a new console, schema, and response format. Treat it as a real re-integration: the biggest gotcha is that Google's Health API migration guide says existing Fitbit tokens cannot be transferred, so every user must sign in with a Google Account linked to Google Health and re-grant permissions. Google's Google Health API page (re-read November 18, 2026) lists end of support for the legacy API on September 30, 2026 and sets November 2, 2026 as the turn-off, after which requests return HTTP 410 Gone, and Fitbit's token endpoint answered 410 when we tried it that day, so any user not yet moved needs to re-consent now; Google says their data can be backfilled once they reconnect.",
    "body": "## Why this is happening\n\nFitbit accounts are being folded into Google Accounts, and the developer platform moved with them. Google says it consolidated over 100 legacy Fitbit Web API endpoints into a streamlined set of data type bundles, and its migration guide describes the Google Health API as built from the ground up. If you had a working Fitbit integration, none of this is a URL swap: you re-map endpoints to a new schema, adopt Google OAuth 2.0, and put your users through a fresh consent flow.\n\n> **Already seeing `410 Gone`?** Google set November 2, 2026 as the Fitbit Web API turn-off date and says requests to the Fitbit Web API and Fitbit OAuth endpoints after it \"will fail and return an HTTP 410 Gone status code\". [Fitbit API 410 Gone](/fix/fitbit-api-410-gone) is the triage and recovery order; this page is the full migration.\n\nThis page is the *move*. For how the Fitbit integration itself is built, see the [Fitbit API integration guide](/integrate/fitbit-api). If the retirement is prompting you to reconsider the provider entirely, weigh the options in [Fitbit API alternatives](/alternatives/fitbit-api-alternatives) and the [Fitbit API vs Garmin API comparison](/fitness-apis/fitbit-api-vs-garmin-api). If your integration feeds a research study with enrolled participants, [Fitbit data for research studies after the turndown](/migrate/fitbit-research-studies-after-turndown) covers what Google's research policy adds on top of this move.\n\n## What actually changes\n\n| Legacy Fitbit Web API | New Google Health API | What it means for you |\n| --- | --- | --- |\n| Fitbit developer console + Fitbit OAuth 2.0 | New Google developer console + **Google OAuth 2.0** | New app registration and credentials; a different OAuth library and provider — see [what OAuth means for health data](/learn/what-is-oauth-for-health-data). |\n| Existing Fitbit access/refresh tokens | Cannot be transferred, because of the switch to a new OAuth library, per Google's Health API migration guide | Every user must re-authenticate with a Google Account. Plan mandatory re-consent; do not assume a migration tool moves tokens. |\n| Fitbit login (including legacy Fitbit-only accounts) | Requires a **Google Account** linked to Google Health | Google's Health API migration guide says a user must sign in to the Google Health mobile app to link Google Health to their Google Account before your app can sync their data; one who has not moved a legacy Fitbit account to a Google Account gets `ACCOUNT_NOT_LINKED`. |\n| A 6-character Fitbit user ID | A `healthUserId` of up to 63 characters | Google's `users.getIdentity` returns both the `legacyUserId` and the new `healthUserId`, so you can map existing records. |\n| Over 100 individual endpoints, by Google's count | Bundled data types, new response format | Re-map each endpoint to the new schema and adapt your parsing. Google's roadmap adds data types toward parity with Health Connect in Q4 2026 and Q1 2027 — verify parity per type. |\n\nBecause the two OAuth libraries differ, Google's guide recommends a layer that decides, per user, whether to talk to the Fitbit Web API or the Google Health API, plus a flag such as `oauth_type` in your user database, so the rest of your app does not care which path is live. When a user completes the Google Health authorization, the guide says to disable legacy syncing and revoke their legacy Fitbit tokens at once, so no user is linked through both. That same insulation is what an aggregator can provide wholesale.\n\n### Dates: what Google confirms and what is still reported\n\n[Google's Google Health API page](https://developers.google.com/health/about) (last updated October 30, 2026, re-read November 18, 2026) gives two dates. Support for the Fitbit Web API ended on **September 30, 2026**, and the API kept operating without bug fixes or API support until the turn-off, which the page sets for **November 2, 2026**, after which Google says it no longer functions or syncs data to or from Fitbit users. The page still words the turn-off in the future tense. Google's other sources put it on October 30: on November 18, 2026 Fitbit's token endpoint answered a request we sent with `410 Gone` and the message \"The legacy Fitbit Web API and OAuth 2.0 endpoints were decommissioned on October 30, 2026,\" [Google's Google Health help article](https://support.google.com/googlehealth/answer/14236613?hl=en) says Fitbit connections retired on October 30, 2026, and [Google's Health Status Dashboard](https://status.healthapp.google.com/) says the legacy APIs \"will be officially turned down on October 30, 2026\" with traffic turned down on November 2. Google says every current integration must move its apps and users to the Google Health API and Google OAuth 2.0 as soon as possible. Google's [Health API migration guide](https://developers.google.com/health/migration) (last updated October 28, 2026) had apps support both authentication methods across their user base while the Fitbit Web APIs were active, though never both for one user.\n\nOne date remains reported rather than confirmed. Vendor and community notices (Fitbit Community, Google Health support threads, and aggregator blogs) had users migrating their Fitbit login to a Google Account before roughly **mid-May 2026**; no Google page we read on November 18, 2026 gives that date, though the migration guide confirms the gate itself. [Google's Fit migration guide](https://developer.android.com/health-and-fitness/health-connect/migration/fit) (updated September 10, 2026) lists the Google Health API as the recommended path for Fitbit Web API integrations. The [Fitbit API deprecation status](/fitbit-api-shutdown) page grades each date as confirmed or reported. This login migration is one of the tracked changes listed by month in [the monthly digest](/digest).\n\n## The migration, step by step\n\n1. **Audit your current Fitbit usage.** List every Web API endpoint, scope, and data type you consume, your user volume, and where refresh tokens live.\n2. **Watch the official notices.** Follow the Google Health API release notes and Google's Health Status Dashboard. Google's Google Health API page lists end of support on September 30, 2026 and the turn-off on November 2, 2026; Google's other pages give October 30, 2026, so treat any single date as approximate.\n3. **Register on the Google Health API console** and set up Google OAuth 2.0 credentials for the new app.\n4. **Map endpoints and schema.** Build an old-endpoint → new-bundled-data-type table and adapt to the new response format; flag any data type without a confirmed equivalent. Google publishes its own data-type, scope and endpoint mapping tables, reproduced in [the Fitbit Web API to Google Health API mapping](/google-health-api/fitbit-web-api-mapping); each successor data type's operations, scopes and fields are in [the Google Health API reference](/google-health-api).\n5. **Add an abstraction layer** over your health-data service that decides, per user, which API serves them; with the legacy API answering `410 Gone`, it routes everyone to Google Health and flags who has not reconnected.\n6. **Plan mandatory re-auth.** Design a re-consent flow that has every user sign in with Google and re-grant permissions — you cannot reuse Fitbit tokens. Right after the code exchange, call `users.getIdentity`: Google's guide says a user who has not linked Google Health, or moved a legacy Fitbit account to their Google Account, gets `ACCOUNT_NOT_LINKED`, and that account must not be marked connected.\n7. **Move users in cohorts.** Google's migration guide had apps support both login methods while the Fitbit Web APIs were active, never both for one user; the token endpoint answered `410 Gone` when we tried it on November 18, 2026, so that window has closed. Pace the reconnect prompts: Google says each re-consent counts toward your project's OAuth token grant rate limit and to request a higher quota in advance if you expect more than 10,000 in a 24-hour sliding window.\n8. **Backfill, then decommission.** Google's migration guide says a user who did not re-authenticate before the turn-down keeps their data as long as they keep syncing their device to the Google Health app, and that you can backfill it through the Google Health API once they reconnect. Then retire the Fitbit Web API code. For calls that return `410 Gone`, [the 410 fix](/fix/fitbit-api-410-gone) covers the order: stop retrying, re-consent, check the account is linked, backfill.\n\n## Gotchas and how to keep users connected\n\n- **Tokens do not carry over.** The change of OAuth provider means a hard re-consent for every user. Design the reconnect UX early and expect a long tail of users who need reminding — see [keeping users connected during a migration](/migrate/keep-users-connected-during-migration).\n- **Account linking is a gate, not a detail.** Google's migration guide says a user who has not moved their Fitbit account to a Google Account, or has no Google Health profile, gets `ACCOUNT_NOT_LINKED` from `users.getIdentity` and every data endpoint. Surface that step in your messaging.\n- **Data-type parity is not guaranteed.** Google's roadmap adds data types toward parity with Health Connect through Q4 2026 and Q1 2027; verify each data type you depend on before promising it will still be there.\n- **Plan for a gap, not a seamless cutover.** The legacy path is gone, so there is no running both side by side any more. Users who reconnect late keep the data their device synced to the Google Health app, which you can backfill.\n- **Consider an aggregator as insulation.** A health-data aggregator that supports the Google Health API can absorb the OAuth and schema change for you, so you keep a single integration instead of rebuilding. Vendors reported to have been preparing for this included Terra, Validic, Thryve, Fitabase, and Rook — verify each one's current support status before relying on it. Terra's supported-integrations page, read November 18, 2026, says \"Fitbit is retired\" and moves those users to its Google Health source. Thryve's data-sources page, read the same day, lists \"Fitbit (Removed Support)\" and says \"Removed Fitbit from the available sources following the shutdown from Google.\" Sahha, a separate company from Thryve, says Fitbit data on Android reaches its SDK through Health Connect.\n\n## A note on effort and uncertainty\n\nBudget for this as a re-integration: new credentials, a new schema mapping, a new OAuth flow, and a user-facing re-consent campaign — not an afternoon of config. The engineering is tractable, but the timeline is the risky part: the legacy API's turn-off has passed, so every day a user goes without reconnecting is a day of data you backfill later. Build the abstraction layer, pace the re-consent prompts within your OAuth quota, and check Google's release notes for the data types you depend on. This is general engineering guidance; verify the live docs before you schedule anything.",
    "steps": [
      {
        "name": "Audit your Fitbit usage",
        "text": "List every Fitbit Web API endpoint, scope, and data type you consume, plus your user volume and where refresh tokens are stored."
      },
      {
        "name": "Watch the official notices",
        "text": "Follow the Google Health API release notes and Google's Health Status Dashboard. Google's Google Health API page lists end of support on September 30, 2026 and the turn-off on November 2, 2026; Google's other pages give October 30, 2026, so treat any single date as approximate."
      },
      {
        "name": "Register on the Google Health API console",
        "text": "Create the new app and set up Google OAuth 2.0 credentials for the successor API."
      },
      {
        "name": "Map endpoints and schema",
        "text": "Build an old-endpoint to new-bundled-data-type table and adapt to the new response format. Flag any data type without a confirmed equivalent, since coverage is still evolving."
      },
      {
        "name": "Add an abstraction layer",
        "text": "Put a layer over your health-data service that decides, per user, which API serves them, as Google's migration guide recommends, so the rest of your app does not care. With the legacy API answering 410 Gone, it routes everyone to Google Health and flags who has not reconnected."
      },
      {
        "name": "Plan mandatory re-auth",
        "text": "Design a re-consent flow where every user signs in with Google and re-grants permissions; you cannot reuse Fitbit tokens. Communicate the account step: Google's migration guide says a user who has not linked Google Health to their Google Account, or moved their legacy Fitbit account to it, gets ACCOUNT_NOT_LINKED."
      },
      {
        "name": "Run both paths in parallel",
        "text": "Google's migration guide had apps support both login methods while the Fitbit Web APIs were active, never both for one user. That window has closed, so move users in cohorts within your OAuth token grant quota and monitor for data gaps and auth failures."
      },
      {
        "name": "Cut over, then decommission",
        "text": "Legacy calls return 410 Gone, so there is nothing left to roll back to: move remaining users as soon as they reconnect, backfill their history through the Google Health API, then retire the Fitbit Web API code."
      }
    ],
    "faqs": [
      {
        "q": "Will my existing Fitbit access and refresh tokens work with the Google Health API?",
        "a": "No. Google's Health API migration guide says existing access and refresh tokens cannot be transferred, so with the move to Google OAuth 2.0 every user must re-sign-in with a Google Account and re-grant permissions. Plan for mandatory re-consent from day one, and do not assume any migration tool moves tokens for you."
      },
      {
        "q": "When exactly is the legacy Fitbit Web API being shut down?",
        "a": "It already has been. Google's Google Health API page (re-read November 18, 2026) lists September 30, 2026 as the end of support, when the API kept operating but Google stopped fixing bugs or providing support, and November 2, 2026 as the turn-off, after which it no longer functions or syncs data to or from Fitbit users. Google's other sources name October 30: the 410 Gone that Fitbit's token endpoint returned when we tried it on November 18 says the endpoints \"were decommissioned on October 30, 2026\", and Google's Google Health help article says Fitbit connections retired that day. Google's Health Status Dashboard reconciles the two, giving October 30 for the turn-down and November 2 for the traffic."
      },
      {
        "q": "Do users need a Google Account to keep their Fitbit connection?",
        "a": "Yes, for the Google Health API. Google's Health API migration guide says a user must sign in to the Google Health mobile app to link Google Health to their Google Account before your app can sync their data, and that a user who completes consent before creating a Google Health profile, or before moving their legacy Fitbit account to their Google Account, gets HTTP 400 with reason ACCOUNT_NOT_LINKED. Google suggests a prompt that sends them to the Google Health app and to Google's Fitbit account migration help, so surface that step clearly in your reconnect messaging."
      },
      {
        "q": "Can an aggregator handle this migration for me?",
        "a": "Potentially. A health-data aggregator that supports the Google Health API can absorb the OAuth and schema change so you keep a single integration instead of rebuilding. Vendors reported to have been preparing for this included Terra, Validic, Thryve, Fitabase, and Rook, but coverage varies, so verify each one's current support before relying on it. On November 18, 2026 Terra's supported-integrations page said \"Fitbit is retired\" and moves those users to its Google Health source, and Thryve's data-sources page listed \"Fitbit (Removed Support)\". Sahha, a separate company from Thryve, says Fitbit data on Android reaches its SDK through Health Connect."
      },
      {
        "q": "Is the Google Health API the same as Health Connect?",
        "a": "No. The Google Health API is a cloud REST API (the Fitbit Web API successor) that your backend calls over Google OAuth 2.0. Health Connect is a separate, on-device Android store with an OS-level permission model and no server endpoint. Do not conflate them when planning your architecture."
      }
    ],
    "related": [
      {
        "href": "/fix/fitbit-api-410-gone",
        "label": "Fitbit API returns 410 Gone"
      },
      {
        "href": "/fitbit-api-shutdown",
        "label": "Fitbit API shutdown: what's confirmed"
      },
      {
        "href": "/integrate/fitbit-api",
        "label": "Integrate the Fitbit API"
      },
      {
        "href": "/alternatives/fitbit-api-alternatives",
        "label": "Fitbit API alternatives"
      },
      {
        "href": "/fitness-apis/fitbit-api-vs-garmin-api",
        "label": "Fitbit API vs Garmin API"
      }
    ],
    "cta": {
      "pitch": "Google has set November 2, 2026 as the Fitbit Web API turn-off date. Subscribe and we'll flag re-auth changes and any date changes as Google publishes them."
    },
    "sources": [
      { "url": "https://developers.google.com/health/about", "checked": "2026-11-18", "note": "Timeline and turn-off; over 100 endpoints consolidated; roadmap to Health Connect parity; last updated October 30, 2026" },
      { "url": "https://developers.google.com/health/migration", "checked": "2026-11-18", "note": "Tokens, both login methods, dual-linking, getIdentity, ACCOUNT_NOT_LINKED, backfill, OAuth token grant limit; last updated October 28, 2026" },
      { "url": "https://developers.google.com/health/troubleshooting", "checked": "2026-11-18", "note": "ACCOUNT_NOT_LINKED handling" },
      { "url": "https://developer.android.com/health-and-fitness/health-connect/migration/fit", "checked": "2026-11-18", "note": "Recommended path for Fitbit Web API integrations" },
      { "url": "https://status.healthapp.google.com/", "checked": "2026-11-18", "note": "October 30 turn-down, November 2 traffic" },
      { "url": "https://support.google.com/googlehealth/answer/14236613", "checked": "2026-11-18", "note": "Fitbit connections retired on October 30, 2026" },
      { "url": "https://api.fitbit.com/oauth2/token", "checked": "2026-11-18", "note": "Answers HTTP 410 (via source-snapshot)" },
      { "url": "https://docs.tryterra.co/unified-api/supported-integrations", "checked": "2026-11-18", "note": "\"Fitbit is retired\" (via source-snapshot)" },
      { "url": "https://docs.thryve.health/thryve-data-sources/overview", "checked": "2026-11-18", "note": "\"Fitbit (Removed Support)\" (via source-snapshot)" },
      { "url": "https://www.thryve.health/about", "checked": "2026-11-18", "note": "Thryve is a separate company (via source-snapshot)" },
      { "url": "https://sahha.ai/integrations/", "checked": "2026-11-18", "note": "Fitbit data reaches Sahha on Android through Health Connect (via source-snapshot)" }
    ]
  },
  {
    "slug": "add-android-to-healthkit-app",
    "primaryQuery": "add android support healthkit app",
    "h1": "Adding Android to a HealthKit app",
    "metaTitle": "Add Android to a HealthKit App: Migration Guide",
    "metaDescription": "Add Android to an iOS HealthKit app: map to Health Connect, choose native vs aggregator, and normalize both on-device stores. Step-by-step playbook.",
    "updated": "2026-07-20",
    "answer": "HealthKit is iOS-only and on-device, so there is no cloud API to extend to Android; the Android counterpart is Health Connect, also on-device, and there is no single official cross-platform SDK that speaks both. Adding Android is a real second integration: you either build two native paths behind your own normalization layer or adopt an aggregator that abstracts both. The biggest gotcha is that the platforms are not equivalent, so 'support both' always means a mapping layer for differing data types, units, and permission models, not a flag flip.",
    "body": "## Adding Android to a HealthKit app\n\nYou built on Apple HealthKit, and now you need Android coverage.\n\n## What actually changes\n\nBoth stores are on-device, which is the one thing that stays the same. Everything around the data shape and permissions differs. Read the platform-by-platform breakdown in [Apple HealthKit vs Google Health Connect](/fitness-apis/apple-healthkit-vs-google-health-connect); the table below is just the migration-relevant delta.\n\n| iOS (HealthKit) | Android (Health Connect) | What it means for you |\n| --- | --- | --- |\n| On-device store, no cloud API | On-device store, no server endpoint | Both: read in-app and sync to your own backend yourself |\n| Per-type permission sheet; user grants some/all/none | Paired READ/WRITE permissions declared in the manifest | Two different consent flows to build and test |\n| Denied read returns empty data, not an error | Extra permissions for history and background reads | You cannot detect a denied read on iOS; verify per platform |\n| `HKObserverQuery` for background delivery | Background-read permission for background sync | Background sync is implemented separately on each side |\n| HealthKit type names and units | Health Connect record types (e.g. `StepsRecord`, `HeartRateRecord`) | Field-by-field re-map; names, units, granularity differ |\n\nA note on that denied-read behavior: HealthKit returns empty data rather than an authorization error, so you cannot infer a user's health status from permission state, and empty results do not necessarily mean \"no permission.\" Verify the current behavior in Apple's docs before you build logic around it.\n\n### Data-type parity and gaps\n\nCore types overlap and map reasonably: steps, distance, heart rate, active/total calories, sleep sessions, weight, and workouts/exercise all have a counterpart on each platform. The edges are where you get hurt — naming, units, granularity, and which types each platform even defines diverge. Do not promise field-for-field parity to yourself or your users; build an explicit mapping table and flag every type that does not cleanly correspond. Verify each data type, unit, and granularity against the live docs, because these lists change. [The identifier translator](/tools/identifier-translator) gives the Health Connect record for each HealthKit identifier with a verified pair, and says so when none was checked.\n\n### The architecture decision: native vs aggregator\n\nThis is the call to make up front, because it shapes everything after it.\n\n- **Per-platform native** — most control, no third-party dependency or recurring cost, but you build and maintain two integrations, two permission flows, two sync paths, and your own normalization schema.\n- **Aggregator / cross-platform layer** — one integration; the provider runs an on-device SDK covering both HealthKit and Health Connect, normalizes the data, handles background sync, and delivers to your backend via API/webhooks. Trade-offs are cost, trusting a third party with the data flow, and coverage limits. Good fit when you want one backend contract.\n\nThere is no first-party Apple/Google product that does this. Community wrappers exist (for example Flutter and Kotlin Multiplatform libraries), but none is an official cross-platform SDK, and community libraries can lag OS changes — verify maintenance status before you depend on one. Check platform coverage per package too: [`health_kit_reporter`](/libraries/health-kit-reporter), for example, is a Flutter plugin for iOS only. For the shortlist of managed options, see [HealthKit alternatives](/alternatives/healthkit-alternatives).\n\n## The migration, step by step\n\n1. **Inventory your HealthKit usage.** List every read/write type, its units, and everywhere you rely on background delivery via `HKObserverQuery`. This inventory is the map for everything below.\n2. **Decide native vs aggregator.** Choose based on control versus speed and maintenance, and on whether you want one unified backend contract. This decision determines how much of the next steps you build yourself.\n3. **Map HealthKit types to Health Connect record types.** Build a field-by-field table, normalizing names and units, and flag every non-parity type. Verify each mapping against the current Health Connect data-types docs.\n4. **Implement the Android read/sync path.** Add the Health Connect client, declare paired READ/WRITE manifest permissions, and add history/background-read permissions if you need them. Remember Health Connect has no server endpoint — you sync results to your backend yourself.\n5. **Build a normalization layer.** Have both platforms feed one internal schema so the rest of your app does not care which OS the data came from — or let the aggregator own this layer for you.\n6. **Implement both permission flows.** Wire HealthKit's per-type sheet (with the \"denied equals empty, not error\" caveat) and Health Connect's paired READ/WRITE grants, plus background sync on each side.\n7. **Test the permission matrices on both platforms.** Exercise granted, partial, and denied states, and validate unit and timezone consistency across platforms. Then ship Android alongside iOS, monitor parity, and iterate on the mapping.\n\n## Gotchas and how to keep users connected\n\n- **Neither store is a backend API.** For both HealthKit and Health Connect, you read on the device and sync to your own server. There is no server-to-server read on either platform.\n- **Permissions do not carry over — there is nothing to carry.** These are separate OS-level grants on separate devices. Android users grant Health Connect permissions fresh; that is expected, not a regression.\n- **The denied-read trap on iOS.** Because HealthKit returns empty data instead of an error, absent data can mean \"no permission\" or \"no data.\" Handle both, and do not build health inferences on permission state.\n- **Background sync is per-platform.** `HKObserverQuery` on iOS and Health Connect's background-read permission on Android are two separate implementations to build and monitor.\n- **Community libraries lag.** A cross-platform wrapper can fall behind OS changes; verify its maintenance status before depending on it.\n\n## Honest close\n\nAdding Android is a genuine second integration plus a normalization layer, not a port — budget for two permission flows, two sync paths, and an ongoing mapping table you will revisit as both platforms evolve. Going native gives you control and no recurring cost at the price of maintenance; an aggregator trades cost and data-flow trust for one integration. Whichever you pick, verify current HealthKit and Health Connect docs before you build, since data types, permissions, and library support all shift over time.",
    "steps": [
      {
        "name": "Inventory your HealthKit usage",
        "text": "List every read/write data type, its units, and everywhere you rely on background delivery via HKObserverQuery. This inventory becomes the map for the rest of the migration."
      },
      {
        "name": "Decide native vs aggregator",
        "text": "Choose based on control versus speed and maintenance, and whether you want one unified backend contract. Per-platform native means two integrations you own; an aggregator gives one integration at the cost of price, coverage limits, and data-flow trust."
      },
      {
        "name": "Map HealthKit types to Health Connect record types",
        "text": "Build a field-by-field table, normalizing names and units, and flag every type with no clean equivalent. Verify each mapping against the current Health Connect data-types docs."
      },
      {
        "name": "Implement the Android read/sync path",
        "text": "Add the Health Connect client, declare paired READ/WRITE manifest permissions, and add history or background-read permissions if needed. Health Connect has no server endpoint, so you sync results to your own backend yourself."
      },
      {
        "name": "Build a normalization layer",
        "text": "Have both platforms feed one internal schema so the rest of your app does not care which OS produced the data. If you chose an aggregator, it owns this layer instead."
      },
      {
        "name": "Implement both permission flows",
        "text": "Wire HealthKit's per-type consent sheet, remembering that a denied read returns empty data rather than an error, alongside Health Connect's paired READ/WRITE grants and background-sync permission."
      },
      {
        "name": "Test permission matrices and ship",
        "text": "Exercise granted, partial, and denied states on both platforms and validate unit and timezone consistency across them. Then ship Android alongside iOS, monitor parity, and iterate on the mapping."
      }
    ],
    "faqs": [
      {
        "q": "Is there an official cross-platform SDK for HealthKit and Health Connect?",
        "a": "No. There is no first-party Apple or Google product that speaks both. You either build two native integrations with your own normalization layer, or use a third-party aggregator that runs an on-device SDK covering both and forwards normalized data. Community wrappers exist, but verify their maintenance status before depending on one, as they can lag OS changes."
      },
      {
        "q": "Can I read HealthKit or Health Connect data from my server?",
        "a": "No. Both are on-device stores with no server endpoint. You read the data inside the app on the device and sync it to your own backend yourself. This is true for both iOS and Android, so plan an on-device read plus self-sync path either way."
      },
      {
        "q": "Do HealthKit data types map one-to-one to Health Connect?",
        "a": "Core types like steps, distance, heart rate, calories, sleep sessions, weight, and workouts map reasonably, but names, units, granularity, and which types each platform defines can differ. Do not assume field-for-field parity; build an explicit mapping table and verify each data type and unit against the live docs."
      },
      {
        "q": "Why does HealthKit return empty data instead of a permission error?",
        "a": "By design, HealthKit does not tell you a read was denied; it returns empty data instead, so you cannot infer a user's health status from permission state. That means absent data can mean either no permission or no data, and you should handle both cases. Verify the current behavior in Apple's documentation before building logic around it."
      },
      {
        "q": "Should I go native on both platforms or use an aggregator?",
        "a": "Per-platform native gives the most control and no recurring cost, but you build and maintain two integrations, two permission flows, two sync paths, and your own schema. An aggregator gives one integration and one backend contract at the cost of price, coverage limits, and trusting a third party with the data flow. Pick based on your control-versus-maintenance priorities."
      }
    ],
    "related": [
      {
        "href": "/integrate/google-health-connect",
        "label": "Integrate Google Health Connect"
      },
      {
        "href": "/fitness-apis/apple-healthkit-vs-google-health-connect",
        "label": "HealthKit vs Health Connect"
      },
      {
        "href": "/alternatives/healthkit-alternatives",
        "label": "Apple HealthKit alternatives"
      },
      {
        "href": "/migrate",
        "label": "All migration guides"
      }
    ],
    "cta": {
      "pitch": "Platform stores and vendor APIs shift constantly, from Health Connect permissions to SDK support windows; get deprecations and API changes in your inbox before they break your build."
    }
  },
  {
    "slug": "consolidate-wearables-with-aggregator",
    "primaryQuery": "replace direct integrations with aggregator",
    "h1": "Consolidate wearables: replace direct integrations with one aggregator",
    "metaTitle": "Consolidate Wearables Behind One Aggregator",
    "metaDescription": "Move from per-vendor Fitbit, Garmin, and Oura integrations to one aggregator: map your schema, run in parallel, re-consent users, and cut over safely.",
    "updated": "2026-07-20",
    "answer": "Consolidating several per-vendor integrations (Fitbit, Garmin, Oura, WHOOP) behind one aggregator like Terra, Junction (formerly Vital), Rook, or Spike collapses many auth flows and schemas into one integration and one normalized webhook stream. It is a real re-integration, not a flag flip: you re-map fields, some providers still need your own approved credentials, and every user must re-authorize through the aggregator's connect flow. Run the aggregator in parallel with your existing integrations, back-fill within each provider's cap, and cut over provider-by-provider with a rollback path.",
    "body": "## Replace direct integrations with an aggregator\n\nYou are maintaining several per-vendor integrations — Fitbit, Garmin, Oura, WHOOP, Strava — and each one is its own auth flow, its own schema, and its own webhook handler.\n\nFor the concept itself, see [what a health-data aggregator is](/learn/what-is-a-health-data-aggregator) and the [aggregator category overview](/fitness-apis/health-data-aggregator-apis). This page is the move.\n\n## What actually changes\n\n| Old (direct integrations) | New (one aggregator) | What it means for you |\n| --- | --- | --- |\n| Per-vendor OAuth apps and token refresh | One aggregator integration; user connects via the aggregator's widget | You re-consent every user onto the new connect flow — grants and refresh tokens do not transfer |\n| A different schema per provider | One normalized schema across providers | You map your internal model to the aggregator's schema; provider-specific fields may be flattened or dropped |\n| A webhook handler per vendor | One normalized webhook stream | You verify one signature scheme (e.g. Terra's `X-Terra-Signature` HMAC header) instead of many |\n| You own every provider's dev app | Aggregator fronts most providers | Some providers still require your own approved developer credentials (Garmin, WHOOP, Fitbit — verify per provider) |\n| Maintenance cost is your engineering time | Recurring platform fee | Predictable per-connection / per-MAU / tiered cost (verify current pricing per vendor, as of 2026) |\n\nThe value is concentration: aggregators advertise coverage of hundreds of sources normalized into one schema, typically spanning activity, sleep, heart rate, HRV, and body metrics (verify current coverage per vendor). You retire per-vendor schema drift and per-vendor webhook handling, which is the bulk of the ongoing maintenance.\n\nThe honest trade-offs:\n\n- **Recurring cost.** Aggregators are paid platforms. At high volume this can exceed what your in-house maintenance costs, so model it against your provider count and user base (verify current pricing, as of 2026).\n- **Some providers still need your own credentials.** \"One integration\" is marketing shorthand. Providers like Garmin, WHOOP, and Fitbit may still require you to register and get approved for your own developer app behind the aggregator. Junction documents that using your own OAuth app means the provider rate-limits you independently of the aggregator's default app (verify per provider).\n- **The normalized schema can hide fields.** A unified schema drops or flattens fields that only exist on one provider. If you depend on a raw provider field, confirm the aggregator exposes a raw/passthrough payload before you commit (verify).\n- **You inherit a new dependency.** The aggregator's reliability, latency, and support become yours to live with.\n\nIf your reasons point the other way — cost at scale, or needing raw provider fields the normalized schema drops — the reverse move is documented in [aggregator to direct integration](/migrate/aggregator-to-direct-integration).\n\n## The migration, step by step\n\nThe ordered sequence is below. It follows the same parallel-run discipline as every migration: stand the new path up alongside the old, validate, then decommission.\n\n1. **Inventory your direct integrations.** List every provider you run, the exact fields and endpoints you actually consume, and which webhooks fire. This map is what you validate the aggregator against.\n2. **Pick the aggregator and confirm coverage.** Verify it covers all your live providers and the specific fields you depend on — including raw passthrough if you rely on provider-specific data. Setup for the target lives in the [Terra integration guide](/integrate/terra-api).\n3. **Map your model to theirs.** Map your internal/normalized model to the aggregator's normalized schema and list the gaps — fields the aggregator drops or renames.\n4. **Register any provider apps the aggregator still requires.** Submit developer-app approvals for providers that gate access (Garmin, WHOOP, Fitbit) early — allow lead time, as approvals are not instant (verify current terms per provider).\n5. **Stand up the aggregator webhook in parallel.** Run the aggregator's endpoint alongside your existing integrations. Verify its signature scheme, and pass your user ID as the aggregator's reference id (e.g. Terra's `reference_id`) so events map back to your users.\n6. **Re-consent users onto the connect flow.** Users must re-authorize through the aggregator's connect/widget flow — old grants do not carry over. Migrate in waves and track per-user connection state so you can chase non-reconnected users.\n7. **Back-fill within each provider's cap.** Pull historical data for migrated users, accepting that how far back you can go is set by each underlying provider, not the aggregator, and large ranges arrive asynchronously (verify current caps).\n8. **Compare, then cut over and decommission.** Dual-read old vs new for a validation window, then cut over provider-by-provider and retire each direct integration once its replacement is proven.\n\n## Gotchas and how to keep users connected\n\n- **Connections do not transfer.** OAuth grants and refresh tokens are bound to your old per-vendor apps. Every user re-authorizes on the new path, so design the re-consent UX from day one and keep old-path data flowing until each user reconnects. The cross-cutting playbook is [keep users connected during migration](/migrate/keep-users-connected-during-migration).\n- **Back-fill is provider-capped, not aggregator-capped.** Historical depth is set by each provider regardless of the aggregator. Document the gap for users rather than promising full history (verify current per-provider caps).\n- **Watch for silently dropped fields.** If a provider-specific field matters to your product, confirm raw passthrough exists before you decommission the direct integration that still returns it.\n- **Don't hard-cut.** Keep both paths live and a rollback available until each provider's replacement is validated per cohort.\n\n## How much effort is this really\n\nBudget for a real re-integration: schema mapping, any provider approvals, a re-consent campaign, a back-fill pass, and a parallel-run validation window before you retire anything. The payoff is one integration and one webhook stream to maintain instead of many. Before you commit, verify current pricing, provider coverage, and back-fill caps directly with the aggregator, as of 2026 — those specifics move.",
    "steps": [
      {
        "name": "Inventory your direct integrations",
        "text": "List every provider you run, the exact fields and endpoints you actually consume, and which webhooks fire. This map is what you validate the aggregator against."
      },
      {
        "name": "Pick the aggregator and confirm coverage",
        "text": "Verify the aggregator covers all your live providers and the specific fields you depend on, including raw passthrough if you rely on provider-specific data. Verify current coverage per vendor, as of 2026."
      },
      {
        "name": "Map your model to their schema",
        "text": "Map your internal or normalized model to the aggregator's normalized schema and list the gaps, meaning fields the aggregator drops or renames."
      },
      {
        "name": "Register any provider apps still required",
        "text": "Some providers (Garmin, WHOOP, Fitbit) may still require your own approved developer app behind the aggregator. Submit approvals early and allow lead time; verify current terms per provider."
      },
      {
        "name": "Stand up the aggregator webhook in parallel",
        "text": "Run the aggregator's endpoint alongside your existing integrations. Verify its signature scheme (e.g. Terra's X-Terra-Signature HMAC header) and pass your user ID as the aggregator's reference id so events map back to your users."
      },
      {
        "name": "Re-consent users onto the connect flow",
        "text": "Users must re-authorize through the aggregator's connect flow because old grants and refresh tokens do not transfer. Migrate in waves and track per-user connection state to chase non-reconnected users."
      },
      {
        "name": "Back-fill within each provider's cap",
        "text": "Pull historical data for migrated users, accepting that how far back you can go is set by each underlying provider, not the aggregator, and large ranges arrive asynchronously. Verify current caps per provider."
      },
      {
        "name": "Compare, cut over, and decommission",
        "text": "Dual-read old versus new for a validation window, then cut over provider-by-provider and retire each direct integration once its replacement is proven, keeping a rollback path until each cohort is validated."
      }
    ],
    "faqs": [
      {
        "q": "Do users have to reconnect when I move to an aggregator?",
        "a": "Yes. OAuth grants and refresh tokens are bound to your old per-vendor apps and do not transfer. Every user must re-authorize through the aggregator's connect flow, so plan a re-consent campaign and keep old-path data flowing until each user reconnects."
      },
      {
        "q": "If I use one aggregator, do I still need my own developer credentials?",
        "a": "Often yes. 'One integration' is shorthand: providers such as Garmin, WHOOP, and Fitbit may still require you to register and get approved for your own developer app behind the aggregator, and using your own OAuth app can mean the provider rate-limits you independently. Verify per provider, as of 2026."
      },
      {
        "q": "Will the normalized schema drop provider-specific fields?",
        "a": "It can. A unified schema flattens or drops fields that only exist on one provider. If you depend on a raw provider field, confirm the aggregator exposes a raw or passthrough payload before you decommission the direct integration that returns it. Verify availability per aggregator."
      },
      {
        "q": "How far back can I back-fill historical data?",
        "a": "Back-fill depth is set by each underlying provider, not the aggregator, and it is capped and often permission-gated. Large ranges are delivered asynchronously in chunks. Document the gap for users rather than promising full history, and verify current per-provider caps."
      },
      {
        "q": "Should I hard-cut or run both in parallel?",
        "a": "Run both in parallel. Stand up the aggregator alongside your existing integrations, dual-read and compare for a validation window, migrate users in waves, and cut over provider-by-provider while keeping a rollback path until each cohort is proven."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/integrate/terra-api",
        "label": "Integrate Terra"
      },
      {
        "href": "/migrate/aggregator-to-direct-integration",
        "label": "Aggregator → direct integration"
      },
      {
        "href": "/migrate",
        "label": "All migration guides"
      }
    ],
    "cta": {
      "pitch": "Get deprecation notices and wearable API changes in your inbox so the next provider migration starts from a heads-up, not a broken build."
    }
  },
  {
    "slug": "aggregator-to-direct-integration",
    "primaryQuery": "move from aggregator to direct api",
    "h1": "Migrate from an aggregator to direct provider integrations",
    "metaTitle": "Aggregator to Direct API Integration Migration",
    "metaDescription": "Move wearable providers off a health-data aggregator to direct APIs: re-register apps, re-map raw schemas, re-consent users, and the upkeep you re-own.",
    "updated": "2026-07-20",
    "answer": "Leaving an aggregator means integrating each provider directly: you register your own developer apps, re-map from the aggregator's normalized schema back to each provider's raw schema, and every user must re-consent onto your own OAuth. The biggest gotcha is that you take back all the maintenance the aggregator absorbed - per-provider auth, token refresh, schema drift, webhooks, and approval renewals - for each provider you bring in-house. It is a real re-integration, so go provider-by-provider, run both paths in parallel, and keep the aggregator as rollback.",
    "body": "## Move from an aggregator to direct provider integrations\n\nYou are taking one or more wearable providers off a health-data aggregator (Terra, Junction (formerly Vital), Rook, Spike) and integrating them directly with each provider's own API.\n\n### Why teams leave the aggregator\n\nThese are trade-offs, not universal wins. Weigh them per provider, not for your whole integration at once.\n\n- **Cost at scale.** Per-connection or per-MAU aggregator fees can, for a high-volume provider, exceed what it costs to run that integration yourself. (Pricing is volatile — verify current terms with each vendor, as of 2026.)\n- **Data fidelity.** A unified normalized schema drops or flattens fields that only exist on one provider. If you depend on a raw provider field that the aggregator does not pass through, direct access restores it. Confirm the provider still exposes that field before you migrate for it.\n- **Control and latency.** Direct provider webhooks remove a hop, and you own retry and replay behavior instead of inheriting the aggregator's.\n- **Compliance and data residency.** Some teams want the provider relationship and the data path in-house.\n\nIf you are still deciding whether direct is worth it versus staying consolidated, the aggregator concept and its trade-offs are covered in [health-data aggregator APIs](/fitness-apis/health-data-aggregator-apis), and the reverse move is [consolidate wearables with an aggregator](/migrate/consolidate-wearables-with-aggregator).\n\n### What actually changes\n\n| Old (via aggregator) | New (direct) | What it means for you |\n| --- | --- | --- |\n| One integration, one webhook stream | One integration per provider | You re-own auth, ingestion, and webhooks for each provider you bring in-house |\n| Aggregator's normalized JSON schema | Each provider's raw schema | New field-by-field mapping per provider — not a reversal of your old setup |\n| Aggregator's OAuth app / connect widget | Your own OAuth app per provider | Users must re-authorize; grants held by the aggregator do not transfer |\n| Aggregator absorbs provider approvals | You apply directly | Several providers gate access behind review (see below) |\n| Aggregator handles schema drift and renewals | You handle them | Ongoing maintenance returns to your team |\n\nSome providers are not self-serve even when you go direct. As of 2026, Garmin's Health API runs through a partner-program application that reviews your use case and data handling, and since October 2026 some features, such as ping/pull delivery and enhanced beat-to-beat interval, are reserved for its Enterprise Access, whose commercial terms Garmin tailors — verify current terms. WHOOP and Fitbit have their own app registration and review steps. Allow lead time in weeks, not days, and verify each provider's current developer terms before you commit a timeline. Fitbit's own direct setup is covered in [integrate the Fitbit API](/integrate/fitbit-api).\n\n### The migration, step by step\n\n1. **Prioritize which providers to bring in-house.** Usually the highest-volume providers (where cost bites) or the ones where you need raw fields (where fidelity bites) go first. Leave the long tail on the aggregator — you do not have to migrate everything.\n2. **Register direct developer apps and apply for approval early.** Create your own developer app per provider and submit any required applications up front. Garmin, WHOOP, and Fitbit gate access behind review — verify current terms and allow weeks of lead time, as of 2026.\n3. **Re-map normalized to raw schemas.** Map the aggregator's normalized model back to each provider's raw schema, field by field. This is fresh mapping work; confirm each provider still offers the specific fields you are migrating for.\n4. **Re-own ingestion, token storage, and refresh.** Build per-provider webhook or polling ingestion, secure token storage, and refresh handling — the plumbing the aggregator used to run for you.\n5. **Re-consent users onto your own OAuth.** For each migrated provider, users must re-authorize through your OAuth flow. Grants and refresh tokens held by the aggregator do not transfer, so plan a reconnect flow from the start.\n6. **Run direct and aggregator in parallel.** Dual-read from both paths and compare values across a validation window before trusting the direct path.\n7. **Back-fill history directly from the provider.** Pull historical data from each provider within its own cap. How far back you can go is set by the provider, not by you — verify current per-provider limits.\n8. **Cut over provider-by-provider.** Migrate one provider at a time, keep the aggregator live for not-yet-migrated providers, and hold it as a rollback path until each direct integration is validated.\n\n### Gotchas and how to keep users connected\n\n- **Connections do not transfer.** OAuth grants and refresh tokens are bound to the aggregator's app; your direct app needs a fresh user authorization. Design a clear in-app reconnect prompt and reconcile each provider user ID back to your own user. More on this in [keep users connected during migration](/migrate/keep-users-connected-during-migration).\n- **You inherit approval renewals.** Provider approvals can require periodic re-review or updated data-handling attestations. That upkeep is now yours — verify each provider's renewal terms.\n- **Raw fields may not survive the round trip.** Confirm the provider still exposes the field you left the aggregator to get; do not assume a raw field exists just because the aggregator once flattened it.\n- **Back-fill is provider-capped.** History depth is limited per provider, and large ranges may arrive asynchronously. Reconcile gaps against the aggregator path before you decommission it.\n- **Migrate in waves with monitoring.** Track per-user connection state (aggregator-connected / reconnected / failed) so you can target reminders and never big-bang the cutover.\n\n### Honest close\n\nThis is a real re-integration with an ongoing cost: for every provider you bring in-house you take back the exact maintenance burden the aggregator removed — auth, token refresh, schema drift, webhook handling, and approval renewals. That can still be the right call for high-volume or high-fidelity providers, but treat it as a per-provider decision, not an all-or-nothing exit. Approval timelines, fees, rate limits, and back-fill caps all shift — verify current developer terms per provider before you plan the move.",
    "steps": [
      {
        "name": "Prioritize which providers to bring in-house",
        "text": "Start with the highest-volume providers (where cost bites) or the ones where you need raw fields the normalized schema drops (where fidelity bites). Leave the long tail on the aggregator; you do not have to migrate everything."
      },
      {
        "name": "Register direct developer apps and apply for approval early",
        "text": "Create your own developer app per provider and submit required applications up front. Garmin, WHOOP, and Fitbit gate access behind review - verify current terms and allow weeks of lead time, as of 2026."
      },
      {
        "name": "Re-map normalized to raw provider schemas",
        "text": "Map the aggregator's normalized model back to each provider's raw schema, field by field. This is fresh mapping work; confirm each provider still exposes the specific fields you are migrating for."
      },
      {
        "name": "Re-own ingestion, token storage, and refresh",
        "text": "Build per-provider webhook or polling ingestion, secure token storage, and token refresh - the plumbing the aggregator used to run for you."
      },
      {
        "name": "Re-consent users onto your own OAuth",
        "text": "For each migrated provider, users must re-authorize through your OAuth flow. Grants and refresh tokens held by the aggregator do not transfer, so design a clear reconnect flow from the start."
      },
      {
        "name": "Run direct and aggregator in parallel",
        "text": "Dual-read from both paths and compare values across a validation window before trusting the direct path over the aggregator."
      },
      {
        "name": "Back-fill history directly from the provider",
        "text": "Pull historical data from each provider within its own cap. How far back you can go is set by the provider, not by you - verify current per-provider limits, and expect large ranges to arrive asynchronously."
      },
      {
        "name": "Cut over provider-by-provider",
        "text": "Migrate one provider at a time, keep the aggregator live for not-yet-migrated providers, and hold it as a rollback path until each direct integration is validated."
      }
    ],
    "faqs": [
      {
        "q": "Do user connections transfer from the aggregator to my direct integration?",
        "a": "No. OAuth grants and refresh tokens are bound to the aggregator's app and do not transfer to your own app. Every user must re-authorize through your OAuth flow, so plan a reconnect flow and identity reconciliation from day one."
      },
      {
        "q": "Which providers require their own approval when I go direct?",
        "a": "Several gate access behind review even when you integrate directly. As of 2026, Garmin's Health API runs through a partner-program application reviewing your use case and data handling (some features are reserved for its Enterprise Access, on tailored commercial terms), and WHOOP and Fitbit have their own app registration and review. Verify each provider's current developer terms and allow weeks of lead time."
      },
      {
        "q": "Will I get the raw provider fields the aggregator's normalized schema dropped?",
        "a": "Often yes - direct access to a provider's raw schema is a common reason to leave. But confirm the provider still exposes that specific field before migrating for it; do not assume a field survives just because the aggregator once flattened or dropped it. Verify per provider."
      },
      {
        "q": "How far back can I back-fill history after going direct?",
        "a": "Back-fill depth is capped by each provider, not by you or the aggregator, and large ranges are often delivered asynchronously. Verify current per-provider limits, and reconcile any gaps against the aggregator path before decommissioning it."
      },
      {
        "q": "Is going direct actually cheaper?",
        "a": "It can be for high-volume providers where per-connection or per-MAU aggregator fees exceed in-house cost, but it is not pure savings. You take back per-provider auth, token refresh, schema drift, webhook handling, and approval renewals. Treat it as a per-provider trade-off and verify current pricing, as of 2026."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/integrate/fitbit-api",
        "label": "Integrate the Fitbit API"
      },
      {
        "href": "/migrate/consolidate-wearables-with-aggregator",
        "label": "Consolidate wearables with an aggregator"
      },
      {
        "href": "/migrate",
        "label": "All migration guides"
      }
    ],
    "cta": {
      "pitch": "Provider approval terms, rate limits, and back-fill caps shift without notice - get deprecation and API-change alerts in your inbox before they break your integration."
    }
  },
  {
    "slug": "between-health-data-aggregators",
    "primaryQuery": "switch health data aggregator",
    "h1": "How to switch from one health data aggregator to another",
    "metaTitle": "Switch Health Data Aggregators: Migration Guide",
    "metaDescription": "Moving between health data aggregators (Terra, Junction, Rook, Spike)? Re-map schemas, rewire webhooks, and get users to reconnect. Step-by-step.",
    "updated": "2026-07-20",
    "answer": "Switching aggregators (for example Terra to Junction (formerly Vital), Rook, or Spike) is a real re-integration, not a config swap. Each aggregator has its own normalized schema, connect flow, and webhook signatures, so you re-map fields and rewire your handler. The biggest gotcha: grants and refresh tokens do not transfer, so every user must reconnect. Run both in parallel and migrate in waves.",
    "body": "## Switching from one health data aggregator to another\n\nYou're moving your integration from one aggregator to another — say Terra to Junction (formerly Vital), Rook, or Spike, or any pairing among them.\n\nIf you're still deciding which aggregator to land on, that comparison lives in [Terra vs Vital](/fitness-apis/terra-vs-vital) and [Terra alternatives](/alternatives/terra-alternatives) — this page assumes you've picked the destination and covers the move itself.\n\n## Why teams switch aggregators\n\nThe trigger is usually one of these, and all of them shift over time — treat any specific claim as \"as of 2026, verify current docs\":\n\n- **Pricing / cost structure at scale.** Per-connection or per-MAU costs differ between vendors, and what's cheapest at 1,000 users may not be at 100,000. Verify current pricing with each vendor directly.\n- **Provider and device coverage.** Which wearables and which data types each aggregator supports differs. Coverage parity is per-provider *and* per-field — confirm both before committing.\n- **Reliability, latency, normalization quality, and support.** Webhook latency, how cleanly each vendor normalizes data, and how responsive their support is all vary. Do not treat any vendor ranking as settled fact; these shift.\n\n## What actually changes\n\nThe move is real engineering work because the two aggregators are genuinely different products behind their \"one API\" marketing.\n\n| Old aggregator | New aggregator | What it means for you |\n| --- | --- | --- |\n| Its normalized schema | A different normalized schema | Re-map field-by-field; some fields are renamed or dropped |\n| Its connect/widget flow | A different connect flow | New reconnect UX; users re-authorize from scratch |\n| Its user-identity/reference convention | A different reference-id convention | Re-wire how events map back to your users |\n| Its webhook signatures/events (e.g. Terra's `X-Terra-Signature` HMAC) | A different signing scheme + event model | New signature verification and handler logic |\n| Grants + refresh tokens held there | Nothing transfers | Every user must reconnect |\n\nBack-fill depth is worth calling out separately: how far back you can pull historical data is set by each underlying *provider*, not by the aggregator you choose. Terra, for example, documents different per-provider caps (Garmin, Polar, and Coros each differ) — verify current limits. Switching aggregators does not raise those caps.\n\nFor the target's setup mechanics, see the [Terra API integration guide](/integrate/terra-api); for the concept itself, [what is a health data aggregator](/learn/what-is-a-health-data-aggregator).\n\n## The migration, step by step\n\n1. **Confirm coverage parity.** Verify the new aggregator covers every provider AND every specific data field you currently consume. Check per-provider and per-field — do not assume \"supports Garmin\" means the exact metric you rely on survives normalization.\n2. **Map the schemas.** Build a field-by-field table from the old aggregator's normalized schema to the new one. Flag every dropped or renamed field, and confirm raw/passthrough availability if you depend on a provider-specific field.\n3. **Register any provider apps the new aggregator requires you to own.** Some providers (e.g. Garmin, WHOOP, Fitbit) may still need your own developer credentials and approval even behind an aggregator. Submit these early — approvals take lead time. Verify per provider.\n4. **Stand up the new webhook endpoint in parallel.** Deploy the new aggregator's endpoint alongside the old one and implement its signature verification and event model. Do not decommission the old path yet.\n5. **Wire user-identity reconciliation.** Map the new aggregator's reference-id convention back to your user IDs so incoming events resolve to the right user.\n6. **Re-consent users in waves.** Ship a reconnect prompt that deep-links into the new connect flow, explain why reconnection is needed, and migrate cohorts rather than doing a big-bang cutover. Track per-user state (old-connected / reconnected / failed) to target reminders.\n7. **Back-fill history on the new path.** Pull historical data through the new aggregator within each provider's cap. Expect large ranges to arrive asynchronously in chunks; reconcile against the old path.\n8. **Dual-run, validate, then decommission.** Compare old vs new data over a validation window, keep rollback available per cohort, and only turn down the old aggregator once reconnection rate and data continuity are confirmed.\n\n## Gotchas and how to keep users connected\n\n- **Connections do not transfer.** This is the number-one way to silently lose users. OAuth grants and refresh tokens are bound to the old aggregator's app; the new path needs a fresh authorization from each user. Plan re-consent from day one — see [keep users connected during a migration](/migrate/keep-users-connected-during-migration).\n- **Data gaps during the wave.** Until a user reconnects, keep the old path flowing so their data doesn't stop. Dual-read both sources and reconcile.\n- **Dropped fields hide in the normalized schema.** A unified schema can flatten or omit provider-specific fields. If your product logic reads one, confirm the new aggregator exposes it (raw passthrough if needed) before you cut over.\n- **Back-fill won't be deeper than the provider allows.** Set expectations: you cannot restore more history than each provider permits, regardless of which aggregator you use.\n\n## How much effort is this, really\n\nBudget for it as a full re-integration of your ingestion layer plus a user-facing reconnect campaign — not a weekend swap. The engineering (schema mapping, new webhook handling, identity reconciliation) is bounded and predictable; the reconnect rate is the variable that determines your timeline. Always confirm the destination aggregator's current schema, connect flow, webhook scheme, and per-provider back-fill caps against its live documentation before you commit, since all of these shift.",
    "steps": [
      {
        "name": "Confirm coverage parity",
        "text": "Verify the new aggregator covers every provider AND every data field you currently use. Check per-provider and per-field; do not assume support for a device means the exact metric you rely on survives normalization."
      },
      {
        "name": "Map old schema to new schema",
        "text": "Build a field-by-field table from the old aggregator's normalized schema to the new one. Flag dropped or renamed fields, and confirm raw passthrough for any provider-specific field you depend on."
      },
      {
        "name": "Register provider apps you must own",
        "text": "Some providers (e.g. Garmin, WHOOP, Fitbit) may still require your own developer credentials and approval behind the new aggregator. Submit these early since approvals take lead time. Verify per provider."
      },
      {
        "name": "Stand up the new webhook in parallel",
        "text": "Deploy the new aggregator's webhook endpoint alongside the old one and implement its signature verification and event model. Keep the old path live."
      },
      {
        "name": "Wire user-identity reconciliation",
        "text": "Map the new aggregator's reference-id convention back to your own user IDs so incoming events resolve to the correct user."
      },
      {
        "name": "Re-consent users in waves",
        "text": "Ship a reconnect prompt that deep-links into the new connect flow and explains why reconnection is needed. Migrate cohorts, not everyone at once, and track per-user connection state."
      },
      {
        "name": "Back-fill history within provider caps",
        "text": "Pull historical data through the new aggregator within each provider's cap. Expect large ranges to arrive asynchronously in chunks and reconcile against the old path."
      },
      {
        "name": "Dual-run, validate, then decommission",
        "text": "Compare old versus new data over a validation window and keep rollback available per cohort. Turn down the old aggregator only once reconnection rate and data continuity are confirmed."
      }
    ],
    "faqs": [
      {
        "q": "Do my users have to reconnect when I switch aggregators?",
        "a": "Yes, in almost all cases. OAuth grants and refresh tokens are bound to the old aggregator's app and do not transfer to the new one, so each user must re-authorize through the new connect flow. Plan a reconnect campaign from the start."
      },
      {
        "q": "Can I just re-point my webhook to the new aggregator?",
        "a": "No. Aggregators use different webhook signatures and event models (for example Terra's X-Terra-Signature HMAC versus another vendor's scheme), so you rewrite your signature verification and handler. It is a real re-integration, not a URL change."
      },
      {
        "q": "Will switching aggregators let me back-fill more history?",
        "a": "No. Back-fill depth is set by each underlying provider, not by the aggregator you use. Terra documents different per-provider caps, and switching vendors does not raise them. Verify current per-provider limits."
      },
      {
        "q": "Is coverage the same across aggregators?",
        "a": "Not necessarily. Coverage differs by aggregator and shifts over time, and parity is per-provider and per-field. Confirm the new aggregator supports both every provider and the specific data fields you consume before committing. As of 2026, verify current docs."
      },
      {
        "q": "How long should I run both aggregators in parallel?",
        "a": "Long enough to migrate users in waves, validate data continuity per cohort, and confirm reconnection rates. Keep the old path live and a rollback available until the new source is proven; do not hard-cut."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/terra-vs-vital",
        "label": "Terra vs Vital (Junction)"
      },
      {
        "href": "/integrate/terra-api",
        "label": "Integrate Terra"
      },
      {
        "href": "/alternatives/terra-alternatives",
        "label": "Terra alternatives"
      },
      {
        "href": "/migrate",
        "label": "All migration guides"
      }
    ],
    "cta": {
      "pitch": "Aggregator pricing, coverage, and webhook schemes change often — subscribe for plain-English alerts when a health data API shifts under you."
    }
  },
  {
    "slug": "polling-to-webhooks",
    "primaryQuery": "migrate polling to webhooks fitness api",
    "h1": "Migrate from polling to webhooks for a fitness API",
    "metaTitle": "Migrate Polling to Webhooks (Fitness API)",
    "metaDescription": "Move a fitness integration from scheduled polling to webhooks: verify the endpoint, handle notification payloads, add idempotency, keep a fallback poll.",
    "updated": "2026-07-20",
    "answer": "Moving from polling to webhooks means the provider pushes an event when data changes instead of your backend polling on a timer. The biggest gotcha: many providers send a notification with an object id, not the full data, so you still fetch the record. It is a real re-integration - a secured HTTPS endpoint, signature verification, a queue, idempotency, ordering guards, and a fallback poll - not a flag flip. Run polling and webhooks in parallel and keep a low-frequency poll as a permanent safety net.",
    "body": "## Migrate from polling to webhooks\n\n### Why make the move\n\n- **Freshness.** Push delivers new data near-real-time, instead of waiting for the next scheduled poll to come around.\n- **Rate-limit pressure.** Polling burns request budget on unchanged data; webhooks fire only when something actually changes. As an example, Strava's documented defaults are around 200 requests per 15 minutes and roughly 2,000 per day overall (with a lower non-upload limit) — treat those as illustrative and verify current numbers in the provider docs.\n- **Cost and efficiency.** Fewer wasted calls means less compute and less throttling risk at scale.\n\nIf you are new to the mechanics, see [what are webhooks](/learn/what-are-webhooks) — this page does not re-explain the concept, it covers the migration.\n\n### What actually changes\n\n| Old (polling) | New (webhooks) | What it means for you |\n| --- | --- | --- |\n| You call the API on a timer | Provider calls your endpoint on change | You must stand up and secure a public HTTPS endpoint |\n| You already have the response body | Payload is often just a notification with an object id | You may still fetch the full record after the event |\n| Requests are ordered and pulled by you | Delivery is at-least-once, unordered, best-effort | You need idempotency, ordering guards, and retry tolerance |\n| Missing data = next poll catches it | A dropped delivery or endpoint downtime = a silent gap | You keep a reconciliation poll as a fallback |\n\nA key nuance: **not all providers send the same payload shape.** Strava's webhook events carry object and aspect ids rather than the full activity, so you fetch afterward. Terra can deliver normalized data in the webhook itself but sends large historical ranges (documented as over 28 days) asynchronously in chunks. Design for both shapes and verify per provider.\n\n### The migration, step by step\n\n1. **Stand up an HTTPS endpoint and implement the verification handshake.** Most providers validate your endpoint with a challenge/response before they will deliver events; return the expected token to prove you own it.\n2. **Verify signatures on every request.** Providers typically sign the raw body with an HMAC secret. Compute over the raw bytes, use a constant-time compare, require HTTPS, support secret rotation, and reject stale timestamps to blunt replay.\n3. **Register the webhook subscription** — and mind per-app subscription caps. Some providers limit how many subscriptions an app can hold; Strava is documented as one push subscription per application (verify current limits).\n4. **Acknowledge fast, process async.** On receipt: verify, return a `2xx` immediately, and enqueue the event for a worker. Doing heavy work synchronously causes timeouts, which trigger provider retries and duplicate deliveries.\n5. **In the worker, dedupe then fetch.** Dedupe on the provider's unique event id (keep the dedupe store longer than the provider's retry window), then fetch the full record if the payload was only a notification.\n6. **Guard ordering and handle retries.** Delivery is unordered and at-least-once — use timestamps or version numbers so a stale event never overwrites newer state, and dead-letter poison events for later inspection.\n7. **Keep a scheduled reconciliation poll as a fallback and gap back-fill.** Webhooks miss during endpoint downtime or dropped deliveries; a low-frequency poll catches what the push stream drops.\n8. **Ramp webhook traffic while polling runs in parallel.** Once webhook coverage is verified against the poll, reduce polling to the low-frequency safety net rather than removing it.\n\n### Gotchas and how to keep the data flowing\n\n- **Do not assume the payload contains the data.** Check each provider — some push the record, some push only an id you must fetch. Building for one shape and getting the other silently loses data.\n- **At-least-once means duplicates are normal.** Without idempotency keyed on the event id, retries double-process events. Without an ordering guard, an out-of-order delivery can roll back good state.\n- **Webhooks are best-effort, not guaranteed.** There is no built-in catch-up for an outage on your side, which is why the reconciliation poll stays in place permanently, not just during cutover.\n- **Subscription caps constrain architecture.** If a provider allows only one subscription per app, you cannot spin up a separate subscription per environment casually — plan routing accordingly and verify the cap.\n\nIf your webhook stops arriving after setup, the symptom-level checklist lives in [Strava webhook not firing](/fix/strava-webhook-not-firing). If you would rather one integration normalize many providers' webhook streams into a single schema, that trade-off is covered under [health data aggregator APIs](/fitness-apis/health-data-aggregator-apis).\n\n### How much effort is this really\n\nBudget for it as a genuine re-integration: a secured endpoint, a queue and worker, idempotency and ordering logic, and a fallback poll — plus a parallel-run window to prove coverage before you dial polling down. None of the specifics here (rate limits, retry counts, timeout windows, subscription caps) are safe to hardcode; they shift, so verify the current provider docs as of 2026 before you build against any number.",
    "steps": [
      {
        "name": "Stand up an HTTPS endpoint with the verification handshake",
        "text": "Expose a public HTTPS endpoint and implement the provider's challenge/response verification, returning the expected token to prove you own the endpoint before deliveries begin."
      },
      {
        "name": "Verify signatures and reject replays",
        "text": "Validate the provider's HMAC signature over the raw request body with a constant-time compare, require HTTPS, support secret rotation, and reject stale timestamps to blunt replay attacks."
      },
      {
        "name": "Register the subscription, minding per-app caps",
        "text": "Register the webhook subscription and check per-app subscription limits. Some providers cap them - Strava is documented as one push subscription per application (verify current limits)."
      },
      {
        "name": "Acknowledge fast, process asynchronously",
        "text": "On receipt, verify the event, return a 2xx immediately, and enqueue it for a worker. Synchronous heavy work causes timeouts, which trigger provider retries and duplicate deliveries."
      },
      {
        "name": "Dedupe by event id, then fetch full data",
        "text": "In the worker, dedupe on the provider's unique event id (keep the dedupe store longer than the retry window), then fetch the full record if the payload was only a notification."
      },
      {
        "name": "Guard ordering and handle retries",
        "text": "Delivery is at-least-once and unordered - use timestamps or version numbers so a stale event never overwrites newer state, and dead-letter poison events for later inspection."
      },
      {
        "name": "Keep a reconciliation poll as fallback",
        "text": "Run a low-frequency scheduled poll to back-fill gaps, because webhooks miss during endpoint downtime or dropped deliveries and are best-effort, not guaranteed."
      },
      {
        "name": "Ramp webhooks while polling in parallel",
        "text": "Increase webhook traffic while polling continues, compare coverage, and only once webhooks are verified reduce polling to the low-frequency safety net rather than removing it."
      }
    ],
    "faqs": [
      {
        "q": "Does the webhook payload contain the full activity data?",
        "a": "Often not. Many providers send a notification with an object id (Strava webhook events carry object and aspect ids, not the full activity) and you fetch the record afterward. Others, like Terra, can deliver normalized data in the payload but send large historical ranges asynchronously in chunks. Design for both shapes and verify per provider."
      },
      {
        "q": "Can I stop polling once webhooks are live?",
        "a": "Not entirely. Webhooks are best-effort and can be missed during endpoint downtime or dropped deliveries, with no built-in catch-up. Keep a low-frequency reconciliation poll as a permanent fallback and gap back-fill rather than removing polling completely."
      },
      {
        "q": "Why do I need idempotency and ordering guards?",
        "a": "Webhook delivery is at-least-once and not ordered, so the same event can arrive more than once and out of sequence. Dedupe on a unique event id, and use timestamps or version numbers so a stale event does not overwrite newer state."
      },
      {
        "q": "How many webhook subscriptions can I create?",
        "a": "It depends on the provider. Some cap subscriptions per app - Strava is documented as one push subscription per application. Do not hardcode this; verify the current limit in the provider's webhook docs as of 2026."
      },
      {
        "q": "Will webhooks lower my rate-limit usage?",
        "a": "Generally yes, because you stop spending request budget polling for unchanged data and only act when an event fires. Actual limits vary and change - verify current provider numbers rather than relying on any quoted figure."
      }
    ],
    "related": [
      {
        "href": "/learn/what-are-webhooks",
        "label": "What are webhooks?"
      },
      {
        "href": "/fix/strava-webhook-not-firing",
        "label": "Fix: Strava webhook not firing"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/migrate",
        "label": "All migration guides"
      }
    ],
    "cta": {
      "pitch": "Provider rate limits, webhook rules, and subscription caps change often - get our newsletter on fitness API deprecations and breaking changes so a webhook shift never blindsides your integration."
    }
  },
  {
    "slug": "adapt-to-strava-api-changes",
    "primaryQuery": "strava api changes 2024 migration",
    "h1": "Adapting Your Integration to Strava's API Changes Since 2024",
    "metaTitle": "Strava's API Changes Since 2024: Migration Guide",
    "metaDescription": "Strava tightened its API and developer program since 2024. How to audit fields, re-consent athletes, and adapt. Verify current terms.",
    "updated": "2026-07-20",
    "answer": "Strava has tightened its API and Developer Program in changes rolling out from 2024 onward, so a live integration needs to be brought back into compliance rather than left as-is. Re-read the current developer agreement, re-audit every field you store or display, confirm athlete consent shows in your UI, and re-check rate limits and the one-subscription-per-app webhook constraint. The biggest gotcha: Strava's API Policy, effective June 1, 2026, prohibits operating, offering or facilitating an intermediary or aggregator that re-exposes Strava's API to third parties, so an aggregator-mediated setup can require a direct rebuild. Treat it as a real re-integration and verify every specific against the current Strava developer agreement and API Policy.",
    "body": "Starting a Strava integration rather than adapting one? The [Strava API integration guide](/integrate/strava-api) covers access tiers, OAuth, the webhook and rate limits.\n\n## What actually changes\n\nThe changes are less about new endpoints and more about program terms, display rules, and how third-party data can be used. As of 2026, the high-level shifts are below — verify each against the live agreement before acting, because Strava's docs and terms move. The Strava program changes we track are also listed by month in [the monthly digest](/digest).\n\n| Old assumption | What changed (verify current terms) | What it means for you |\n| --- | --- | --- |\n| Open-ish access, self-serve | Formal developer tiers (Standard default, Extended Access by review); Standard serves a limited number of athletes | Large athlete reach may require Extended Access review |\n| Display data fairly freely | Program review + display/branding rules; screenshots of every Strava-data surface and the \"Connect with Strava\" button required | You may no longer store or display some fields the same way |\n| Route data through any partner | The API Policy prohibits intermediaries and aggregators that re-expose the Strava API to third parties, and MCP servers that expose Strava data | Aggregator-mediated Strava paths may be disallowed |\n| API access included | The getting-started guide calls a Strava subscription a prerequisite for creating an app, and the API Policy, effective June 1, 2026, makes Standard Tier apps subject to subscription requirements for the developer or specified end users | Budget for the subscription before you create an app |\n| Fixed rate limits | Documented default limits still exist (overall vs non-upload, per-window and per-day) | Do not hardcode numbers — verify current values |\n| Many webhook subscriptions | One push subscription per application | Design your webhook architecture around a single subscription |\n| Calls go to `https://www.strava.com/api/v3` | The changelog says the base URL is changing to `https://api-v3.strava.com`, available from January 4, 2027, and gives no end date for the old one | Keep the base URL in one setting, so the switch is one edit |\n| Disconnects call `POST https://www.strava.com/oauth/deauthorize` | `POST https://www.strava.com/oauth/revoke` is the recommended method and \"will be the only endpoint supported for deauthorization effective June 1, 2027\" | Move disconnects to the revoke endpoint before that date |\n\nThe last two rows were read on Strava's changelog and authentication page on December 23, 2026. The [deprecation scanner](/tools/deprecation-scanner) finds both addresses in your code, and the [Strava API integration guide](/integrate/strava-api) shows the revoke call.\n\nThe practical impact concentrates in a few places. Athlete permission and consent are required and must be visible in your UI. Data display and retention are constrained by the current terms, so a field you store or render today may need to be reformatted or dropped. And if Strava data currently flows through an aggregator or intermediary, that path may not comply — a consequential risk for anyone who reaches Strava indirectly. For target-integration setup details see the [Strava API integration guide](/integrate/strava-api), and if you decide the terms no longer fit your product, weigh the [Strava API alternatives](/alternatives/strava-api-alternatives).\n\n## The migration, step by step\n\nThis is an adaptation of an existing integration, so the sequence is audit-first, then reconcile architecture, then re-enroll. Run your current integration in parallel while you validate the changes.\n\n1. **Re-read the current agreement.** Open the live Strava API Agreement, Developer Program terms, and API Policy — they supersede any summary, including this page.\n2. **Refresh the Developer Program form.** Complete or update it with current screenshots of every surface where Strava data appears, plus the \"Connect with Strava\" button.\n3. **Audit stored and displayed fields.** Check every Strava field you store or render against current terms; remove or reformat anything non-compliant and fix attribution and branding.\n4. **Confirm athlete consent.** Verify your permission and consent UX meets the current athlete-permission requirements and is reflected in the UI.\n5. **Check the intermediary/aggregator path.** If Strava data flows through an aggregator or intermediary platform, verify that path is still permitted; plan a direct integration if it is not.\n6. **Re-check rate limits and webhooks.** Reconcile your rate-limit handling and the one-subscription-per-app webhook constraint against your architecture — see [why Strava webhooks stop firing](/fix/strava-webhook-not-firing) if events stop arriving.\n7. **Confirm the subscription requirement.** Strava's getting-started guide says \"A Strava subscription is a prerequisite for creating an app.\" Its API Policy can also require an active Strava subscription of the developer or specified end users on the Standard Tier, so check which applies to your app before you budget.\n8. **Choose your tier.** Decide Standard vs Extended Access based on athlete reach, and apply for Extended Access if you need it.\n\n## Gotchas and how to keep users connected\n\nThe intermediary-platform restriction is the one that can force real rework: if you reach Strava through an aggregator, confirm the wording of the current terms before assuming your path survives, and plan a direct rebuild if it does not. Athlete grants and consent are not something you can silently carry over — if you change how you collect consent, plan for athletes to re-authorize. The one-subscription-per-app webhook limit means you cannot spin up parallel subscriptions freely, so coordinate any migration around that single channel. And because tier caps, fees, effective dates, and rate limits have all shifted since 2024, do not build against any specific number from memory.\n\nKeep your existing integration live while you reconcile these items, and cut over only once you have confirmed compliance against the current agreement. Realistically this is a compliance-and-architecture pass, not a rewrite of your core data flow — but the intermediary and subscription changes can escalate it into a direct re-integration, so scope it after you have read the live terms. When in doubt, verify the current Strava developer agreement and API Policy.",
    "steps": [
      {
        "name": "Re-read the current agreement",
        "text": "Open the live Strava API Agreement, Developer Program terms, and API Policy. They supersede any summary, and the specifics have changed repeatedly since 2024."
      },
      {
        "name": "Refresh the Developer Program form",
        "text": "Complete or update the form with current screenshots of every surface where Strava data appears, plus the Connect with Strava button."
      },
      {
        "name": "Audit stored and displayed fields",
        "text": "Check every Strava field you store or render against current terms. Remove or reformat anything non-compliant and fix attribution and branding."
      },
      {
        "name": "Confirm athlete consent",
        "text": "Verify your permission and consent UX meets current athlete-permission requirements and is reflected in the UI. Athletes may need to re-authorize."
      },
      {
        "name": "Check the intermediary/aggregator path",
        "text": "If Strava data flows through an aggregator or intermediary platform, verify that path is still permitted and plan a direct integration if it is not."
      },
      {
        "name": "Re-check rate limits and webhooks",
        "text": "Reconcile your rate-limit handling and the one-subscription-per-app webhook constraint against your architecture. Do not hardcode limit numbers."
      },
      {
        "name": "Confirm the subscription requirement",
        "text": "Strava's getting-started guide calls a Strava subscription a prerequisite for creating an app, and its API Policy can require one of specified end users on the Standard Tier. Budget for it."
      },
      {
        "name": "Choose Standard vs Extended Access",
        "text": "Decide your tier based on athlete reach, since Standard serves a limited number of athletes. Apply for Extended Access review if you need broader reach."
      }
    ],
    "faqs": [
      {
        "q": "What changed in Strava's API since 2024?",
        "a": "At a high level, and rolling out over time: formal developer tiers (Standard and Extended Access), a Developer Program review with display and branding rules, restrictions on routing data through intermediary platforms, athlete-permission requirements, documented rate limits, one webhook subscription per app, and a subscription being required for Standard Tier access. Exact numbers, fees, and dates change often, so verify the current Strava developer agreement and API Policy."
      },
      {
        "q": "Can I still use an aggregator for Strava data?",
        "a": "Possibly not. Strava's API Policy, effective June 1, 2026, prohibits operating, offering or facilitating any intermediary or aggregator that re-exposes the Strava API Materials to third parties, and operating any MCP server that exposes Strava data. Check whether your aggregator's Strava path re-exposes Strava data to you as a third party, and plan a direct integration if it does. Confirm the current wording before rebuilding."
      },
      {
        "q": "Do I have to reformat or remove data I already store?",
        "a": "Possibly. How athlete data can be displayed and retained is constrained by the current terms, so a field you store or render today may need to be reformatted or dropped. Audit every Strava field against the live agreement rather than assuming your existing handling still complies."
      },
      {
        "q": "Will my athletes have to reconnect?",
        "a": "Athlete permission and consent are required and must be visible in your UI. If you change how you collect consent to meet current requirements, plan for athletes to re-authorize rather than assuming existing grants carry over silently."
      },
      {
        "q": "What are the current rate limits and tier caps?",
        "a": "Strava documents default limits (overall vs non-upload, per-window and per-day) and a limited athlete cap on the Standard tier, but the exact numbers, caps, fees, and effective dates change. Do not build against any specific value from memory; verify the current Strava developer agreement and API Policy."
      }
    ],
    "related": [
      {
        "href": "/integrate/strava-api",
        "label": "Integrate the Strava API"
      },
      {
        "href": "/fix/strava-webhook-not-firing",
        "label": "Fix: Strava webhook not firing"
      },
      {
        "href": "/alternatives/strava-api-alternatives",
        "label": "Strava API alternatives"
      },
      {
        "href": "/migrate",
        "label": "All migration guides"
      }
    ],
    "cta": {
      "pitch": "Get a heads-up when Strava and other fitness APIs change their terms, rate limits, or access rules before they break your integration."
    }
  },
  {
    "slug": "keep-users-connected-during-migration",
    "primaryQuery": "migrate fitness api without losing users",
    "h1": "Keep Users Connected During a Fitness API Migration",
    "metaTitle": "Migrate a Fitness API Without Losing Users",
    "metaDescription": "Vendor-neutral playbook to keep users connected during a fitness API migration: run old and new in parallel, re-consent, migrate in waves.",
    "updated": "2026-07-20",
    "answer": "Moving a fitness or health integration to a new source is a real re-integration, not a flag flip. The biggest gotcha is that connections do not transfer: OAuth grants and refresh tokens are bound to your old app or aggregator, so every user must re-authorize the new one. Keep users connected by running old and new in parallel, shipping a re-consent flow, migrating in waves, and holding rollback until continuity is proven.",
    "body": "## Keep users connected during a fitness API migration\n\nYou are moving an existing fitness or health integration to a new source — a new provider, a new aggregator, or a new platform store — and the one thing you cannot afford is a wall of users whose data silently stops flowing.\n\nThis page is the cross-cutting continuity playbook. It is vendor-neutral and applies on top of any specific move (consolidating onto an aggregator, leaving one, switching aggregators, or migrating off a deprecated API — see [migrate off a deprecated fitness API](/migrate/migrate-off-a-deprecated-fitness-api)).\n\n## What actually changes\n\n| Old path | New path | What it means for you |\n| --- | --- | --- |\n| Existing OAuth grants + refresh tokens | Fresh authorization required | Tokens rarely transfer; every user re-consents. See [refresh token not working](/fix/refresh-token-not-working). |\n| One live data source | Two sources running in parallel | Dual-read and compare before you trust the new one. |\n| Whatever history the old source held | Provider-capped back-fill on the new source | How far back you can restore is set by each underlying provider, not by you. |\n| Old user-identity mapping | New reference-id / user-mapping convention | Reconcile identity so new events map back to the right user. |\n\nThe recurring truth: re-consent is almost always required because refresh tokens and provider grants are not portable between your old and new plumbing. If you are shaky on why, [what is OAuth for health data](/learn/what-is-oauth-for-health-data) covers the grant model.\n\n## The migration, step by step\n\nThe sequence below keeps users connected while you move. Adapt it to your specific move, but do not skip the parallel-run or the re-consent step.\n\n1. **Stand up the new integration alongside the old one.** Run both paths at once (dual-read) so nothing stops flowing while users migrate. Never hard-cut.\n2. **Instrument both paths.** Add per-user connection status and data-freshness dashboards on the old and new source so you can see, per cohort, who is connected and whether data is actually arriving.\n3. **Design and ship the re-consent UX.** Build a clear in-app prompt that explains why reconnection is needed and deep-links into the new connect flow, and wire identity reconciliation so the new source's user id maps back to your user. Keep it non-blocking where possible — let old-path data keep flowing until the user reconnects.\n4. **Communicate ahead of time.** Tell users what is changing, what they must do, and when, via email and in-app, before you start moving cohorts.\n5. **Migrate in waves.** Move users in cohorts, not a big-bang cutover, and watch reconnection rate and data continuity per cohort before expanding.\n6. **Back-fill within provider caps, then reconcile gaps.** Pull whatever history the new source and its permissions allow, then compare against the old path to find and document gaps. Back-fill depth is provider-dependent and capped — as of 2026, verify current per-provider limits before promising any history depth.\n7. **Keep rollback available.** Do not decommission anything until each cohort is validated; keep the ability to fall back to the old source.\n8. **Chase stragglers, then decommission.** Send reminders to users who have not reconnected, and only retire the old path once reconnection and data continuity are confirmed across cohorts.\n\n## Gotchas and how to keep users connected\n\n**Tokens do not carry over.** The most common way to lose users is to assume the migration moves their authorization. It does not — grants and refresh tokens live with the old app or aggregator, and the new path needs a fresh grant. Plan for mandatory re-consent from day one, not as a cleanup step.\n\n**Back-fill is provider-capped, not something you control.** How far back you can restore history is set by each underlying provider regardless of who your integration partner is. Terra, for example, documents caps that differ sharply by provider (reported as roughly 5 years for Garmin, about 30 days for Polar, around 3 months for Coros — as of 2026, verify current caps), and large ranges are delivered asynchronously in chunks. Expect a history gap somewhere and tell users about it rather than letting them discover it.\n\n**Silent data gaps.** Because the two paths can disagree, reconcile the new source against the old during the validation window and document any gap before you cut over. This is why the dashboards in step 2 matter.\n\n**Non-reconnected users.** Some users will never see the prompt. Track per-user connection state (old-connected, reconnected, failed) so reminders target only the people who still need to act, and keep the old path alive for them until they reconnect.\n\n**Do not decommission early.** Keep rollback until each cohort is proven. The old source is your safety net, not dead weight, until continuity is confirmed.\n\n## Honest close\n\nContinuity work is mostly discipline, not cleverness: run both sources, get real re-consent, migrate in cohorts, and hold rollback until the numbers say the new path is solid. Do not promise yourself or your users a seamless, zero-touch migration — re-consent is almost always required, and back-fill depth is capped by each provider. Before you commit to any timeline or history-depth claim, verify the current per-provider limits and the current docs for whichever source you are moving to.",
    "steps": [
      {
        "name": "Run old and new in parallel",
        "text": "Stand up the new integration alongside the old one and dual-read so nothing stops flowing while users migrate. Never hard-cut."
      },
      {
        "name": "Instrument both paths",
        "text": "Add per-user connection status and data-freshness dashboards on both sources so you can see, per cohort, who is connected and whether data is arriving."
      },
      {
        "name": "Ship the re-consent UX",
        "text": "Build a clear in-app prompt explaining why reconnection is needed, deep-link into the new connect flow, and reconcile identity so the new source maps back to your user. Keep it non-blocking where possible."
      },
      {
        "name": "Communicate ahead of time",
        "text": "Tell users what is changing, what they must do, and when, via email and in-app, before you start moving cohorts."
      },
      {
        "name": "Migrate in waves",
        "text": "Move users in cohorts, not a big-bang cutover, and watch reconnection rate and data continuity per cohort before expanding."
      },
      {
        "name": "Back-fill within caps and reconcile gaps",
        "text": "Pull whatever history the new source and its permissions allow, then compare against the old path to find and document gaps. Back-fill depth is provider-capped; as of 2026, verify current per-provider limits."
      },
      {
        "name": "Keep rollback available",
        "text": "Do not decommission anything until each cohort is validated; keep the ability to fall back to the old source."
      },
      {
        "name": "Chase stragglers, then decommission",
        "text": "Remind users who have not reconnected, and retire the old path only once reconnection and data continuity are confirmed across cohorts."
      }
    ],
    "faqs": [
      {
        "q": "Do OAuth tokens transfer to the new integration?",
        "a": "Almost never. Refresh tokens and provider grants are bound to your old app or aggregator, so the new path needs a fresh user authorization. Plan for mandatory re-consent from day one rather than treating it as cleanup."
      },
      {
        "q": "Can I back-fill a user's full history on the new source?",
        "a": "Usually only partially. How far back you can restore is capped by each underlying provider, not by you or your integration partner, and large ranges are often delivered asynchronously in chunks. As of 2026, verify current per-provider caps and expect a gap somewhere."
      },
      {
        "q": "How do I avoid losing users who never reconnect?",
        "a": "Track per-user connection state (old-connected, reconnected, failed) so reminders target only those who still need to act, and keep the old path live for them until they reconnect. Do not decommission until continuity is confirmed."
      },
      {
        "q": "Should I cut everyone over at once?",
        "a": "No. Migrate in waves with monitoring on both paths, and hold a rollback option until each cohort is validated. A big-bang cutover with no fallback is how continuity fails at scale."
      }
    ],
    "related": [
      {
        "href": "/learn/what-is-oauth-for-health-data",
        "label": "What is OAuth for health data?"
      },
      {
        "href": "/fix/refresh-token-not-working",
        "label": "Fix: refresh token not working"
      },
      {
        "href": "/migrate/migrate-off-a-deprecated-fitness-api",
        "label": "Migrate off a deprecated fitness API"
      },
      {
        "href": "/migrate",
        "label": "All migration guides"
      }
    ],
    "cta": {
      "pitch": "Get a heads-up when a fitness provider announces a deprecation or forced re-consent, so you can plan the migration before users drop off."
    }
  },
  {
    "slug": "migrate-off-a-deprecated-fitness-api",
    "primaryQuery": "migrate off deprecated fitness api",
    "h1": "Migrate off a deprecated fitness API",
    "metaTitle": "Migrate Off a Deprecated Fitness API: Playbook",
    "metaDescription": "Move off any deprecated fitness or health API: inventory, map data and auth, run the successor in parallel, re-consent users, then cut over in waves.",
    "updated": "2026-07-20",
    "answer": "Migrating off a deprecated fitness or health API is a real re-integration, not a config swap: you adopt a successor with a new data schema and usually a new auth model, and most users must reconnect because tokens do not carry over. The biggest silent gap is historical data, which is provider-capped and often not fully recoverable. Run the successor in parallel with a rollback path, migrate users in waves, and decommission only after the new path is validated. Verify the vendor's current timeline and data-type coverage before you cut over.",
    "body": "## Migrate off a deprecated fitness API\n\nA fitness or health provider has announced it is sunsetting the API you depend on, and you need to move before the hard turndown. This page is the reusable playbook for any deprecation; the two live examples below (Google Fit, Fitbit Web API) each have their own detailed guide.\n\nDeprecations tend to follow the same shape: the vendor freezes new sign-ups, announces a successor plus a timeline, opens a parallel-run window, then hard-turns-down the old API. Google Fit froze new sign-ups on May 1, 2024, and [Google's Fit migration guide](https://developer.android.com/health-and-fitness/health-connect/migration/fit) (updated September 10, 2026) says the Fit API will only be supported until the end of 2026 — an end of support, with no switch-off date stated. For the legacy Fitbit Web API, Google's Google Health API page (read October 31, 2026) lists end of support on September 30, 2026, after which the API keeps operating without support, and a full turn-off on November 2, 2026; the Fit guide lists the Google Health API as the recommended path for Fitbit Web API integrations. Your job is to run the successor in parallel with a rollback path and move users in waves before the old door closes.\n\nIf your specific trigger is Google Fit, start with the symptom page on [the deprecated Google Fit API](/fix/google-fit-api-deprecated) and the full move in [migrating Google Fit to Health Connect](/migrate/google-fit-to-health-connect). If it is Fitbit, check the [Fitbit API deprecation status](/fitbit-api-shutdown) and follow [the Fitbit Web API to Google Health API playbook](/migrate/fitbit-web-api-to-google-health). The sequence below generalizes those to any provider.\n\n## What actually changes\n\nThe successor is rarely a drop-in. Expect changes on three axes — architecture, auth, and data shape — plus a history gap. State each fairly for your specific move.\n\n| Old (deprecated) | New (successor) | What it means for you |\n| --- | --- | --- |\n| Cloud REST, server-readable | Sometimes an on-device store (Health Connect, HealthKit) | On-device stores have no server endpoint — you read in the app and sync to your own backend yourself, or use an aggregator |\n| Old OAuth provider / scopes | New OAuth provider/library, or OS-level permissions | Tokens generally do not transfer; users must re-authorize the new connection |\n| Provider-shaped fields/endpoints | New record types / bundled data types | Field-by-field re-mapping; some data types may have no 1:1 equivalent — flag them |\n| Full cloud history | Recent / permission-gated history | Deep history often cannot be recovered; document the gap for users |\n\nTwo recurring truths worth repeating: on-device successors (Health Connect on Android, HealthKit on iOS) are on-device stores with no cloud endpoint, so a backend that read data server-to-server must re-architect; and how far back you can back-fill is set by each underlying provider, not by you. For the concept behind that architecture shift, see [on-device vs cloud health data](/learn/on-device-vs-cloud-health-data).\n\n## The migration, step by step\n\nAdapt the sequence to your specific move, but keep the order — parallel-run and rollback are what keep users connected.\n\n1. **Inventory what you use.** Enumerate every endpoint, data type, and scope, whether each read/write happens on the client or server, and your user count per integration. This map is what turns the next migration into a lookup instead of a scavenger hunt.\n2. **Find the official successor and migration notice.** Go to the vendor's primary developer docs — not blogs — for the successor product, the migration guide, and the freeze/parallel/turndown timeline. Record every date and mark it \"verify,\" because vendor timelines move.\n3. **Map data and auth models.** Build a field-by-field data mapping (old data type → new record type/field) and an old-auth → new-auth mapping side by side. Flag any missing data types and any architecture shift, such as cloud → on-device.\n4. **Stand up the new integration in parallel.** Build the successor path alongside the old one and keep the old path live through its support window. Put an abstraction layer over your health-data service so the rest of the app does not hard-depend on either provider, and dual-read to compare values.\n5. **Back-fill historical data within limits.** Pull whatever history the new source and its permissions allow (on-device stores often gate history behind a dedicated permission and a short default window — verify). Accept and document that deep history may not be recoverable.\n6. **Run a user re-consent / reconnect flow.** Design clear UX for re-authorization — new OAuth sign-in or OS permission grant — and reconcile the new provider user id back to your user. Do not force-disconnect the old source prematurely; let old-path data keep flowing until each user reconnects.\n7. **Migrate in waves with a rollback path, and monitor.** Move users in cohorts, not a big-bang cutover. Watch auth-failure, sync-gap, and permission-denied rates, compare old vs new values per cohort, and keep the ability to fall back until confidence is high.\n8. **Decommission the old integration.** Only after the wave migration is validated — and before the vendor's hard turndown — retire the old path. Chase non-reconnected users with reminders first.\n\n## Gotchas and how to keep users connected\n\nThe continuity risks are predictable, so plan for them from day one:\n\n- **Lost connections.** OAuth grants and refresh tokens are bound to the old app or aggregator; the new path always needs a fresh authorization. Assume mandatory re-consent — never promise a zero-touch migration. For the reconnect-UX details, see the companion playbook on [keeping users connected during a migration](/migrate/keep-users-connected-during-migration).\n- **Data gaps.** If you hard-cut, data stops while users are mid-reconnect. Dual-read old and new in parallel and reconcile gaps against the old path.\n- **Tokens that do not transfer.** Because the OAuth provider or library changes, there is no silent migration of consent. Design the re-auth prompt as a first-class flow, not an afterthought.\n- **Historical-data limits.** Back-fill depth is provider-capped and, on on-device stores, permission-gated. Verify each provider's current cap and set user expectations rather than promising full history.\n\n## Aggregator as insulation, and reducing future exposure\n\nIf you would rather not absorb the re-integration yourself — or want to avoid the next one — a health-data aggregator covers many providers behind one API or SDK. When an upstream provider deprecates, the aggregator absorbs the change and you keep a single contract. The trade-offs are honest ones: recurring cost, trusting a third party in your data path, and coverage or field-normalization limits (a unified schema can drop provider-specific fields — verify raw passthrough if you need them). Vendor examples such as Terra, Validic, Junction (formerly Vital), Rook, Spike, Thryve and Sahha are illustrative, not endorsements — verify current provider coverage. See the [health-data aggregator APIs roundup](/fitness-apis/health-data-aggregator-apis) for how the category works.\n\nTo reduce future deprecation exposure regardless of which path you pick: put an abstraction layer between your app and any provider so swaps stay localized; normalize to your own internal schema instead of storing vendor-shaped data; keep provider-specific quirks out of business logic; subscribe to each provider's deprecation and developer notices; prefer OS-blessed on-device stores where they fit; and keep the inventory doc from step 1 current so the next migration starts from a map.\n\n## Bottom line\n\nBudget a deprecation migration as a real re-integration: new schema, new auth, mandatory re-consent, a parallel-run window, and a partial history back-fill — not a URL swap. Move in waves with rollback, and decommission only after the successor is validated. Because vendor timelines and data-type coverage shift, verify every date and every mapping against the provider's current primary docs before you cut over.",
    "steps": [
      {
        "name": "Inventory what you use",
        "text": "Enumerate every endpoint, data type, and scope, whether each read/write is client- or server-side, and your user count per integration. This map turns the next migration into a lookup instead of a scavenger hunt."
      },
      {
        "name": "Find the official successor and migration notice",
        "text": "Use the vendor's primary developer docs, not blogs, for the successor product, migration guide, and freeze/parallel/turndown timeline. Record every date and mark it verify, since vendor timelines move."
      },
      {
        "name": "Map data and auth models",
        "text": "Build a field-by-field data mapping (old type to new record type/field) and an old-auth to new-auth mapping side by side. Flag missing data types and any architecture shift such as cloud to on-device."
      },
      {
        "name": "Stand up the new integration in parallel",
        "text": "Build the successor path alongside the old one and keep the old path live through its support window. Put an abstraction layer over your health-data service and dual-read to compare values."
      },
      {
        "name": "Back-fill historical data within limits",
        "text": "Pull whatever history the new source and its permissions allow; on-device stores often gate history behind a dedicated permission and a short default window (verify). Document any deep history that cannot be recovered."
      },
      {
        "name": "Run a user re-consent / reconnect flow",
        "text": "Design clear UX for re-authorization (new OAuth sign-in or OS permission grant) and reconcile the new provider user id to your user. Do not force-disconnect the old source until each user reconnects."
      },
      {
        "name": "Migrate in waves with a rollback path, and monitor",
        "text": "Move users in cohorts, not a big-bang cutover. Watch auth-failure, sync-gap, and permission-denied rates, compare old vs new values, and keep the ability to fall back until confidence is high."
      },
      {
        "name": "Decommission the old integration",
        "text": "Only after the wave migration is validated, and before the vendor's hard turndown, retire the old path. Chase non-reconnected users with reminders first."
      }
    ],
    "faqs": [
      {
        "q": "Can I keep my users' existing connections and tokens?",
        "a": "Generally no. Because the successor changes the OAuth provider/library or moves from OAuth scopes to OS-level permissions, access and refresh tokens do not transfer. Plan for mandatory re-consent from day one; there is no silent migration of consent. Verify the specific move's re-auth requirements."
      },
      {
        "q": "Will I get all my historical data on the new API?",
        "a": "Usually not fully. Back-fill depth is set by each underlying provider, not by you, and on-device successors often gate history behind a dedicated permission and a short default window. Pull what the new source allows, document the gap, and verify each provider's current cap before promising history."
      },
      {
        "q": "Do I have to re-architect if the successor is on-device?",
        "a": "If you previously read data server-to-server and the successor is an on-device store (Health Connect or HealthKit), yes. On-device stores have no cloud endpoint, so you read in the app and sync to your own backend yourself, or use an aggregator that runs an on-device SDK and forwards data. Verify the successor's architecture."
      },
      {
        "q": "Can an aggregator remove the need to migrate at all?",
        "a": "It can shift the burden. An aggregator that already supports both the old and successor APIs can absorb the cutover so you keep one integration. Trade-offs are recurring cost, third-party data-path trust, and coverage limits. Verify the aggregator's current support for your providers before relying on it."
      }
    ],
    "related": [
      {
        "href": "/fix/google-fit-api-deprecated",
        "label": "Google Fit API deprecated: what to use"
      },
      {
        "href": "/migrate/google-fit-to-health-connect",
        "label": "Google Fit → Health Connect"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/migrate",
        "label": "All migration guides"
      }
    ],
    "cta": {
      "pitch": "Get a heads-up on fitness and health API deprecations before the turndown date catches your integration off guard."
    }
  },
  {
    "slug": "fitbit-research-studies-after-turndown",
    "primaryQuery": "fitbit data for research studies after the web api turndown",
    "h1": "Fitbit Data for Research Studies After the Web API Turndown",
    "metaTitle": "Fitbit Research Studies After the Web API Turndown",
    "metaDescription": "Moving an enrolled Fitbit study to the Google Health API at the November 2, 2026 turn-off: re-consent, the research attestation, gaps and backfill.",
    "updated": "2026-10-12",
    "answer": "Google ended support for the Fitbit Web API on September 30, 2026 and set November 2, 2026 as its turn-off date (Google moved it from October 30 in an update to its page dated October 23), after which Google says requests to it return HTTP 410 Gone. Fitbit Web API tokens cannot be transferred to its successor, the Google Health API, so every participant whose data you still need has to re-consent with a Google Account. Google's research policy also requires approval or a waiver from an independent review board, such as an IRB or ethics committee. Missing the cutoff does not have to cost you a participant's data, because Google says it stays available while they keep syncing to the Google Health app and can be backfilled once they re-authenticate, though your dataset may have a gap until then.",
    "body": "## Where things stand, as of October 12, 2026\n\nGoogle's [developer documentation](https://developers.google.com/health/about) says the Fitbit Web API \"is now called the Google Health API\". End of support came on September 30, 2026. The old API keeps operating, but Google no longer fixes bugs or provides API support. On November 2, 2026, Google turns it off, and it \"will no longer function or sync data to or from Fitbit users\". We re-read Google's page on October 31, 2026; it had said October 30 when we first read it on October 12. Google says requests after the turn-off \"will fail and return an HTTP 410 Gone status code\"; if that is what your study's sync now gets, [Fitbit API 410 Gone](/fix/fitbit-api-410-gone) has the recovery order.\n\nGoogle says current integrations \"must migrate their applications and users to the Google Health API and Google OAuth 2.0 as soon as possible\". The [general Fitbit Web API to Google Health API migration guide](/migrate/fitbit-web-api-to-google-health) covers the engineering: Google OAuth, endpoint mapping, and running both paths side by side. This page covers what a study adds on top of that.\n\nThis page is not legal or IRB advice; confirm what your study needs with your IRB or ethics committee and with counsel.\n\n## What Google's research rules add\n\nGoogle publishes a [Google Health API User Data and Health Research Policy](https://developers.google.com/health/policies/health-api-user-data-and-research-policy) and a [Google Health API Research Pledge](https://developers.google.com/health/policies/health-api-research-pledge), both marked \"Effective as of March 24, 2026\". The policy says the API may be used for human subjects research only if the research is submitted for review, reviewed or approved by an independent board, such as an IRB under 45 C.F.R. §§ 46.101-115 or an Ethics Committee under Directive 2001/20/EC or 2005/28/EC. Google may \"deny or revoke your authorization for health research\". What lands on a study team:\n\n- **Health Research Attestation.** A completed intake form, the IRB/EC approval or waiver letter, the IRB/EC accreditation, and the exact data requested with the rationale for its use.\n- **Restricted scopes.** Google's overview says every Google Health API scope is Restricted and needs a privacy and security review for access.\n- **Disclosure.** A dialogue box, or a series of them, covering nature, purpose and duration; risks and benefits; privacy, security and data handling; a point of contact; retention periods; how to withdraw; how to delete one's data through the study lifecycle; and anything else the board requires. Participants must be able to save, store or email it, and each must sign before participating. Google says to follow the FDA's \"Use of Electronic Informed Consent Questions and Answers\" or substantially similar standards.\n- **Limited Use.** Use data only for its intended purpose, \"Immediately de-identify participant data to the greatest extent possible\", get separate informed consent for any new study unless the board explicitly waives it, and keep access need-to-know. Disclose a Limited Use statement in the app or on a website. Google's example reads: \"The use of information received from Google Health API will adhere to the Google Health API User Data and Health Research Policy, including the Limited Use requirements.\"\n\n## Devices and variables to check against your protocol\n\n- **Devices.** Google says all Fitbit devices and Google Pixel watches, current and previous, collect data returned through the Google Health API, and the types available depend on what each device supports. The data-types page notes an exception: \"Fitbit Ace devices are not supported by the Health API.\" A study with children enrolled on Ace devices needs a plan now.\n- **Variables.** Google's [data-types table](https://developers.google.com/health/data-types) lists 50 data types (when we re-read it on December 4, 2026), such as `steps`, `heart-rate` and `sleep`, each with its scope, webhook support, storage resolution and compatible devices. Storage resolution is the minimum interval at which data points are stored, for example 1 minute for steps. Google warns that the API \"is actively evolving\", so check every variable in your analysis plan against the table.\n- **Missingness.** The \"True zeros support\" column marks types that can record an explicit zero, so an active zero, such as zero active minutes, is distinguishable from missing or unrecorded data. Code the two differently; see [storing a missing day versus a zero day](/architecture/missing-data-and-gaps).\n- **Streams.** Google offers a Reconciled Stream that reconciles overlapping data from multiple sources, and a first-party stream of Fitbit and Pixel devices plus manual entries. Our recommendation: name yours in the data-management plan.\n\n## Build your own integration or use a research platform\n\nOur recommendation turns on four factors.\n\n| Factor | Points toward building | Points toward a platform |\n| --- | --- | --- |\n| Engineering capacity | Engineers who can run Google OAuth, webhooks and the Restricted-scope review | Nobody on the team who can |\n| Time | The work fits in the days left before November 2, 2026 | It does not fit |\n| Participants | Few enough to walk through re-authorization one at a time | Too many to handle by hand |\n| Platform status | Your platform has not finished its own move to the Google Health API | It confirms in writing that it has |\n\nAsk any platform, in writing, whether it has completed its own move to the Google Health API and how it handles participant re-consent. The policy binds \"Health Research Applications and Web Services\", so a platform does not remove the study's own IRB and consent duties. Our [comparison of wearable research platforms](/fitness-apis/wearable-research-data-platforms) covers what Fitabase, Labfront, Empatica and Ametris document as of October 17, 2026, including Fitabase's published plan for its move to the Google Health API.\n\n## The move, step by step\n\n1. **Triage the roster.** For each participant still collecting data, record device model, legacy Fitbit user ID, collection end date, and whether they have signed in to the Google Health mobile app. Flag Ace devices. Google wants every user migrated as soon as possible, but in our reading a participant finishing before November 2 can be completed on the legacy API, which keeps operating, unsupported, until then. Pull and check their data before it stops.\n2. **File the attestation and scope request.** Assemble the four attestation items and request only the scopes the protocol needs, in line with the Pledge's data minimization. File now, not after the engineering is done.\n3. **Take the change to your board.** In our reading, a re-authorization campaign is new participant contact. Ask your IRB or ethics committee whether it needs an amendment and what participants must be told.\n4. **Update consent and disclosure.** The policy requires confirming a participant's eligibility before obtaining informed consent and requesting access to their data, so screen first. Then check your consent documents against Google's disclosure list and add the Limited Use statement. If the study sets up participants' Google accounts, the Pledge says not to use their real name or email address and to default to the most privacy-protective settings.\n5. **Map participant IDs before the first new sync.** `users.getIdentity` returns both `legacyUserId` and `healthUserId`. A legacy ID is a 6-character alphanumeric string and a `healthUserId` is \"a string of up to 63 digits & characters\", so check column widths. Our recommendation: keep the pair in the study's coded linkage table, away from the analysis dataset. [Mapping users to wearable accounts](/architecture/identity-and-account-linking) covers the account model.\n6. **Run the re-authorization campaign.** Every participant must re-consent with a Google Account and sign in to the Google Health mobile app before you can sync their data. Until they sign in, calls return HTTP 400 with reason `ACCOUNT_NOT_LINKED`; Google says not to mark them connected and to keep their legacy connection and tokens. Completing Google Health authorization must automatically disable legacy syncing and revoke legacy tokens, so never dual-link anyone. [Keeping users connected during a migration](/migrate/keep-users-connected-during-migration) covers re-consent and migrating in waves.\n7. **Plan for participants who miss November 2.** Google says their data stays available \"as long as they continue syncing their device to the Google Health app\" and can be backfilled once they re-authenticate, though you may have a gap. Ask them to keep syncing, log each gap window, and run [a resumable backfill job](/architecture/historical-backfill).\n8. **Update the data-management and publication plans.** Record each participant's switch date and the stream you read, then apply the rules below.\n\nGoogle's [migration guide](https://developers.google.com/health/migration) advises making re-consent mandatory only \"after several weeks of warnings\", never prompting mid-workout, and keeping a graceful recovery path after the cutoff. With two days left as of October 31, 2026, we would warn now and lean on that recovery path.\n\n## Publication and prohibited uses\n\nGoogle's policy says you \"may not suggest that Fitbit approves of the study design, scientific validity of the research, or otherwise endorses the study findings unless provided in writing by Fitbit\". It asks you to notify Fitbit for the Fitbit Publication Library, disclose the data source and prefer summary-level aggregate data. Publishing individual-level de-identified data calls for an accepted technique \"like differential privacy\" or an expert determination that re-identification risk is very small. The Pledge warns that some Fitbit information, like daily step counts, \"may be publicly visible on Fitbit in accordance with users' privacy settings, or on social media\". Google also recommends an NIH Certificate of Confidentiality.\n\nThe policy's examples of prohibited uses include ads, selling to data brokers or resellers, credit-worthiness or lending, and PHI uses without a valid HIPAA Authorization reviewed by an IRB or EC.",
    "steps": [
      {
        "name": "Triage the participant roster",
        "text": "For each participant still collecting data, record the device model, the legacy Fitbit user ID, the collection end date, and whether they have signed in to the Google Health mobile app. Flag Fitbit Ace devices, which Google says the Health API does not support. For anyone whose collection ends before November 2, 2026, pull and check their data on the legacy API now."
      },
      {
        "name": "File the attestation and scope request",
        "text": "Submit Google's Health Research Attestation: the intake form, the IRB or ethics committee approval or waiver letter, the board's accreditation, and the exact data requested with its rationale. Every Google Health API scope is Restricted and needs a privacy and security review, so request only what the protocol needs and file now."
      },
      {
        "name": "Take the change to your board",
        "text": "Ask your IRB or ethics committee whether the re-authorization campaign and the move to the Google Health API need an amendment, and what participants must be told."
      },
      {
        "name": "Update consent and disclosure",
        "text": "Confirm eligibility before consent, check your disclosure against the items Google's research policy lists, and make sure participants can save, store or email it and sign before they continue. Add the Limited Use statement, and if the study sets up Google accounts for participants, do not use their real names or email addresses and default their settings to the most privacy-protective option."
      },
      {
        "name": "Map participant IDs",
        "text": "Call users.getIdentity, which returns both the legacy user ID and the Google Health user ID, and store the pair in the study's coded linkage table. Size the column for a Google Health user ID of up to 63 digits and characters."
      },
      {
        "name": "Run the re-authorization campaign",
        "text": "Each participant must re-consent with a Google Account and sign in to the Google Health mobile app; until they do, keep their legacy connection active and do not mark them connected. Completing Google Health authorization must disable legacy syncing and revoke legacy tokens, so never dual-link anyone, and start the warnings now."
      },
      {
        "name": "Plan for participants who miss November 2",
        "text": "Google says their data stays available as long as they keep syncing their device to the Google Health app, and can be backfilled through the Google Health API once they re-authenticate. Ask them to keep syncing, log each participant's gap window, and schedule the backfill."
      },
      {
        "name": "Update the data-management and publication plans",
        "text": "Record each participant's switch date and which data stream you read. Before publishing, do not suggest Fitbit endorses the study unless Fitbit says so in writing, disclose the data source, and prefer summary-level aggregate data."
      }
    ],
    "faqs": [
      {
        "q": "What happens to a study participant's Fitbit data if they have not re-authorized by November 2, 2026?",
        "a": "Google says the data stays available as long as the participant keeps syncing their device to the Google Health app, but your dataset may have a gap for that person. Once they re-authenticate through the Google Health API, Google says you can backfill their historical data. Log each participant's gap window so you can check the backfilled records against it."
      },
      {
        "q": "What goes into Google's Health Research Attestation for a Fitbit study?",
        "a": "Google's research policy lists four items: a completed intake form, the IRB or ethics committee approval or waiver letter, the board's accreditation, and the exact data requested with the rationale for its use. Google also classifies every Google Health API scope as Restricted, which requires a privacy and security review. We have no verified processing time for either, so file early."
      },
      {
        "q": "Should a study team build its own Google Health API integration or use a research data platform?",
        "a": "Our recommendation is to build only if you already have engineers who can run Google OAuth, webhooks and the Restricted-scope review in the days left before November 2, 2026, and few enough participants to re-authorize one at a time. Otherwise use a platform, but only one that confirms in writing that it has completed its own move to the Google Health API and explains how it handles re-consent. Either way, a platform does not remove the study's own IRB and consent duties under Google's policy."
      },
      {
        "q": "Can a pediatric study keep collecting from Fitbit Ace devices through the Google Health API?",
        "a": "No. Google's data-types page notes that Fitbit Ace devices are not supported by the Health API, and Google says the Fitbit Web API stops functioning on November 2, 2026. We could not verify any other documented route for Ace data, so raise it with your IRB or ethics committee and your sponsor now."
      },
      {
        "q": "Do participants who already signed our consent form have to consent again for the Google Health API?",
        "a": "They at least have to re-authorize, because Google says existing Fitbit access and refresh tokens cannot be transferred, which requires users to re-consent. Whether your signed informed-consent document also needs revising is for your IRB or ethics committee to decide. Google's research policy lists what the participant disclosure must cover, so compare your current document against that list before you ask."
      }
    ],
    "related": [
      {
        "href": "/migrate/fitbit-web-api-to-google-health",
        "label": "Migrate the Fitbit Web API to the Google Health API"
      },
      {
        "href": "/fitbit-api-shutdown",
        "label": "Fitbit API shutdown status"
      },
      {
        "href": "/compliance/health-data-user-consent",
        "label": "Valid user consent for health data"
      },
      {
        "href": "/alternatives/fitbit-api-alternatives",
        "label": "Fitbit API alternatives"
      },
      {
        "href": "/fitness-apis/wearable-research-data-platforms",
        "label": "Wearable data platforms for research studies"
      },
      {
        "href": "/migrate",
        "label": "All migration playbooks"
      }
    ],
    "cta": {
      "pitch": "Google says the Health API is actively evolving. Subscribe and we'll flag changes to the turn-off, the research policy and the data-type list as Google publishes them."
    },
    "sources": [
      {
        "url": "https://developers.google.com/health/about",
        "checked": "2026-10-12",
        "note": "Rename to the Google Health API; September 30, 2026 end of support and November 2, 2026 turn-off; migrate as soon as possible; all scopes Restricted with a privacy and security review; device coverage; Reconciled Stream and first-party stream; API actively evolving."
      },
      {
        "url": "https://developers.google.com/health/migration",
        "checked": "2026-10-12",
        "note": "Tokens cannot be transferred and users must re-consent; Google Health app sign-in and ACCOUNT_NOT_LINKED handling; no dual-linking; users.getIdentity with legacyUserId and healthUserId formats; data availability, gaps and backfill after re-authentication; re-consent timing, no mid-workout prompts, recovery path."
      },
      {
        "url": "https://developers.google.com/health/data-types",
        "checked": "2026-12-04",
        "note": "50 data types on 2026-12-04 (44 on 2026-10-12) with scope, webhook support, storage resolution and compatible devices; true zeros support; storage resolution example of 1 minute for steps; Fitbit Ace devices not supported."
      },
      {
        "url": "https://developers.google.com/health/policies/health-api-user-data-and-research-policy",
        "checked": "2026-10-12",
        "note": "Effective date; independent board review with the IRB and Ethics Committee citations; approval or waiver required; Health Research Applications and Web Services; deny or revoke; Health Research Attestation items; eligibility before consent; disclosure contents; FDA e-consent guidance; Limited Use and example statement; prohibited uses; NIH Certificate of Confidentiality; publication rules."
      },
      {
        "url": "https://developers.google.com/health/policies/health-api-research-pledge",
        "checked": "2026-10-12",
        "note": "Effective date; data minimization; privacy-protective Google accounts for research subjects; public step-count re-identification warning."
      }
    ]
  }
];
