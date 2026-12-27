import type { ClusterEntry } from "@/lib/cluster";

/**
 * AUTO-ASSEMBLED "[product] alternatives" pages (originally auto-assembled;
 * since hand-edited — edit here). Article + FAQPage (no HowTo). Anchor triggers
 * stated factually; alternatives framed nominatively.
 */
export const alternativesEntries: ClusterEntry[] =
[
  {
    "slug": "fitbit-api-alternatives",
    "primaryQuery": "Fitbit API alternatives",
    "h1": "The Best Fitbit API Alternatives (2026)",
    "metaTitle": "The Best Fitbit API Alternatives (2026): 4 Compared",
    "metaDescription": "The Fitbit Web API is gone after Google's Nov 2, 2026 turn-off. Compare the alternatives (Google Health API, Terra, Junction, Garmin, Oura) by use case.",
    "updated": "2026-11-18",
    "answer": "The main alternatives to the retired Fitbit Web API are the Google Health API (the first-party successor the legacy API was consolidated into), health-data aggregators like Terra, Junction, and Rook that cover many devices through one integration (Terra says Fitbit itself has been retired there since the November 2, 2026 turn-off, and moves those users to Google Health), other single wearables like Garmin, Oura, or WHOOP, and on-device access via Apple HealthKit and Google Health Connect. Pick the Google Health API to stay on Fitbit data, an aggregator to support many devices without re-doing migration work, or a single-device API if you can standardize on one wearable; every route means users reconnect, because Google says Fitbit tokens cannot be transferred.",
    "body": "For what this site has verified about Fitbit access in one place, see the [Fitbit API overview](/apis/fitbit).\n\n## Why teams look for a Fitbit API alternative\n\nThe Fitbit Web API was the way to read steps, heart rate, sleep, and activity from Fitbit users. Teams are replacing it because of a platform change, not a quality problem: Google consolidated the legacy Fitbit Web API into the **Google Health API** and turned the old one off. The practical consequences that matter to a builder are:\n\n- **Tokens do not transfer.** Existing access and refresh tokens cannot be migrated to the new integration, so every user has to re-authenticate through Google OAuth — a re-consent step that some products lose users at.\n- **New console, schema, and shape.** Google says it consolidated over 100 legacy endpoints into a streamlined set of data-type bundles, and its migration guide lists a new console, new data types, a new endpoint schema and a new response format, so integration code needs rework rather than a version bump.\n- **The end dates have passed.** [Google's Google Health API page](https://developers.google.com/health/about) (last updated October 30, 2026, re-read November 18, 2026) lists end of support for the legacy Web API on September 30, 2026 and a full turn-off on November 2, 2026, after which it no longer syncs data. The page still words the turn-off in the future tense; on November 18, 2026 Fitbit's token endpoint answered a request we sent with 410 Gone and a message dating the decommissioning to October 30, and Google's Google Health help article says Fitbit connections retired that day. Google's migration guide adds that each user must link Google Health to their Google Account before an app can sync their data. [Google's Fit migration guide](https://developer.android.com/health-and-fitness/health-connect/migration/fit) (updated September 10, 2026) lists the Google Health API as the recommended path for Fitbit Web API integrations. The [Fitbit API deprecation status](/fitbit-api-shutdown) page grades each date as confirmed or reported.\n\nNone of that makes Fitbit data a bad choice; Google says all Fitbit devices and Google Pixel watches, current and previous, collect data returned through the Google Health API. It means anyone who consumed the legacy Web API faces a re-integration on someone else's schedule, which is a reasonable moment to ask whether the successor path, an aggregator, or a different source fits better.\n\n## The alternatives\n\n### Google Health API (the successor path)\n\n**What it is.** Google's first-party API that the legacy Fitbit Web API was folded into, which Google's release notes call \"the next generation of the Fitbit Web API\" — the forward path for reading Fitbit user data via Google.\n\n**Best for.** Teams already standardized on Fitbit who want to stay on the official successor and keep first-party access to the same underlying data.\n\n**Watch out.** It is not a drop-in replacement. You get a new OAuth flow (user re-consent required), a new schema, and, per Google's setup guide, a 100-user cap on an unverified app until it completes a third-party security review; the legacy API it replaces answered 410 Gone when we tried its token endpoint on November 18, 2026. Expect real migration work rather than a config swap. [The Google Health API reference](/google-health-api) lists every data type on Google's data-types page with the operations and scopes Google documents for it, and [its Fitbit Web API mapping](/google-health-api/fitbit-web-api-mapping) carries Google's own tables from Fitbit data types, scopes and endpoints to their replacements.\n\n### Health-data aggregators — Terra, Junction, Rook\n\n**What it is.** A single integration that connects to many wearables and health sources and returns them in one normalized schema, delivered to your backend (Terra's documentation lists webhooks among its destinations). Since the turn-off, Fitbit data reaches an aggregator through the Google Health API: Terra's supported-integrations page, read November 18, 2026, says \"Fitbit is retired. Google turned off the Fitbit Web API on 2 November 2026, so Fitbit connections no longer receive data and end users can't connect through Fitbit.\" It points those users to its Google Health source (GOOGLE_HEALTH). Ask Junction and Rook the same question in writing.\n\n**Best for.** Products that support many devices, or that want to insulate themselves from first-party migrations like this one — Fitbit becomes one source behind a stable interface, so Google's timeline stops being your problem.\n\n**Watch out.** A recurring per-connected-user cost and a third party in your data path (check HIPAA/SOC 2 and a BAA), and for some providers you may still register your own developer app. The normalized schema may not surface every Fitbit-specific field.\n\n### Other wearables — Garmin, Oura, WHOOP\n\n**What it is.** Direct, single-vendor APIs for a different device ecosystem.\n\n**Best for.** Teams that would rather standardize on one wearable they control end to end than absorb the Fitbit-to-Google transition — Garmin for multi-sport and rich activity data, Oura and WHOOP for recovery, sleep, and readiness.\n\n**Watch out.** Each carries its own gate, as read on each vendor's pages on November 18, 2026: Garmin needs approval into its Connect Developer Program, which since October 2026 comes as Starter and Enterprise Access, while Oura limits a new app to ten users until Oura approves it and WHOOP starts every app on a Sandbox tier of 10 members and requires developers to hold a WHOOP membership. You also trade one device ecosystem's users for another's.\n\n### Apple HealthKit / Google Health Connect (on-device)\n\n**What it is.** The platform data layers on iOS and Android that expose health data locally on the device. On Android that can include Fitbit data: Sahha, an aggregator, says \"Fitbit writes to Health Connect on Android only. It does not write to Apple Health.\"\n\n**Best for.** Mobile-first apps that can read data on-device and do not need server-side access when the phone is offline.\n\n**Watch out.** On-device only and platform-split — you implement both HealthKit (iOS) and Health Connect (Android), and there is no first-party server-side or cross-platform access without additional plumbing.\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| Google Health API | Staying on Fitbit data via the official successor | Not a drop-in — new OAuth, new schema; the legacy API's November 2, 2026 turn-off date has passed |\n| Terra / Junction / Rook | Many devices; surviving the migration behind one schema | Recurring per-user cost; third party in the data path; some providers still need your own app |\n| Garmin / Oura / WHOOP | Standardizing on one alternative device | Approval gates, user caps, or paid membership; narrower install base |\n| HealthKit / Health Connect | On-device, mobile-first apps | On-device only; implement both platforms; no server-side access |\n\n## Which should you pick?\n\nThere is no single winner — it depends on what you are optimizing for:\n\n- **You mainly want to keep Fitbit's data with the least conceptual change** → the **Google Health API**. It is the first-party successor; you will still pay for a re-integration, but you keep direct access to the same data.\n- **You support (or plan to support) more than one wearable** → a **health-data aggregator** (Terra, Junction, or Rook). One integration covers many wearables (ask each how it now reaches Fitbit users; Terra moved them to Google Health), and you stop re-doing OAuth and schema work every time a provider changes its platform.\n- **You are happy to standardize on one device** → the **direct API for that device**. Garmin for detailed activity, Oura or WHOOP for recovery and sleep — accepting each one's access gate.\n- **You are a mobile-first app that can read data locally** → **HealthKit and Health Connect** on-device, adding a cloud source only if you need server-side data.\n\nIf you are specifically weighing Fitbit against Garmin as your single device, the [Fitbit API vs Garmin API comparison](/fitness-apis/fitbit-api-vs-garmin-api) breaks down data coverage and access friction side by side.\n\n## Is switching easy?\n\nHonestly, no — for any of these, moving off the legacy Fitbit Web API is a real re-integration, not a find-and-replace. Expect a new OAuth client and consent flow, a field re-mapping exercise as you translate the old schema into the new one, and — the part that hurts most — every existing user has to reconnect, since tokens do not carry over. Budget for the reconnection churn, not just the code.\n\nThe one place that gets meaningfully easier is coverage breadth: an aggregator lets you re-map fields once and reach Fitbit plus many other sources through a single normalized schema, so you are not repeating the exercise per provider or per future migration. It does not erase the user-reconnect step, but it caps the engineering to one integration.\n\nIf you decide the Google successor path is right and want to keep working directly with Fitbit data, the [Fitbit API integration guide](/integrate/fitbit-api) records the legacy OAuth flow and endpoints you are mapping from, and [the Fitbit Web API migration playbook](/migrate/fitbit-web-api-to-google-health) is the move itself. For the wider set of cloud device options behind one interface, see the [wearable data APIs](/fitness-apis/wearable-data-apis) overview.\n\n*Migration dates, access gates, and user caps above were checked against each vendor's pages on November 18, 2026 and keep changing — verify each provider's current terms against their live documentation before you commit.*",
    "faqs": [
      {
        "q": "Why is everyone looking for a Fitbit API alternative in 2026?",
        "a": "Because the legacy Fitbit Web API is gone. Google consolidated it into the Google Health API: Google's Google Health API page (re-read November 18, 2026) lists end of support on September 30, 2026 and a full turn-off on November 2, 2026, after which it no longer syncs data, and on November 18 the token endpoint answered 410 Gone. Existing access and refresh tokens do not transfer, so users must re-authenticate, and the endpoints, console, and schema change, which means real integration work."
      },
      {
        "q": "Is the Google Health API a drop-in replacement for the Fitbit Web API?",
        "a": "No. It is the first-party successor path, but Google's migration guide describes a new console for registering apps, Google OAuth 2.0 with every user re-consenting, new data types, a new endpoint schema and a new response format. Google says all Fitbit devices and Google Pixel watches, current and previous, collect data returned through the Google Health API, but budget for a re-integration rather than a version bump."
      },
      {
        "q": "Should I use an aggregator like Terra or Junction instead of migrating to Google?",
        "a": "An aggregator makes sense if you support many wearables or want to avoid re-doing OAuth and schema work on Google's timeline — Fitbit becomes one normalized source behind a single integration. The trade-offs are a recurring per-connected-user cost, a third party in your data path (check HIPAA/SOC 2 and a BAA), and that some providers still require your own developer app."
      },
      {
        "q": "Can I read Fitbit data on-device with HealthKit or Health Connect?",
        "a": "On Android, yes: the aggregator Sahha says Fitbit writes to Health Connect, so a mobile app can read that data locally with the user's permission. On iOS, no: the same page, read December 27, 2026, says Fitbit does not write to Apple Health. Either way it is on-device only and platform-split, with no first-party server-side access."
      },
      {
        "q": "Will I have to make users reconnect if I switch?",
        "a": "In almost all cases, yes. Tokens do not transfer from the legacy Fitbit Web API, so users re-authenticate regardless of which alternative you choose. An aggregator can reduce the engineering to one integration and one field re-mapping, but it does not remove the user-reconnect step. Plan for reconnection churn, not just code changes."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/fitbit-api-vs-garmin-api",
        "label": "Fitbit API vs Garmin API"
      },
      {
        "href": "/integrate/fitbit-api",
        "label": "How to integrate the Fitbit API"
      },
      {
        "href": "/alternatives/garmin-api-alternatives",
        "label": "Garmin API alternatives"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We track wearable API migrations like Fitbit-to-Google Health every week — the shifting dates, the token gotchas, and what actually breaks — subscribe and switch on your terms, not by surprise."
    },
    "sources": [
      { "url": "https://developers.google.com/health/about", "checked": "2026-11-18", "note": "Timeline and turn-off; over 100 legacy endpoints consolidated; Fitbit and Pixel devices; last updated October 30, 2026" },
      { "url": "https://developers.google.com/health/migration", "checked": "2026-11-18", "note": "New console, OAuth, data types, schema, response format; tokens cannot be transferred; account linking" },
      { "url": "https://developers.google.com/health/release-notes", "checked": "2026-11-18", "note": "\"the next generation of the Fitbit Web API\"" },
      { "url": "https://developers.google.com/health/setup", "checked": "2026-11-18", "note": "100-user cap until a third-party security review" },
      { "url": "https://developer.android.com/health-and-fitness/health-connect/migration/fit", "checked": "2026-11-18", "note": "Recommended path for Fitbit Web API integrations" },
      { "url": "https://support.google.com/googlehealth/answer/14236613", "checked": "2026-11-18", "note": "Fitbit connections retired on October 30, 2026" },
      { "url": "https://api.fitbit.com/oauth2/token", "checked": "2026-11-18", "note": "Answers HTTP 410 (via source-snapshot)" },
      { "url": "https://docs.tryterra.co/unified-api/supported-integrations", "checked": "2026-11-18", "note": "\"Fitbit is retired\"; move users to GOOGLE_HEALTH (via source-snapshot)" },
      { "url": "https://sahha.ai/integrations/google-health/", "checked": "2026-12-27", "note": "Fitbit writes to Health Connect on Android, not to Apple Health" },
      { "url": "https://developer.garmin.com/gc-developer-program/enterprise/program-faq/", "checked": "2026-11-18", "note": "Approval; Starter and Enterprise Access (via source-snapshot)" },
      { "url": "https://cloud.ouraring.com/docs/", "checked": "2026-11-18", "note": "Ten-user limit until approval (via source-snapshot)" },
      { "url": "https://developer.whoop.com/docs/developing/app-approval/", "checked": "2026-11-18", "note": "Sandbox tier of 10 members (via source-snapshot)" },
      { "url": "https://developer.whoop.com/docs/developing/overview/", "checked": "2026-11-18", "note": "WHOOP membership required (via source-snapshot)" }
    ]
  },
  {
    "slug": "google-fit-api-alternatives",
    "primaryQuery": "Google Fit API alternatives",
    "h1": "Google Fit API Alternatives (It's Deprecated) (2026)",
    "metaTitle": "Google Fit API Alternatives (Deprecated) 2026",
    "metaDescription": "Google Fit's APIs are being deprecated, with no drop-in replacement. Alternatives by use-case: Health Connect, Google Health API, HealthKit, aggregators.",
    "updated": "2026-07-09",
    "answer": "Google is winding down Google Fit's REST and Android APIs (no new signups since 1 May 2024; Google's Fit migration guide, last updated December 18, 2026, promises advance notice of their deprecation and names no end date), and there is no drop-in 1:1 replacement, so migrating is a re-architecture. Pick by how you used Fit: for Android on-device data move to Google Health Connect; for cloud/account data you fetched server-side, use the Google Health API, which Google recommends for cloud-based integrations; for the Fit API on Wear OS, use Health Services; for the iOS side of a cross-platform app use Apple HealthKit; and if you support many devices, use an aggregator (Terra, Junction, or Rook) to migrate once behind one schema.",
    "body": "If you built on the Google Fit REST or Android APIs, you are here because the platform is going away, not because you want to switch. Google stopped accepting new developer signups for the Google Fit APIs on **1 May 2024**, and [Google's Fit migration guide](https://developer.android.com/health-and-fitness/health-connect/migration/fit) (last updated December 18, 2026) says \"we'll give you advance notice of when we'll deprecate the Google Fit APIs (including the REST API).\" It names no end date; until December 2026 it said support would end with 2026. The hard part: there is **no drop-in, 1:1 replacement**. Google Fit stored data in the cloud and served it over REST; the successor Google recommends for step tracking and mobile-first apps — **Health Connect** — is an *on-device* store, not a cloud API, and cloud-based integrations go to the separate **Google Health API** instead. So this is a re-architecture, not a library swap, and your right answer depends on how you were using Fit.\n\nThe short version: for Android on-device data, move to **Google Health Connect**; for cloud/account data you used to fetch server-side, move to the **Google Health API**; for the Fit API on Wear OS, move to **Health Services**; for the iOS side of a cross-platform app, use **Apple HealthKit**; and if you support many devices or want one integration to ride out this migration, use an **aggregator** (Terra, Junction, or Rook).\n\n## Why teams look for a Google Fit alternative\n\nThere is really one trigger here, and it is forced: **Google is winding Google Fit's APIs down.** To be fair, Fit did a genuinely useful job for years — a single cloud REST endpoint that returned steps, activity, and aggregated fitness data across Android devices, without you touching each OEM's SDK. Nothing about it was broken. It is simply being wound down.\n\nWhat makes the migration non-trivial:\n\n- **No new signups since 1 May 2024** — if you do not already have a Fit project, you cannot start one.\n- **No end date is published.** Google's guide dropped its earlier end-of-2026 support date in December 2026 and promises advance notice instead. It recommends that you start migrating now, so do not plan around a shutdown day that has not been published.\n- **No 1:1 REST replacement.** Fit was a cloud service; Health Connect is an on-device data layer. The shapes are different, so the data path, permission model, and where-the-data-lives all change.\n- **Data does not transfer automatically.** Existing Google Fit history does not silently migrate into Health Connect; plan for a re-consent and re-sync of your users.\n\nThat last point is the one that surprises teams: you are not just changing an SDK, you are changing the *architecture* of how health data reaches your app. (For the specifics of the deprecation timeline and the migration decision, see [Google Fit API deprecated: what to use](/fix/google-fit-api-deprecated).)\n\n## The alternatives\n\nEach option below covers a different slice of what Fit used to do. Most teams end up using more than one.\n\n### Google Health Connect — the Android on-device successor\n\nHealth Connect is the path Google's migration guide recommends for step tracking and mobile-first Android apps. It is an on-device store that other apps read and write under an OS-granted permission, similar to Apple HealthKit on iOS. If your Fit usage was \"read the user's steps, workouts, and activity on their Android phone,\" this is the closest thing to a home. Trade-off: it is **on-device and Android-only** — there is no server endpoint, so if your backend needs the data you upload it yourself, and it does nothing for iOS or web. Start with the [Health Connect API integration guide](/integrate/google-health-connect).\n\n### Google Health API / Fitbit path — the cloud successor\n\nIf you leaned on Fit's *cloud* model — fetching a user's account data server-side, without their phone being present — Google's migration guide recommends its newer **Google Health API** for cloud-based integrations and lists it, as available, for the Fit History and Session APIs (it is also the listed path for Fitbit Web API integrations). Best for teams that need always-on, server-to-server access to account-level data. Trade-off: it is a **different API with its own console, schema, and OAuth**, so you are signing up for a re-integration, not a drop-in.\n\n### Apple HealthKit — the iOS counterpart\n\nIf you are cross-platform, Fit only ever covered Android; the iOS equivalent is Apple HealthKit, and Google's own guidance points iOS use cases there. Best for the iPhone side of an app that will use Health Connect on Android. Trade-off: **iOS-only and on-device**, so you now maintain *two* platform stores instead of one cloud API. See [HealthKit vs Health Connect](/fitness-apis/apple-healthkit-vs-google-health-connect) for how the pair lines up.\n\n### Terra / Junction / Rook — one aggregator across everything\n\nAn aggregator is a single integration that fronts Health Connect, HealthKit, and cloud wearable APIs (Garmin, Oura, Whoop, Strava, and more) behind one normalized schema. Best for teams that support many devices or platforms and would rather not stitch Health Connect + HealthKit + cloud APIs together by hand — especially attractive because it insulates you from *this* migration and the next one. Trade-off: a **recurring vendor fee and a third party in your data path** (raising HIPAA/BAA questions to verify per vendor). Junction is the product formerly known as Vital.\n\n### Comparison\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| Google Health Connect | Android on-device steps/activity/workouts | Android-only, on-device — no server endpoint; iOS not covered |\n| Google Health API | Cloud, server-side account data (Fit History and Session APIs) | New API, console, and OAuth; a re-integration, not a drop-in |\n| Apple HealthKit | The iOS side of a cross-platform app | iOS-only, on-device; now you maintain two platform stores |\n| Terra / Junction / Rook | Many devices/platforms behind one schema | Recurring fee; third party in the data path (HIPAA/BAA to verify) |\n\n## Which should you pick?\n\nThere is no single winner — pick by what your Fit integration actually did:\n\n- **You read on-device Android fitness data** (steps, activity, workouts on the phone) → **Health Connect**. It is the direct successor and the lowest-friction path for Android-native apps.\n- **You fetched cloud/account data server-side** → the **Google Health API**, Google's recommended path for cloud-based integrations, accepting that it is a new API with its own OAuth.\n- **You used the Fit API on Wear OS** → **Health Services**, the path Google's guide lists for Wear.\n- **You used the Fit Goals API** → there is no successor API: the guide says \"No replacement API available\" on both phone and Wear, so goal tracking moves into your own app logic.\n- **You are cross-platform (iOS + Android)** → **Health Connect on Android and HealthKit on iOS**, together — that is the standard on-device pairing.\n- **You support many devices, or want to migrate once and not again** → an **aggregator** (Terra, Junction, or Rook), so Fit's wind-down and future first-party changes sit behind a stable interface. Compare options in [health-data aggregator APIs](/fitness-apis/health-data-aggregator-apis).\n\n## Is switching easy?\n\nHonestly, no — this is a real re-integration, more so than a typical vendor swap, because the *architecture* changes. Cloud REST (Fit) to on-device store (Health Connect) means a new permission model, a new schema to re-map your fields onto, and a **user re-consent and re-sync** — Fit history does not carry over automatically. If you go the cloud route instead, you are onto a new API with its own OAuth and console. In every direction, plan for field re-mapping and asking users to reconnect.\n\nThe one path that collapses this work is an **aggregator**: it covers Health Connect, HealthKit, and cloud wearables through a single integration and normalized schema, so you re-map fields once and let the vendor absorb provider-side churn. That is the trade of a recurring fee against not re-engineering every time a platform like Fit is retired. If you are weighing it, the [wearable data APIs](/fitness-apis/wearable-data-apis) overview lays out the direct-versus-aggregator decision.\n\n*This is general product and engineering information, not medical or legal advice; verify current deprecation dates and API availability against Google's official docs before you plan a migration.*",
    "faqs": [
      {
        "q": "Is the Google Fit API being shut down?",
        "a": "Yes, but no end date is published. Google stopped accepting new developer signups for the Google Fit REST and Android APIs on 1 May 2024, and its Fit migration guide (last updated December 18, 2026) says it will give advance notice of when it deprecates them. Until December 2026 the guide said they would be supported until the end of 2026; it no longer does. Google recommends that you start migrating now to the Google Health API or Health Connect. No new projects can be created."
      },
      {
        "q": "What is the direct replacement for the Google Fit API?",
        "a": "There is no drop-in 1:1 replacement. Google's Fit migration guide maps each use to a different successor: Health Connect for step tracking and mobile-first apps (an on-device data store rather than a cloud REST API), the Google Health API for cloud-based integrations such as the Fit History and Session APIs, and Health Services for the Fit API on Wear OS. The Fit Goals API has no replacement API at all. Which one fits depends on whether you read on-device data or fetched account data from the cloud."
      },
      {
        "q": "Is Health Connect the same as Google Fit?",
        "a": "No. Google Fit was a cloud service that served data over REST; Health Connect is an on-device store on the Android phone that apps read and write under an OS permission, similar to Apple HealthKit on iOS. Because it is on-device and Android-only, there is no server endpoint to query, and existing Google Fit history does not transfer into Health Connect automatically."
      },
      {
        "q": "How do I handle cross-platform (iOS and Android) after Google Fit?",
        "a": "Google Fit only ever covered Android. The standard cross-platform pattern is to use Health Connect on Android and Apple HealthKit on iOS, implementing both on-device stores. If maintaining two platform stores plus any cloud wearables is too much, an aggregator such as Terra, Junction, or Rook fronts all of them behind one normalized API for a recurring fee."
      },
      {
        "q": "Will my Google Fit data migrate automatically?",
        "a": "No. Existing Google Fit data does not silently move into Health Connect or any other successor. Plan for a user re-consent and a re-sync, plus re-mapping your fields onto the new schema. This is one reason the switch is a real re-integration rather than a simple library swap."
      }
    ],
    "related": [
      {
        "href": "/fix/google-fit-api-deprecated",
        "label": "Google Fit API deprecated: what to use"
      },
      {
        "href": "/integrate/google-health-connect",
        "label": "How to integrate Google Health Connect"
      },
      {
        "href": "/fitness-apis/apple-healthkit-vs-google-health-connect",
        "label": "HealthKit vs Health Connect"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "Migrating off Google Fit and weighing Health Connect, the Google Health API, and aggregators? Get our plain-English fitness and health API breakdowns in your inbox."
    }
  },
  {
    "slug": "garmin-api-alternatives",
    "primaryQuery": "Garmin API alternatives",
    "h1": "Garmin API Alternatives for Private Use and Production (2026)",
    "metaTitle": "Garmin API Alternatives for Private Use and Production",
    "metaDescription": "No Garmin approval? For your own data, Garmin's own Personal API; for an app serving users: Terra, Strava, Fitbit, on-device and more.",
    "updated": "2026-07-09",
    "answer": "If your own Garmin data is all you need, Garmin's Personal API now gives you a key without an application. If you are building for other users and can't get into Garmin's approval-gated developer program, the practical alternatives are an aggregator that may broker Garmin if you bring your own credentials (Terra), a different accessible wearable (Fitbit, Oura, WHOOP), Strava for activities and GPS, and on-device HealthKit or Health Connect, which can surface Garmin data a user has already synced to their phone. Pick an aggregator to remove the single-vendor gate, Strava if you mainly need runs and rides, Fitbit for broad consumer reach, or on-device APIs if your app lives on the phone and the user already syncs Garmin there.",
    "body": "Garmin builds a deep first-party health and activity dataset, and its devices are well regarded for GPS and multi-sport tracking. The reason you are reading an alternatives page is almost never the data quality. It is access. (For what this site has verified about Garmin access in one place, see the [Garmin API overview](/apis/garmin).)\n\n## Just want your own Garmin data? Personal and private projects\n\nUntil October 2026 Garmin's developer program FAQ said the program was only for business use, which is why a personal dashboard or a script over your own runs could not get in. That has changed. Garmin's developer site now has a Personal section, and its FAQ says the Garmin Connect Personal API \"is available for personal use\" and is \"not intended for commercial applications serving multiple end users\". The routes, none of which needs developer-program approval:\n\n- **Garmin's Personal API.** You create a key on Garmin Connect Web and exchange it for an access token; [Garmin API for personal use](/fix/garmin-api-personal-use) walks through the steps and what we could not verify about it. It is the official route, so start here.\n- **An unofficial client for your own account.** [garminconnect](/libraries/garminconnect), a Python package, signs in to Garmin Connect's web services with your own username and password. Its README calls it \"an unofficial client for Garmin's web services; it does not pair with the Garmin Connect phone app or connect directly to a watch\", and says authentication \"uses the same mobile SSO flow as the official Garmin Connect mobile apps\"; it stores tokens in a local file (treat it like a password). Unofficial means nothing guarantees it keeps working: garth, the library it used to rely on, was deprecated after Garmin changed its auth flow. Our [Garmin approval page](/fix/garmin-api-approval) also records that Garmin blocks third-party clients and that using them breaks its terms of service, so read Garmin's terms before relying on one even for your own account, and never build a product for other people on it. [garminconnect vs garth](/libraries/compare/garminconnect-vs-garth) sets out garth's deprecation and the one fresh login the move to garminconnect needs.\n- **Your phone's health store.** If your watch syncs to your phone, the data often lands in Apple Health or Health Connect, where an app you write can read it on-device (details in the list below).\n- **Code on the watch itself.** Connect IQ apps run on the device rather than reading Garmin's cloud; [Connect IQ vs the Health and Activity APIs](/fitness-apis/garmin-connect-iq-vs-health-api) explains where that route fits.\n\nIf you are building a product for other people, skip to the alternatives below: those are the routes that hold up in production.\n\n## Why teams look for a Garmin API alternative\n\nFor an app that reads other people's data, Garmin's Health and Activity APIs are reachable only through the Garmin Connect Developer Program. Garmin reorganized it in October 2026: read on October 22, its FAQ describes Starter Access and Enterprise Access, says that once your request is approved you get the Garmin Developer Portal, and no longer states a review time or any fee; its overview says Enterprise \"commercial terms are tailored based on business and technical requirements\". Earlier versions of this page repeated community reports that new sign-ups were on hold; Garmin's own pages never said that. If you cannot get approved, the API's depth does not help you.\n\nThis is an access gate, not a knock on the product. A partner-review model often reflects stricter handling of user health data, and approved teams get a genuinely rich push-based feed. But if the gate is what is blocking you, these are the routes around it. (If you have not yet exhausted the direct path, our note on the [Garmin API approval gate](/fix/garmin-api-approval) covers what to try before switching.)\n\n## The alternatives\n\n**Terra (aggregator).** A health-data aggregator that normalizes many providers behind one schema and may reach Garmin data through its own integration access — though some flows are bring-your-own-credentials, so confirm current Garmin brokering terms (verify). Best for: removing the single-vendor gate and getting Garmin-where-available plus fallbacks behind one integration. Trade-off: you add a middle-layer dependency and cost, and Garmin coverage still depends on Garmin's partner terms.\n\n**Strava.** Activity- and social-focused, and many Garmin users auto-sync their activities into Strava. Best for: runs, rides, and other workouts with GPS when that is the data you actually need. Trade-off: health metrics like sleep, HRV, and recovery are not there, and Strava has its own limits (one webhook subscription per app, published rate limits).\n\n**Fitbit / Google Health API.** A broad consumer install base without Garmin's approval gate. Best for: mainstream reach and intraday heart-rate and sleep data. Trade-off: Google's Google Health API page (read October 31, 2026) lists end of support for the legacy Fitbit Web API on September 30, 2026 and a full turn-off on November 2, 2026, and says every integration must move to the Google Health API as soon as possible. See [Fitbit API deprecation status](/fitbit-api-shutdown), and plan for user re-consent and new OAuth.\n\n**Oura / WHOOP.** Recovery-, sleep-, and readiness-centric devices if a different wearable is acceptable to your users. Best for: HRV and recovery use cases. Trade-off: each is single-vendor with its own approval step (Oura limits a new app to 10 users until it approves the app; WHOOP starts new apps at 10 members and raises the cap one reviewed tier at a time), and WHOOP requires a paid membership.\n\n**HealthKit / Health Connect (on-device).** If a user has synced their Garmin to their phone, the Garmin data often lands in Apple Health (iOS) or Health Connect (Android), where your app can read it locally — no Garmin developer approval required. Best for: mobile apps where the phone is online and the user already syncs Garmin. Trade-off: it is on-device and per-platform (you implement both), depends on the user's own sync being set up, and gives you no server-side access on its own.\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| Terra (aggregator) | Removing the single-vendor gate; Garmin-where-available plus fallbacks | Garmin flows may be bring-your-own-credentials; confirm brokering terms (verify) |\n| Strava | Activities, runs, rides, GPS | No sleep/HRV/recovery; one webhook per app; rate limits |\n| Fitbit / Google Health API | Broad consumer reach, intraday HR and sleep | Legacy Web API unsupported since Sept 30, 2026, off Nov 2, 2026; re-consent |\n| Oura / WHOOP | Recovery, sleep, HRV; different device acceptable | Single-vendor; 10 users (Oura) or 10 members (WHOOP's first tier) until reviewed; WHOOP needs paid membership |\n| HealthKit / Health Connect | On-device apps; user already syncs Garmin to phone | On-device only, per-platform, depends on the user's own sync |\n\n## Which should you pick?\n\nMatch the route to your use-case rather than looking for one winner:\n\n- **You want Garmin data specifically and the gate is the only blocker** → try an aggregator like Terra, which may broker Garmin so you skip your own partner approval; verify its current Garmin terms and whether it is bring-your-own-credentials.\n- **You mainly need activities, runs, rides, and GPS** → Strava is the lightest path, since Garmin activities already flow there — just accept it is thin on sleep and recovery.\n- **You need broad consumer reach or intraday HR and sleep, and Garmin is not essential** → Fitbit via the Google Health API, planning for the migration.\n- **Your use-case is recovery and readiness** → Oura or WHOOP, if asking users to wear a different device is acceptable.\n- **Your app runs on the phone and users already sync Garmin there** → read it on-device through HealthKit or Health Connect and skip the developer gate entirely.\n\nIf you are weighing another sports-watch or cycling brand instead, [Suunto API alternatives](/alternatives/suunto-api-alternatives), [COROS API alternatives](/alternatives/coros-api-alternatives) and [Wahoo API alternatives](/alternatives/wahoo-api-alternatives) set out their routes. For the head-to-head data-depth comparison behind these picks, see [Fitbit API vs Garmin API](/fitness-apis/fitbit-api-vs-garmin-api), and for the full category see our [fitness API comparison](/fitness-apis).\n\n## Is switching easy?\n\nUsually it is a real re-integration, not a config change. Moving off Garmin means new OAuth flows, re-mapping fields to a different provider's schema, and — for anything user-facing — asking your users to reconnect their accounts. Strava, Fitbit, Oura, and WHOOP each have their own consent model and data shape, and on-device HealthKit and Health Connect are a different architecture again.\n\nThe one place you re-integrate once instead of per-vendor is an aggregator: a single normalized schema covers many sources, so Garmin-where-available plus fallbacks sit behind one interface. If you go that way, our [Terra integration guide](/integrate/terra-api) walks through the connection, and you should still confirm each aggregator's current Garmin brokering terms before you commit (verify).",
    "faqs": [
      {
        "q": "Why can't I get access to the Garmin API?",
        "a": "For other people's data, Garmin's Health and Activity APIs are reachable only through the Garmin Connect Developer Program, which starts with a request Garmin has to approve; since October 2026 it comes as Starter and Enterprise Access, and Garmin's pages no longer state a review time. For your own data, Garmin's Personal API needs no application. Check the program overview before planning around a date."
      },
      {
        "q": "Can I get Garmin data through an aggregator like Terra?",
        "a": "Possibly. Aggregators such as Terra normalize many providers behind one schema and may reach Garmin through their own integration access, which can let you skip your own partner approval. As of 2026 some flows are reportedly bring-your-own-credentials (verify), and Garmin coverage still depends on Garmin's partner terms. Confirm each aggregator's current Garmin brokering terms before you commit."
      },
      {
        "q": "Can I get Garmin data from HealthKit or Health Connect?",
        "a": "Often, yes. If a user has synced their Garmin device to their phone, the data usually lands in Apple Health on iOS or Health Connect on Android, where your app can read it on-device without Garmin developer approval. The catch is that it is on-device and per-platform, gives no server-side access on its own, and depends on the user having that sync set up."
      },
      {
        "q": "Is Strava a good substitute for the Garmin API?",
        "a": "For activities, often yes. Many Garmin users auto-sync their workouts into Strava, so runs, rides, and GPS are reachable there. But Strava is activity- and social-focused, so device health metrics like sleep, HRV, and recovery are not available, and it has its own limits such as one webhook subscription per app and published rate limits."
      },
      {
        "q": "How do I get my own Garmin data for a personal project?",
        "a": "Since October 2026, through Garmin's own Personal API: Garmin's FAQ says it is available for personal use, and you create the key yourself on Garmin Connect Web. Before that, people commonly used an unofficial client such as garminconnect, a Python package that signs in to Garmin Connect's web services with your own credentials; its README calls it unofficial and says it does not pair with the phone app or connect to a watch. It can break when Garmin changes its sign-in flow, as happened to the older garth library, and this site's Garmin approval page notes that Garmin blocks third-party clients and that they break its terms. If your watch syncs to your phone, reading Apple Health or Health Connect on-device is the no-approval path that stays within the platforms' rules."
      }
    ],
    "related": [
      {
        "href": "/fix/garmin-api-personal-use",
        "label": "Garmin API for personal use"
      },
      {
        "href": "/fix/garmin-api-approval",
        "label": "Fix: Garmin API access & approval"
      },
      {
        "href": "/fitness-apis/fitbit-api-vs-garmin-api",
        "label": "Fitbit API vs Garmin API"
      },
      {
        "href": "/alternatives/fitbit-api-alternatives",
        "label": "Fitbit API alternatives"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We break down a fitness or wearable API every week — the approval gates, aggregator brokering terms, and migration gotchas included, so subscribe and skip the surprises."
    }
  },
  {
    "slug": "strava-api-alternatives",
    "primaryQuery": "Strava API alternatives",
    "h1": "The Best Strava API Alternatives (2026)",
    "metaTitle": "The Best Strava API Alternatives (2026): 6 Compared",
    "metaDescription": "Strava is great for activities and social, thin on health metrics. Compare Garmin, Fitbit, Terra/Junction, HealthKit and Health Connect by use case.",
    "updated": "2026-07-09",
    "answer": "The main Strava API alternatives are Garmin and Fitbit for device-level health metrics like sleep and heart rate, aggregators such as Terra, Junction (formerly Vital), and Rook to normalize many devices behind one schema, and Apple HealthKit or Google Health Connect for on-device workouts. Pick by the gap you're filling: a device API when you need health metrics Strava lacks, an aggregator when you need workouts and many devices behind one interface, and an on-device store when the workout already lives on the user's phone. Strava itself stays the best fit for activities, segments, and social.",
    "body": "If you're integrated with the Strava API and hitting its edges — no sleep, HRV, or recovery data; published rate limits; effectively one webhook subscription per application — you're probably weighing what else to pull in. The short answer: **Garmin** and **Fitbit** for device-level health metrics, an aggregator like **Terra**, **Junction (formerly Vital)**, or **Rook** to normalize Strava alongside many devices at once, and **Apple HealthKit** or **Google Health Connect** for on-device workouts captured by the phone or watch. Pick by what you're missing: reach for a device API when you need health metrics, an aggregator when you need many sources behind one schema, and an on-device store when the workout already lives on the user's device.\n\nThis is not a knock on Strava. It's the best place in the ecosystem for runs, rides, segments, kudos, and the social graph around activities — if that's your product, stay. This page is about the cases where builders need something Strava was never designed to give. For what this site has verified about Strava access in one place, see the [Strava API overview](/apis/strava).\n\n## Why teams look for a Strava API alternative\n\nStrava is **activity- and social-focused**, not a full health-metrics platform. A few concrete things push teams to look elsewhere:\n\n- **It's thin on health metrics.** Strava models activities — runs, rides, swims — not sleep stages, HRV, resting heart rate, or recovery/readiness scores. If your app needs those, they aren't there to fetch.\n- **Rate limits.** The API has published rate limits, so high-volume or many-athlete workloads can bump into ceilings you have to design around.\n- **One webhook subscription per application.** Strava's push model is effectively one subscription per app, which constrains how you fan out real-time updates.\n- **Athlete-permission model.** Access is per-user OAuth (each athlete authorizes your app), so you only ever see data for athletes who have connected — fine for a social product, limiting if you wanted broader device coverage.\n- **Access tiers and a subscription.** Strava's getting-started guide makes a Strava subscription a prerequisite for creating an app, and every new app starts in single-player mode, where only your own account can connect. Its API Policy, effective June 1, 2026, keeps Standard Tier apps subject to subscription requirements and admits apps to its Extended Access Tier, generally for 10,000 users or more, case by case.\n\nNone of these make Strava a poor choice. They're the reasons a team building around **device health data** or **higher volume** starts looking at other sources — often *in addition to* Strava, not instead of it.\n\n## The alternatives\n\n### Garmin and Fitbit — device-level health data\n\n**What they are:** first-party wearable APIs that expose device metrics — sleep, heart rate, steps, and (for Garmin) rich activity detail — beyond what a social activity feed carries.\n\n**Best for:** teams that need the health metrics Strava doesn't model, especially when many of your users already wear one of these devices.\n\n**Watch out:** Garmin's Connect Developer Program needs Garmin's approval, its pages no longer state how long a review takes, and some features, enhanced beat-to-beat interval and ping/pull delivery among them, are marked as supported with Enterprise Access only, so access can be a real gate. Fitbit's legacy Web API is being consolidated into the new Google Health API, and Google lists the legacy API's turn-off for November 2, 2026. Google's Health API migration guide says existing tokens cannot be transferred, so every user re-consents. See the [Fitbit API vs Garmin API comparison](/fitness-apis/fitbit-api-vs-garmin-api) for how they differ.\n\n### Terra, Junction (formerly Vital), and Rook — aggregate many devices at once\n\n**What they are:** aggregators that normalize hundreds of providers — Garmin, Apple Health, Health Connect, Oura, Whoop, Strava itself, Polar, Withings, and more — behind one schema and one webhook.\n\n**Best for:** getting **workouts and health metrics together**, or supporting many athletes and devices behind a consistent interface without wiring each provider yourself. An aggregator also lifts the per-app webhook and rate-limit friction onto the vendor's infrastructure.\n\n**Watch out:** it's a recurring cost and a third party in your data path (worth checking HIPAA/BAA terms per vendor). Some aggregators broker Garmin on bring-your-own-credentials terms (*verify current terms*). Strava's API Policy, effective June 1, 2026, prohibits pass-through proxies and aggregators that re-expose its API, so confirm an aggregator still offers a Strava connection before you count on one. To wire one up, the [Terra integration guide](/integrate/terra-api) is the starting point, and [health-data aggregator APIs](/fitness-apis/health-data-aggregator-apis) covers the category.\n\n### Apple HealthKit and Google Health Connect — on-device workouts\n\n**What they are:** the OS-level health stores on iOS and Android. The phone or watch captures the workout, and your app reads it locally under an OS permission — no cloud API, no per-app rate limit.\n\n**Best for:** on-device workout data captured by the user's own device, without Strava's app-level webhook and rate ceilings.\n\n**Watch out:** each is platform-locked (HealthKit is iOS-only, Health Connect is Android-only), so a cross-platform app implements both, and access is device-bound with no server-side endpoint. See [wearable data APIs](/fitness-apis/wearable-data-apis) for how the on-device stores sit alongside cloud device APIs.\n\n### Comparison table\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| Garmin | Rich device + activity metrics | Approval required; some features are Enterprise-only |\n| Fitbit | Broad consumer install base, device health data | Legacy Web API consolidating into Google Health API; turn-off Nov 2, 2026 |\n| Terra / Junction / Rook | Many devices + workouts behind one schema | Recurring cost; third party in the data path; Garmin brokering terms vary (*verify*) |\n| Apple HealthKit | On-device iOS workouts | iOS-only; device-bound; no server endpoint |\n| Google Health Connect | On-device Android workouts | Android-only; device-bound; no server endpoint |\n| Oura / Whoop | Recovery/readiness signals Strava lacks | Single-vendor; user must own the device (and, for Whoop, a paid membership) |\n\n## Which should you pick?\n\nThere isn't one winner — it depends on the gap you're filling:\n\n- **You need sleep, HRV, or recovery data →** a device API (Garmin, Fitbit) or a recovery-focused wearable (Oura, Whoop). Strava simply doesn't carry these.\n- **You need workouts *and* health metrics across many devices →** an aggregator (Terra, Junction, Rook). One integration covers Strava plus the device sources.\n- **The workout already lives on the user's phone →** HealthKit (iOS) or Health Connect (Android) reads it on-device, with no cloud rate limit.\n- **You're building a social/segment/activity product and just hit rate limits →** you may not need to leave Strava at all. Tune your polling and webhook use first; it's still the strongest fit for that job.\n\n## Is switching easy?\n\nBe honest with yourself: adding or moving to a new source is usually a **real re-integration**, not a config change. Expect a new OAuth flow (or an OS permission model for the on-device stores), a fresh field mapping because every provider's schema differs from Strava's, and — for existing users — a reconnect prompt to authorize the new source.\n\nThe one place that gets easier is an **aggregator**: instead of integrating Garmin, Fitbit, Oura, and Health Connect one at a time, you integrate the aggregator once and it fronts all of them (Strava included) behind a single schema and webhook. That's the trade — a recurring fee and a middle layer in exchange for not maintaining N connections yourself.\n\nIf you're staying on Strava for the social and activity side and adding a source alongside it, the [Strava API integration guide](/integrate/strava-api) covers the direct path, and [wearable data APIs](/fitness-apis/wearable-data-apis) lays out how the device options compare.\n\n*This is general product and engineering information. Third-party access terms, rate limits, and migration timelines change — verify against each provider's current docs before you build.*",
    "faqs": [
      {
        "q": "Why would I need an alternative to the Strava API?",
        "a": "Strava is activity- and social-focused, so it models runs, rides, and segments but not full health metrics like sleep stages, HRV, resting heart rate, or recovery scores. It also has published rate limits, effectively one webhook subscription per application, an athlete-permission (per-user OAuth) model, and a subscription prerequisite for creating an app, which then starts in single-player mode. Teams that need device health data or higher volume usually add another source alongside Strava rather than replacing it."
      },
      {
        "q": "What is the best Strava API alternative for health metrics like sleep and HRV?",
        "a": "Device-level wearable APIs. Garmin and Fitbit expose sleep, heart rate, and steps that Strava does not carry, and Oura or Whoop add recovery and readiness signals. Note that Garmin's program needs Garmin's approval, and Fitbit's legacy Web API is consolidating into the Google Health API, so verify current access terms before committing."
      },
      {
        "q": "Should I use an aggregator instead of Strava?",
        "a": "Use an aggregator like Terra, Junction (formerly Vital), or Rook when you want Strava's activities plus device health metrics across many providers behind a single schema and webhook. It also lifts the per-app rate-limit and webhook friction onto the vendor. The trade-off is a recurring cost and a third party in your data path, so check HIPAA and BAA terms per vendor."
      },
      {
        "q": "Can I get workout data without the Strava API at all?",
        "a": "Yes. If the workout is captured on the user's phone or watch, Apple HealthKit on iOS and Google Health Connect on Android let your app read it on-device under an OS permission, with no cloud rate limit. The trade-off is that each is platform-locked and device-bound, so a cross-platform app implements both and has no server-side endpoint to query."
      },
      {
        "q": "What is Strava's API actually best at?",
        "a": "Activities and the social layer around them: runs, rides, swims, segments, leaderboards, kudos, and the athlete graph. If your product is built on that, Strava remains the strongest fit and you may just need to tune polling and webhook use rather than switch. It is the missing health metrics and volume ceilings that push teams to add other sources."
      }
    ],
    "related": [
      {
        "href": "/integrate/strava-api",
        "label": "How to integrate the Strava API"
      },
      {
        "href": "/fitness-apis/wearable-data-apis",
        "label": "Best wearable data APIs"
      },
      {
        "href": "/alternatives/fitbit-api-alternatives",
        "label": "Fitbit API alternatives"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "Figuring out which fitness and health data sources to combine with Strava? Get our plain-English API breakdowns in your inbox."
    }
  },
  {
    "slug": "oura-api-alternatives",
    "primaryQuery": "Oura API alternatives",
    "h1": "The Best Oura API Alternatives (2026)",
    "metaTitle": "Oura API Alternatives (2026): Top Picks Compared",
    "metaDescription": "The top Oura API alternatives for developers: WHOOP, the Terra and Junction aggregators, and Fitbit or Garmin. Compared by use-case, with the trade-offs.",
    "updated": "2026-11-18",
    "answer": "The top Oura API alternatives are WHOOP (the closest recovery-and-readiness peer), the aggregators Terra and Junction (formerly Vital), which cover Oura plus many other wearables through one integration, and Fitbit or Garmin for a broader install base. Pick by use-case: WHOOP to stay in the sleep-and-readiness niche, an aggregator to cover many devices at once, or Fitbit/Garmin to reach more users. Oura itself is still excellent at sleep and readiness quality, so teams switch mainly when they need a broader user base or multi-device coverage that a single ring vendor cannot provide.",
    "body": "For the full landscape of device and platform options, see the [wearable data APIs comparison](/fitness-apis/wearable-data-apis). If you decide to stay with Oura, the [Oura API integration guide](/integrate/oura-api) covers the OAuth setup and endpoints, and the [Oura API overview](/apis/oura) collects what this site has verified about Oura access in one place. If you work in Python, [oura-ring vs oura](/libraries/compare/oura-ring-vs-oura-python) compares the two third-party clients for the Oura API.\n\n## Why teams look for an Oura API alternative\n\nNothing here is a defect — these are structural facts about how the Oura developer platform works, and they push some teams to look wider:\n\n- **It is single-vendor.** Every user has to own an Oura ring before your app can read anything, and Oura's API returns 403 when a user's Oura subscription has expired. If your audience is broad or you cannot assume everyone owns the same device, that is a hard coverage ceiling.\n- **The 10-user cap until approval.** Oura's API documentation limits an application to **10 users** before requiring approval from Oura, with no limit once approved. That is fine for a prototype but means a real launch depends on clearing Oura's review first.\n- **OAuth2 only.** Personal Access Tokens have been deprecated in favor of `OAuth2`, so quick single-user token flows are no longer the path; plan for a full per-user consent flow.\n\nNone of this makes Oura a poor choice. Where Oura genuinely shines is sleep-stage and readiness quality — if that specific signal is your product, Oura is often the right pick and the alternatives below are worse, not better, at it. Teams look elsewhere mainly when they need a **broader user base** or **multi-device coverage** that a single ring vendor cannot give them.\n\n## The alternatives\n\n**WHOOP** — the nearest peer in the same recovery, readiness, and sleep niche, delivered via a strap instead of a ring. Best for keeping the same product concept while reaching a different device base. The trade-off: it carries its own single-vendor constraints — a required **paid WHOOP membership** and member tiers that start a new app at 10 members and rise only through WHOOP's reviews — so you are swapping one gated single vendor for another, not escaping the pattern.\n\n**Terra** — an aggregator that normalizes Oura and many other sources behind one schema. Its supported-integrations page, read November 18, 2026, lists 81 integrations, among them Apple, Garmin, Health Connect, WHOOP, Polar and Withings, and says \"Fitbit is retired\". Best for covering many rings and wearables at once without wiring up each vendor yourself: Terra lists Oura as a managed integration that runs on Terra's credentials, so Oura's 10-user cap on your own app does not come into it. Not every source works that way: the same page lists Garmin and WHOOP among the integrations that need your own credentials from the vendor's developer portal, so their approval gates are still yours. The trade-off: you take on a middle-layer dependency and its cost, and you may not see every Oura-specific field the raw API exposes.\n\n**Junction (formerly Vital)** — the same aggregator model, normalizing 300+ devices through one API, with lab testing in the same API; Vital announced the Junction name alongside an $18M Series A on March 11, 2025, and Junction's pricing page puts lab testing on its Enterprise plan. Junction's own Oura app is enabled by default, and it notes that your own Oura app would need Oura's review to pass 10 users. Best for teams that want wearable data *and* diagnostic/lab data behind a single integration. The trade-off: like any aggregator, it is a layer between you and the device, so confirm it surfaces the exact Oura metrics you need.\n\n**Fitbit / Google Health API** — a broad, mainstream consumer install base. Best for reaching a large number of everyday users rather than the readiness-focused ring crowd. The trade-off: Fitbit data now comes only through the Google Health API. Google's pages give November 2, 2026 as the legacy Fitbit Web API's turn-off, the legacy token endpoint now answers that the endpoints \"were decommissioned on October 30, 2026\", and Google says existing access and refresh tokens cannot be transferred, so every user re-consents.\n\n**Garmin** — multi-sport watches that also surface ring-like sleep and recovery metrics. Best for athletic users who want workout depth alongside recovery data. The trade-off: Garmin's Connect Developer Program needs Garmin's approval, and some features, enhanced beat-to-beat interval among them, are marked as supported with Enterprise Access only, so confirm you can onboard at the level you need before designing around it.\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| WHOOP | Same recovery/readiness niche, different device | Requires paid membership; member tiers start at 10 until reviewed |\n| Terra | Covering Oura + many wearables via one schema | Middle-layer cost; may not expose every Oura-specific field |\n| Junction (formerly Vital) | Wearables plus lab/diagnostic data in one API | Aggregator layer; confirm exact Oura metrics are surfaced |\n| Fitbit / Google Health | Broad consumer install base | Legacy Web API decommissioned; Google Health API only; users must re-consent |\n| Garmin | Multi-sport users wanting sleep/recovery from a watch | Approval required; some features are Enterprise-only |\n\n## Which should you pick?\n\nMatch the alternative to what actually triggered your search, not to a single winner:\n\n- **You want the same readiness/recovery product, just off the ring** → WHOOP. Closest data-model peer, but plan for its membership requirement and approval cap.\n- **You need many devices covered with fewer per-vendor gates** → an aggregator (Terra or Junction). One integration spans Oura, WHOOP, Garmin, Google Health, Apple Health, and more, and Oura runs on the aggregator's own app, so you skip managing Oura's 10-user cap yourself (WHOOP, and on Terra Garmin, still need your own developer credentials).\n- **You also need labs or diagnostics** → Junction (formerly Vital), which bundles lab ordering with wearable data.\n- **You want a broad, mainstream user base** → Fitbit through the Google Health API, accepting that every user re-consents there.\n- **Your users are athletes who want workout detail plus recovery** → Garmin, if you can clear partner approval.\n- **Sleep-stage and readiness quality is the whole point of your product** → reconsider staying on Oura. Its strength is exactly this signal, and the alternatives trade it away.\n\n## Is switching easy?\n\nUsually not trivially. Moving off Oura is a real re-integration, not a config change: a new `OAuth` client and consent flow, re-mapping fields to a different schema, and — because health-data authorization is per-user — every user has to reconnect their account under the new provider. Budget for that reconnect churn, since you cannot silently migrate existing user grants.\n\nThe one place this gets easier is an aggregator. If you route through Terra or Junction, you integrate once and reach Oura *plus* many other wearables behind a stable interface — and if you later add or drop a vendor, you avoid redoing OAuth and schema work each time. That is the main reason multi-device teams reach for an aggregator instead of stacking direct integrations. If you are only ever going to support one device, a direct integration stays simpler and avoids the middle-layer cost. Compare the two paths in the [wearable data APIs guide](/fitness-apis/wearable-data-apis).",
    "faqs": [
      {
        "q": "Why do developers look for an Oura API alternative?",
        "a": "Mainly because Oura is single-vendor: every user must own an Oura ring, and Oura's API returns 403 when a user's Oura subscription has expired. Oura also limits an application to 10 users until it approves the app, and its spec says personal access tokens were deprecated in December 2025 and are no longer available, leaving OAuth2 only. Teams wanting a broader user base or multi-device coverage look wider."
      },
      {
        "q": "What is the closest alternative to the Oura API?",
        "a": "WHOOP is the nearest peer, covering the same recovery, readiness, and sleep niche via a strap instead of a ring. The trade-off is that it carries similar single-vendor constraints, including a required paid WHOOP membership and member tiers that start a new app at 10 members until WHOOP reviews it. It is a like-for-like data-model swap, not an escape from the gated single-vendor pattern."
      },
      {
        "q": "Can an aggregator replace the Oura API?",
        "a": "Yes, for coverage. Terra and Junction (formerly Vital) normalize Oura alongside many other rings and wearables behind one schema, so a single integration reaches Oura plus WHOOP, Garmin, Apple Health, and more, and both connect Oura through their own Oura app by default. The trade-off is a middle-layer dependency and cost, and you may not see every Oura-specific field the raw API exposes. Confirm each aggregator surfaces the exact metrics you need."
      },
      {
        "q": "What is Oura actually best at?",
        "a": "Sleep-stage and readiness data quality. That specific signal is a major reason developers build on Oura, and the common alternatives trade it away rather than improve on it. If readiness and sleep quality are the core of your product, staying on Oura is often the right call, and the alternatives are worse at it, not better."
      },
      {
        "q": "Is switching from the Oura API easy?",
        "a": "It is usually a real re-integration, not a config change: a new OAuth client and consent flow, field re-mapping to a different schema, and, because health-data authorization is per-user, every user has to reconnect their account. Routing through an aggregator like Terra or Junction makes it easier because you integrate once and reach many wearables behind a stable interface."
      }
    ],
    "related": [
      {
        "href": "/alternatives/whoop-api-alternatives",
        "label": "WHOOP API alternatives"
      },
      {
        "href": "/fitness-apis/wearable-data-apis",
        "label": "Best wearable data APIs"
      },
      {
        "href": "/integrate/oura-api",
        "label": "How to integrate the Oura API"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We break down a new fitness and wearable API every week, approval gates, user caps, and migration gotchas included, so subscribe and switch with your eyes open."
    },
    "sources": [
      {
        "url": "https://cloud.ouraring.com/docs/",
        "checked": "2026-11-18",
        "note": "ten-user limit until approval (snapshot)"
      },
      {
        "url": "https://cloud.ouraring.com/v2/static/json/openapi-1.43.json",
        "checked": "2026-11-18",
        "note": "10 users before approval, no limit once approved, 403 on expired subscription, personal access tokens deprecated December 2025 (snapshot)"
      },
      {
        "url": "https://developer.whoop.com/docs/developing/app-approval/",
        "checked": "2026-11-18",
        "note": "Sandbox 10 and the tiers above it (snapshot)"
      },
      {
        "url": "https://developer.whoop.com/docs/developing/overview/",
        "checked": "2026-11-18",
        "note": "membership required to develop (snapshot)"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/supported-integrations",
        "checked": "2026-11-18",
        "note": "81 integrations; Oura Managed, Garmin and WHOOP Required; Fitbit retired (snapshot)"
      },
      {
        "url": "https://docs.junction.com/wearables/providers/introduction",
        "checked": "2026-11-18",
        "note": "300+ devices; Oura default app enabled, own app needs Oura review past 10 users (snapshot)"
      },
      {
        "url": "https://docs.junction.com/wearables/guides/whoop",
        "checked": "2026-11-18",
        "note": "WHOOP bring-your-own-OAuth only (snapshot)"
      },
      {
        "url": "https://www.junction.com/post/series-a",
        "checked": "2026-11-18",
        "note": "$18M Series A and the Junction name, March 11, 2025 (snapshot)"
      },
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-11-18",
        "note": "lab testing on Enterprise (snapshot)"
      },
      {
        "url": "https://developers.google.com/health/about",
        "checked": "2026-11-29",
        "note": "November 2, 2026 given as the legacy API turn-off"
      },
      {
        "url": "https://developers.google.com/health/migration",
        "checked": "2026-11-18",
        "note": "existing access and refresh tokens cannot be transferred; users re-consent"
      },
      {
        "url": "https://api.fitbit.com/oauth2/token",
        "checked": "2026-11-18",
        "note": "HTTP 410: decommissioned on October 30, 2026 (snapshot)"
      },
      {
        "url": "https://developer.garmin.com/gc-developer-program/enterprise/program-faq/",
        "checked": "2026-11-18",
        "note": "approval required (snapshot)"
      },
      {
        "url": "https://developer.garmin.com/gc-developer-program/enterprise/health-api/",
        "checked": "2026-11-18",
        "note": "Enhanced Beat-To-Beat Interval, Supported with Enterprise Access only (snapshot)"
      }
    ]
  },
  {
    "slug": "whoop-api-alternatives",
    "primaryQuery": "WHOOP API alternatives",
    "h1": "The Best WHOOP API Alternatives (2026)",
    "metaTitle": "Best WHOOP API Alternatives (2026): 4 Compared",
    "metaDescription": "The top WHOOP API alternatives for 2026: Oura for recovery, aggregators like Terra and Junction for many devices, and Fitbit or Garmin for broader reach.",
    "updated": "2026-11-18",
    "answer": "The top alternatives to the WHOOP API are Oura (the closest recovery and sleep peer), health-data aggregators like Terra and Junction (formerly Vital) that cover WHOOP plus many other wearables through one integration, and broader-base devices like Fitbit and Garmin. Pick by what is blocking you: Oura for a like-for-like recovery signal without the strap, an aggregator when you need many devices behind one integration, and Fitbit or Garmin for reach without a mandatory paid membership. WHOOP itself remains strong at recovery and strain for its committed, subscribed users.",
    "body": "If you are building on the WHOOP API and running into the paid-membership requirement, the member tiers that start new apps at 10 members, or the fact that it is a single-vendor feed, the alternatives worth a look are Oura (the closest recovery peer), aggregators like Terra and Junction (formerly Vital) that put WHOOP and many other wearables behind one integration, and broader-base devices like Fitbit and Garmin. Pick by what is blocking you: Oura for a like-for-like recovery signal without the strap, an aggregator when you need many devices behind one integration, and Fitbit or Garmin when you want reach without a mandatory subscription.\n\nWHOOP is genuinely good at what it does — for committed users who wear the strap daily, its recovery and strain metrics are a strong, opinionated signal. The question on this page is not whether WHOOP is good, but when a different data source fits your product better. For what this site has verified about WHOOP access in one place, see the [WHOOP API overview](/apis/whoop).\n\n## Why teams look for a WHOOP API alternative\n\nThree factual constraints send builders looking:\n\n- **It requires a paid WHOOP membership.** WHOOP's developer overview says \"You must have a WHOOP membership to develop an app on the Developer Platform,\" and the people you read data from are WHOOP members who grant consent with their own WHOOP accounts; WHOOP's developer site bundles the strap with the membership (its one-month trial \"includes Peak membership, 5.0 hardware\"). If your audience does not already own and pay for WHOOP, that is a hard prerequisite you cannot integrate around.\n- **Member tiers cap your reach.** Every new app starts on WHOOP's Sandbox tier of 10 members, then moves up one reviewed tier at a time through 100, 1,000 and 5,000 members to unlimited Production, and you need half your current limit connected before you can ask for the next, so a Sandbox app needs 5 connected members before it can request the 100-member tier. Each request needs an app tested with real members, complete app details and adherence to WHOOP's brand guidelines. That is a reasonable gate, but it is a gate — you cannot ship to an unbounded audience on day one.\n- **It is single-vendor.** The WHOOP API gives you WHOOP data and only WHOOP data. If your users are on a mix of rings, watches, and straps, one direct WHOOP integration covers a slice of them.\n\nNone of these make WHOOP a poor API. They are simply the reasons a team whose users are not all WHOOP subscribers, or who needs broader device coverage, starts evaluating other sources.\n\n## The alternatives\n\n**Oura.** A finger-worn ring in the same recovery, readiness, and sleep niche as WHOOP. Best for: teams that want a like-for-like recovery signal from a device some users may prefer over a strap. The trade-off: Oura is also single-vendor and requires each user to own the ring, and its developer API has its own 10-user cap until Oura approves your app — so you are swapping one committed-hardware dependency for another, not escaping the pattern.\n\n**Terra / Junction (formerly Vital) / Rook.** Health-data aggregators that connect to WHOOP and many other sources and normalize everything into one schema behind a single integration: Junction says it supports 300+ devices, ROOK says 400+ wearables and health data sources, and Terra's supported-integrations page lists 81 integrations. Best for: covering WHOOP as one of several recovery sources without building a separate integration per device. What they do not do is sidestep WHOOP's member tiers. Read on November 18, 2026, Terra lists WHOOP among the integrations that need your own credentials from the integration's developer portal, Junction calls WHOOP a bring-your-own-OAuth-only provider (\"you will need your own app in WHOOP's developer dashboard\") and repeats WHOOP's 10-member limit, and ROOK says clients must create their own WHOOP developer accounts. The WHOOP app, and so its tier, is still yours. The trade-off: you pay a recurring vendor fee (on November 18, 2026, Terra's Quick Start plan started at $499 a month with 100,000 API credits, Junction's Launch plan was $300 a month for 1 to 500 connected users, and ROOK's Core plan was $399 a month for up to 750 active users), and the normalized schema may not surface every WHOOP-specific field you would get from the raw API.\n\n**Fitbit / Garmin.** Mainstream wearable brands whose developer pages, unlike WHOOP's, do not make a paid membership the condition for building or for a user's data. Best for: maximizing the share of your users who already own a compatible device. The trade-off: each has its own friction — Fitbit data now comes only through the Google Health API (Google's pages give November 2, 2026 as the legacy Fitbit Web API's turn-off, the legacy token endpoint now answers that the endpoints \"were decommissioned on October 30, 2026\", and Google says existing tokens cannot be transferred, so users re-consent), and Garmin's developer program needs Garmin's approval, now as Starter and Enterprise Access, with some features marked Enterprise-only.\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| Oura | Like-for-like recovery/sleep from a ring | Single-vendor too; users must own the ring; its own 10-user cap until approval |\n| Terra / Junction / Rook | Many wearables (incl. WHOOP) behind one integration | Recurring fee; WHOOP still needs your own WHOOP app, so its tiers still apply; schema may omit WHOOP-specific fields |\n| Fitbit | Broad consumer install base, no membership condition | Legacy Web API decommissioned; Google Health API only; users re-consent |\n| Garmin | Multi-sport users, broad device base | Approval required; some features are Enterprise-only |\n\n## Which should you pick?\n\nThere is no single winner — it depends on why you left WHOOP:\n\n- **You need the same recovery/readiness signal, strap not required.** Oura is the closest peer. Expect a similar single-vendor, committed-hardware model, just with a ring.\n- **Your users are on many different devices.** An aggregator (Terra, Junction, or Rook) is the right call. You integrate once and WHOOP becomes one connectable source among many, though all three connect WHOOP through a WHOOP app you register, so WHOOP's member tiers still govern how many WHOOP users you reach.\n- **You want broad reach without a membership condition.** Fitbit or Garmin — accepting the Google Health API's re-consent for Fitbit users or Garmin's approval gate as the cost.\n- **You want to keep WHOOP but reach more of your users.** Keep the direct integration for your WHOOP subscribers and add an aggregator or a second device for everyone else. These are not mutually exclusive.\n\nFor the full side-by-side of device APIs and aggregators on coverage, access friction, and data depth, see the [wearable data APIs comparison](/fitness-apis/wearable-data-apis). If you decide WHOOP still fits and you just needed the lay of the land, the [WHOOP API integration guide](/integrate/whoop-api) walks through the direct build; the [Oura API guide](/integrate/oura-api) covers the closest peer.\n\n## Is switching easy?\n\nUsually not trivial — plan for a real re-integration, not a config flip. Moving off WHOOP means a new OAuth setup with the new provider, re-mapping fields (a WHOOP recovery score is not shaped the same as an Oura readiness score or a Fitbit metric), and — the part teams underestimate — asking every user to reconnect their device through the new flow. User reconnect is churn; budget for it. If what you want is a score you control rather than a vendor's, [building a recovery app](/build/recovery-app) covers computing one from HRV and resting heart rate against each user's own baseline.\n\nThe one place you avoid doing this repeatedly is an aggregator. Integrate once with Terra, Junction, or Rook and additional devices become connect-flow options rather than fresh engineering projects each time — which is exactly why teams supporting a mix of wearables tend to land there instead of stitching direct integrations one by one.\n\n*Product details, caps, prices and migration timelines above were re-read on November 18, 2026 and change often — verify each provider's requirements against its live developer docs before you build.*",
    "faqs": [
      {
        "q": "Why do teams look for a WHOOP API alternative?",
        "a": "Three constraints, as of 2026: WHOOP requires a WHOOP membership to develop an app, and the users you read are WHOOP members; new apps start on a 10-member Sandbox tier and grow only through WHOOP's reviewed tiers; and it is single-vendor, returning WHOOP data only. Teams whose users are not all WHOOP subscribers, or who need broader device coverage, evaluate other sources. Verify current requirements against WHOOP's developer docs."
      },
      {
        "q": "What is the closest alternative to WHOOP for recovery data?",
        "a": "Oura is the closest peer, covering the same recovery, readiness, and sleep niche from a finger-worn ring instead of a strap. Note that Oura is also single-vendor, requires each user to own the ring, and has its own 10-user development cap until Oura approves your app, so you are swapping one committed-hardware dependency for another rather than escaping the pattern."
      },
      {
        "q": "Can an aggregator get me WHOOP data without the 10-member cap?",
        "a": "Not according to their own docs, read November 18, 2026. Terra lists WHOOP as an integration that needs your own credentials from WHOOP's developer portal, Junction calls WHOOP a bring-your-own-OAuth-only provider and repeats WHOOP's 10-member development limit, and ROOK says clients must create their own WHOOP developer accounts. The WHOOP app is yours, so its Sandbox tier and the reviewed tiers above it still apply. What an aggregator does save is a separate integration per device, at the cost of a recurring fee and a normalized schema that may not surface every WHOOP-specific field."
      },
      {
        "q": "Is WHOOP still a good choice for some apps?",
        "a": "Yes. For products whose users are committed WHOOP members wearing the strap daily, WHOOP's recovery and strain metrics are a strong, opinionated signal, and a direct integration gives you the raw fields. The alternatives matter when your audience is not all WHOOP subscribers or you need to cover many device types."
      },
      {
        "q": "Is switching off WHOOP easy?",
        "a": "Usually it is a real re-integration, not a config change: a new OAuth setup with the new provider, re-mapping fields (a WHOOP recovery score is shaped differently from an Oura readiness score or a Fitbit metric), and asking every user to reconnect their device through the new flow. An aggregator is the main way to avoid repeating that work, since additional devices become connect-flow options rather than fresh integrations."
      }
    ],
    "related": [
      {
        "href": "/alternatives/oura-api-alternatives",
        "label": "Oura API alternatives"
      },
      {
        "href": "/fitness-apis/wearable-data-apis",
        "label": "Best wearable data APIs"
      },
      {
        "href": "/integrate/whoop-api",
        "label": "How to integrate the WHOOP API"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We break down a wearable or health-data API every week — including WHOOP's approval gate, aggregator pricing traps, and which device actually fits your users. Subscribe and skip the surprises."
    },
    "sources": [
      {
        "url": "https://developer.whoop.com/docs/developing/overview/",
        "checked": "2026-11-18",
        "note": "membership required to develop; consent from WHOOP members (snapshot)"
      },
      {
        "url": "https://developer.whoop.com/",
        "checked": "2026-11-18",
        "note": "trial offer naming Peak membership and 5.0 hardware (snapshot)"
      },
      {
        "url": "https://developer.whoop.com/docs/developing/app-approval/",
        "checked": "2026-12-27",
        "note": "Sandbox 10, tiers to unlimited, 50% rule, review requirements (snapshot)"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/supported-integrations",
        "checked": "2026-11-18",
        "note": "81 integrations; WHOOP and Garmin Required, Oura Managed; Fitbit retired (snapshot)"
      },
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-11-18",
        "note": "Quick Start from $499 a month with 100,000 Unified API credits (snapshot)"
      },
      {
        "url": "https://docs.junction.com/wearables/guides/whoop",
        "checked": "2026-11-18",
        "note": "WHOOP bring-your-own-OAuth only, 10-member limit (snapshot)"
      },
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-11-18",
        "note": "Launch $300 a month, 1-500 connected users, 300+ devices (snapshot)"
      },
      {
        "url": "https://www.junction.com/post/series-a",
        "checked": "2026-11-18",
        "note": "Vital renamed Junction, March 11, 2025 (snapshot)"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-11-18",
        "note": "400+ sources; WHOOP requires the client's own developer account (snapshot)"
      },
      {
        "url": "https://tryrook.io/pricing/",
        "checked": "2026-11-18",
        "note": "Core $399 a month, up to 750 active users (snapshot)"
      },
      {
        "url": "https://developers.google.com/health/about",
        "checked": "2026-11-22",
        "note": "November 2, 2026 given as the legacy API turn-off"
      },
      {
        "url": "https://developers.google.com/health/migration",
        "checked": "2026-11-18",
        "note": "existing access and refresh tokens cannot be transferred; users re-consent"
      },
      {
        "url": "https://api.fitbit.com/oauth2/token",
        "checked": "2026-11-18",
        "note": "HTTP 410: decommissioned on October 30, 2026 (snapshot)"
      },
      {
        "url": "https://developer.garmin.com/gc-developer-program/enterprise/program-faq/",
        "checked": "2026-11-18",
        "note": "approval, Starter and Enterprise Access (snapshot)"
      },
      {
        "url": "https://developer.garmin.com/gc-developer-program/enterprise/health-api/",
        "checked": "2026-11-18",
        "note": "Supported with Enterprise Access only (snapshot)"
      },
      {
        "url": "https://cloud.ouraring.com/docs/",
        "checked": "2026-11-18",
        "note": "ten-user limit until approval (snapshot)"
      }
    ]
  },
  {
    "slug": "healthkit-alternatives",
    "primaryQuery": "HealthKit alternatives",
    "h1": "Apple HealthKit Alternatives (2026)",
    "metaTitle": "Apple HealthKit Alternatives (2026): 3 Compared",
    "metaDescription": "HealthKit is Apple-only and on-device. Compare Google Health Connect, aggregators (Terra, Junction, Rook) and cloud wearable APIs, and pick by use case.",
    "updated": "2026-11-02",
    "answer": "HealthKit is Apple-only (iPhone, Apple Watch, iPad and Vision Pro) and on-device, with no server-side or Android access, so it is usually complemented rather than replaced. The main alternatives are Google Health Connect (the Android counterpart you implement alongside HealthKit), health-data aggregators like Terra, Junction (formerly Vital), and Rook (server-side, cross-platform, one integration), and cloud wearable APIs like Garmin, Oura, Whoop, and the Google Health API that replaced Fitbit's Web API. Pick Health Connect for native Android on-device data, an aggregator when you need cross-platform data on your server from a single integration, and a cloud wearable API when your product is built around a specific device.",
    "body": "You reached for Apple HealthKit and hit its edges: it is Apple-only, it lives on the device, and there is no first-party server-side or Android access. Apple documents a HealthKit store on iPhone, Apple Watch and Vision Pro, and on iPad from iPadOS 17; there is no Android version. The moment you need Android users, data on your backend, or a single integration that covers more than one platform, you need something alongside it. This page names the practical alternatives and helps you pick by what you are actually blocked on.\n\nWorth saying up front: HealthKit is excellent at what it does. On iOS it is the canonical, permissioned, on-device store for health and workout data, and for an iPhone-only app it is hard to beat. The reason builders land here is not that HealthKit is weak — it is that its scope stops at the Apple device boundary, so for reach you usually **complement** it rather than replace it. For what this site has verified about HealthKit access in one place, see the [HealthKit API overview](/apis/healthkit).\n\n## Why teams look for a HealthKit alternative\n\nThe triggers are almost always about scope, not quality:\n\n- **You need Android coverage.** HealthKit does not exist on Android. There is no version of it to ship there, so an Android audience needs a separate data layer.\n- **You need the data server-side.** HealthKit exposes data locally on the device. Reading it on your backend means building your own plumbing to pull it off the phone and sync it up — HealthKit does not hand you a server API.\n- **You want one integration, not several.** A truly cross-platform app that leans only on device stores ends up maintaining HealthKit on iOS, a separate Android store, and possibly cloud wearable APIs on top — three code paths for one feature.\n\nNone of these are HealthKit failing; they are HealthKit's on-device, Apple-only design meeting a cross-platform or server-side requirement.\n\n## The alternatives\n\n### Google Health Connect — the Android counterpart\n\nHealth Connect is the on-device health data layer for Android, and it is the natural other half of a HealthKit integration. If you like the HealthKit model (permissioned, on-device, first-party) and simply need Android too, you implement **both**: HealthKit on iOS, Health Connect on Android. See the side-by-side in [Apple HealthKit vs Google Health Connect](/fitness-apis/apple-healthkit-vs-google-health-connect).\n\n- **Best for:** cross-platform apps that want native on-device data on each OS.\n- **Watch out:** it does not remove the two-platform problem — it is a second integration to build and maintain, with its own permissions model, and it is still on-device (no server API by itself). Google's own Fit migration guide sends server-to-server use to the Google Health API and on-device aggregated data to Health Connect.\n\n### Health-data aggregators (Terra, Junction, Rook) — server-side, cross-platform, one integration\n\nAggregators sit in the cloud and normalize many sources — Apple Health, Health Connect, and cloud wearables like Garmin, Oura, and Whoop — behind a single schema. Instead of stitching HealthKit plus Health Connect plus per-vendor APIs yourself, you integrate once and receive data server-side across platforms. Junction is **Junction (formerly Vital)**: the company announced the new name on March 11, 2025. The category is covered in [health-data aggregator APIs](/fitness-apis/health-data-aggregator-apis) and head-to-head in [Terra vs Vital (Junction)](/fitness-apis/terra-vs-vital).\n\n- **Best for:** teams that want cross-platform, server-side data from one integration rather than building three.\n- **Watch out:** it is another vendor and dependency between you and the data, with its own pricing to check; vendor-specific fields you could read directly may not all surface through the normalized schema, and some sources still need your own developer account (ROOK's docs name Dexcom, Samsung Health, Strava and Whoop).\n\n### Cloud wearable APIs (Garmin, Oura, Whoop, Google Health API) — server-reachable device data\n\nIf your users are on a specific wearable, that vendor's cloud API gives you server-accessible data without depending on an iPhone being online to relay it. This is a good complement when a device brand matters to your product. For Fitbit devices that now means the Google Health API: Google's developer pages give November 2, 2026 as the date the legacy Fitbit Web API and Fitbit OAuth endpoints are turned off, and tell developers to migrate to the Google Health API.\n\n- **Best for:** server-side access to one device ecosystem you have standardized on.\n- **Watch out:** each is single-vendor and comes with its own gate. Garmin's Connect Developer Program starts with an access request Garmin approves; Oura limits an API application to 10 users before it needs Oura's approval; WHOOP requires a WHOOP membership to build on its developer platform. Covering several means several integrations.\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| **Google Health Connect** | The Android half of a cross-platform on-device app | Second integration to build; still on-device (no server API alone) |\n| **Terra / Junction (formerly Vital) / Rook** | Server-side, cross-platform data from one integration | Another vendor to pay and depend on; some vendor-specific fields may not surface |\n| **Cloud wearable APIs (Garmin / Oura / Whoop / Google Health API)** | Server-reachable data for a specific device you standardized on | Single-vendor; per-vendor approval, user caps, or membership |\n\n## Which should you pick?\n\n- **Cross-platform app, keep it native and on-device:** pair HealthKit with **Google Health Connect**. You build both, but you get first-party data on each OS.\n- **You need data on your server, across iOS and Android, from one integration:** use an **aggregator (Terra, Junction, or Rook)**. One schema, cross-platform, server-side.\n- **Your product is built around a specific wearable:** add that vendor's **cloud API** (Garmin, Oura, Whoop, or the Google Health API for Fitbit devices) for server-reachable device data.\n- **iPhone-only, on-device is fine:** you may not need an alternative at all — HealthKit alone is the right tool. Our [Apple HealthKit integration guide](/integrate/healthkit) covers that path.\n\nRemember these are complements more than swaps: most real apps end up with HealthKit **and** one of the above, chosen by whether the gap is Android, the server, or a device brand.\n\n## Is switching easy?\n\nAdding coverage beyond HealthKit is a real integration effort, not a config flag. Health Connect means a separate Android permissions flow and field mapping to your data model. A cloud wearable API means new OAuth, user reconnection, and per-vendor schema work. The one place you consolidate that effort is an aggregator: you do one OAuth and one field mapping, and it fans out to Apple Health, Health Connect, and the cloud wearables behind a single normalized API — which is exactly why teams facing \"iOS + Android + server\" reach for one instead of building each path themselves. For the broader landscape, see the [fitness API comparison](/fitness-apis).",
    "faqs": [
      {
        "q": "Can HealthKit be replaced entirely?",
        "a": "Usually not. On iOS, HealthKit is the canonical on-device store for health and workout data, so for iPhone-only apps it is hard to beat. Teams add alternatives to gain Android coverage, server-side data, or a single cross-platform integration, so in practice HealthKit is complemented rather than replaced."
      },
      {
        "q": "What is the Android equivalent of HealthKit?",
        "a": "Google Health Connect is the on-device health data layer for Android and is the natural counterpart to HealthKit. Cross-platform apps typically implement both: HealthKit on iOS and Health Connect on Android. Like HealthKit, Health Connect is on-device and does not provide a server API by itself."
      },
      {
        "q": "How do I get HealthKit data on my server?",
        "a": "HealthKit exposes data locally on the device, so reaching it server-side means either building your own sync from the app to your backend, or using a health-data aggregator (Terra, Junction, or Rook) that normalizes Apple Health and other sources into a server-side API through one integration."
      },
      {
        "q": "Do I still need HealthKit if I use an aggregator like Terra or Junction?",
        "a": "On iOS, aggregators generally read from Apple Health, which is populated via HealthKit, so HealthKit remains the underlying data source on the device. The aggregator handles the cross-platform, server-side normalization so you do not build HealthKit plus Health Connect plus per-vendor cloud APIs separately."
      },
      {
        "q": "Is moving beyond HealthKit a lot of work?",
        "a": "It is a real integration each time. Health Connect adds a separate Android permissions flow and field mapping; a cloud wearable API adds new OAuth, user reconnection, and its own schema. An aggregator consolidates that into one OAuth and one field mapping across Apple Health, Health Connect, and cloud wearables."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/apple-healthkit-vs-google-health-connect",
        "label": "HealthKit vs Health Connect"
      },
      {
        "href": "/integrate/healthkit",
        "label": "How to integrate Apple HealthKit"
      },
      {
        "href": "/alternatives/terra-alternatives",
        "label": "Terra alternatives"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "Deciding between building both platforms yourself and using one aggregator? Get our concise breakdowns of health API trade-offs in your inbox."
    }
  },
  {
    "slug": "terra-alternatives",
    "primaryQuery": "Terra alternatives",
    "h1": "The Best Terra (tryterra.co) Alternatives (2026)",
    "metaTitle": "Terra API Alternatives 2026: Junction, ROOK, Sahha + 6 More",
    "metaDescription": "Terra alternatives, Oct 2026: Junction flat $300/mo to 500 users, Rook from $399, Sahha from $299, Thryve EU hosting, Open Wearables free to self-host.",
    "updated": "2026-10-17",
    "answer": "The main Terra (tryterra.co) alternatives, from their own pages on October 17, 2026, are Junction (formerly Vital) for US lab ordering and a flat $300 a month up to 500 users, Rook for active-user tiers from $399 a month, Spike for medical IoT, lab-report OCR and food-photo nutrition, Thryve for EU hosting in Germany, Sahha for phone-first data and scores, Validic for enterprise remote monitoring, and Open Wearables if you want MIT-licensed software you host yourself. You can also drop the aggregator for direct per-provider integrations or on-device HealthKit and Health Connect. Pick by what is pushing you off Terra: its per-connected-source credits, hosting, or a data source it does not fit; lab testing alone is no longer a reason, since Terra now sells it in the US and UK.",
    "body": "Terra is a strong aggregator: broad provider coverage, a rich normalized schema, many delivery destinations and, now, lab testing. Most teams that shop around are not unhappy with the product; they have hit a billing unit, a hosting requirement or a data source that another vendor fits better. Everything below is from the vendors' own pages as we read them on October 17, 2026. For what this site has verified about Terra access in one place, see the [Terra API overview](/apis/terra).\n\nHere for ROOK, Sahha, Thryve or Junction rather than Terra? Each has its own page: [ROOK alternatives](/alternatives/rook-alternatives), [Sahha alternatives](/alternatives/sahha-alternatives), [Thryve alternatives](/alternatives/thryve-alternatives) and [Junction (formerly Vital) alternatives](/alternatives/junction-alternatives).\n\n## Why teams look for a Terra alternative\n\nTerra prices on **credits**. Its pricing page says subscriptions \"start from $399 per month billed annually, or $499 per month billed monthly\", including 100,000 credits a month; \"An active authentication is one connected data source for one end user, and costs 200 Unified API credits per month\", the first 400 events per active authentication each month are free, and unused credits do not roll over. By our arithmetic that is about $899 a month at 1,000 connected sources on annual billing, and the bill grows with every source a user connects, not with every person.\n\nThat model is fine at steady scale, but three things send teams looking:\n\n- **The unit.** If your users connect several devices each, a per-person price can come out lower than a per-source one.\n- **Where the data lives.** Some buyers need EU hosting or need health data never to leave their own servers.\n- **What else they need.** Phone-only users with no wearable, remote-monitoring programs inside an EHR, or a contract with fixed tiers.\n\nLabs used to be on that list. They are not any more for most teams: Terra's homepage now offers blood tests \"through home kits, mobile phlebotomy, or lab walk-ins\", and its lab page says \"Nationwide US, plus the UK\".\n\n## The alternatives\n\n**Junction (formerly Vital).** Wearables plus lab ordering across all 50 US states, through \"a nationwide network of labs (NY, NJ, and RI included)\". Its Launch plan is \"a flat $300 a month\" for up to 500 connected users; labs, unlimited users and the signed BAA are on custom Enterprise. *Trade-off:* the lab side is US-only on the pages we read, and past 500 users you need a quote. See [Terra vs Vital (Junction)](/fitness-apis/terra-vs-vital).\n\n**Rook (tryrook.io).** Active-user plans with published ceilings: Core $399 a month for up to 750 active users, Core+ $999 for 5,000, Business $1,999 for 15,000. It now adds a Medical Device API and a Lab Data API that parses lab reports. *Trade-off:* a 12-month standard contract, and Dexcom, Samsung Health, Strava and WHOOP need your own developer accounts. See [Terra vs ROOK](/compare/terra-vs-rook), or [ROOK alternatives](/alternatives/rook-alternatives) if ROOK is the vendor you are leaving.\n\n**Spike (spikeapi.com).** Wearables plus medical IoT, lab-report OCR with LOINC codes, food-photo nutrition and an MCP server, with a dedicated implementation engineer from the Sandbox plan, which \"Starts from $450 /month\". *Trade-off:* pricing past the starting point is not itemized, and its site announces \"Raintree Systems Acquires Spike Technologies\". See [Terra vs Spike](/compare/terra-vs-spike).\n\n**Thryve (thryve.health).** \"Developed and hosted entirely in Europe\", with data \"hosted in Germany\"; Start Up starts at 499 euros a month for 500 users plus 0.50 euros per extra user, and its certifications page says \"Business Associate Agreements and Data Processing Agreements are standard on every plan\". *Trade-off:* Start Up stores data for two weeks, and providers without a shared OAuth client, such as Dexcom and WHOOP, need your own. See [Terra vs Thryve](/compare/terra-vs-thryve).\n\n**Sahha (sahha.ai).** Phone-first: it \"turns the smartphone itself into a passive sensor\", reads Apple Health and Health Connect, and returns biomarkers, scores and archetypes. Starter is $299 a month billed annually with 1,000 users included. *Trade-off:* its direct cloud integrations cover five providers, Garmin, Oura, Polar, WHOOP and Withings, as of December 27, 2026, and each runs on an app you register with the provider. See [Terra vs Sahha](/compare/terra-vs-sahha), or [Sahha alternatives](/alternatives/sahha-alternatives) if Sahha is the vendor you are leaving.\n\n**Validic (validic.com).** The enterprise remote-monitoring option, now owned by ChartSpan, with \"700+ devices\" and programs that write into the EHR; its Inform API has a free Developer plan for 5 users. *Trade-off:* production use means a negotiated Enterprise contract, and its device list shows some vendors closed to new applications.\n\n**Open Wearables (openwearables.io).** MIT-licensed and self-hosted, from Momentum: the Core is \"$0 Forever\"; Enterprise, with health scores and the other modules, is \"Custom\"; and its FAQ prices a one-time Deployment service from $4,800 (December 27, 2026). *Trade-off:* you register with every provider yourself (\"You must apply for Garmin Developer Program\"), and you upgrade it yourself (its backend declared version 1.0.0 when we read it on November 14, 2026). See [Terra vs Open Wearables](/compare/terra-vs-open-wearables).\n\n**Direct per-provider integrations** (Garmin, Oura, WHOOP, Strava, Polar, the Google Health API). Best for owning the pipeline and paying no aggregator fee. *Trade-off:* you build and maintain every connector, OAuth flow and token refresh yourself, and clear each provider's approval.\n\n**On-device stores via SDK: HealthKit (iOS) and Health Connect (Android).** Best for reading data already on the user's phone with no per-user API cost. *Trade-off:* no server-side pull, one platform each. See [Apple HealthKit vs Google Health Connect](/fitness-apis/apple-healthkit-vs-google-health-connect).\n\n| Alternative | Best for | Watch out |\n| --- | --- | --- |\n| Junction (formerly Vital) | US lab ordering in all 50 states; flat price up to 500 users | Labs and BAA are Enterprise-only |\n| Rook | Active-user tiers that stay flat to 5,000 or 15,000 users | 12-month standard contract |\n| Spike | Medical IoT, lab-report OCR, food photos, MCP | Unitemized pricing; announced acquisition |\n| Thryve | EU hosting and a BAA on every plan | Two weeks of storage on Start Up |\n| Sahha | Users without wearables; scores out of the box | Cloud integrations for five providers, on your own apps |\n| Validic | Enterprise RPM inside the EHR | Negotiated contracts for production |\n| Open Wearables | Data that never leaves your servers | You hold every provider registration |\n| Direct integrations | Owning the pipe, no aggregator fee | You build every connector |\n| HealthKit / Health Connect | Mobile-first, no per-user cost | No server-side pull |\n\n## Which should you pick?\n\n- **Labs for US users across every state** → Junction; for UK users too, Terra itself already does it.\n- **Many users, one device each, and a flat tiered bill** → Rook or Sahha.\n- **EU hosting** → Thryve.\n- **Medical IoT, lab reports and food photos in one contract** → Spike.\n- **Hospital or payer remote-monitoring programs** → Validic.\n- **Self-hosting or open source** → Open Wearables.\n- **One or two providers only** → go direct and own the pipe.\n\nIf you are still deciding between aggregators in general, the [health-data aggregator API comparison](/fitness-apis/health-data-aggregator-apis) covers the whole field, and [aggregator pricing](/pricing/health-data-aggregator-pricing) runs the same user counts through each price sheet.\n\n## Is switching easy?\n\nUsually it is a real re-integration, not a config flip: new app registrations with the new vendor (and with any provider that needs your own credentials), re-mapping fields to a different normalized schema, and having **every existing user reconnect** through the new vendor's flow. Budget for the reconnect campaign, not just the code.\n\nSwitching between aggregators is still one re-integration rather than many, because each new vendor covers many providers behind one API. If you land on staying with an aggregator, the [Terra API integration guide](/integrate/terra-api) shows the shape of the work you would be re-doing against whichever vendor you pick.\n\n*Prices, plans and coverage above are from October 17, 2026 and change often; re-verify each vendor's live pricing and integrations pages before you commit.*",
    "faqs": [
      {
        "q": "Why do teams look for a Terra alternative?",
        "a": "Mostly the billing unit. As of October 17, 2026, Terra starts at $399 a month billed annually with 100,000 credits and charges 200 credits a month per connected data source, so a user with two devices costs twice. Others need EU hosting, data that stays on their own servers, users without wearables, or enterprise remote-monitoring programs. Terra itself remains strong on coverage, delivery destinations and, now, lab testing."
      },
      {
        "q": "What is the best Terra alternative if I also need lab data?",
        "a": "It depends on where your users are. As of October 17, 2026, Junction orders lab tests across all 50 US states through a nationwide lab network on its Enterprise plan. Terra itself now orders lab tests in the US and the UK, so labs alone are no longer a reason to switch. If you only need to read lab reports users already have, Rook's Lab Data API and Spike's Lab Reports API parse them into LOINC-coded results."
      },
      {
        "q": "How do Rook and Spike differ from Terra?",
        "a": "Rook prices by active users on published tiers, from Core at $399 a month for up to 750 users, and adds medical-device and lab-report APIs, on a standard 12-month contract. Spike reaches into medical IoT, lab-report OCR, food-photo nutrition and EMR data, assigns a dedicated implementation engineer, and starts from $450 a month without itemizing how the bill grows. Both figures are from October 17, 2026."
      },
      {
        "q": "Can I replace Terra without an aggregator at all?",
        "a": "Yes, three ways. Build direct per-provider integrations and own the pipeline, at the cost of every connector, OAuth flow and approval. Read on-device data through HealthKit and Health Connect, with no server-side pull. Or self-host Open Wearables, MIT-licensed software from Momentum that is free to run but needs your own developer registration with each provider, which its docs say for Garmin, Suunto and Polar."
      },
      {
        "q": "Is switching away from Terra easy?",
        "a": "It is usually a real re-integration, not a config change. Expect new app registration with the new vendor and with any provider that needs your own credentials, re-mapping fields to a different normalized schema, and having every existing user reconnect their device through the new connect flow. Switching between aggregators is one re-integration that still covers many providers; going fully direct trades the aggregator fee for maintaining each connector yourself."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/terra-vs-vital",
        "label": "Terra vs Vital (Junction)"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/compare/terra-vs-open-wearables",
        "label": "Terra vs Open Wearables"
      },
      {
        "href": "/integrate/terra-api",
        "label": "How to integrate Terra"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We track aggregator prices, coverage and the reconnect gotchas of switching vendors. Subscribe and migrate with your eyes open."
    },
    "sources": [
      {
        "url": "https://tryterra.co/",
        "checked": "2026-10-17",
        "note": "Terra coverage, data types, destinations, labs, compliance and pricing FAQ"
      },
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-10-27",
        "note": "Terra plans, credits, add-ons and Enterprise terms"
      },
      {
        "url": "https://tryterra.co/products/lab-testing",
        "checked": "2026-10-17",
        "note": "Terra lab testing geography and collection methods"
      },
      {
        "url": "https://www.junction.com/",
        "checked": "2026-10-17",
        "note": "Junction devices and lab network"
      },
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-10-17",
        "note": "Junction Launch and Enterprise plans"
      },
      {
        "url": "https://tryrook.io/pricing/",
        "checked": "2026-10-17",
        "note": "Rook plans, add-ons and contract terms"
      },
      {
        "url": "https://tryrook.io/rookconnect/medical-device-api/",
        "checked": "2026-10-17",
        "note": "Rook Medical Device API"
      },
      {
        "url": "https://tryrook.io/rookconnect/lab-data-api/",
        "checked": "2026-10-17",
        "note": "Rook Lab Data API"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-10-17",
        "note": "Rook data sources and own developer accounts"
      },
      {
        "url": "https://www.spikeapi.com/",
        "checked": "2026-10-17",
        "note": "Spike scope, implementation engineer and customers"
      },
      {
        "url": "https://www.spikeapi.com/lab-reports",
        "checked": "2026-10-17",
        "note": "Spike Lab Reports API"
      },
      {
        "url": "https://www.spikeapi.com/mcp-health-ai-integration",
        "checked": "2026-10-17",
        "note": "Spike MCP"
      },
      {
        "url": "https://www.spikeapi.com/pricing",
        "checked": "2026-10-17",
        "note": "Spike Sandbox and Enterprise plans"
      },
      {
        "url": "https://www.spikeapi.com/integrations",
        "checked": "2026-10-17",
        "note": "Spike integrations and acquisition banner"
      },
      {
        "url": "https://www.thryve.health/",
        "checked": "2026-10-17",
        "note": "Thryve coverage and hosting"
      },
      {
        "url": "https://www.thryve.health/pricing",
        "checked": "2026-10-17",
        "note": "Thryve plans, storage and hosting"
      },
      {
        "url": "https://www.thryve.health/certifications-compliance",
        "checked": "2026-10-27",
        "note": "Thryve certifications and BAA"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-10-17",
        "note": "Thryve data sources and OAuth clients"
      },
      {
        "url": "https://sahha.ai/",
        "checked": "2026-12-27",
        "note": "Sahha coverage, pricing FAQ and compliance"
      },
      {
        "url": "https://sahha.ai/integrations/",
        "checked": "2026-12-27",
        "note": "Sahha integrations"
      },
      {
        "url": "https://sahha.ai/pricing/",
        "checked": "2026-12-27",
        "note": "Sahha plans"
      },
      {
        "url": "https://docs.sahha.ai/docs/connect/integrations",
        "checked": "2026-12-27",
        "note": "Sahha cloud integrations"
      },
      {
        "url": "https://validic.com/news/chartspan/",
        "checked": "2026-10-17",
        "note": "ChartSpan acquisition of Validic"
      },
      {
        "url": "https://validic.com/",
        "checked": "2026-10-17",
        "note": "Validic devices and EHR programs"
      },
      {
        "url": "https://validic.com/inform-signup/",
        "checked": "2026-10-17",
        "note": "Validic Inform plans"
      },
      {
        "url": "https://validic.com/blog/Validic-Inform-Is-Now-Free/",
        "checked": "2026-10-17",
        "note": "Validic Inform free tier"
      },
      {
        "url": "https://validic.com/features/supported-devices/",
        "checked": "2026-10-27",
        "note": "Validic restricted devices"
      },
      {
        "url": "https://openwearables.io/pricing",
        "checked": "2026-12-27",
        "note": "Open Wearables license and Enterprise"
      },
      {
        "url": "https://github.com/the-momentum/open-wearables/blob/main/LICENSE",
        "checked": "2026-10-17",
        "note": "Open Wearables license"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-10-17",
        "note": "Open Wearables provider setup"
      },
      {
        "url": "https://github.com/the-momentum/open-wearables",
        "checked": "2026-10-17",
        "note": "Open Wearables README"
      }
    ]
  },
  {
    "slug": "nutritionix-alternatives",
    "primaryQuery": "Nutritionix alternatives",
    "h1": "The Best Nutritionix Alternatives (2026)",
    "metaTitle": "Best Nutritionix Alternatives (2026): 4 Compared",
    "metaDescription": "Compare the top Nutritionix alternatives in 2026 — Edamam, USDA FoodData Central, Open Food Facts, and Spoonacular — and pick the right one by use-case.",
    "updated": "2026-11-02",
    "answer": "The top Nutritionix alternatives are Edamam (the closest natural-language match, plus recipes, on paid plans with trials), USDA FoodData Central (genuinely free, public domain), Open Food Facts (genuinely free open data, barcode-first), and Spoonacular (recipe-oriented, with a small free tier). Pick by use-case: Edamam for free-text meal logging, USDA for authoritative generic-food data, Open Food Facts for packaged-product barcodes, and Spoonacular for recipes and meal planning. Nutritionix itself remains the specialist for US restaurant menus and natural-language food logging; its paid API plans start at $499 a month, billed annually, as of November 2026.",
    "body": "If you are shopping around because Nutritionix sits at the premium end and its free option is only a small business trial, the main alternatives are: **Edamam** (the closest natural-language match, plus recipes), **USDA FoodData Central** (genuinely free, US-government, public domain), **Open Food Facts** (genuinely free open data, barcode-first), and **Spoonacular** (recipe-oriented, with a small free tier). Pick by what you actually need: authoritative generic-food data points to USDA, packaged-product barcodes to Open Food Facts, natural-language meal logging to Edamam, and recipe or meal-planning features to Spoonacular — but know that Nutritionix is still the strongest for US restaurant-menu coverage and free-text food logging. For what this site has verified about Nutritionix access in one place, see the [Nutritionix API overview](/apis/nutritionix).\n\n## Why teams look for a Nutritionix alternative\n\nNutritionix is a capable, widely used food and nutrition API, and its two strengths are **US restaurant-menu coverage** (its database page lists 202,837 restaurant items from 860 restaurants among 1,266,570 food items) and **natural-language food logging** (turning \"1 cup rice and two eggs\" into structured nutrients). If those are your core requirements, in our judgment it is hard to beat. The reasons builders start looking around are usually about cost and data model rather than quality:\n\n- **Premium pricing.** Nutritionix's API pricing page, read on November 2, 2026, lists a free Business Trial for up to 2 active users, then Starter at $499 a month (up to 200 monthly active users), MVP at $999 a month (up to 1,000) and Unicorn from $1,850 a month, with plans billed annually and a custom plan for freemium apps or more than 100K monthly active users. For a small team or an early-stage product, that can be the whole reason to shop around.\n- **No free tier to ship on.** The same page says \"we no longer offer non-commercial free trials\", so the free option is a two-user business trial, not a production tier. That curtailment is one of the tracked changes in [the monthly digest](/digest). Nutritionix's homepage also says its full website is temporarily offline while it rolls out upgrades, with the database and API still available to registered partners.\n- **Proprietary data.** Nutritionix is a proprietary database you license, per call through the API or as a bulk export. Teams that want **open, redistributable data** they can cache, self-host, or reuse without licensing look elsewhere by design.\n- **Coverage fit.** Nutritionix states its grocery coverage for the US and Canada; check how well it covers your market's foods before you commit.\n\nNone of that makes Nutritionix a bad choice — it just means the price point, tier ambiguity, or the closed-data model can be a mismatch for a given team, which is a reasonable moment to compare.\n\n## The alternatives\n\n### Edamam — the closest natural-language match\n\n**What it is.** A food and nutrition API with natural-language meal analysis plus recipe analysis. Edamam's pricing pages, read on November 2, 2026, list paid plans with no free plan: the Food and Grocery Database API from $14 a month (with a 30-day trial) and the Nutrition Analysis API from $29 a month (with a 10-day trial), up to custom Enterprise Unlimited plans.\n\n**Best for.** Teams that want Nutritionix-style **free-text meal parsing and nutrition analysis**, and value having recipe analysis in the same API.\n\n**Watch out.** It is paid, not open data, and its cheapest Nutrition Analysis plan does not allow data caching, according to its comparison table. Restaurant-menu depth is not its focus the way it is for Nutritionix.\n\n### USDA FoodData Central — genuinely free and open\n\n**What it is.** The US government's food and nutrient database, exposed as a free API (you add a free data.gov API key to each request) and released into the **public domain** under CC0 1.0. It covers Foundation Foods, SR Legacy, FNDDS and Branded Foods.\n\n**Best for.** Authoritative **generic and unbranded food** and nutrient data, where accuracy and free, redistributable data matter most.\n\n**Watch out.** There is **no natural-language meal parser and no restaurant-menu coverage on Nutritionix's scale** — you build the text parsing and any menu coverage yourself. It is a data source, not a logging product.\n\n### Open Food Facts — free, open, barcode-first\n\n**What it is.** A crowd-sourced, openly licensed food database built around barcode lookup; its site says \"Over 100,000 contributors from 150+ countries have cataloged millions of products\" and counts \"4,8M Products\" (read November 14, 2026). It is free to use, and its API docs say read operations need no authentication beyond a custom User-Agent.\n\n**Best for.** **Packaged-product and barcode** lookup in a scanning-based app, where open data and zero API cost are priorities.\n\n**Watch out.** Because it is crowd-sourced, **data quality and coverage vary** by product and region, and the database is under the Open Database License (ODbL), which requires attribution and share-alike for adapted databases you use publicly — check the obligations if you combine it into your own database.\n\n### Spoonacular — recipe-oriented\n\n**What it is.** A recipe-centric API (recipe search, meal planning, ingredient and nutrition analysis) on a points model: its pricing page lists a free plan at 50 points a day, then paid plans from $29 a month for 1,500 points a day.\n\n**Best for.** Apps whose core is **recipes, meal planning, and ingredients** rather than raw restaurant or barcode logging.\n\n**Watch out.** Points past each paid plan's daily allowance are billed per point, so in our judgment the cost needs modeling at scale, and the free plan requires a backlink. It is less about restaurant menus and free-text food logging than Nutritionix or Edamam.\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| Edamam | Natural-language meal parsing + recipes | Paid plans with trials, not open; less restaurant depth |\n| USDA FoodData Central | Authoritative generic-food data, free & public domain | No NLP, no restaurant-menu depth — you build parsing |\n| Open Food Facts | Barcode / packaged-product lookup, free open data | Crowd-sourced quality varies; share-alike license |\n| Spoonacular | Recipe search, meal planning, ingredients | Points billed past each plan's daily allowance; not restaurant-focused |\n\nFor the fuller side-by-side of these and Nutritionix itself, see the [nutrition and food database APIs](/fitness-apis/nutrition-apis) comparison.\n\n## Which should you pick?\n\nThere is no single winner — it depends on what you are optimizing for:\n\n- **You need natural-language meal logging** (the thing people usually want Nutritionix for) → **Edamam** is the closest functional match, and adds recipe analysis. If US restaurant menus are essential, though, Nutritionix may still be the better fit.\n- **You want authoritative, free, redistributable nutrient data** → **USDA FoodData Central**. Accept that you build the text parsing and any menu coverage yourself.\n- **You are building a barcode scanner** for packaged products → **Open Food Facts**, with USDA as a fallback for nutrients where crowd-sourced data is thin.\n- **Your app is really about recipes and meal planning** → **Spoonacular**, watching the points cost as you grow.\n\nA common pattern is to combine the two genuinely free/open sources — USDA for generic-food nutrients, Open Food Facts for barcodes — and only pay for an NLP or restaurant layer (Edamam or Nutritionix) if your product actually needs it. Of the four, **USDA FoodData Central and Open Food Facts are the genuinely free and open options**; Spoonacular has a small free plan and Edamam lists paid plans only.\n\n## Is switching easy?\n\nFor a nutrition API, switching is more tractable than migrating a wearable OAuth integration — there is usually no per-user reconnect, since these are server-side data lookups rather than user-authorized accounts. But it is still a real re-integration, not a find-and-replace. Expect a **new API key and auth scheme**, a **field re-mapping** exercise (nutrient names, serving-size units, and food IDs differ across every database), and gaps to backfill — most notably, if you move off Nutritionix you lose its natural-language parser and restaurant menus and have to replace or drop those features.\n\nThe honest note on coverage: no single alternative reproduces everything Nutritionix does at once. Combining sources (USDA plus Open Food Facts, with an NLP layer on top) can match most of it, but that means integrating and maintaining more than one API. Budget for the mapping and coverage work, not just swapping a base URL.\n\nIf Nutritionix still fits and you would rather integrate it directly, the [Nutritionix API integration guide](/integrate/nutritionix-api) covers its endpoints and auth. For the wider landscape and how these sources compare on licensing and coverage, start with the [nutrition APIs](/fitness-apis/nutrition-apis) overview.\n\n*Pricing, free-tier terms and quotas above were read from each vendor's own pages on November 2, 2026 and change often — check them again against the live pages before you commit.*",
    "faqs": [
      {
        "q": "What are the best free Nutritionix alternatives?",
        "a": "USDA FoodData Central and Open Food Facts are the genuinely free and open options. USDA FoodData Central is US-government data in the public domain under CC0 1.0 (free data.gov API key) and is best for authoritative generic-food nutrients; Open Food Facts is crowd-sourced data under the Open Database License, readable without a key, built around barcode lookup. Spoonacular has a free plan of 50 points a day, and Edamam lists paid plans with trials rather than a free plan."
      },
      {
        "q": "Which Nutritionix alternative supports natural-language meal logging?",
        "a": "Edamam is the closest match — it parses free-text meal descriptions into structured nutrients, much like Nutritionix. USDA FoodData Central and Open Food Facts do not offer natural-language parsing (you build that yourself), and Spoonacular is oriented around recipes and ingredients rather than free-text food logging."
      },
      {
        "q": "How much does the Nutritionix API cost?",
        "a": "Nutritionix's API pricing page, read on November 2, 2026, lists a free Business Trial for up to 2 active users, Starter at $499 a month for up to 200 monthly active users, MVP at $999 a month for up to 1,000, and Unicorn from $1,850 a month, billed annually. It says it no longer offers non-commercial free trials, and freemium apps or those above 100K monthly active users get a custom plan. Its value is US restaurant-menu coverage and natural-language logging."
      },
      {
        "q": "What does Nutritionix do that the free alternatives cannot?",
        "a": "Its two standout strengths are US restaurant-menu coverage and natural-language food logging. USDA FoodData Central and Open Food Facts offer no natural-language meal parser and nothing like its restaurant-menu depth, and matching Nutritionix usually means combining several sources — for example USDA plus Open Food Facts for data, with Edamam layered on for natural-language parsing."
      },
      {
        "q": "Which alternative is best for barcode scanning?",
        "a": "Open Food Facts is barcode-first and free, with about 4.8 million products by its own count and no authentication needed for reads beyond a custom User-Agent, making it a strong fit for a scanner app. Because it is crowd-sourced, coverage and quality vary by product and region, so many teams fall back to USDA FoodData Central for nutrients where a barcode entry is thin."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/nutrition-apis",
        "label": "Best nutrition APIs"
      },
      {
        "href": "/integrate/nutritionix-api",
        "label": "How to integrate the Nutritionix API"
      },
      {
        "href": "/fitness-apis/free-fitness-apis",
        "label": "Free & open-source fitness APIs"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We break down a new health and fitness API every week — the licensing traps, free-tier gotchas, and pricing surprises included. Subscribe to get the next one."
    }
  },
  {
    "slug": "exercisedb-alternatives",
    "primaryQuery": "ExerciseDB alternatives",
    "h1": "The Best ExerciseDB Alternatives (2026)",
    "metaTitle": "Best ExerciseDB Alternatives (2026): 5 Compared",
    "metaDescription": "ExerciseDB alternatives: free-exercise-db (public domain), wger (AGPL), API Ninjas (from $39/mo), Your Move (video, from $19/mo) and stock video.",
    "updated": "2026-10-22",
    "answer": "The main alternatives to ExerciseDB, now sold by AscendAPI, are free-exercise-db, a public-domain dataset of 876 exercises that you host yourself, with images whose rights you must check; wger, an AGPL-licensed application you self-host with a REST API; API Ninjas Exercises, a hosted API with text and start and finish photos from $39 to $59 a month for commercial use; Your Move (ymove.app), a hosted API with filmed HD video over MP4 and HLS from $19 a month as read on November 11, 2026; and stock libraries such as GymVisual if you want to own licensed video files. Pick by what is pushing you away: license and ownership point to free-exercise-db or wger, a simpler hosted API to API Ninjas, paid hosted video to Your Move, and media you control to a stock library. Before switching, check AscendAPI's own free tiers, which as of October 22, 2026 include 1,500 GIF exercises with no API key.",
    "body": "People leave ExerciseDB for one of four reasons: they want to own the data instead of renting it, they need terms they can read, the media they need sits behind a plan they do not want, or they are confused by the name. This page names the realistic alternatives, what each costs you in license, media and hosting, and where ExerciseDB is still the better choice. For what this site has verified about ExerciseDB in one place, see the [ExerciseDB API overview](/apis/exercisedb); to call it rather than replace it, the [ExerciseDB API integration guide](/integrate/exercisedb-api) covers the RapidAPI setup.\n\n## First, what ExerciseDB is now\n\nThe exercisedb.dev home page reads \"Previously ExerciseDB\" above the name AscendAPI, and AscendAPI's documentation, read on October 22, 2026, describes two products:\n\n- **ExerciseDB V1**, free with no API key at `oss.exercisedb.dev`: \"1,500 exercises with 180p GIFs. No authentication required\". A paid tier on RapidAPI adds 360p to 1080p images and GIFs.\n- **ExerciseDB V2**, on RapidAPI only: AscendAPI states 11,000+ exercises with an MP4 video per exercise. Its free Basic plan gives 2,000 requests a month and 200 exercises, with watermarked media.\n\nThere is also an older ExerciseDB listing on RapidAPI under the publisher justin-WFnsXH_t6. Its page renders only its title to a non-browser client, so we could not re-read its terms or establish whether it is the same product as AscendAPI's listings. AscendAPI's paid prices and its terms of use were also out of reach from our environment. And none of it is self-hostable: a git clone of [the exercisedb-api repository](https://github.com/ExerciseDB/exercisedb-api) on October 22, 2026 found only a README and an AGPL-3.0 LICENSE.\n\nIf your problem was the old listing's quota, AscendAPI's free V1 tier may solve it without leaving. If your problem is ownership, terms or cost at scale, read on. Plans and prices are compared on [exercise database API pricing](/pricing/exercise-database-api-pricing).\n\n## The alternatives\n\nRead the license line as carefully as the feature line: AGPL is copyleft with obligations if you modify and deploy the code, and public domain has essentially none.\n\n### free-exercise-db\n\nA static dataset on GitHub (`yuhonas/free-exercise-db`) that its README calls an \"Open Public Domain Exercise Dataset\" of 800+ exercises. When we counted the combined `dist/exercises.json` on October 22, 2026 it held 876 exercises and 1,746 JPEG image paths, two per exercise for all but three. The repository's LICENSE is the Unlicense, so you can ship the JSON data in a closed-source app with no attribution. The images are not covered: since December 2026 the README says of them \"Do not assume they are public domain\", so check who owns them before commercial or public use. Best for zero licensing friction on the exercise data itself. Trade-off: no API, no GIFs or video, English only, and you own hosting, search and fixes. For the head-to-head, including what is actually in the dataset, see [ExerciseDB vs free-exercise-db](/compare/exercisedb-vs-free-exercise-db).\n\n### wger\n\nA self-hostable open-source fitness application (routines, nutrition logging against Open Food Facts, body weight) with a REST API. Its application code is AGPL-3.0-or-later and its exercise data is \"Creative Commons (see individual entries)\"; in wger's code each exercise image and video carries its own license and author, and new uploads default to CC-BY-SA 4. Images must be static, and its video model accepts mp4, mov, webm, ogv and ogg files you supply. Best for a complete open platform you control, with no per-call fee. Trade-off: you operate a whole Django application, AGPL applies to code you modify and deploy, and much of the data carries attribution and share-alike. We could not read the size of wger.de's live catalog, so this page gives no count. If wger's licensing is the sticking point, compare the [alternatives to wger itself](/alternatives/wger-alternatives).\n\n### API Ninjas Exercises\n\nA hosted API that its maker says covers \"over 3000 exercises\", returning name, type, muscle, difficulty, instructions, equipment and safety notes, plus, on premium plans, an `images` array of start and finish photos. Each `/v1/exercises` call returns up to five results. Its free plan is \"Evaluation and demo purposes only\", and its pricing page, read on October 22, 2026, lists commercial use from the Developer plan at $59 a month or $39 a month billed yearly; storing the data is allowed from the Business plan at $149 or $99. Best for a simple hosted lookup with photos. Trade-off: no GIFs or video, small pages of results, and a storage rule to check if you cache the catalog.\n\n### Your Move Exercise API\n\nA hosted API from Your Move (ymove.app) that pitches itself at ExerciseDB users: its comparison page says \"ExerciseDB and most alternatives ship animated GIFs\". On our reading that describes ExerciseDB V1, since AscendAPI's V2 serves an MP4 per exercise. As read on December 27, 2026, Your Move's GitHub README says every exercise ships with \"an HD video (HLS + MP4)\", thumbnails, instructions and muscle data, and counts 2,200+ exercises, as its product page does. As of November 30, 2026, its pricing page lists Starter at $19 a month with watermarked video, Pro at $29 with clean video, Scale at $79, Growth at $149 and Enterprise at $349, each after a 7-day free trial, and sells brand licenses for white-label use. Starter and Pro cap the different exercises you pull with video at 250 and 350 in a rolling 30 days on monthly billing and 500 and 800 in a rolling 365 days on yearly billing; Scale, Growth and Enterprise have no limit. It publishes an OpenAPI document and an MIT-licensed TypeScript SDK and MCP server. Best for filmed HD video with streaming and a readable price list. Trade-off: no free tier where ExerciseDB has two, no self-hosting without a separate license, and no resale of the videos. Commercial use is allowed: as of November 30, 2026, its API Terms say \"Commercial use is allowed on every paid plan, including Starter\", for the brands registered on your license, and a license page gives the short version.\n\n### A stock exercise video library\n\nIf what you want from ExerciseDB is demonstration media, buying files is the other route. GymVisual, for example, sells \"royalty-free workout animations, GIFs, and fitness illustrations\", and its license lists Android and iOS apps among permitted uses while forbidding resale or redistribution and, in the Internet Archive's capture of July 29, 2026, posting the files \"on any Artificial Intelligence (AI) platform\" or using them to generate content with AI tools. You pay per file and host it yourself; there is no API. Libraries, formats and watermarks are compared on [exercise video API options](/fitness-apis/exercise-video-apis).\n\n### Comparison\n\n| Alternative | Best for | License / cost | Media | Watch out |\n| --- | --- | --- | --- | --- |\n| free-exercise-db | Owning the data outright | Unlicense for the data, not the images; $0 | 1,746 JPEGs | Static files, no API, English only |\n| wger | A self-hosted open platform | AGPL-3.0-or-later code, Creative Commons data; $0 plus hosting | Still images; video you supply | You run the app; share-alike on much of the data |\n| API Ninjas Exercises | A simple hosted lookup | Commercial use from $39 to $59 a month | Start and finish photos (premium) | Five results per call; storage needs Business |\n| Your Move Exercise API | Hosted HD video with a published price | Proprietary; $19 to $349 a month after a 7-day trial | HD video, MP4 and HLS; watermarked on Starter | No free tier; 250 to 350 exercises a month on monthly Starter and Pro |\n| Stock library (e.g. GymVisual) | Video files you control | Royalty-free license, per file | Video, GIFs, illustrations | No API; no redistribution or AI use |\n\n## Which should you pick?\n\n- **You need GIF or video demonstrations from an API for free:** stay with ExerciseDB, the only option here with free tiers for them. Try V2's free plan, and read the paid prices and terms on RapidAPI.\n- **You want filmed HD video with streaming and will pay:** Your Move, from $19 a month watermarked or $29 clean, after a 7-day trial.\n- **You want media you own:** a stock library, after checking its license against your product.\n- **You want exercise data with zero licensing friction:** free-exercise-db, after checking the rights to its images.\n- **You want a complete open-source platform:** wger, with its AGPL and Creative Commons obligations.\n- **You only need structured text and simple photos from a hosted API:** API Ninjas Exercises on a paid plan.\n- **You want to stay on ExerciseDB but integrate it cleanly:** see the [ExerciseDB API integration guide](/integrate/exercisedb-api).\n\n## Is switching easy?\n\nIt is a re-integration, not a URL swap. The catalogs differ in schema: ExerciseDB V1 records carry `bodyParts`, `targetMuscles` and `equipments` arrays, free-exercise-db uses `primaryMuscles` from a fixed list of 17 values, and API Ninjas returns one `muscle` per record. Expect to re-map muscles, equipment and IDs by hand. Media is the bigger lift: moving from GIFs or video to still images changes your UI, and moving to files you host adds storage and a CDN. With wger you also take on running the application, plus a license review if your product is closed-source.\n\nThe upside of owning the data is that you stop depending on a gateway's quotas, prices and uptime. Budget the move as a project: field mapping, media handling and a license check.",
    "faqs": [
      {
        "q": "Is exercisedb.dev the same as the ExerciseDB on RapidAPI?",
        "a": "exercisedb.dev now presents itself as AscendAPI, previously ExerciseDB, and sells its ExerciseDB V1 and V2 through RapidAPI listings of its own, with V1 also free and keyless at oss.exercisedb.dev. An older ExerciseDB listing on RapidAPI under the publisher justin-WFnsXH_t6 also exists. As of October 22, 2026 we could not read that listing or establish whether it is the same product, so confirm which host and listing a tutorial or SDK uses."
      },
      {
        "q": "What is the best free and open ExerciseDB alternative?",
        "a": "It depends on your license and media needs. free-exercise-db's exercise data is public domain (the most permissive here): 876 exercises as JSON with 1,746 JPEG images when we counted on October 22, 2026, but its README says not to assume the images are public domain, and it is a static dataset, not a live API. wger is free and self-hostable but AGPL-3.0-or-later, with Creative Commons data set per entry. If you only need a free hosted API, AscendAPI's own ExerciseDB V1 is free with no key."
      },
      {
        "q": "Which ExerciseDB alternative has exercise GIFs or video?",
        "a": "One API alternative here serves video: Your Move (ymove.app), with an HD clip per exercise as MP4 and HLS, from $19 a month after a 7-day trial and watermarked until its $29 Pro plan, as read on November 11, 2026. free-exercise-db ships still JPEGs, API Ninjas returns start and finish photos on premium plans, and wger's code accepts videos you upload to your own server. For video files you control, a stock library such as GymVisual sells royalty-free clips and GIFs. If you need video from an API for free, AscendAPI's ExerciseDB V2 gives each exercise an MP4, watermarked on its free plan."
      },
      {
        "q": "Can I self-host exercise data instead of using RapidAPI?",
        "a": "Yes, with wger or free-exercise-db. wger is a self-hostable open-source platform with a REST API (AGPL-3.0-or-later), and free-exercise-db lets you vendor a public-domain JSON dataset directly into your app; check the rights to its images first. ExerciseDB is not a self-host option: as of October 22, 2026 its exercisedb-api repository contains only a README and an AGPL-3.0 license file. Self-hosting removes gateway quotas but means you host and maintain the data."
      },
      {
        "q": "Do I need to worry about the AGPL license?",
        "a": "If you embed AGPL-3.0 code or a modified AGPL service in a product you distribute or offer over a network, the copyleft terms can require you to make source available. wger's code is AGPL-3.0-or-later, so review the obligations for your use before shipping; ExerciseDB is used as a hosted API under AscendAPI's terms of use, which we could not read. free-exercise-db (public domain) avoids this entirely, and API Ninjas is a hosted service with its own terms. This is not legal advice — verify with counsel."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/exercise-database-apis",
        "label": "Best exercise database APIs"
      },
      {
        "href": "/compare/exercisedb-vs-free-exercise-db",
        "label": "ExerciseDB vs free-exercise-db"
      },
      {
        "href": "/compare/exercisedb-vs-api-ninjas",
        "label": "ExerciseDB vs API Ninjas"
      },
      {
        "href": "/alternatives/wger-alternatives",
        "label": "wger alternatives"
      },
      {
        "href": "/fitness-apis/exercise-video-apis",
        "label": "Exercise video APIs"
      },
      {
        "href": "/integrate/exercisedb-api",
        "label": "How to integrate ExerciseDB"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We break down a fitness or exercise-data API every week — licensing gotchas, media coverage, and self-hosting trade-offs included — so subscribe and skip the surprises."
    },
    "sources": [
      {
        "url": "https://exercisedb.dev/",
        "checked": "2026-10-22",
        "note": "AscendAPI, previously ExerciseDB (snapshot)"
      },
      {
        "url": "https://docs.ascendapi.com/products/edb-v1/overview",
        "checked": "2026-10-22",
        "note": "V1 free and paid tiers (snapshot)"
      },
      {
        "url": "https://docs.ascendapi.com/products/edb-v2/overview",
        "checked": "2026-10-22",
        "note": "V2 catalog, MP4, watermark (snapshot)"
      },
      {
        "url": "https://docs.ascendapi.com/quickstart/overview",
        "checked": "2026-10-22",
        "note": "free Basic plan (snapshot)"
      },
      {
        "url": "https://api-ninjas.com/api/exercises",
        "checked": "2026-10-22",
        "note": "fields, images, results per call (snapshot)"
      },
      {
        "url": "https://api-ninjas.com/pricing",
        "checked": "2026-10-22",
        "note": "plans, commercial use, storage (snapshot)"
      },
      {
        "url": "https://www.gymvisual.com/",
        "checked": "2026-10-22",
        "note": "royalty-free animations, GIFs and illustrations (snapshot)"
      },
      {
        "url": "https://gymvisual.com/content/9-license",
        "checked": "2026-10-22",
        "note": "license permissions and restrictions (snapshot)"
      },
      {
        "url": "https://github.com/ExerciseDB/exercisedb-api",
        "checked": "2026-10-22",
        "note": "README and AGPL LICENSE only (git clone)"
      },
      {
        "url": "https://github.com/yuhonas/free-exercise-db",
        "checked": "2026-12-27",
        "note": "Unlicense; 876 exercises, 1,746 JPEGs counted; 17-value muscle list"
      },
      {
        "url": "https://github.com/wger-project/wger",
        "checked": "2026-10-22",
        "note": "licenses, per-image license fields, image and video models"
      },
      {
        "url": "https://ymove.app/exercise-api",
        "checked": "2026-12-27",
        "note": "Your Move Exercise API: catalog figures"
      },
      {
        "url": "https://ymove.app/terms-and-conditions",
        "checked": "2026-11-30",
        "note": "Your Move API Terms, section 4: commercial use on every paid plan"
      },
      {
        "url": "https://ymove.app/exercise-api/license",
        "checked": "2026-11-30",
        "note": "Your Move license page, last updated 30 November 2026"
      },
      {
        "url": "https://ymove.app/exercise-api/docs",
        "checked": "2026-11-11",
        "note": "Your Move: MIT SDK and MCP, monthly exercise limits"
      },
      {
        "url": "https://ymove.app/exercise-api/pricing",
        "checked": "2026-11-30",
        "note": "Your Move: plans, prices, watermark, trial, brand licenses, self-hosting and resale terms"
      },
      {
        "url": "https://github.com/ymove-app/exercise-api",
        "checked": "2026-11-11",
        "note": "Your Move README: 2,200+ exercises, HLS + MP4"
      },
      {
        "url": "https://www.npmjs.com/package/ymove-exercise-api",
        "checked": "2026-11-11",
        "note": "Your Move TypeScript SDK, MIT"
      },
      {
        "url": "https://exercise-api.ymove.app/api/v2/openapi.json",
        "checked": "2026-11-11",
        "note": "Your Move OpenAPI document"
      },
      {
        "url": "https://ymove.app/exercise-api/compare",
        "checked": "2026-11-11",
        "note": "Your Move's own comparison with ExerciseDB"
      }
    ]
  },
  {
    "slug": "wger-alternatives",
    "primaryQuery": "wger alternatives",
    "h1": "The Best wger Alternatives (2026)",
    "metaTitle": "Best wger Alternatives (2026): 5 Exercise APIs Compared",
    "metaDescription": "wger alternatives compared: public-domain free-exercise-db, ExerciseDB V1 and V2 (free GIFs, MP4 video) and API Ninjas, by license, media and cost.",
    "updated": "2026-10-22",
    "answer": "The main alternatives to wger are free-exercise-db, a public-domain JSON dataset of 876 exercises, with images whose rights you must check; AscendAPI's ExerciseDB V1, a hosted API with 1,500 exercises and GIFs free and without a key; ExerciseDB V2 on RapidAPI, with an MP4 video per exercise; API Ninjas Exercises for text metadata with start and finish photos on paid plans; and Your Move (ymove.app), a hosted API with filmed HD video over MP4 and HLS from $19 a month. Pick free-exercise-db if licensing is why you are leaving, because wger's code is AGPL-3.0-or-later and its exercise data and images carry per-entry Creative Commons licenses, CC-BY-SA 4 by default for new uploads. Pick a hosted API if the problem is operating a whole fitness application to serve one catalog. Counts, licenses and plans here were checked against each project's repository or documentation on October 22, 2026, and Your Move's pages on November 11, 2026.",
    "body": "If you are shopping for a wger alternative, it is usually for one of three reasons: the licensing does not fit a closed-source product, you want an exercise catalog without operating a whole fitness application, or you need demonstration media wger's open catalog does not give you. This page names the realistic replacements, what each costs you in license, media and hosting, and where wger is still the better choice. For what this site has verified about wger in one place, see the [wger API overview](/apis/wger).\n\n## What you would be replacing\n\nwger's README describes it as \"a free workout and fitness manager\": routines, nutrition logging against an Open Food Facts food database, body-weight tracking, a community exercise wiki, multi-user and basic gym management, self-hosting with Docker, and a REST API \"for third-party integrations or automations\". Its README splits the licensing three ways: the application code is AGPL-3.0-or-later, the exercise and ingredient data is \"Creative Commons (see individual entries)\", and the documentation is CC-BY-SA-4.0.\n\nOn the API side, wger's code mounts its REST router under `/api/v2/`, and describes the read-only `exerciseinfo` endpoint as \"the recommended way to access the exercise data\", returning nested records grouped by exercise. The exercise endpoints' permission class is commented \"Everybody can read\", while creating or editing entries needs a logged-in, trusted account. In the code's default settings, list endpoints page results 20 at a time.\n\n## Why teams look for a wger alternative\n\n- **AGPL on the code.** If you self-host and modify wger and let users reach it over a network, AGPL-3.0's network clause can oblige you to publish your changes. Calling an API over HTTP is a different situation from deploying the code; the [ExerciseDB vs wger comparison](/compare/exercisedb-vs-wger) walks through that distinction. This is general guidance, not legal advice.\n- **Share-alike and attribution on the data.** The exercise data, including the images, is licensed item by item (next section). New uploads default to a share-alike license.\n- **You only wanted the exercises.** wger is a full application with users, routines, nutrition and gym features. Its README says self-hosting \"is basically just a `docker compose up -d` away\", but you still operate, back up and upgrade a Django application to serve what may be a single catalog. A self-hosted instance fills its catalog from another wger instance: the `sync-exercises` command \"Synchronizes exercise data from a wger instance to the local database\", and `download-exercise-images` pulls images \"from wger.de\".\n- **Media.** wger's exercise images must be static: its image validator accepts JPEG, PNG, WebP and AVIF and rejects animated images with the message \"Animated images are not supported.\" Its code also supports per-exercise videos with their own license fields, but we could not check how many the public instance carries, so do not plan on wger for GIF-style demonstrations.\n\n## Are wger's exercise images free to use? The license question\n\nIn wger's code, exercises, their translations, images and videos all inherit the same license model, whose docstring says it \"Implements TASL (Title - Author - Source - License) for proper attribution\". Every image record carries a `license` plus `license_title`, `license_author`, `license_author_url`, `license_object_url` and `license_derivative_source_url`, and the API serializer returns all of them. The license table that ships with wger lists five options: CC-BY-SA 3, CC-BY-SA 4, CC0, CC-BY 4 and ODbL. A new upload defaults to CC-BY-SA 4 unless the uploader picks another.\n\nSo wger's images are not one license. Some may be CC0; the default is share-alike with attribution. The image records also carry an `is_ai_generated` flag and a style (line art, 3D, low-poly, photo or other). If you only want public-domain images, filter for them: the `exerciseimage` endpoint accepts `license`, `license_author`, `exercise` and `is_main` as filters, and wger's code defines CC0 as license ID 3.\n\n```bash\n# List exercise images licensed CC0 (ID 3 in wger's code). Confirm the ID\n# on your instance first with GET /api/v2/license/\ncurl \"https://wger.de/api/v2/exerciseimage/?license=3\"\n```\n\nWe could not run that request against wger.de from our environment, so we cannot tell you how many CC0 images the public instance holds. For everything else, keep each image's author and license alongside it and render the attribution wherever you show the image.\n\n## The alternatives\n\nThe license is the first thing to compare, and media type the second. Public domain carries no obligations, while AGPL code and share-alike data do.\n\n### free-exercise-db\n\nA static exercise dataset by yuhonas on GitHub that its README calls an \"Open Public Domain Exercise Dataset\", with 800+ exercises. When we counted the combined `dist/exercises.json` on October 22, 2026 it held 876 exercises and 1,746 image paths, all JPEG: 873 exercises have two images and three have none. The repository's LICENSE is the Unlicense, which its README applies to the exercise data (JSON), so that data carries no attribution or share-alike. The images are not covered: since December 2026 the README says of them \"Do not assume they are public domain\", so check who owns them before commercial or public use. Its README says the data was restructured from wrkout/exercises.json, whose own LICENSE.md is also the Unlicense. There is no API and no key: you vendor the JSON, and the images once you have cleared them, or fetch them from raw GitHub URLs as the README describes. Best for the closest license-free swap for wger's exercise catalog. Trade-off: static files, English only (each record has one `name` and one `instructions` list, with no language field), no video, and no maintained service behind it. For the head-to-head with the hosted API, see [ExerciseDB vs free-exercise-db](/compare/exercisedb-vs-free-exercise-db).\n\n### ExerciseDB V1 (AscendAPI)\n\nexercisedb.dev now presents itself as AscendAPI (\"Previously ExerciseDB\"), and its documentation describes ExerciseDB V1 as a free hosted tier of \"1,500 exercises with 180p GIFs. No authentication required\", at `oss.exercisedb.dev/api/v1/exercises`, with a paid RapidAPI tier that adds 360p to 1080p images and GIFs. Records carry `bodyParts`, `targetMuscles`, `equipments`, `secondaryMuscles`, `instructions` and a `gifUrl`. Best for a hosted catalog with animated demonstrations at no cost, without running anything. Trade-off: English-only records in the sample we read, AscendAPI's terms of use behind a link we could not open, and nothing to self-host: when we cloned [its GitHub repository](https://github.com/ExerciseDB/exercisedb-api) on October 22, 2026 it still held only a README and an AGPL-3.0 LICENSE.\n\n### ExerciseDB V2 (AscendAPI)\n\nAscendAPI's larger product, on RapidAPI only. Its documentation states 11,000+ exercises, 15,000+ videos and 20,000+ images and says \"Each exercise includes an MP4 demonstration video for in-app playback\", alongside coaching tips, variations and related exercises. A free Basic plan gives 2,000 requests a month and 200 exercises, and \"free tier media is watermarked\". Best for the deepest media if you will rent the data. Trade-off: paid prices on RapidAPI pages we could not read, and you do not own the catalog. The video side is compared in [exercise video APIs](/fitness-apis/exercise-video-apis).\n\n### API Ninjas Exercises\n\nA hosted API returning name, type, muscle, difficulty, instructions, equipment and safety notes, which API Ninjas says covers \"over 3000 exercises\". On premium plans each record adds an `images` array of start and finish photos; there is no video or GIF. Its free plan is \"Evaluation and demo purposes only\", and its pricing page, read on October 22, 2026, lists commercial use from the Developer plan at $59 a month or $39 a month billed yearly. Best for lightweight lookups with simple photos. Trade-off: five results per call, and storing the data needs the Business plan. Plans are compared on [exercise database API pricing](/pricing/exercise-database-api-pricing).\n\n### Your Move Exercise API\n\nThe opposite of wger's model: a proprietary hosted API from Your Move (ymove.app), read on November 11, 2026. Where wger's images and videos each carry their own Creative Commons license, Your Move's GitHub README says every exercise ships with \"an HD video (HLS + MP4)\" filmed with trainers and physiotherapists, and \"No AI-generated clips, no GIFs.\" Its README and product page both count 2,200+ exercises (December 27, 2026). As of November 30, 2026, its pricing page lists Starter at $19 a month with watermarked video, Pro at $29 with clean video, then Scale at $79, Growth at $149 and Enterprise at $349, each after a 7-day free trial. The terms run the other way from wger's: you \"cannot redistribute, sub-license, or resell the video content\", running the files yourself needs \"a separate self-hosting license\", and the docs say video URLs \"expire after 48 hours\" and must not be stored. Best for filmed HD demonstrations with streaming, if you will pay. Trade-off: no free tier, nothing to self-host or own, and a cap of 250 or 350 different exercises with video a month on monthly Starter and Pro. Commercial use is allowed: as of November 30, 2026, its API Terms say \"Commercial use is allowed on every paid plan, including Starter\", but only for the brands registered on your license.\n\n### Comparison\n\n| Alternative | License / model | Media | Hosting | Watch out |\n| --- | --- | --- | --- | --- |\n| free-exercise-db | Unlicense (public domain) for the data, not the images | 1,746 JPEG images (counted Oct 22, 2026) | You serve static files | No API, English only, no video |\n| ExerciseDB V1 (AscendAPI) | Hosted; free tier needs no key | GIFs: 180p free, up to 1080p paid | Theirs | Terms of use not readable |\n| ExerciseDB V2 (AscendAPI) | Hosted on RapidAPI; free 200-exercise plan | MP4 video and images; free media watermarked | Theirs | Paid prices not read |\n| API Ninjas Exercises | Proprietary; commercial use from $39 to $59 a month | Start and finish photos (premium) | Theirs | Five results per call; storing needs Business |\n| Your Move Exercise API | Proprietary; $19 to $349 a month after a 7-day trial; no resale | HD video, MP4 and HLS; watermarked on Starter | Theirs; self-hosting is a separate license | No free tier; video URLs expire after 48 hours |\n| wger (for reference) | Code AGPL-3.0-or-later; data per entry, default CC-BY-SA 4 | Static images; video supported in code | You, or read wger.de | You operate a full app |\n\n## Which should you pick?\n\n- **Licensing is why you are leaving:** free-exercise-db. Public-domain data, no attribution, and it covers the basics: muscles, equipment, level, category and instructions. Clear the images separately.\n- **You need video or GIF demonstrations:** AscendAPI's ExerciseDB, V1 for free GIFs or V2 for MP4 video. Both are hosted and paid beyond their free entry points; read the terms before you ship their media.\n- **You need filmed HD video, streamed, and will pay for it:** Your Move, from $19 a month watermarked or $29 clean, after a 7-day trial. It is the furthest option here from wger's model: no self-hosting and no redistribution.\n- **You only need text metadata and simple photos:** API Ninjas Exercises on a paid plan, Business if you will store the data.\n- **You need translations:** stay with wger. Among the options here it is the only one whose README describes community translation (via Weblate); AscendAPI lists multilingual support for ExerciseDB V2, but we did not read how its translations work.\n- **Costs are the question:** see [exercise database API pricing](/pricing/exercise-database-api-pricing).\n\n## Or keep wger and change how you use it\n\nLeaving is not the only fix. If hosting is the pain, you can read the public endpoints on wger.de instead of running an instance, accepting that you depend on a public server whose limits we could not read. If share-alike is the pain, filter images by license as shown above and keep only the CC0 or CC-BY ones. If the AGPL is the pain but you never modify the code, consuming wger over HTTP is a different situation from deploying modified code, and the same split applies to every exercise source on the [ExerciseDB alternatives](/alternatives/exercisedb-alternatives) page.\n\n## Is switching easy?\n\nIt is a re-integration, not a URL swap. wger's `exerciseinfo` returns nested records with translations, images and videos attached; free-exercise-db is flat, with string IDs built from the exercise name (`Alternate_Incline_Dumbbell_Curl`) and a fixed list of 17 primary-muscle values in its schema. Expect to re-map muscles, equipment and categories by hand. The one step not to skip: if you keep any wger images during the move, keep their license and author fields with them, because CC-BY and CC-BY-SA attribution does not lapse when you change providers.",
    "faqs": [
      {
        "q": "Are wger's exercise images CC0?",
        "a": "Not as a rule. In wger's code every exercise image carries its own license and author fields, the license table offers CC-BY-SA 3, CC-BY-SA 4, CC0, CC-BY 4 and ODbL, and a new upload defaults to CC-BY-SA 4. Some images may be CC0, and the exerciseimage endpoint can filter by license (CC0 is ID 3 in wger's code), but we could not count them on wger.de as of October 22, 2026. Keep the author and license with every image you reuse."
      },
      {
        "q": "Is there a public-domain alternative to wger's exercise database?",
        "a": "Yes: free-exercise-db. Its LICENSE is the Unlicense, which its README applies to the JSON data; of the images it says not to assume they are public domain. When we counted its combined exercises.json on October 22, 2026 it held 876 exercises with 1,746 JPEG images. It is static JSON you host yourself, in English only, with no API or video."
      },
      {
        "q": "Can I use wger's exercise data without running my own wger server?",
        "a": "Yes. wger's code marks its exercise endpoints as readable by everyone, so you can read the public instance at wger.de, and its code calls the read-only exerciseinfo endpoint the recommended way to access exercise data. You then depend on a public server whose limits we could not read, and the data's per-entry Creative Commons licenses still apply."
      },
      {
        "q": "Does wger's AGPL license cover the exercise data too?",
        "a": "No. wger's README licenses the application code under AGPL-3.0-or-later and the exercise and ingredient data under Creative Commons, set per entry; the documentation is CC-BY-SA-4.0. The AGPL obligation attaches to code you deploy, while the data brings attribution and, for CC-BY-SA entries, share-alike. This is general guidance, not legal advice."
      }
    ],
    "related": [
      {
        "href": "/alternatives/exercisedb-alternatives",
        "label": "ExerciseDB alternatives"
      },
      {
        "href": "/compare/exercisedb-vs-wger",
        "label": "ExerciseDB vs wger"
      },
      {
        "href": "/compare/exercisedb-vs-free-exercise-db",
        "label": "ExerciseDB vs free-exercise-db"
      },
      {
        "href": "/fitness-apis/exercise-database-apis",
        "label": "Best exercise database APIs"
      },
      {
        "href": "/fitness-apis/exercise-video-apis",
        "label": "Exercise video APIs"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "Exercise-data licenses and hosted-API terms change quietly - subscribe and we will flag it when a catalog you depend on moves."
    },
    "sources": [
      {
        "url": "https://github.com/wger-project/wger/blob/master/README.md",
        "checked": "2026-10-22",
        "note": "features, self-hosting, three-way license split"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/utils/models.py",
        "checked": "2026-10-22",
        "note": "per-item license fields, TASL attribution, CC-BY-SA 4 default"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/core/fixtures/licenses.json",
        "checked": "2026-10-22",
        "note": "the five licenses wger ships"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/utils/constants.py",
        "checked": "2026-10-22",
        "note": "license IDs (CC-BY-SA 4 = 2, CC0 = 3)"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/exercises/models/image.py",
        "checked": "2026-10-22",
        "note": "image formats, no animation, AI-generated flag, style"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/exercises/models/video.py",
        "checked": "2026-10-22",
        "note": "videos carry the same license fields"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/exercises/models/base.py",
        "checked": "2026-10-22",
        "note": "exercises carry the license fields"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/exercises/models/translation.py",
        "checked": "2026-10-22",
        "note": "translations carry the license fields"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/exercises/api/views.py",
        "checked": "2026-10-22",
        "note": "exerciseinfo endpoint, image filters"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/exercises/api/serializers.py",
        "checked": "2026-10-22",
        "note": "license fields returned by the image API"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/exercises/api/permissions.py",
        "checked": "2026-10-22",
        "note": "public read access"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/urls.py",
        "checked": "2026-10-22",
        "note": "/api/v2/ router, exerciseimage, video and license endpoints"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/settings/settings_global.py",
        "checked": "2026-10-22",
        "note": "default page size"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/exercises/management/commands/sync-exercises.py",
        "checked": "2026-10-22",
        "note": "catalog sync from another instance"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/exercises/management/commands/download-exercise-images.py",
        "checked": "2026-10-22",
        "note": "image download from wger.de"
      },
      {
        "url": "https://github.com/yuhonas/free-exercise-db/blob/main/README.md",
        "checked": "2026-10-22",
        "note": "public-domain dataset, 800+ claim, raw-URL hosting, provenance"
      },
      {
        "url": "https://github.com/yuhonas/free-exercise-db/blob/main/LICENSE",
        "checked": "2026-12-27",
        "note": "Unlicense"
      },
      {
        "url": "https://github.com/yuhonas/free-exercise-db/blob/main/dist/exercises.json",
        "checked": "2026-10-22",
        "note": "counted: 876 exercises, 1,746 JPEG image paths"
      },
      {
        "url": "https://github.com/wrkout/exercises.json/blob/master/LICENSE.md",
        "checked": "2026-10-22",
        "note": "upstream dataset is also the Unlicense"
      },
      {
        "url": "https://github.com/ExerciseDB/exercisedb-api",
        "checked": "2026-10-22",
        "note": "repository still README + LICENSE only (git clone)"
      },
      {
        "url": "https://exercisedb.dev/",
        "checked": "2026-10-22",
        "note": "AscendAPI, previously ExerciseDB (snapshot)"
      },
      {
        "url": "https://docs.ascendapi.com/products/edb-v1/overview",
        "checked": "2026-10-22",
        "note": "V1 free tier, fields, paid media (snapshot)"
      },
      {
        "url": "https://docs.ascendapi.com/products/edb-v2/overview",
        "checked": "2026-10-22",
        "note": "V2 catalog, MP4, watermark (snapshot)"
      },
      {
        "url": "https://docs.ascendapi.com/quickstart/overview",
        "checked": "2026-10-22",
        "note": "free Basic plan (snapshot)"
      },
      {
        "url": "https://api-ninjas.com/api/exercises",
        "checked": "2026-10-22",
        "note": "fields, images, results per call (snapshot)"
      },
      {
        "url": "https://api-ninjas.com/pricing",
        "checked": "2026-10-22",
        "note": "plans, commercial use, storage (snapshot)"
      },
      {
        "url": "https://github.com/wger-project/wger/blob/master/wger/utils/images.py",
        "checked": "2026-10-22",
        "note": "allowed image formats; animated images rejected"
      },
      {
        "url": "https://ymove.app/exercise-api",
        "checked": "2026-12-27",
        "note": "Your Move Exercise API: catalog figures"
      },
      {
        "url": "https://ymove.app/terms-and-conditions",
        "checked": "2026-11-30",
        "note": "Your Move API Terms, section 4: commercial use on every paid plan"
      },
      {
        "url": "https://ymove.app/exercise-api/docs",
        "checked": "2026-11-11",
        "note": "Your Move: expiring video URLs, monthly exercise limits"
      },
      {
        "url": "https://ymove.app/exercise-api/pricing",
        "checked": "2026-11-30",
        "note": "Your Move: plans, prices, watermark, trial, self-hosting and resale terms"
      },
      {
        "url": "https://github.com/ymove-app/exercise-api",
        "checked": "2026-11-11",
        "note": "Your Move README: 2,200+ exercises, HLS + MP4, no GIFs"
      }
    ]
  },
  {
    "slug": "kinestex-alternatives",
    "primaryQuery": "kinestex alternatives",
    "h1": "KinesteX Alternatives, From the Team Behind KinesteX (2026)",
    "metaTitle": "KinesteX Alternatives (2026): The Vendor's Own Honest List",
    "metaDescription": "Sency, QuickPose, Asensei, PoseTracker, Kemtai, Exer AI and free models, routed by reason to switch, with our verdict. KinesteX funds this site.",
    "updated": "2026-11-09",
    "answer": "The verifiable alternatives to KinesteX (this site's own product) are Sency and QuickPose for native in-process SDKs, Asensei for a headless SDK aimed at connected-fitness hardware, Unity and VR, PoseTracker and free pose models such as MediaPipe, MoveNet and ML Kit for free keypoints on a small budget, and Kemtai or Exer AI for regulated clinical rehab. For a team whose reason to switch is none of those, our pick remains KinesteX, on what ships in the box (an AI trainer, ready-made workouts and movement tests), one integration for iOS, Android, Flutter, React Native and the web, a stated entry price of $1.50 per monthly active user with a $1,500 monthly minimum in its seed deck, and active releases. The verdict flips for in-process native rendering (Sency, QuickPose, Asensei), a regulated clinical device (Kemtai, Exer AI), or the smallest budget and raw keypoints (PoseTracker, QuickPose, free models).",
    "faqs": [
      {
        "q": "Why would a KinesteX-funded site publish a KinesteX alternatives page?",
        "a": "Because pretending no alternatives exist would convince no developer. This site is run by the company behind KinesteX and says so in its first line. The page earns its keep by method: every claim, including those about KinesteX, is limited to public repositories, registries, model documentation and the vendors' own pages, unverifiable items are labeled, and the verdict for KinesteX states its criteria and the switch reasons that overturn it."
      },
      {
        "q": "What is the most direct competitor to KinesteX?",
        "a": "Sency, on what is publicly verifiable. Its repositories document the same two-tier shape, a branded UI kit plus a no-UI custom kit, across iOS, Android, React Native and Flutter, with assessments and workout plans. The difference is the surface: Sency's SMKit runs natively in your process, while KinesteX embeds a hosted experience in a WebView or iframe. Sency marks JavaScript \"NA\", downloads its models from its server, and publishes per-user prices on two pages that disagree about the first 100 users."
      },
      {
        "q": "Which KinesteX alternative can I try without talking to sales?",
        "a": "PoseTracker and QuickPose. PoseTracker's keypoints need no API key, and its Developer plan is €50 a month on its home page. QuickPose's README offers a free SDK key (\"usage limits may apply\") and its pricing page lists a free tier for 10 devices. Sency's pricing page offers a free trial, though its README says the key arrives by email after you subscribe. KinesteX, Asensei, Kemtai and Exer AI start with a form or a call, and the free pose models need no key at all."
      },
      {
        "q": "If I leave KinesteX for raw pose models, what am I signing up to build?",
        "a": "A pose model gives you per-frame keypoints and nothing else. To match a commercial fitness SDK you build per-exercise form rules and phase detection, rep-counting state machines, mistake-to-feedback content, calibration and framing UX, an exercise library with plans, analytics events, and robustness across devices, lighting and model variants. Google's model card names fitness as an intended use; the exercise intelligence and content are the product you take on. PoseTracker sits in between: free MoveNet keypoints plus a paid rep-and-form engine."
      },
      {
        "q": "Is Kemtai a verified alternative to KinesteX for physio and rehab?",
        "a": "Its offering is verifiable from its own site: embeddable exercise and patient-management components, data and management APIs, a standalone clinician app called Kemtai CARE, more than 2,000 exercises, and edge processing with no video recorded. Its FAQ says it is \"FDA-listed as a medical device\" and CE-marked under MDR 2017/745. Its accuracy study is cited as Kemtai's own data on file, its pages disagree on 111 versus 113 tracked points, its API docs are behind an email form, and it publishes no prices."
      }
    ],
    "cta": {
      "pitch": "We publish what the repos and vendor pages actually show, for our own product and everyone else's. Get the update when a vendor in this category changes its SDK, license, or prices."
    },
    "body": "**KinesteX funds this site, and this page is written by the company behind KinesteX: a \"KinesteX alternatives\" page from the vendor it lists alternatives to. Every claim is limited to what public repositories, registries, model documentation and each vendor's own pages showed on November 9, 2026, including claims about this site's own product, and what we could not verify is labeled.** The disclosure is also checked mechanically: [the automated checks this site runs before every deploy](/gates) refuse any page that links to the site's funder without one.\n\nThe deal: we name the real reasons a team decides against KinesteX and route each to the alternative that fits it. The page reaches a verdict for KinesteX where no switch reason applies, argued on stated criteria, with the reasons that overturn it beside it. See also the [KinesteX API overview](/apis/kinestex) and [KinesteX vs competitors](/compare/kinestex-vs-competitors).\n\n## The verified reasons people switch away from KinesteX\n\nEach traces to KinesteX's own repositories ([github.com/KinesteX](https://github.com/KinesteX)) or pages.\n\n**The integration surface is a WebView, not an in-process native library.** The KinesteX AI Kit README describes \"a SwiftUI package that embeds KinesteX's AI-powered camera workout experience as a WebView\". React Native installs alongside `react-native-webview`, the web integration is an iframe talking over `postMessage`, and the docs list an internet connection as a prerequisite. That is what makes the SDK thin and cross-platform; if you need inference and rendering in your own process, it is a structural mismatch no version bump will change.\n\n**You want to own the computer-vision layer outright.** KinesteX's custom tier is its Camera Component, which the docs say streams reps, holds, form feedback and presence \"and, on request, pose landmarks\". It is still the vendor's tracking inside the vendor's embed, and new exercises \"are added together with our team\". If motion analysis is your core IP, you are shopping one layer down.\n\n**A deck price, not a price list.** kinestex.com publishes no price list on the pages we read; its FAQ describes usage-based plans per active user per month, integration fees may apply, and the API key comes after a call. The only published figure is in KinesteX's public seed deck, priced per monthly active user (MAU): \"$1.50 per MAU. $1,500 monthly minimum.\" QuickPose, Sency and PoseTracker publish price tables with self-serve tiers below that minimum.\n\n**Our on-device statements do not match each other.** The Kotlin, Flutter and React Native READMEs say \"optional edge processing (no cloud transmission)\"; the security page says \"All camera and vision processing stays on-device\". If compliance needs an unconditional guarantee, get your configuration's behavior in writing, or run inference in your own process.\n\n**You need a regulated medical device.** KinesteX's HIPAA page says \"KinesteX is HIPAA compliant\", and its home page answers \"Does it diagnose injuries?\" with \"No. It measures movement. Diagnosis and treatment stay with your clinicians.\" The pages we read describe no FDA listing or CE marking for KinesteX; Kemtai's and Exer AI's do for theirs.\n\n**You ship one platform, or hardware.** KinesteX's breadth is a cost, not a benefit, if you ship one platform or a fitness machine that wants a data stream rather than screens.\n\nFor balance, the reasons people stay: AI Trainer Chat (the docs' recommended start), ready-made views, motion games, movement tests with risk levels, a Content API at data.kinestex.com, an admin panel, 19 languages per the FAQ, and active maintenance (the KinesteX-AI-Kit, Kotlin and Swift repositories were updated on November 5, 2026; kinestex-sdk-react-native 1.5.0 was published on October 19, 2026).\n\n## The alternatives, by reason to switch\n\n### You want a native, in-process SDK with assessments and plans → Sency\n\nSency is the closest verifiable direct competitor. Its [public repositories](https://github.com/sency-ai/smkit-sdk) document SMKitUI, a Branded Kit where \"the entire user interface and experience are ready to use\", and SMKit, a \"Native no-UI SDK\" where you own the camera preview and UI, with assessments and personalized plans across iOS, Android, React Native and Flutter; JavaScript and Unity are marked \"NA\". The iOS demo pins iOS 16.0 and downloads its models from Sency's server with no bundled fallback; Sency's FAQ says data is \"never sent to the cloud\". The license is Sency's own Terms of Use. Its pricing page lists a free trial, then $99.99 as a \"Fixed price\" for up to 100 users; a separate packages page that listed a free Starter plan answered 404 on November 26, 2026. See [KinesteX vs Sency](/compare/kinestex-vs-sency), [Sency pricing](/pricing/sency-pricing) and [Sency alternatives](/alternatives/sency-alternatives).\n\n### You want a headless native SDK for connected-fitness hardware, Unity or VR → Asensei\n\nAsensei's home page calls it \"the leading software development kit (SDK) for computer vision-based movement recognition and coaching intelligence\". Its SDK page says it supports \"native IOS and Android, Web, as well as platforms including Ionic, React, and Unity\", that it is \"a headless SDK\" streaming real-time data \"without imposing\" a user experience, and that it is \"optimized to run on-device\", \"from low-power connected fitness hardware to the latest smartphone\", with a cloud deployment \"for sport and broadcast solutions that demand it\". Coach IQ adds tools for content teams, including \"Dynamic Audio using your Coach's voice\". Its showcase names Tonal, Centr, NHS Lothian and AMP among others, and its ASENSEI Spark demo app (version 1.3.1, October 21) cites \"3D Computer Vision, Spatial Computing, and Equipment Recognition\". Access is by request (\"Request SDK Access\"), and asensei.ai publishes no prices or exercise-library count on the pages we read. A partner, Hyperhuman, describes per-member tiers for its own Asensei-powered module (\"starting bands for up to 10k, 10–50k, 50k+ members\") and says it \"is not marketed or approved as a medical or clinical tool\"; that is Hyperhuman's pricing, not Asensei's. Headless means you build every screen: the point for a hardware maker, a cost for an app team. See [KinesteX vs Asensei](/compare/kinestex-vs-asensei).\n\n### You want pose building blocks with a published price list → QuickPose\n\nQuickPose sits one layer down. Its [iOS SDK repository](https://github.com/quickpose/quickpose-ios-sdk) describes \"developer-oriented cutting edge ML features of MediaPipe and BlazePose\" with range-of-motion measurement and exercise counters on iOS 14.0+; its docs add Android from API 26, and @quickpose/react-native reached 0.7.2 on November 2, 2026. Its product pages say all inference runs on the device. The key is free (\"usage limits may apply\"), and its pricing page lists plans per monthly active device: free up to 10, then $25 a month for 100 up to $1,000 a month for 100,000. We found no web package, and no workout content, plans or assessments. See [KinesteX vs QuickPose](/compare/kinestex-vs-quickpose) and [QuickPose pricing](/pricing/quickpose-pricing).\n\n### You want free keypoints and a self-serve exercise engine on a small budget → PoseTracker\n\nPoseTracker, from Movelytics SAS, says it \"runs MoveNet on-device on iOS, Android and the web, and adds rep counting, joint angles and a form score on top\", with \"17 COCO keypoints of one person, on-device, no video upload\". Keypoints need no API key; a key unlocks the exercise engine, and then \"internet is required to authenticate and meter\". It ships React Native (Expo Go) and web npm packages (0.3.8, October 16, 2026, proprietary license) plus a WebView and iframe API. Its home page lists Freemium at €0 (non-commercial, a watermark link, 200 tracking calls a month), Developer at €50 a month with 1,000 calls, and Business from €150 a month, with extra calls at €0.01. Its comparison page lists \"Flutter-only (no first-party Flutter SDK)\" as a case not to use it and says KinesteX \"ships ready-made workout, plan and challenge views\" on react-native-webview; that is PoseTracker's view. Its FAQ says it \"is not a medical device\". See [KinesteX vs PoseTracker](/compare/kinestex-vs-posetracker).\n\n### You want to own the whole stack → MediaPipe, MoveNet, Apple Vision or ML Kit\n\n- **MediaPipe Pose Landmarker** tracks \"33 3D full-body skeletal landmarks\" per Google's page, with web (`@mediapipe/tasks-vision`), Android, iOS and Python packages; its model card lists three sizes, Apache 2.0, \"Fitness and repetition counting\" as an intended use, and one person. See [KinesteX vs MediaPipe](/compare/kinestex-vs-mediapipe) and [MediaPipe alternatives](/alternatives/mediapipe-alternatives).\n- **MoveNet** predicts 17 keypoints for a single person, per its model card, in Lightning and Thunder variants, Apache 2.0, targeting movement and fitness. See [MoveNet models](/motion/movenet-models).\n- **Apple Vision**: the documentation page we fetched returned no readable text this pass, so we restate none of its figures. See [Apple Vision body pose](/motion/apple-vision-body-pose).\n- **ML Kit Pose Detection** returns 33 landmarks for one person on Android and iOS and is offered in beta without a service-level agreement, per Google's guide. See [ML Kit pose detection](/motion/ml-kit-pose-detection).\n\nThe honest cost: a pose model outputs keypoints and nothing else; form rules, rep counting, feedback, framing UX, content and analytics are yours. Work through [build vs buy for AI motion tracking](/motion/build-vs-buy-ai-motion-tracking), then [camera pose tracking](/guides/camera-pose-tracking), [rep counting](/guides/add-rep-counting) and [form feedback](/guides/add-form-feedback).\n\n### You need a regulated clinical or physiotherapy product → Kemtai or Exer AI\n\n**Kemtai** calls itself a \"Digital Physical Therapy Platform\". Its FAQ says it is \"FDA-listed as a medical device, CE‑marked (MDR 2017/745) as a medical device, ISO‑certified (13485, 27799, 27001)\". Its APIs and Embeddables page describes an Embeddable Exercise Player, patient and protocol management components, and data and management APIs; Kemtai CARE is a standalone clinician web app. Its home page lists 2,000+ exercises and says \"Processing is done on the edge device, and video is not recorded\". Its pages disagree on body points: the home page says it \"Analyzes 111 data points\", the EU digital-health page lists \"113-Point Tracking\". Its accuracy validation against a 10-camera motion lab is cited as \"Kemtai data on file\". API docs are behind an email form, and no prices are published on the pages we read. See [KinesteX vs Kemtai](/compare/kinestex-vs-kemtai).\n\n**Exer AI** is a clinical product you buy, not an SDK you build on. Its pages describe Exer Scan, \"a mobile-first solution that allows clinicians to capture and analyze objective motion data in real time\", the Exer Health patient app and Exer Hands. It lists \"FDA Class II Medical Device (software), validated.\" under \"FDA Registered\", says it is HIPAA compliant and that \"Everything runs \"on the edge\"\", and offers \"APIs to streamline integrations and billing\" for EHRs. A validation post reports a Duke tremor study with ICC = 0.96 and hand and wrist ranges within ± 5° of manual goniometry, Exer's summaries of studies we have not read. We found no developer SDK, docs or prices; the route in is a demo request. See [KinesteX vs Exer AI](/compare/kinestex-vs-exer-ai).\n\nOther names circulate in listicles. On November 9, 2026, vay.ai did not resolve, Uplift Capture's app is \"for organizations that currently use the Uplift platform\", Hinge Health's program is \"covered by employers and health plans\", and Sword Health's site refused our reader. None is a developer SDK on our evidence.\n\n### Names that come up but are not SDKs: Zing Coach, Fitify, VAY, Hinge Health\n\nFour names appear in searches for KinesteX alternatives without being products a developer can integrate, on the pages we could read on November 9, 2026. **Zing Coach** is a consumer coaching app: its methodology page describes \"a science-based approach to changing your behavior, with the help of personalized virtual coaching\", and its root domain redirected to partner.zing.coach, a page that served no readable text, so we found no SDK or API. **Fitify** (Fitify Workouts s.r.o.) is a consumer workout app with a corporate-wellness offer; its business page describes \"900+ exercises, including yoga, meditation and breathing routines\" and onboarding that \"usually takes about 2-3 weeks\", and none of its pages mention camera tracking or an SDK. **VAY**'s former domain, vay.ai, did not resolve when we checked. **Hinge Health** sells a care program \"covered by employers and health plans\" built on its own TrueMotion technology, not a component for other apps. If one of these is what you meant by an alternative, the comparable KinesteX surface is its ready-made experiences, not its SDK, and the rest of this page is the right list.\n\n## What we verified, and where\n\n| Vendor | What we verified | From where | What we could not verify |\n| --- | --- | --- | --- |\n| KinesteX | WebView and iframe surface on six targets; AI Trainer Chat and ready-made views; landmarks on request; Content API; deck price | [github.com/KinesteX](https://github.com/KinesteX), npm, pub.dev, kinestex.com, deck | A price list; which on-device statement applies; accuracy |\n| Sency | No-UI and branded kits; four mobile targets; server-downloaded models; prices on two pages | [github.com/sency-ai/smkit-sdk](https://github.com/sency-ai/smkit-sdk), sency.ai | Which page prices the first 100 users; accuracy |\n| QuickPose | MediaPipe toolkit; iOS 14, Android API 26, React Native; free key; per-device plans | [github.com/quickpose](https://github.com/quickpose), npm, docs.quickpose.ai, quickpose.ai | A web package; accuracy |\n| Asensei | Headless SDK incl. Ionic, React, Unity; on-device, cloud option; access by request | asensei.ai, App Store | Prices; exercise count; docs |\n| PoseTracker | MoveNet, 17 free keypoints; €0, €50 and from-€150 plans; React Native and web | posetracker.com, docs, npm | Accuracy |\n| MediaPipe and MoveNet | Landmark counts, variants, licenses, fitness positioning, one person | Google's Pose Landmarker page and model cards | Behavior on your exercises |\n| Apple Vision | Nothing this pass (page returned no text) | Apple developer documentation | Joint counts and versions |\n| ML Kit | 33 landmarks, one person, beta without an SLA | Google's ML Kit guide | Accuracy figures |\n| Kemtai | Embeddables, APIs, Kemtai CARE, 2,000+ exercises, edge processing, FDA listing, CE marking | kemtai.com, eu.kemtai.com | API docs; prices; the study; 111 or 113 points |\n| Exer AI | Clinical apps; FDA Class II software; edge processing | exer.ai | A developer SDK; prices; the studies |\n\n## Verdict\n\nFor a team whose reason to switch is not on the list above, our pick remains KinesteX, this site's own product, on four sourced criteria. **What ships in the box:** AI Trainer Chat, ready-made workout, plan and challenge views, movement tests, a Content API and an admin panel, live in under a day per its FAQ. **Reach:** iOS, Android, Flutter, React Native and the web from one integration, where Sency's README marks JavaScript \"NA\", we found no QuickPose web package, and Asensei's breadth comes as a headless SDK you build screens on. **Price:** a stated entry price of $1.50 per monthly active user with a $1,500 monthly minimum in KinesteX's seed deck, to confirm with the vendor, where Kemtai, Asensei and Exer AI publish none; Sency, QuickPose and PoseTracker do publish prices, and their self-serve tiers start below that minimum. **Active releases:** repositories updated November 5, 2026, and React Native 1.5.0 on October 19, 2026.\n\nThe verdict genuinely flips for three reasons. In-process native rendering points to Sency, QuickPose or Asensei. A regulated clinical device points to Kemtai or Exer AI. The smallest budget, or raw keypoints, points to PoseTracker, QuickPose or the free models.\n\n## Routing by reason\n\n- **In-process native SDK, assessments and plans, willing to buy** → Sency.\n- **Headless SDK for connected-fitness hardware, Unity or VR** → Asensei.\n- **Keypoints plus counters and measurements, a price you can read today** → QuickPose.\n- **Free keypoints and a cheap self-serve exercise engine, React Native or web** → PoseTracker.\n- **Motion analysis is your IP** → MediaPipe, MoveNet or ML Kit, plus the build cost above.\n- **Regulated clinical or PT product** → Kemtai to embed, Exer AI to buy, verifying every regulatory claim first-hand.\n- **None of the switch reasons apply** → KinesteX; [AI workout tracking APIs](/fitness-apis/ai-workout-tracking-apis) maps the category.\n\n## Is switching easy?\n\nCode-wise, leaving KinesteX is cheap: the integration is a thin wrapper plus event handlers. What is not cheap is replacing what the hosted experience did: the trainer, content, coaching UI, feedback logic and assessments all lived on KinesteX's side of the WebView. Budget for rebuilding the experience, not for deleting the wrapper.\n\n*Everything above reflects public repositories, registries and vendor pages as read on November 9, 2026. Vendors change pages, prices and repositories without notice, so confirm current terms with each vendor before you commit.*",
    "related": [
      {
        "href": "/compare/kinestex-vs-competitors",
        "label": "KinesteX vs competitors"
      },
      {
        "href": "/compare/kinestex-vs-sency",
        "label": "KinesteX vs Sency"
      },
      {
        "href": "/compare/kinestex-vs-quickpose",
        "label": "KinesteX vs QuickPose"
      },
      {
        "href": "/compare/kinestex-vs-asensei",
        "label": "KinesteX vs Asensei"
      },
      {
        "href": "/compare/kinestex-vs-posetracker",
        "label": "KinesteX vs PoseTracker"
      },
      {
        "href": "/compare/kinestex-vs-kemtai",
        "label": "KinesteX vs Kemtai"
      },
      {
        "href": "/compare/kinestex-vs-exer-ai",
        "label": "KinesteX vs Exer AI"
      },
      {
        "href": "/compare/kinestex-vs-mediapipe",
        "label": "KinesteX vs MediaPipe"
      }
    ],
    "firstParty": true,
    "sources": [
      {
        "url": "https://github.com/orgs/KinesteX/repositories",
        "checked": "2026-11-09",
        "note": "repositories, licenses, update dates"
      },
      {
        "url": "https://github.com/KinesteX/KinesteX-AI-Kit",
        "checked": "2026-11-09",
        "note": "WebView architecture"
      },
      {
        "url": "https://github.com/KinesteX/KinesteX-SDK-Kotlin",
        "checked": "2026-11-09",
        "note": "optional edge processing line"
      },
      {
        "url": "https://github.com/KinesteX/KinesteX-SDK-PWA",
        "checked": "2026-11-09",
        "note": "iframe and postMessage"
      },
      {
        "url": "https://www.npmjs.com/package/kinestex-sdk-react-native",
        "checked": "2026-11-09",
        "note": "1.5.0 on 2026-10-19"
      },
      {
        "url": "https://www.kinestex.com/docs/getting-started",
        "checked": "2026-11-09",
        "note": "platforms, AI Trainer Chat, Camera Component landmarks on request, internet prerequisite"
      },
      {
        "url": "https://www.kinestex.com/docs/installation",
        "checked": "2026-11-09",
        "note": "react-native-webview peer"
      },
      {
        "url": "https://www.kinestex.com/docs/content-api-v2",
        "checked": "2026-11-09",
        "note": "Content API at data.kinestex.com"
      },
      {
        "url": "https://www.kinestex.com/",
        "checked": "2026-12-27",
        "note": "does not diagnose; movement tests; 500+ exercises"
      },
      {
        "url": "https://www.kinestex.com/product/faqs",
        "checked": "2026-11-09",
        "note": "pricing model, 19 languages, integration under a day"
      },
      {
        "url": "https://www.kinestex.com/product/sdk-integration",
        "checked": "2026-11-09",
        "note": "API key on a call, new exercises with KinesteX's team"
      },
      {
        "url": "https://www.kinestex.com/product/security",
        "checked": "2026-11-09",
        "note": "on-device statement"
      },
      {
        "url": "https://www.kinestex.com/product/hipaa",
        "checked": "2026-11-09",
        "note": "HIPAA statement"
      },
      {
        "url": "https://kinestex-pitch.vercel.app/",
        "checked": "2026-11-09",
        "note": "seed deck: $1.50 per MAU, $1,500 monthly minimum"
      },
      {
        "url": "https://github.com/sency-ai/smkit-sdk",
        "checked": "2026-11-09",
        "note": "kits, platform table, Terms of Use license, key by email"
      },
      {
        "url": "https://github.com/sency-ai/smkit-ios-demo",
        "checked": "2026-11-09",
        "note": "iOS 16.0, server-downloaded models"
      },
      {
        "url": "https://www.sency.ai/pricing-packages",
        "checked": "2026-11-26",
        "note": "answered 404 on 2026-11-26 (snapshot); it listed a free Starter plan and Growth from $499 a month when read on 2026-11-09"
      },
      {
        "url": "https://www.sency.ai/pricing",
        "checked": "2026-11-26",
        "note": "free trial, $99.99 fixed for up to 100 users, tiers to 10,000+"
      },
      {
        "url": "https://www.sency.ai/faq-motion-tracking",
        "checked": "2026-11-09",
        "note": "edge processing claim"
      },
      {
        "url": "https://asensei.ai/",
        "checked": "2026-11-09",
        "note": "SDK positioning, showcase, Request SDK Access"
      },
      {
        "url": "https://asensei.ai/ai",
        "checked": "2026-11-09",
        "note": "cross-platform headless SDK, on-device, cloud option"
      },
      {
        "url": "https://asensei.ai/coach-iq",
        "checked": "2026-11-09",
        "note": "content tools, coach voice audio"
      },
      {
        "url": "https://asensei.ai/cloud-coach",
        "checked": "2026-11-09",
        "note": "container deployment"
      },
      {
        "url": "https://asensei.ai/contact",
        "checked": "2026-11-09",
        "note": "SDK enquiry type"
      },
      {
        "url": "https://apps.apple.com/us/app/asensei-spark/id6450310525",
        "checked": "2026-11-09",
        "note": "ASENSEI Spark demo app, version 1.3.1"
      },
      {
        "url": "https://blog.hyperhuman.cc/ai-movement-recognition-white-label-fitness-app/",
        "checked": "2026-11-09",
        "note": "Hyperhuman's per-member tiers for its own Asensei-powered module"
      },
      {
        "url": "https://github.com/quickpose/quickpose-ios-sdk",
        "checked": "2026-11-09",
        "note": "MediaPipe and BlazePose toolkit, iOS 14.0, free key"
      },
      {
        "url": "https://docs.quickpose.ai/docs/MobileSDK",
        "checked": "2026-11-09",
        "note": "Android API 26"
      },
      {
        "url": "https://quickpose.ai/sdk-pricing/",
        "checked": "2026-11-09",
        "note": "plans by monthly active device"
      },
      {
        "url": "https://quickpose.ai/products/android-sdk/",
        "checked": "2026-11-09",
        "note": "on-device inference"
      },
      {
        "url": "https://www.npmjs.com/package/@quickpose/react-native",
        "checked": "2026-11-09",
        "note": "0.7.2 on 2026-11-02"
      },
      {
        "url": "https://www.posetracker.com/",
        "checked": "2026-12-27",
        "note": "MoveNet, 17 keypoints, prices, FAQ"
      },
      {
        "url": "https://docs.posetracker.com/reference/features-plans",
        "checked": "2026-11-09",
        "note": "free keypoints, metering, quotas"
      },
      {
        "url": "https://www.posetracker.com/compare/pose-estimation-sdks",
        "checked": "2026-11-09",
        "note": "no first-party Flutter SDK; its view of KinesteX"
      },
      {
        "url": "https://www.npmjs.com/package/@pose-tracker/react-native-pose-estimation",
        "checked": "2026-11-09",
        "note": "0.3.8 on 2026-10-16, proprietary"
      },
      {
        "url": "https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker",
        "checked": "2026-11-09",
        "note": "33 3D landmarks, packages"
      },
      {
        "url": "https://storage.googleapis.com/mediapipe-assets/Model%20Card%20BlazePose%20GHUM%203D.pdf",
        "checked": "2026-11-09",
        "note": "sizes, fitness use, Apache-2.0, one person"
      },
      {
        "url": "https://storage.googleapis.com/movenet/MoveNet.SinglePose%20Model%20Card.pdf",
        "checked": "2026-11-09",
        "note": "17 keypoints, single person, Apache 2.0"
      },
      {
        "url": "https://developers.google.com/ml-kit/vision/pose-detection",
        "checked": "2026-11-09",
        "note": "33 landmarks, one person, beta without an SLA"
      },
      {
        "url": "https://developer.apple.com/documentation/vision/detecting-human-body-poses-in-images",
        "checked": "2026-11-09",
        "note": "returned no readable text this pass"
      },
      {
        "url": "https://kemtai.com/",
        "checked": "2026-11-09",
        "note": "platform, 111 points, 2,000+ exercises, edge processing, validation claim, API docs by email"
      },
      {
        "url": "https://kemtai.com/kemtai-api-and-embeddables/",
        "checked": "2026-11-09",
        "note": "embeddables, data and management APIs"
      },
      {
        "url": "https://kemtai.com/faqs",
        "checked": "2026-11-09",
        "note": "FDA listing, CE marking under MDR 2017/745, ISO certifications, Kemtai CARE"
      },
      {
        "url": "https://eu.kemtai.com/digital-health-platforms/",
        "checked": "2026-11-09",
        "note": "113-point tracking"
      },
      {
        "url": "https://eu.kemtai.com/api-integration/",
        "checked": "2026-11-09",
        "note": "two levels of the API"
      },
      {
        "url": "https://www.exer.ai/",
        "checked": "2026-11-09",
        "note": "products, FDA Class II software, HIPAA, EHR APIs, demo request"
      },
      {
        "url": "https://www.exer.ai/product/scan",
        "checked": "2026-11-09",
        "note": "Exer Scan description"
      },
      {
        "url": "https://www.exer.ai/tech",
        "checked": "2026-11-09",
        "note": "edge processing"
      },
      {
        "url": "https://www.exer.ai/posts/exer-ai-clinical-validation-studies-presented-at-assh-and-cns-in-oct-2025",
        "checked": "2026-11-09",
        "note": "validation summaries"
      },
      {
        "url": "https://apps.apple.com/us/app/uplift-capture/id1501907981",
        "checked": "2026-11-09",
        "note": "for organizations already on the Uplift platform"
      },
      {
        "url": "https://www.hingehealth.com/",
        "checked": "2026-12-27",
        "note": "care program covered by employers and health plans"
      },
      {
        "url": "https://www.zing.coach/methodology",
        "checked": "2026-11-09",
        "note": "consumer coaching app; root domain redirected to partner.zing.coach with no readable text; no SDK or API on the pages read"
      },
      {
        "url": "https://gofitify.com/business",
        "checked": "2026-11-09",
        "note": "corporate-wellness offer, 900+ exercises, 2-3 week onboarding; no camera tracking or SDK mentioned"
      },
      {
        "url": "https://www.hingehealth.com/",
        "checked": "2026-12-27",
        "note": "care program covered by employers and health plans; TrueMotion technology"
      }
    ]
  },
  {
    "slug": "human-api-alternatives",
    "primaryQuery": "Human API alternatives",
    "h1": "Human API Alternatives for Wearable, Lab and Medical-Record Data (2026)",
    "metaTitle": "Human API Alternatives (2026): Wearable and EHR Data APIs",
    "metaDescription": "Human API is now a LexisNexis product with no public price. Alternatives as of October 2026 for wearable data, medical records and lab results.",
    "updated": "2026-10-17",
    "answer": "Human API is now sold under the LexisNexis name: as of October 17, 2026, humanapi.co redirects to LexisNexis Health Intelligence, an EHR platform for life insurance underwriting described as formerly Human API Health Intelligence, and LexisNexis Human API is offered to research teams and healthcare organizations through a contact form, with no public price. For wearable and app data, the alternatives with public pages are aggregators such as Terra, Junction, Rook, Spike, Thryve, Sahha and Validic, or self-hosted Open Wearables. For medical records, Metriport serves covered entities requesting for treatment, and Spike says it accesses clinical data; for labs, Junction and Terra order tests while Rook and Spike parse existing reports.",
    "body": "If you are looking for Human API as a developer API you can sign up for and price online, the first thing to know is what it has become. As we read the pages on October 17, 2026, humanapi.co redirects to a LexisNexis product page, and neither that page nor the LexisNexis Human API page shows a price or a self-serve sign-up. The alternatives below are the vendors with public developer pages, grouped by the data you were using Human API for. Everything is from their own pages as of that date.\n\n## What Human API is now\n\nTwo LexisNexis products carry the name:\n\n- **LexisNexis Health Intelligence**, where humanapi.co now lands, is for life insurers: \"Fast-track underwriting decisions with the EHR for life insurance platform built for adoption at scale\". The page calls it \"Health Intelligence, formerly Human API Health Intelligence\", and says that when an EHR is not available, \"Our solution automatically fulfills the request for an APS through our affiliate, Human API, Inc.\"\n- **LexisNexis Human API** is pitched to research teams and healthcare organizations. Its page, re-read November 28, 2026, says \"LexisNexis® HumanAPI™ brings together a broad consumer-permission health data network\" with \"30,000+ data sources\", aimed at uses such as clinical research: \"Increase site confidence in referrals by providing a more complete view of participant health history\". The call to action is a contact form.\n\nHuman API's developer reference describes a \"Health Intelligence Platform\" that \"converts data into actionable intelligence to accelerate underwriting and create better customer and distribution experiences.\" If you are an insurer or a research sponsor, that may be exactly what you need. If you built a consumer or digital health product on Human API, read on.\n\n## Pick by the data you need\n\n### Wearable and fitness-app data\n\nThis is the most crowded part of the market, and most vendors now publish an entry price:\n\n- **Terra** says \"One API call returns standardised data from 500+ providers\" and starts at $399 a month billed annually, with credits per connected data source.\n- **Junction** (formerly Vital) has a Launch plan for \"a flat $300 a month\" covering up to 500 connected users.\n- **Rook** prices by active users, from Core at $399 a month for up to 750.\n- **Spike** connects \"500+ wearables & IoT sensors\"; its Sandbox \"Starts from $450 /month\".\n- **Thryve** starts at 499 euros a month for 500 users, and \"All data processed and stored by Thryve is hosted in Germany\".\n- **Sahha** is phone-first (\"turns the smartphone itself into a passive sensor for sleep, activity, and behavior\"), from $299 a month billed annually.\n- **Validic**, now owned by ChartSpan, \"normalizes 700+ devices into a single standard\" and has a free Inform Developer plan for 5 users.\n- **Open Wearables** is MIT-licensed software you host yourself; the self-hosted Core is \"$0 Forever\".\n\nOur [health-data aggregator comparison](/fitness-apis/health-data-aggregator-apis) covers coverage, credentials and delivery for each, and [aggregator pricing](/pricing/health-data-aggregator-pricing) runs the same user counts through their price sheets.\n\n### Medical records\n\nFewer options have public pages, and the legal basis matters:\n\n- **Metriport** offers \"Healthcare data infrastructure for next generation care delivery\", with \"750K+ providers across every network that matters — one integration, not dozens\", records \"Extracted, normalized, deduplicated, and enriched into consistent FHIR\", and a codebase \"Distributed under the AGPLv3 License\". Its README says it \"is HITRUST r2 certified, SOC 2 Type 2 certified, and HIPAA compliant.\" The catch for a consumer product: \"Access to our Medical API will require you to make requests on behalf of a covered entity with an NPI number for a valid Treatment purpose of use.\" Human API's network is described as consumer-permission; Metriport's access is for treatment by a covered entity.\n- **Spike** says it delivers \"normalized, ingestion-ready data from wearables, EMRs, lab tests, IoT devices, and more\", and to \"Connect to top providers and access clinical data\". Its pages do not itemize EMR pricing.\n- **Rook** sends data the other way today: its EHR/EMR API \"delivers each user's health data as FHIR R4, with LOINC codes and UCUM units, ready to integrate into clinical systems\", while \"Bringing data from EHRs, EMRs, patient portals, and health networks into ROOK is coming soon.\"\n- **Validic** runs \"Managed remote care programs that write directly to Epic, Cerner, and other EHRs.\"\n\n### Lab results\n\n- **Order tests:** Junction can \"build your own lab testing experience spanning all 50 states\", with \"Lab testing is part of Enterprise\"; Terra can \"Order blood and DNA tests for your users through Terra API\", in the US and the UK.\n- **Read reports users already have:** Rook's Lab Data API \"turns PDF and image lab reports into structured biomarkers with LOINC codes and FHIR R4 output\", and Spike's Lab Reports API \"processes lab reports from PDFs, JPEGs, or PNG files up to 10MB\".\n\n## At a glance\n\n| Alternative | Data | Published entry price | Watch out |\n| --- | --- | --- | --- |\n| Terra | Wearables, apps, lab ordering | $399 a month billed annually | Credits per connected source |\n| Junction | Wearables, US lab ordering | $300 a month flat, up to 500 users | Labs and BAA on Enterprise |\n| Rook | Wearables, medical devices, lab reports | $399 a month for 750 active users | 12-month standard contract |\n| Spike | Wearables, IoT, EMR, lab reports, nutrition | From $450 a month | Announced acquisition by Raintree Systems |\n| Thryve | Wearables, hosted in Germany | From 499 euros a month | 2 weeks of storage on Start Up |\n| Sahha | Phone-first signals and scores | $299 a month billed annually | Cloud connections for five brands only: Garmin, Oura, Polar, WHOOP and Withings (December 27, 2026) |\n| Validic | Remote-monitoring devices into the EHR | Free developer plan for 5 users | Negotiated Enterprise for production |\n| Open Wearables | Self-hosted wearable data | Free, MIT license | You register with every provider |\n| Metriport | Medical records | Not published; book an intro call | A covered entity with an NPI, for treatment |\n\n## Migrating off Human API\n\nPlan for three things. Every user re-consents through the new vendor's connect flow, because their authorizations were granted to Human API. Records data may change legal basis, from a consumer-permission network to treatment access through a covered entity, which is a question for your counsel rather than your engineers. And every vendor normalizes into its own schema, so budget for re-mapping fields.\n\n## What we could not verify\n\n- **Developer access to LexisNexis Human API.** Its page lists \"clinical, consumer and wearable data\" in its network but shows no developer sign-up or price; ask LexisNexis whether a non-insurance, non-research product can buy it.\n- **Prices behind a sales call:** Human API, Metriport, Spike past its Sandbox start, and every vendor's Enterprise plan.\n\n*Prices, plans and products above are from October 17, 2026 and change often; re-check each vendor's live pages before you commit.*",
    "faqs": [
      {
        "q": "What happened to Human API?",
        "a": "It now sits under LexisNexis. As of October 17, 2026, humanapi.co redirects to LexisNexis Health Intelligence, which the page calls formerly Human API Health Intelligence, an EHR platform for life insurance underwriting, and that page refers to Human API, Inc. as an affiliate. LexisNexis also sells LexisNexis Human API, a consumer-permission health data network, to research teams and healthcare organizations. Neither page shows a price or a self-serve sign-up."
      },
      {
        "q": "What is the best Human API alternative for wearable data?",
        "a": "It depends on your billing unit, hosting and sources. As of October 17, 2026, Junction's Launch plan is a flat $300 a month for up to 500 connected users, Sahha's Starter is $299 a month billed annually for 1,000 users, Terra and Rook start at $399 a month, Spike from $450, and Thryve from 499 euros with hosting in Germany. Validic has a free developer plan and Open Wearables is free software you host. Compare them at your own user count."
      },
      {
        "q": "Can a consumer health app use Metriport instead of Human API for medical records?",
        "a": "Not on its own. Metriport's docs say access to its Medical API requires making requests on behalf of a covered entity with an NPI number for a valid treatment purpose of use, and production access starts with an intro call. Human API's network is described as consumer-permission. If you are not a covered entity, you would need one as a partner, and that is a question for counsel. This reflects the pages we read on October 17, 2026."
      },
      {
        "q": "Which Human API alternatives handle lab results?",
        "a": "As of October 17, 2026, Junction orders lab tests across all 50 US states on its Enterprise plan and Terra orders blood and DNA tests in the US and the UK. To read reports users already have, Rook's Lab Data API turns PDF and image lab reports into LOINC-coded biomarkers with FHIR R4 output, and Spike's Lab Reports API reads PDFs, JPEGs and PNGs up to 10MB."
      },
      {
        "q": "What should I plan for when migrating off Human API?",
        "a": "Three things: every user re-consents through the new vendor's connect flow, because their authorizations were granted to Human API; medical-record access may move from a consumer-permission basis to treatment access through a covered entity, which needs legal review; and each vendor normalizes into its own schema, so fields need re-mapping. Budget for the re-consent campaign as much as for the code."
      },
      {
        "q": "How do the Spike API, Terra and Human API compare?",
        "a": "On their own pages as of October 17, 2026, Terra and Spike are self-serve aggregators with published entry prices and Human API is not. Terra says one API call returns data from 500+ providers, starts at $399 a month billed annually with credits per connected data source, and orders blood and DNA tests in the US and the UK. Spike connects 500+ wearables and IoT sensors, says it accesses clinical data, parses lab reports, and its Sandbox starts from $450 a month; its acquisition by Raintree Systems has been announced. Human API is now a LexisNexis product offered through a contact form, with no public price or self-serve sign-up."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/pricing/health-data-aggregator-pricing",
        "label": "Health-data aggregator pricing compared"
      },
      {
        "href": "/alternatives/terra-alternatives",
        "label": "Terra alternatives"
      },
      {
        "href": "/compare/terra-vs-human-api",
        "label": "Terra vs Human API"
      },
      {
        "href": "/compliance/hipaa-compliance-fitness-app",
        "label": "HIPAA compliance for fitness apps"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We track health-data APIs as they change hands and prices. Subscribe for the next acquisition, rebrand or price change before it breaks your integration."
    },
    "sources": [
      {
        "url": "https://www.humanapi.co/",
        "checked": "2026-10-17",
        "note": "humanapi.co redirects to LexisNexis Health Intelligence"
      },
      {
        "url": "https://risk.lexisnexis.com/products/humanapi",
        "checked": "2026-11-28",
        "note": "LexisNexis Human API; now redirects to lexisnexisrisk.com/en-us/healthcare/products/humanapi (snapshot)"
      },
      {
        "url": "https://reference.humanapi.co/docs/overview",
        "checked": "2026-10-17",
        "note": "Human API developer reference"
      },
      {
        "url": "https://tryterra.co/",
        "checked": "2026-10-17",
        "note": "Terra coverage, data types, destinations, labs, compliance and pricing FAQ"
      },
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-10-27",
        "note": "Terra plans, credits, add-ons and Enterprise terms"
      },
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-10-17",
        "note": "Junction Launch and Enterprise plans"
      },
      {
        "url": "https://www.junction.com/post/series-a",
        "checked": "2026-10-17",
        "note": "Junction rebrand from Vital and Series A"
      },
      {
        "url": "https://tryrook.io/pricing/",
        "checked": "2026-10-17",
        "note": "Rook plans, add-ons and contract terms"
      },
      {
        "url": "https://www.spikeapi.com/",
        "checked": "2026-10-17",
        "note": "Spike scope, implementation engineer and customers"
      },
      {
        "url": "https://www.spikeapi.com/pricing",
        "checked": "2026-10-17",
        "note": "Spike Sandbox and Enterprise plans"
      },
      {
        "url": "https://www.thryve.health/pricing",
        "checked": "2026-10-17",
        "note": "Thryve plans, storage and hosting"
      },
      {
        "url": "https://sahha.ai/",
        "checked": "2026-10-17",
        "note": "Sahha coverage, pricing FAQ and compliance"
      },
      {
        "url": "https://validic.com/news/chartspan/",
        "checked": "2026-10-17",
        "note": "ChartSpan acquisition of Validic"
      },
      {
        "url": "https://validic.com/",
        "checked": "2026-10-17",
        "note": "Validic devices and EHR programs"
      },
      {
        "url": "https://validic.com/inform-signup/",
        "checked": "2026-10-17",
        "note": "Validic Inform plans"
      },
      {
        "url": "https://validic.com/blog/Validic-Inform-Is-Now-Free/",
        "checked": "2026-10-17",
        "note": "Validic Inform free tier"
      },
      {
        "url": "https://openwearables.io/pricing",
        "checked": "2026-12-27",
        "note": "Open Wearables license and Enterprise"
      },
      {
        "url": "https://github.com/the-momentum/open-wearables",
        "checked": "2026-10-17",
        "note": "Open Wearables README"
      },
      {
        "url": "https://www.metriport.com/",
        "checked": "2026-10-17",
        "note": "Metriport"
      },
      {
        "url": "https://github.com/metriport/metriport",
        "checked": "2026-10-17",
        "note": "Metriport README and license"
      },
      {
        "url": "https://docs.metriport.com/medical-api/getting-started/quickstart",
        "checked": "2026-10-17",
        "note": "Metriport Medical API access"
      },
      {
        "url": "https://tryrook.io/rookconnect/ehr-emr-api/",
        "checked": "2026-10-17",
        "note": "Rook EHR/EMR API"
      },
      {
        "url": "https://www.junction.com/",
        "checked": "2026-10-17",
        "note": "Junction devices and lab network"
      },
      {
        "url": "https://tryterra.co/products/lab-testing",
        "checked": "2026-10-17",
        "note": "Terra lab testing geography and collection methods"
      },
      {
        "url": "https://tryrook.io/rookconnect/lab-data-api/",
        "checked": "2026-10-17",
        "note": "Rook Lab Data API"
      },
      {
        "url": "https://www.spikeapi.com/lab-reports",
        "checked": "2026-10-17",
        "note": "Spike Lab Reports API"
      },
      {
        "url": "https://www.spikeapi.com/integrations",
        "checked": "2026-10-17",
        "note": "Spike integrations and acquisition banner"
      },
      {
        "url": "https://docs.sahha.ai/docs/connect/integrations",
        "checked": "2026-10-17",
        "note": "Sahha cloud integrations"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-10-17",
        "note": "Open Wearables provider setup"
      }
    ]
  },
  {
    "slug": "mediapipe-alternatives",
    "primaryQuery": "mediapipe alternatives",
    "h1": "MediaPipe Pose Alternatives, Matched to the Reason You Need One",
    "metaTitle": "MediaPipe Pose Alternatives (2026): Models and SDKs",
    "metaDescription": "Alternatives to MediaPipe Pose Landmarker by reason: MoveNet for fast 2D, Apple Vision, ML Kit, YOLO26 or OpenPose for groups, or an SDK with rep logic.",
    "updated": "2026-10-18",
    "answer": "The best MediaPipe Pose Landmarker alternative depends on what MediaPipe does not do for you. For faster 2D tracking use MoveNet, for an iOS-native API Apple Vision, for a Google-maintained mobile SDK ML Kit Pose Detection, and for several people in one frame Ultralytics YOLO pose (AGPL-3.0), MoveNet MultiPose, RTMPose or OpenPose (noncommercial only), since Google's model card scopes MediaPipe's pose model to one person. If you want rep counting and feedback built for you, commercial SDKs such as QuickPose, which is itself built on MediaPipe, add that layer.",
    "body": "MediaPipe Pose Landmarker is a strong default, so most teams that look for an alternative have one specific reason. This page names the reasons the primary sources support and routes each to the model or product that fits. Model facts come from each project's own repository, model card or documentation as read on October 17, 2026. **Disclosure: this site is funded by KinesteX, which sells a commercial motion SDK; it appears once below, in the commercial group, labeled as ours.**\n\n## What MediaPipe gives you\n\n- **33 landmarks per person**, each with x, y, z, visibility and presence, plus world landmarks that MediaPipe's legacy Pose documentation describes as \"real-world 3D coordinates in meters with the origin at the center between hips\" (Google removed that guide from its repository on November 9, 2026; we quote its last published version).\n- **Three model sizes**, lite, full and heavy, as `.task` bundles from Google's model bucket, the same 33-point output from each; [MediaPipe Pose Landmarker models](/motion/mediapipe-pose-landmarker-models) covers the trade.\n- **The Tasks API on Android, iOS, web and Python**, running on the device.\n- **Apache-2.0** for the framework and, per Google's BlazePose GHUM model card, the models. No key and no fee.\n\n## Why teams look elsewhere\n\n- **More than one person in frame.** Google's model card says the model \"tracks only one person on scene if multiple present\" and lists multiple people as out of scope. The Tasks API does have a `num_poses` option, documented as \"the maximum number of poses can be detected by the PoseLandmarker\" with a default of 1, but the model card does not evaluate several people, so treat a raised value as something to test, not a supported mode.\n- **Distance and depth.** The card lists people further than about 14 feet or 4 meters as out of scope, and says z \"is not metric but up to scale\". Apps that need metric depth or a subject far from the camera have to look elsewhere.\n- **Frozen weights.** The three `.task` files Google serves were last modified in April 2023, and the older MediaPipe Pose solution was retired in favor of the Tasks version on May 10, 2023. Stability is a virtue, but nothing suggests the model will improve.\n- **Lighter 2D on weak hardware or in a browser**, where MoveNet's single-person models are smaller targets.\n- **Keypoints are not a product.** Rep counting, form feedback, calibration and exercise content are all yours to build on top. Some teams would rather buy that layer.\n\n## The alternatives, by reason\n\n### Faster 2D tracking: MoveNet\n\nMoveNet SinglePose Lightning (192x192 input) is tuned for latency and Thunder (256x256) for accuracy, both outputting the 17 COCO keypoints; Google's card targets the browser through TensorFlow.js and devices through TensorFlow Lite, for one person 3 to 6 feet from the camera. The SinglePose card says \"Licensed Under Apache License, Version 2.0\". You lose MediaPipe's 3D world landmarks and the extra face, hand and foot points. See [MoveNet models](/motion/movenet-models) and the [MediaPipe vs MoveNet head-to-head](/compare/mediapipe-vs-movenet).\n\n### An iOS-native API: Apple Vision\n\n`VNDetectHumanBodyPoseRequest` returns 19 named 2D joints from iOS 14, and `VNDetectHumanBodyPose3DRequest` returns 3D joints relative to the camera from iOS 17, with no model file to ship and nothing to license. Apple publishes no model card or accuracy figures. See [Apple Vision body pose](/motion/apple-vision-body-pose).\n\n### A Google-maintained mobile SDK: ML Kit Pose Detection\n\nML Kit returns 33 landmarks on Android and iOS from a bundled library, in a base and an accurate SDK. Google's guide says \"Pose detection can only detect one person in an image\" and that the API \"is offered in beta, and is not subject to any SLA or deprecation policy\". It is governed by Google's terms rather than an open-source license. See [ML Kit pose detection](/motion/ml-kit-pose-detection).\n\n### Several people at once\n\n- **Ultralytics YOLO pose.** Ultralytics' pose docs now present YOLO26 pose models in five sizes, n to x, pretrained on COCO keypoints and returning 17 keypoints for each detected person. The code is AGPL-3.0 unless you buy Ultralytics' Enterprise License. See [Ultralytics YOLO pose models](/motion/yolo-pose-models) and [MediaPipe vs YOLO pose](/compare/mediapipe-vs-yolo-pose).\n- **MoveNet MultiPose Lightning** detects up to 6 people; the text of its model card carries no license line, so confirm its terms.\n- **RTMPose** from OpenMMLab's MMPose pairs a person detector with a pose model, in 17, 26 and 133 keypoint sets, under an Apache-2.0 codebase. See [RTMPose models](/motion/rtmpose-models).\n- **OpenPose** is a real-time multi-person system built on Part Affinity Fields, licensed for academic or non-profit noncommercial research only. See [OpenPose models](/motion/openpose-models) and [OpenPose alternatives](/alternatives/openpose-alternatives).\n\n[Multi-person pose tracking](/motion/multi-person-pose-tracking) explains the tracking layer every one of these still needs.\n\n### Buy the fitness layer instead of building it\n\n- **QuickPose** is built on MediaPipe itself: its README describes \"developer-oriented cutting edge ML features of MediaPipe and BlazePose\", with counters, range-of-motion measurement and feedback on iOS, Android and React Native, and a published price list starting with a free tier for 10 monthly active devices. See [QuickPose pricing](/pricing/quickpose-pricing).\n- **Sency** ships assessments, progress evaluations and workout plans in a no-UI kit or a white-label UI kit, with models downloaded from Sency's server at configuration, and a pricing packages page that lists a free Starter plan for up to 100 monthly active users and a Growth plan from $499 a month. See [Sency pricing](/pricing/sency-pricing) and [QuickPose vs Sency](/compare/quickpose-vs-sency).\n- **Kemtai** targets clinical rehab, with embeddable components and an FDA listing and CE marking described on its site.\n- **KinesteX**, which funds this site, embeds a hosted workout experience through a WebView or iframe; its public repositories do not say which pose model runs inside it. See [KinesteX vs MediaPipe](/compare/kinestex-vs-mediapipe).\n\n## At a glance\n\n| Option | Keypoints | People | License | Runs on |\n| --- | --- | --- | --- | --- |\n| MediaPipe Pose Landmarker | 33, with world landmarks | One per the model card; `num_poses` option, default 1 | Apache-2.0 | Android, iOS, web, Python |\n| MoveNet SinglePose | 17 | One | Apache-2.0 | TensorFlow.js, TensorFlow Lite |\n| MoveNet MultiPose | 17 | Up to 6 | No license line in the card text | TensorFlow.js, TensorFlow Lite |\n| Apple Vision | 19 (2D), 17 (3D) | One observation per detected body; Apple warns dense crowds are likely to be inaccurate | Ships with the OS | iOS 14+ (2D), iOS 17+ (3D) |\n| ML Kit Pose Detection | 33 | One | Google's terms, beta | Android, iOS |\n| Ultralytics YOLO26 pose | 17 | Every detected person | AGPL-3.0 or Enterprise | Exports including ONNX, CoreML and TensorRT |\n| RTMPose | 17, 26 or 133 | With a person detector | Apache-2.0 code | ONNX Runtime, TensorRT, ncnn and more |\n| OpenPose | 25 or 18 body | Many | Noncommercial research only | CUDA, OpenCL or CPU builds |\n\n## When to stay with MediaPipe\n\nIf your app tracks one person close to a phone camera and you want joint angles that survive changes of viewpoint, MediaPipe is still the default the others are measured against: free, on-device, three sizes with one output contract, and the only option here with hip-centered world landmarks on every platform. The usual reason to leave is a hard requirement it does not meet, more people, metric depth, a browser on weak hardware, or a wish to buy the fitness layer, so name yours before you switch.",
    "faqs": [
      {
        "q": "Can MediaPipe Pose Landmarker track more than one person?",
        "a": "The Tasks API has a num_poses option, documented as the maximum number of poses the PoseLandmarker can detect, with a default of 1. Google's BlazePose GHUM model card, however, says the model tracks only one person on scene if multiple are present and lists multiple people as out of scope. So the option exists, but multi-person use is not what the model was evaluated for; test it on your own scenes or choose a multi-person model."
      },
      {
        "q": "What is the best free alternative to MediaPipe for multi-person pose estimation?",
        "a": "It depends on your license constraints. MoveNet MultiPose Lightning detects up to 6 people but the text of its model card carries no license line, RTMPose's MMPose codebase is Apache-2.0 and pairs a person detector with the pose model, Ultralytics YOLO pose is AGPL-3.0 unless you buy an Enterprise License, and OpenPose is limited to noncommercial research. Read each license before you build a commercial product on it."
      },
      {
        "q": "Is MoveNet or Apple Vision a better MediaPipe alternative on iPhone?",
        "a": "For an iOS-only app, Apple Vision avoids shipping any model: its 2D body pose request works from iOS 14 and its 3D request from iOS 17, with nothing to license, though Apple publishes no accuracy figures. MoveNet is the better fit when the same model must also run on Android or in a browser, through TensorFlow Lite or TensorFlow.js. Neither gives you MediaPipe's 33 points with hip-centered world landmarks."
      },
      {
        "q": "Is there a paid SDK built on MediaPipe?",
        "a": "Yes. QuickPose's README describes it as providing developer-oriented features of MediaPipe and BlazePose, and its Swift package ships MediaPipe lite, full and heavy libraries as modules, with exercise counters, range-of-motion measurement and feedback on top. It publishes plans by monthly active device, starting with a free tier for 10 devices."
      }
    ],
    "related": [
      {
        "href": "/motion/pose-estimation-models-compared",
        "label": "Pose estimation models compared"
      },
      {
        "href": "/motion/mediapipe-pose-landmarker-models",
        "label": "MediaPipe Pose Landmarker models"
      },
      {
        "href": "/alternatives/quickpose-alternatives",
        "label": "QuickPose alternatives"
      },
      {
        "href": "/compare/kinestex-vs-mediapipe",
        "label": "KinesteX vs MediaPipe"
      }
    ],
    "cta": {
      "pitch": "Pose models get renamed, re-benchmarked and relicensed. Subscribe and we will flag it when one of the options here changes its model, platforms or terms."
    },
    "sources": [
      {
        "url": "https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/tasks/python/vision/pose_landmarker.py",
        "checked": "2026-10-17",
        "note": "num_poses, its default of 1 and its docstring"
      },
      {
        "url": "https://github.com/google-ai-edge/mediapipe/blob/3eb8983cde1517fdff4abbfb33586316af6d45be/docs/solutions/pose.md",
        "checked": "2026-10-17",
        "note": "world landmarks in meters from the hip center; the May 10, 2023 upgrade notice; Google removed this legacy guide from the repository on 2026-11-09, so the link is pinned to its last published version"
      },
      {
        "url": "https://github.com/google-ai-edge/mediapipe/blob/master/README.md",
        "checked": "2026-10-17",
        "note": "Android, iOS, web and Python"
      },
      {
        "url": "https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE",
        "checked": "2026-10-17",
        "note": "Apache-2.0"
      },
      {
        "url": "https://storage.googleapis.com/mediapipe-assets/Model%20Card%20BlazePose%20GHUM%203D.pdf",
        "checked": "2026-10-17",
        "note": "single person, out-of-scope list, z up to scale, Apache-2.0"
      },
      {
        "url": "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task",
        "checked": "2026-10-17",
        "note": "served files last modified April 2023 (all three variants)"
      },
      {
        "url": "https://storage.googleapis.com/movenet/MoveNet.SinglePose%20Model%20Card.pdf",
        "checked": "2026-10-17",
        "note": "inputs, 17 keypoints, 3 to 6 feet, Apache-2.0"
      },
      {
        "url": "https://storage.googleapis.com/movenet/MoveNet.MultiPose%20Model%20Card.pdf",
        "checked": "2026-10-17",
        "note": "up to 6 people; no license line in the text"
      },
      {
        "url": "https://developer.apple.com/documentation/vision/vndetecthumanbodyposerequest",
        "checked": "2026-10-17",
        "note": "iOS 14.0; the 3D request from iOS 17.0"
      },
      {
        "url": "https://developer.apple.com/documentation/vision/detecting-human-body-poses-in-images",
        "checked": "2026-10-18",
        "note": "one observation per detected body pose; dense crowds likely inaccurate"
      },
      {
        "url": "https://developer.apple.com/documentation/vision/vnhumanbodypose3dobservation/jointname",
        "checked": "2026-10-18",
        "note": "17 3D joint names; 19 2D joint names on VNHumanBodyPoseObservation.JointName"
      },
      {
        "url": "https://github.com/open-mmlab/mmpose/tree/main/projects/rtmpose",
        "checked": "2026-10-18",
        "note": "17, 26 and 133 keypoint models, RTMDet person-detector pairing, deployment backends"
      },
      {
        "url": "https://github.com/open-mmlab/mmpose/blob/main/LICENSE",
        "checked": "2026-10-18",
        "note": "Apache-2.0"
      },
      {
        "url": "https://developers.google.com/ml-kit/vision/pose-detection",
        "checked": "2026-10-17",
        "note": "one person, 33 landmarks, beta, no SLA"
      },
      {
        "url": "https://github.com/ultralytics/ultralytics/blob/main/docs/en/tasks/pose.md",
        "checked": "2026-10-17",
        "note": "YOLO26 pose models, COCO keypoints"
      },
      {
        "url": "https://github.com/ultralytics/ultralytics/blob/main/README.md",
        "checked": "2026-10-17",
        "note": "AGPL-3.0 and the Enterprise License"
      },
      {
        "url": "https://github.com/CMU-Perceptual-Computing-Lab/openpose/blob/master/LICENSE",
        "checked": "2026-10-17",
        "note": "noncommercial research use only"
      },
      {
        "url": "https://github.com/CMU-Perceptual-Computing-Lab/openpose",
        "checked": "2026-10-17",
        "note": "README: Part Affinity Fields, CUDA, OpenCL and CPU-only builds"
      },
      {
        "url": "https://github.com/quickpose/quickpose-ios-sdk",
        "checked": "2026-10-17",
        "note": "MediaPipe and BlazePose description and modules"
      },
      {
        "url": "https://quickpose.ai/sdk-pricing/",
        "checked": "2026-10-17",
        "note": "free tier for 10 monthly active devices (snapshot)"
      },
      {
        "url": "https://github.com/sency-ai/smkit-ios-demo",
        "checked": "2026-10-17",
        "note": "server-downloaded models"
      },
      {
        "url": "https://www.sency.ai/pricing-packages",
        "checked": "2026-10-18",
        "note": "Starter and Growth plans (read through a text reader; quotes re-checked on the page by CI)"
      },
      {
        "url": "https://kemtai.com/",
        "checked": "2026-10-17",
        "note": "embeddables and regulatory claims (snapshot)"
      }
    ],
    "firstParty": true
  },
  {
    "slug": "quickpose-alternatives",
    "primaryQuery": "quickpose alternatives",
    "h1": "QuickPose Alternatives, Routed by Why You Are Leaving",
    "metaTitle": "QuickPose Alternatives (2026): SDKs and Free Pose Models",
    "metaDescription": "Alternatives to QuickPose by reason for leaving: MediaPipe directly, Apple Vision, ML Kit, Sency, Kemtai and more, checked against their own docs.",
    "updated": "2026-10-18",
    "answer": "The closest alternative to QuickPose is the model it wraps: QuickPose describes itself as packaging MediaPipe and BlazePose, so a team willing to write its own counting and range-of-motion logic can call MediaPipe Pose Landmarker directly, under Apache-2.0, with no key or fee. For an iOS-only app Apple's Vision body pose needs no SDK at all, and an Android-only app can use Google's ML Kit Pose Detection. Teams that want more packaged than QuickPose rather than less look at Sency's assessment and workout kits, Kemtai for regulated rehab, or KinesteX, which funds this site.",
    "body": "**Disclosure: this site is funded by KinesteX, which sells a motion-tracking SDK that competes with QuickPose.** KinesteX appears below once, in the group where it genuinely fits, after the third-party options and labeled as ours. Every fact about every vendor, KinesteX included, comes from that vendor's own repositories, package registries or published pages as fetched on October 17, 2026; where we could not verify something, the page says so.\n\n## What you would be replacing\n\nQuickPose's iOS SDK README describes it as providing \"developer-oriented cutting edge ML features of MediaPipe and BlazePose, with easy integration and production ready code\". That is an accurate summary of the shape: the SDK modules bundle MediaPipe libraries (the README lists `QuickPoseMP-lite`, `QuickPoseMP-full` and `QuickPoseMP-heavy`), and QuickPose adds the fitness layer on top. Verified from its repositories and pages:\n\n- **Platforms.** iOS 14.0 or later; Android, where its docs give a minimum of API 26 and note that the sample code needs API 28 because of CameraX; and a React Native plugin, `@quickpose/react-native`, for iOS and Android.\n- **Features.** Overlays, range-of-motion measurement for shoulders, hips, knees, back and neck, detection and counting for 20 named exercises (22 entries in the README's table, two of them repeated), body-position and limb-not-visible feedback, and raised-finger and thumbs-up inputs.\n- **Runtime.** On-device. Its iOS and Android product pages describe a 33-point skeleton and on-device inference, with no video frames sent to a server.\n- **Price.** A free key, then plans by monthly active device: free for 10 devices, then $25 to $1,000 a month up to 100,000 devices. The full table is in [QuickPose pricing](/pricing/quickpose-pricing).\n\n## Why teams look elsewhere\n\nThese are the reasons the sources support, not guesses about QuickPose's customers:\n\n- **The price unit.** QuickPose bills per monthly active device. A free tier of 10 devices covers development and a pilot, not a launch. If your app has many occasional users, a per-device bill grows with reach rather than with engagement.\n- **No public web package.** QuickPose's docs home mentions Wasm SDKs, but the only QuickPose package we found on npm is the React Native plugin, and there is no public web repository. A product with a browser surface needs a plan for it.\n- **Building blocks, not content.** The repositories ship counters, measurements and overlays. They contain no exercise library, workout plans or coaching UI, so a team that wanted a finished experience still has to build one.\n- **Owning the model layer.** QuickPose sits between you and MediaPipe. A team that wants to pin a model version, swap variants on its own schedule or read every line of the pipeline may prefer to call MediaPipe itself.\n- **Mixed license signals.** The iOS repository is Apache-2.0 and QuickPose's terms license the SDK under Apache 2.0, yet the same terms say use \"may be subject to fees\"; the Android repository has no LICENSE file and the npm plugin is MIT. In our reading this is permissive code in front of a keyed, metered service, which is fine, but procurement teams ask about it.\n\n## The alternatives, by reason for leaving\n\n### You want to drop the wrapper: MediaPipe Pose Landmarker\n\nThe most direct alternative is the model QuickPose wraps. MediaPipe Pose Landmarker returns 33 landmarks per person with world coordinates in meters, ships as lite, full and heavy `.task` files, runs on Android, iOS, web and Python through the MediaPipe Tasks API, and is Apache-2.0 for both the framework and, per Google's model card, the models. There is no key and no fee. What you give up is exactly what QuickPose adds: exercise counters, range-of-motion measurement, feedback events and camera plumbing become your code. [MediaPipe Pose Landmarker models](/motion/mediapipe-pose-landmarker-models) covers the variants, and [MediaPipe alternatives](/alternatives/mediapipe-alternatives) maps the field from the other side.\n\n### You ship on iOS only: Apple Vision body pose\n\nApple's Vision framework has two body pose requests with no model file to ship: `VNDetectHumanBodyPoseRequest` for 2D, available from iOS 14, and `VNDetectHumanBodyPose3DRequest` for 3D, from iOS 17. No SDK key, no third party, no bill; the trade is that Apple publishes no model card or accuracy figures. Details in [Apple Vision body pose](/motion/apple-vision-body-pose).\n\n### You ship on Android only: ML Kit Pose Detection\n\nGoogle's ML Kit Pose Detection returns 33 landmarks for one person on device, in a base and an accurate SDK, under Google's service terms rather than an open-source license; Google labels the API beta. See [ML Kit pose detection](/motion/ml-kit-pose-detection).\n\n### You need a browser: MediaPipe Tasks for web or MoveNet\n\nBoth run client-side in the browser. MediaPipe's Pose Landmarker has a web Tasks API, and MoveNet runs through TensorFlow.js with SinglePose Lightning, Thunder and a MultiPose model for up to 6 people. [AI workout tracking on the web](/guides/ai-workout-tracking-web) walks through the browser path.\n\n### You want more packaged than QuickPose, not less\n\n- **Sency** ships two kits on iOS, Android, React Native and Flutter: a branded kit whose \"entire user interface and experience are ready to use\", and a custom kit with no predefined UI. Its README leads with movement and fitness assessments, monthly progress evaluations and personalized workout plans. Sency's iOS kits download their models from Sency's server at configuration, so the first run needs a connection. It bills per monthly active user: its packages page lists a free Starter plan for up to 100 and a Growth plan from $499 a month, though its main pricing page describes the first 100 users as a paid tier after a trial; see [Sency pricing](/pricing/sency-pricing). The head-to-head is [QuickPose vs Sency](/compare/quickpose-vs-sency).\n- **Kemtai** is the option for regulated rehab work. Its site describes embeddable exercise and patient-management components plus data APIs, a library of more than 2,000 exercises, processing on the device with no video recorded, and an FDA listing and CE marking as a medical device. Its API docs are behind an email request, and we found no public SDK repository.\n- **KinesteX**, which funds this site, embeds a hosted camera workout experience through a WebView or iframe on iOS, Android, React Native, Flutter and the web, with workout, plan, challenge and assessment views and a content API. It publishes no prices; access starts with a contact form. The disclosed comparison is [KinesteX vs QuickPose](/compare/kinestex-vs-quickpose).\n\n### Several people in one frame\n\nQuickPose's repositories describe single-subject features. For group scenes, [multi-person pose tracking](/motion/multi-person-pose-tracking) compares the approaches, and the model pages cover [MoveNet MultiPose](/motion/movenet-models), [Ultralytics YOLO pose](/motion/yolo-pose-models), which is AGPL-3.0 unless you buy Ultralytics' Enterprise License, and [RTMPose](/motion/rtmpose-models).\n\n## What we verified, and where\n\n| Option | Verified | From | Not verified |\n| --- | --- | --- | --- |\n| QuickPose | MediaPipe-based modules, platforms, features, on-device claim, device-based plans | Its GitHub repos, npm, docs, pricing and product pages | Accuracy; the Wasm SDK mentioned in its docs |\n| MediaPipe | 33 landmarks, variants, Tasks platforms, Apache-2.0 | google-ai-edge/mediapipe and Google's model card | Behavior on your exercises |\n| Apple Vision | 2D from iOS 14, 3D from iOS 17 | Apple's documentation | Accuracy, which Apple does not publish |\n| ML Kit | 33 landmarks, one person, beta, base and accurate SDKs | Google's ML Kit guides | Google's future plans for the beta |\n| Sency | Kits, platforms, server-downloaded models, published plans | Its GitHub repos and pricing pages | How its Growth rates combine; accuracy |\n| Kemtai | Embeddables, data APIs, 2,000+ exercises, regulatory claims | Its website | API docs (email-gated); pricing |\n| KinesteX | WebView and iframe architecture, platforms, contact-form access | Its GitHub repos and website | Pricing (not published); accuracy |\n\n## Is switching easy?\n\nFrom QuickPose to MediaPipe directly, the model is the same family, so the landmark set carries over; the work is rebuilding the counters, measurements and feedback QuickPose gave you. From QuickPose to Sency or KinesteX, the work runs the other way: you adopt their session model and, with KinesteX, a hosted web experience, and you drop code you wrote around QuickPose's building blocks. Either way, run the candidate on your own recorded exercises before you commit; [how to evaluate motion SDKs](/guides/evaluate-motion-sdks) is a protocol for doing that fairly.",
    "faqs": [
      {
        "q": "Is QuickPose built on MediaPipe?",
        "a": "Yes, by its own description. QuickPose's iOS SDK README says it provides features of MediaPipe and BlazePose with easy integration, its Swift package lists MediaPipe lite, full and heavy library modules, and its product pages say it is built on MediaPipe. What QuickPose adds is the layer above the landmarks: exercise counters, range-of-motion measurement, feedback events, overlays and camera utilities."
      },
      {
        "q": "What is a free alternative to the QuickPose SDK?",
        "a": "MediaPipe Pose Landmarker, the model family QuickPose wraps, is Apache-2.0 with no key or fee and runs on Android, iOS, web and Python. Apple's Vision body pose is free on iOS 14 and later, Google's ML Kit Pose Detection is free on Android and iOS under Google's terms, and MoveNet's single-person models are Apache-2.0. All of them stop at keypoints, so the counting and feedback logic becomes your work."
      },
      {
        "q": "Which QuickPose alternative runs in a web browser?",
        "a": "MediaPipe Pose Landmarker through its web Tasks API, or MoveNet through TensorFlow.js, both client-side. QuickPose's docs home mentions Wasm SDKs, but the only QuickPose package we found on npm is its React Native plugin and there is no public web repository. KinesteX, which funds this site, embeds its experience in a web page through an iframe."
      },
      {
        "q": "Which QuickPose alternatives include workouts or assessments, not just pose tracking?",
        "a": "Sency's README leads with movement and fitness assessments, progress evaluations and personalized workout plans, in a branded kit or a no-UI custom kit. Kemtai's site describes an embeddable exercise player and a library of more than 2,000 exercises for rehab. KinesteX, which funds this site, ships workout, plan, challenge and assessment views. QuickPose's own repositories contain counters and measurements but no exercise library."
      }
    ],
    "related": [
      {
        "href": "/pricing/quickpose-pricing",
        "label": "QuickPose pricing"
      },
      {
        "href": "/compare/quickpose-vs-sency",
        "label": "QuickPose vs Sency"
      },
      {
        "href": "/alternatives/mediapipe-alternatives",
        "label": "MediaPipe alternatives"
      },
      {
        "href": "/compare/kinestex-vs-quickpose",
        "label": "KinesteX vs QuickPose"
      }
    ],
    "cta": {
      "pitch": "Motion SDKs change platforms, pricing units and licenses between releases. Subscribe and we will tell you when one of the options on this page changes in a way that matters."
    },
    "sources": [
      {
        "url": "https://github.com/quickpose/quickpose-ios-sdk",
        "checked": "2026-10-17",
        "note": "README description, MediaPipe modules, features, iOS 14.0+, SDK key, Apache-2.0 LICENSE"
      },
      {
        "url": "https://github.com/quickpose/quickpose-android-sdk",
        "checked": "2026-10-17",
        "note": "feature table, Android SDK 26, no LICENSE file"
      },
      {
        "url": "https://github.com/quickpose/quickpose-react-native-pose-estimation",
        "checked": "2026-10-17",
        "note": "React Native plugin for iOS and Android; MIT on npm"
      },
      {
        "url": "https://docs.quickpose.ai/docs/MobileSDK",
        "checked": "2026-10-17",
        "note": "min API 26, samples API 28; Wasm SDKs on the docs home (snapshot)"
      },
      {
        "url": "https://quickpose.ai/products/android-sdk/",
        "checked": "2026-10-17",
        "note": "on-device inference, 33-point skeleton, built on MediaPipe (snapshot)"
      },
      {
        "url": "https://quickpose.ai/terms-and-conditions/",
        "checked": "2026-10-17",
        "note": "Apache 2.0 license clause and fees (snapshot)"
      },
      {
        "url": "https://github.com/google-ai-edge/mediapipe",
        "checked": "2026-10-17",
        "note": "Pose Landmarker Tasks API and Apache-2.0"
      },
      {
        "url": "https://storage.googleapis.com/mediapipe-assets/Model%20Card%20BlazePose%20GHUM%203D.pdf",
        "checked": "2026-10-17",
        "note": "model license and single-person scope"
      },
      {
        "url": "https://developer.apple.com/documentation/vision/vndetecthumanbodyposerequest",
        "checked": "2026-10-17",
        "note": "iOS 14.0 availability; the 3D request from iOS 17.0"
      },
      {
        "url": "https://github.com/sency-ai/smkit-sdk",
        "checked": "2026-10-17",
        "note": "kits, platforms, features"
      },
      {
        "url": "https://github.com/sency-ai/smkit-ios-demo",
        "checked": "2026-10-17",
        "note": "server-downloaded models"
      },
      {
        "url": "https://www.sency.ai/pricing-packages",
        "checked": "2026-10-18",
        "note": "Starter and Growth plans (read through a text reader; quotes re-checked on the page by CI)"
      },
      {
        "url": "https://www.sency.ai/pricing",
        "checked": "2026-10-17",
        "note": "trial and paid monthly fee for the first 100 active users (read through a text reader; quotes re-checked on the page by CI)"
      },
      {
        "url": "https://kemtai.com/",
        "checked": "2026-10-17",
        "note": "embeddables, exercises, edge processing, regulatory claims (snapshot)"
      },
      {
        "url": "https://www.kinestex.com/docs",
        "checked": "2026-10-17",
        "note": "platforms and contact-form access (snapshot)"
      }
    ],
    "firstParty": true
  },
  {
    "slug": "sency-alternatives",
    "primaryQuery": "sency alternatives",
    "h1": "Sency Alternatives, Routed by Why You Are Leaving",
    "metaTitle": "Sency Alternatives (2026): Motion SDKs and Pose Models",
    "metaDescription": "Alternatives to Sency's SMKit by reason for leaving: web support, a cheaper paid plan, offline models, clinical scope or open licenses. Checked, disclosed.",
    "updated": "2026-10-18",
    "answer": "The right Sency alternative depends on why you are leaving. Sency's own platform table marks JavaScript as not available, so web products turn to MediaPipe's web Tasks API, MoveNet or KinesteX, which funds this site; teams wanting a cheaper first paid plan look at QuickPose; and teams that need models inside the app from the first launch use MediaPipe, Apple Vision or ML Kit, since Sency's iOS kits download their models from Sency's server. Clinical teams look at Kemtai, which describes an FDA listing and CE marking.",
    "body": "**Disclosure: this site is funded by KinesteX, which sells a motion-tracking SDK that competes with Sency.** KinesteX appears below in the groups where it genuinely fits, after the third-party options and labeled as ours. Every fact about every vendor comes from its own repositories, package registries or published pages as fetched on October 17, 2026; anything we could not verify is marked.\n\n## What you would be replacing\n\nSency's SDK README describes \"AI motion analysis technology that understands and enhances human movement through just a smartphone camera—no extra hardware needed\". In practice that is two products sharing one engine:\n\n- **The Custom Kit (SMKit)**, which Sency's version table calls a \"Native no-UI SDK\". Its iOS demo states the division of labor plainly: you own the camera preview, session lifecycle, exercise UI, skeleton rendering and result presentation.\n- **The Branded Kit (SMKitUI)**, where \"the entire user interface and experience are ready to use\" as a white label.\n\nBoth kits cover iOS, Android, React Native and Flutter; Sency's own platform table marks JavaScript and Unity as not available. The README leads with initial movement and fitness assessments, monthly progress evaluations and personalized workout plans, and the iOS demo documents body calibration, adaptive range of motion and a session lifecycle. Sency also documents an MCP server for AI coding tools that need its SDK documentation, and its FAQ says data is \"analyzed directly on the user's device, never sent to the cloud\". Pricing is per monthly active user, counted once a month: its pricing page lists a free trial, then $99.99 a month fixed for up to 100 users and $499 a month for 101 to 500, in bands that run to 3,800 users and beyond. A separate packages page that listed a free Starter plan answered 404 on November 30, 2026. [Sency pricing](/pricing/sency-pricing) has the detail.\n\n## Why teams look elsewhere\n\nThese are the reasons the sources support:\n\n- **No web target.** The platform table marks JavaScript \"NA\". A product with a browser or PWA surface needs something else for it.\n- **Models arrive from Sency's server.** The iOS SMKit README says version 2.7.3 \"downloads models and required SDK assets from the server\" and \"does not include bundled fallback models\", so the first configuration needs a connection; a valid cache can be used offline later. The Android demo README says the same of SMKit Android 1.9.9. If a cold first launch must work offline, or you must pin model files in your own app, that is a structural mismatch.\n- **Commercial terms are a separate agreement.** The LICENSE file in Sency's repositories is its Terms of Use, last updated in September 2022, and it says any commercial or production use is governed by a separate paid service agreement. It is not an open-source license.\n- **A steep step past 100 users.** After a free trial, Sency's pricing page lists $99.99 a month fixed for up to 100 users, then $499 a month for 101 to 500. Sign-up runs through a contact form that leads to a call. Teams that want smaller price steps or a self-serve start look elsewhere.\n- **Platform floors.** The Custom Kit's iOS demo pins iOS 16.0, and SMKitUI states iOS 15 or later. Teams still supporting older devices should check this first.\n\n## The alternatives, by reason for leaving\n\n### You need a web or PWA surface\n\n- **MediaPipe Pose Landmarker** has a web Tasks API that runs in the browser, under Apache-2.0, with no key. You build the exercise logic. See [MediaPipe Pose Landmarker models](/motion/mediapipe-pose-landmarker-models).\n- **MoveNet** runs through TensorFlow.js; its SinglePose models are Apache-2.0. See [MoveNet models](/motion/movenet-models).\n- **KinesteX**, which funds this site, has HTML and JavaScript and PWA integrations that load its hosted experience in an iframe, alongside iOS, Android, React Native and Flutter SDKs that wrap the same experience in a WebView. See [KinesteX vs Sency](/compare/kinestex-vs-sency), written to the same disclosure standard as this page.\n\n### You want a cheaper first paid plan\n\n**QuickPose** publishes plans from $25 a month for up to 100 monthly active devices to $1,000 a month for up to 100,000, every SDK feature on every plan, with a free tier for 10 devices and a free SDK key. Units differ, devices against users, so model your own numbers. It is a MediaPipe-based toolkit of counters, range-of-motion measurement and overlays rather than an assessment and workout product, so compare scope as well as price: [QuickPose vs Sency](/compare/quickpose-vs-sency) and [QuickPose pricing](/pricing/quickpose-pricing).\n\n### Models must ship inside your app and work offline from the first launch\n\n- **MediaPipe Pose Landmarker** loads a `.task` file you can bundle and pin, which Google's own Android sample does: its download script fetches the file from Hugging Face and checks it against a pinned SHA-256.\n- **Apple Vision** body pose runs from the operating system on iOS 14 and later (3D from iOS 17), with no model file at all. See [Apple Vision body pose](/motion/apple-vision-body-pose).\n- **ML Kit Pose Detection** runs on Android and iOS under Google's terms; its Android guide says the API \"uses a bundled library that increases your app size\". Google labels it beta and says it detects one person. See [ML Kit pose detection](/motion/ml-kit-pose-detection).\n- **QuickPose** bundles MediaPipe libraries in its SDK modules and describes on-device inference.\n\n### Your product is clinical or regulated rehab\n\n**Kemtai** positions itself for that work: embeddable exercise and patient-management components, data APIs that pull exercise scores and range-of-motion results back into your system, a library of more than 2,000 exercises, processing on the device with no video recorded, and an FDA listing and CE marking as a medical device. Its API documentation is behind an email request and it publishes no prices, so expect a sales process.\n\n### You want an open-source license end to end\n\nMediaPipe's framework and Pose Landmarker models are Apache-2.0, and MoveNet's SinglePose code and model card are Apache-2.0. The text of the MoveNet MultiPose card carries no license line, Ultralytics YOLO is AGPL-3.0 unless you buy an Enterprise License, and OpenPose is for noncommercial research only. [Pose estimation model licenses](/motion/pose-estimation-model-licenses) reads each one.\n\n## What we verified, and where\n\n| Option | Verified | From | Not verified |\n| --- | --- | --- | --- |\n| Sency | Kits, platforms (JS and Unity NA), server-downloaded models, iOS floors, Terms of Use, published plans | Its GitHub repos and pricing pages | How a band's monthly fee and per-user price combine; accuracy; the Exploration Kit's contents |\n| QuickPose | Published plans, MediaPipe-based modules, platforms, on-device claim | Its pricing page, GitHub repos and product pages | Accuracy |\n| MediaPipe | Web, Android, iOS and Python Tasks; Apache-2.0; checksum-pinned sample downloads | google-ai-edge repositories and Google's model card | Behavior on your exercises |\n| Apple Vision | 2D from iOS 14, 3D from iOS 17 | Apple's documentation | Accuracy, which Apple does not publish |\n| ML Kit | 33 landmarks, one person, beta, Android and iOS | Google's ML Kit guide | Google's plans for the beta |\n| Kemtai | Embeddables, data APIs, exercise library, edge processing, regulatory claims | Its website | API docs (email-gated); pricing |\n| KinesteX | Iframe and WebView architecture, platforms, contact-form access | Its GitHub repos and website | Pricing (not published); accuracy |\n\n## Is switching easy?\n\nLeaving Sency's Branded Kit means replacing a whole UI as well as the tracking. Leaving the Custom Kit is closer to a model swap, because your app already owns the camera, rendering and results, but assessments, feedback and plans that Sency computed become your code unless the new vendor supplies them. Run any candidate on your own recorded exercises first; [how to evaluate motion SDKs](/guides/evaluate-motion-sdks) sets out a fair protocol.",
    "faqs": [
      {
        "q": "Does Sency's SMKit work offline?",
        "a": "After the first setup, partly. Sency's iOS SMKit README says the SDK downloads its models and required assets from Sency's server, includes no bundled fallback models, and needs the device online for the first configuration, after which a valid previously downloaded cache can be used offline. Its Android demo describes the same pattern. If a first launch must work with no connection, a model you bundle yourself, such as MediaPipe's, is the safer shape."
      },
      {
        "q": "Is there a Sency alternative for web apps?",
        "a": "Yes, several. Sency's platform table marks JavaScript as not available. MediaPipe Pose Landmarker has a web Tasks API that runs in the browser, MoveNet runs through TensorFlow.js, and KinesteX, which funds this site, loads its hosted experience in an iframe for HTML, JavaScript and PWA products. The free models stop at keypoints, so the counting and feedback logic becomes your work."
      },
      {
        "q": "Is Sency's SDK open source?",
        "a": "No. The LICENSE file in Sency's GitHub repositories is Sency's Terms of Use, last updated in September 2022, and it says commercial or production use is governed by a separate paid service agreement. The repositories are demos and documentation for a proprietary SDK. If you need an open-source license end to end, MediaPipe and MoveNet's single-person models are Apache-2.0."
      },
      {
        "q": "Which Sency alternative suits clinical rehab products?",
        "a": "Kemtai positions itself for that work. Its site describes embeddable exercise and patient-management components, data APIs that return exercise scores and range-of-motion results, a library of more than 2,000 exercises, processing on the device with no video recorded, and an FDA listing and CE marking as a medical device. Its API documentation is behind an email request and it publishes no prices, so expect a sales process."
      }
    ],
    "related": [
      {
        "href": "/compare/quickpose-vs-sency",
        "label": "QuickPose vs Sency"
      },
      {
        "href": "/compare/kinestex-vs-sency",
        "label": "KinesteX vs Sency"
      },
      {
        "href": "/alternatives/quickpose-alternatives",
        "label": "QuickPose alternatives"
      },
      {
        "href": "/alternatives/mediapipe-alternatives",
        "label": "MediaPipe alternatives"
      }
    ],
    "cta": {
      "pitch": "Motion SDK vendors change platforms, pricing and license terms between releases. Subscribe and we will flag it when an option on this page changes in a way that affects a build decision."
    },
    "sources": [
      {
        "url": "https://github.com/sency-ai/smkit-sdk",
        "checked": "2026-10-17",
        "note": "description, kits, platform table, version table, FAQ and Terms of Use LICENSE"
      },
      {
        "url": "https://github.com/sency-ai/smkit-ios-demo",
        "checked": "2026-10-17",
        "note": "iOS 16.0 Podfile, server-downloaded models, session lifecycle, calibration, adaptive ROM, MCP server"
      },
      {
        "url": "https://github.com/sency-ai/smkit-ui-ios-demo",
        "checked": "2026-10-17",
        "note": "SMKitUI iOS 15 or later"
      },
      {
        "url": "https://github.com/sency-ai/smkit-android-demo",
        "checked": "2026-10-17",
        "note": "server-delivered models"
      },
      {
        "url": "https://www.sency.ai/pricing-packages",
        "checked": "2026-11-30",
        "note": "answered 404 on 2026-11-30 (snapshot); it listed Starter and Growth plans when read on 2026-10-18"
      },
      {
        "url": "https://www.sency.ai/pricing",
        "checked": "2026-11-30",
        "note": "trial, $99.99 fixed for up to 100 users, tier table, contact form (read through a text reader; quotes re-checked on the page by CI)"
      },
      {
        "url": "https://www.sency.ai/faq-motion-tracking",
        "checked": "2026-10-18",
        "note": "on-device processing claim (read through a text reader; quotes re-checked on the page by CI)"
      },
      {
        "url": "https://quickpose.ai/sdk-pricing/",
        "checked": "2026-10-17",
        "note": "published plans (snapshot)"
      },
      {
        "url": "https://github.com/google-ai-edge/mediapipe",
        "checked": "2026-10-17",
        "note": "Tasks platforms and Apache-2.0"
      },
      {
        "url": "https://github.com/google-ai-edge/mediapipe-samples",
        "checked": "2026-10-17",
        "note": "the Android sample downloads its models from Hugging Face with a pinned SHA-256 each (read 2026-11-30)"
      },
      {
        "url": "https://developers.google.com/ml-kit/vision/pose-detection",
        "checked": "2026-10-17",
        "note": "beta status, one person, 33 landmarks"
      },
      {
        "url": "https://developer.apple.com/documentation/vision/vndetecthumanbodyposerequest",
        "checked": "2026-10-17",
        "note": "iOS 14.0; the 3D request from iOS 17.0"
      },
      {
        "url": "https://kemtai.com/",
        "checked": "2026-10-17",
        "note": "embeddables, data APIs, exercises, edge processing, regulatory claims (snapshot)"
      },
      {
        "url": "https://www.kinestex.com/docs",
        "checked": "2026-10-17",
        "note": "platforms (snapshot)"
      }
    ],
    "firstParty": true
  },
  {
    "slug": "openpose-alternatives",
    "primaryQuery": "openpose alternatives",
    "h1": "OpenPose Alternatives, Matched to the Reason You Are Leaving",
    "metaTitle": "OpenPose Alternatives (2026): Commercial-Use Pose Models",
    "metaDescription": "OpenPose alternatives by reason: an Apache-2.0 license, BODY_25-style foot points, phones and browsers. AlphaPose shares OpenPose's noncommercial license.",
    "updated": "2026-10-22",
    "answer": "Most teams leave OpenPose because its license allows only noncommercial research use, because it has no phone build, or because its release notes end at version 1.7.0 from November 2020. For several people under a license you can ship, RTMPose from OpenMMLab's Apache-2.0 MMPose is the closest match, and its 26-keypoint Halpe26 models carry the neck, hip and foot points BODY_25 users rely on; Ultralytics YOLO26 pose works if AGPL-3.0 or its paid Enterprise License suits you. For one person on a phone or in a browser, MediaPipe Pose Landmarker and MoveNet are Apache-2.0. AlphaPose, often named next to OpenPose, carries the same kind of noncommercial license.",
    "body": "**Disclosure: this site is funded by KinesteX, which sells a commercial motion-tracking SDK; it does not appear in the list below, and none of the models here is ours.** Every fact comes from each project's own repository, model card or documentation, read on October 22, 2026. What OpenPose itself outputs is covered in [OpenPose models](/motion/openpose-models).\n\n## Why teams look for an OpenPose alternative\n\n- **The license.** OpenPose's LICENSE is headed \"ACADEMIC OR NON-PROFIT ORGANIZATION NONCOMMERCIAL RESEARCH USE ONLY\" and grants a license \"to use the Software for noncommercial research purposes\". It also says that derivatives and modifications you make \"will be owned by Licensor\". The README sends anyone wanting a commercial license to a CMU FlintBox page. A paid app needs that separate deal or a different model.\n- **Its age.** The last release in OpenPose's release notes is 1.7.0, dated November 15, 2020; the section after it is headed \"Current version - Future OpenPose 1.7.1\".\n- **Where it runs.** The README lists Ubuntu, Windows, Mac OSX and the Nvidia TX2, with CUDA, OpenCL and CPU-only builds. It lists no Android or iOS build, so a phone app needs another model.\n\n## What OpenPose still does well\n\nBe fair to it before leaving. The README says body runtime is \"invariant to number of detected people\", it detects body, 2x21 hand and 70 face keypoints from one system, it offers BODY_25 with six foot points, and it documents single-person 3D by triangulating multiple camera views. For research, or for a pipeline built around BODY_25, it can still be the right tool.\n\n## The alternatives, by reason\n\n### Several people under a license you can ship: RTMPose\n\nRTMPose is the real-time project in OpenMMLab's MMPose, whose LICENSE is the Apache License, Version 2.0. Its README offers body models in a 17-keypoint COCO set, a 26-keypoint Halpe26 set and a 133-keypoint COCO-WholeBody set, and its pipeline table pairs each pose model with an RTMDet person detector. It deploys through ONNX Runtime, TensorRT, ncnn and OpenVINO, with Android examples on ncnn, and the rtmlib package \"does not require Pytorch or MMCV\". MMPose also publishes RTMO, which its README calls \"a state-of-the-art real-time method for multi-person pose estimation\". We found no separate terms for the pretrained checkpoints, so check those before shipping. See [RTMPose models](/motion/rtmpose-models).\n\n### Several people, if AGPL-3.0 works for you: Ultralytics YOLO26 pose\n\nUltralytics' default pose models predict the 17 COCO keypoints for every person detected, each with a box, in five sizes from n to x, and its export table covers CoreML and LiteRT for phones. The code is AGPL-3.0; the README sells an Enterprise License for products that cannot meet it. See [Ultralytics YOLO pose models](/motion/yolo-pose-models) and [MediaPipe vs YOLO pose](/compare/mediapipe-vs-yolo-pose).\n\n### Up to six people in a browser: MoveNet MultiPose\n\nMoveNet's TF.js README describes `MULTIPOSE_LIGHTNING` as a \"Multi-pose detector that detects up to 6 poses\", with optional tracking IDs across frames. The tfjs-models code is Apache-2.0, but the text of the MultiPose model card carries no license line, so confirm its terms. See [MoveNet models](/motion/movenet-models).\n\n### One person on a phone or in a browser: MediaPipe, MoveNet, ML Kit, Apple Vision\n\n- **MediaPipe Pose Landmarker** returns 33 landmarks with 3D world coordinates, on Android, iOS, web and Python, under Apache-2.0; its model card scopes it to one person.\n- **MoveNet SinglePose** returns the 17 COCO keypoints, Lightning for speed and Thunder for accuracy, with an Apache-2.0 SinglePose card. [MediaPipe vs MoveNet](/compare/mediapipe-vs-movenet) decides between the two.\n- **ML Kit Pose Detection** returns 33 landmarks on Android and iOS, but Google's guide says it \"can only detect one person in an image\" and that the API \"is offered in beta, and is not subject to any SLA or deprecation policy\". See [ML Kit pose detection](/motion/ml-kit-pose-detection).\n- **Apple Vision** runs body pose with no model file to ship: Apple's documentation gives iOS 14 and macOS 11 as the first versions of its 2D body pose request. See [Apple Vision body pose](/motion/apple-vision-body-pose).\n\n### Not an escape: AlphaPose\n\nAlphaPose is one of the systems OpenPose's README compares its runtime against, and it supports COCO 17, Halpe 26 and Halpe 136 keypoint sets with tracking. Its license is the same kind as OpenPose's: the LICENSE is headed \"ACADEMIC OR NON-PROFIT ORGANIZATION NONCOMMERCIAL RESEARCH USE ONLY\", with Shanghai Jiao Tong University as licensor, and the README says it is \"freely available for free non-commercial use\". Swapping OpenPose for AlphaPose does not fix a commercial licensing problem.\n\n## If you depend on BODY_25\n\nBODY_25 is OpenPose's 25-point body model: every point of its 18-point COCO model, Neck included, plus MidHip and six foot points (LBigToe, LSmallToe, LHeel and their right-side counterparts). No alternative here emits it as-is, so compare the points you use:\n\n| BODY_25 point | Halpe26 (RTMPose, AlphaPose) | BlazePose 33 (MediaPipe) | COCO 17 (MoveNet, YOLO) |\n| --- | --- | --- | --- |\n| Neck | `neck` | None | None |\n| MidHip | `hip`, a single unpaired point | None | None |\n| BigToe, SmallToe | `left_big_toe`, `left_small_toe` and right-side pairs | `LEFT_FOOT_INDEX` and `RIGHT_FOOT_INDEX`, one toe point per foot | None |\n| Heel | `left_heel`, `right_heel` | `LEFT_HEEL`, `RIGHT_HEEL` | None |\n\nIn our reading, Halpe26 has a counterpart for every BODY_25 point, which makes RTMPose's 26-keypoint models the closest commercial-friendly match; MMPose's Halpe26 config also adds a `head` point. Names and order differ throughout, so remap by hand rather than by index. Every index is in [the BODY_25 keypoint map](/pose-keypoints/openpose-body-25) and [the Halpe26 keypoint map](/pose-keypoints/halpe-26).\n\n## At a glance\n\n| Option | Body keypoints | People | License | Runs on |\n| --- | --- | --- | --- | --- |\n| OpenPose | BODY_25 or COCO 18, among others | Many | Noncommercial research only | CUDA, OpenCL or CPU builds; Ubuntu, Windows, Mac OSX, Nvidia TX2 |\n| RTMPose (MMPose) | 17, 26 or 133 | Many, with a person detector | Apache-2.0 code; checkpoint terms not found | ONNX Runtime, TensorRT, ncnn, OpenVINO |\n| Ultralytics YOLO26 pose | 17 | Every detected person | AGPL-3.0 or Enterprise License | PyTorch plus 27 export formats |\n| MoveNet MultiPose | 17 | Up to 6 | No license line in the card text | TF.js, TF Lite |\n| MediaPipe Pose Landmarker | 33 | One | Apache-2.0 | Android, iOS, web, Python |\n| ML Kit Pose Detection | 33 | One | Beta, no SLA | Android, iOS |\n| AlphaPose | 17, 26 or 136 | Many | Noncommercial research only | Linux, Windows |\n\n## Which should you pick?\n\n- **A commercial product with several people in frame** → RTMPose for an Apache-2.0 codebase, or YOLO26 pose with the AGPL-3.0 question settled.\n- **A pipeline that consumes BODY_25 foot points** → RTMPose's Halpe26 models, remapped by name.\n- **One user on a phone** → MediaPipe Pose Landmarker or MoveNet; native iOS apps can also use Apple Vision.\n- **Research only, and you need body, hands and face from one system** → OpenPose's license covers you, or RTMPose's 133-point wholebody models.\n\nEach license is read in full in [pose estimation model licenses](/motion/pose-estimation-model-licenses), and the tracking layer every multi-person option still needs is in [multi-person pose tracking](/motion/multi-person-pose-tracking).",
    "faqs": [
      {
        "q": "What is a commercially usable alternative to OpenPose?",
        "a": "For several people in frame, RTMPose from OpenMMLab's MMPose is the closest: the MMPose code is Apache-2.0, and it ships 17, 26 and 133-keypoint body models with ONNX Runtime, TensorRT and ncnn deployment. Check its pretrained checkpoints' terms separately. Ultralytics YOLO26 pose is AGPL-3.0 unless you buy an Enterprise License. For a single person, MediaPipe Pose Landmarker and MoveNet SinglePose are Apache-2.0."
      },
      {
        "q": "Which OpenPose alternative outputs foot keypoints like BODY_25?",
        "a": "Models trained on Halpe26, such as RTMPose's 26-keypoint models, output a big toe, small toe and heel on each foot, plus neck and a single hip point, which in our reading covers every BODY_25 point under different names and indices. MediaPipe's 33 landmarks include a heel and one foot index point per foot. The 17-keypoint COCO models, MoveNet and YOLO pose included, stop at the ankles."
      },
      {
        "q": "Is AlphaPose a commercial-friendly replacement for OpenPose?",
        "a": "No. AlphaPose's LICENSE is headed academic or non-profit organization noncommercial research use only, with Shanghai Jiao Tong University as licensor, and its README says it is freely available for free non-commercial use, with commercial queries handled by email. Moving from OpenPose to AlphaPose changes the model but not the licensing problem."
      },
      {
        "q": "Is OpenPose still maintained?",
        "a": "Its release notes list version 1.7.0, dated November 15, 2020, as the last release, followed by a section headed Current version - Future OpenPose 1.7.1. We could not read the repository's commit history from our environment, so we cannot say whether code has landed since. For a new commercial product, the license usually rules it out before maintenance does."
      }
    ],
    "related": [
      {
        "href": "/motion/openpose-models",
        "label": "OpenPose models: BODY_25 vs COCO"
      },
      {
        "href": "/motion/rtmpose-models",
        "label": "RTMPose models"
      },
      {
        "href": "/motion/pose-estimation-model-licenses",
        "label": "Pose model licenses"
      },
      {
        "href": "/compare/mediapipe-vs-yolo-pose",
        "label": "MediaPipe vs YOLO pose"
      },
      {
        "href": "/alternatives/mediapipe-alternatives",
        "label": "MediaPipe alternatives"
      }
    ],
    "cta": {
      "pitch": "Pose model licenses and releases change without much notice. Subscribe and we will flag it when OpenPose or one of its alternatives changes its terms or ships a new model."
    },
    "sources": [
      {
        "url": "https://github.com/CMU-Perceptual-Computing-Lab/openpose/blob/master/LICENSE",
        "checked": "2026-10-22",
        "note": "noncommercial research heading and grant; derivatives owned by licensor"
      },
      {
        "url": "https://github.com/CMU-Perceptual-Computing-Lab/openpose/blob/master/README.md",
        "checked": "2026-10-22",
        "note": "FlintBox commercial licensing, OS and hardware list, runtime invariance, hand and face keypoints, 3D triangulation, AlphaPose comparison"
      },
      {
        "url": "https://github.com/CMU-Perceptual-Computing-Lab/openpose/blob/master/doc/08_release_notes.md",
        "checked": "2026-10-22",
        "note": "1.7.0 on November 15, 2020; Future OpenPose 1.7.1"
      },
      {
        "url": "https://github.com/CMU-Perceptual-Computing-Lab/openpose/blob/master/doc/02_output.md",
        "checked": "2026-10-22",
        "note": "BODY_25 and COCO formats"
      },
      {
        "url": "https://github.com/CMU-Perceptual-Computing-Lab/openpose/blob/master/src/openpose/pose/poseParameters.cpp",
        "checked": "2026-10-22",
        "note": "BODY_25 part names"
      },
      {
        "url": "https://github.com/open-mmlab/mmpose/blob/main/projects/rtmpose/README.md",
        "checked": "2026-10-22",
        "note": "keypoint sets, RTMDet pipeline, deployment backends, rtmlib"
      },
      {
        "url": "https://github.com/open-mmlab/mmpose/blob/main/README.md",
        "checked": "2026-10-22",
        "note": "RTMO"
      },
      {
        "url": "https://github.com/open-mmlab/mmpose/blob/main/configs/_base_/datasets/halpe26.py",
        "checked": "2026-10-22",
        "note": "Halpe26 names: head, neck, hip, toes and heels"
      },
      {
        "url": "https://github.com/open-mmlab/mmpose/blob/main/LICENSE",
        "checked": "2026-10-22",
        "note": "Apache-2.0"
      },
      {
        "url": "https://github.com/ultralytics/ultralytics/blob/main/docs/en/tasks/pose.md",
        "checked": "2026-12-27",
        "note": "17 COCO keypoints, boxes per instance"
      },
      {
        "url": "https://github.com/ultralytics/ultralytics/blob/main/docs/macros/export-table.md",
        "checked": "2026-12-27",
        "note": "export formats including CoreML and LiteRT"
      },
      {
        "url": "https://github.com/ultralytics/ultralytics/blob/main/README.md",
        "checked": "2026-10-22",
        "note": "AGPL-3.0 and the Enterprise License"
      },
      {
        "url": "https://github.com/tensorflow/tfjs-models/blob/master/pose-detection/src/movenet/README.md",
        "checked": "2026-10-22",
        "note": "MultiPose up to 6, tracking"
      },
      {
        "url": "https://storage.googleapis.com/movenet/MoveNet.MultiPose%20Model%20Card.pdf",
        "checked": "2026-10-22",
        "note": "no license line in the text"
      },
      {
        "url": "https://storage.googleapis.com/movenet/MoveNet.SinglePose%20Model%20Card.pdf",
        "checked": "2026-10-22",
        "note": "Apache-2.0 line"
      },
      {
        "url": "https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/tasks/python/vision/pose_landmarker.py",
        "checked": "2026-10-22",
        "note": "PoseLandmark heel and foot index names"
      },
      {
        "url": "https://storage.googleapis.com/mediapipe-assets/Model%20Card%20BlazePose%20GHUM%203D.pdf",
        "checked": "2026-10-22",
        "note": "single-person scope, Apache-2.0"
      },
      {
        "url": "https://developers.google.com/ml-kit/vision/pose-detection",
        "checked": "2026-10-22",
        "note": "one person, 33 landmarks, Android and iOS, beta with no SLA"
      },
      {
        "url": "https://developer.apple.com/documentation/vision/vndetecthumanbodyposerequest",
        "checked": "2026-10-22",
        "note": "iOS 14.0 and macOS 11.0"
      },
      {
        "url": "https://github.com/MVIG-SJTU/AlphaPose/blob/master/LICENSE",
        "checked": "2026-10-22",
        "note": "noncommercial research heading; Shanghai Jiao Tong University"
      },
      {
        "url": "https://github.com/MVIG-SJTU/AlphaPose/blob/master/README.md",
        "checked": "2026-10-22",
        "note": "COCO 17, Halpe 26 and 136 keypoints, tracking, non-commercial use"
      }
    ],
    "firstParty": true
  },
  {
    "slug": "withings-api-alternatives",
    "primaryQuery": "withings api alternatives",
    "h1": "Withings API Alternatives: Aggregators and Health Stores (2026)",
    "metaTitle": "Withings API Alternatives (2026): Aggregators, HealthKit",
    "metaDescription": "Other routes to Withings scale, blood pressure and sleep data: aggregators that list Withings, Apple HealthKit and Health Connect, and when to stay direct.",
    "updated": "2026-10-27",
    "answer": "The main alternatives to integrating the Withings API yourself are health-data aggregators that list Withings, such as Terra, Thryve, Rook, Spike and the open-source Open Wearables, and the phone health stores, Apple HealthKit and Google Health Connect, which have their own weight and blood-pressure types. An aggregator suits an app that needs Withings beside other devices; the health stores suit a phone app that wants measurements whatever scale or cuff wrote them. Withings' own Public API stays the most direct route, free to start with no prerequisites, as of October 27, 2026.",
    "body": "Withings' Public API is free to start: its setup page says \"There are no prerequisites, and free access is provided.\" Teams look elsewhere for other reasons, and this page sets out the realistic options as of October 27, 2026. For the direct build, see the [Withings API integration guide](/integrate/withings-api).\n\n## Why teams look for a Withings API alternative\n\n- **Limits and paid plans.** The standard API allows 120 requests a minute across your application; higher limits and dedicated support are on the Enterprise plan, and some biomarkers need the Advanced Biomarkers plan. The plans page did not render for us, so the price of moving up is unknown until you ask. [Withings API pricing](/pricing/withings-api-pricing) has the detail.\n- **An unsettled user-side rule.** Withings announced that accounts created after October 12, 2026 would need Withings+ to share data with a free-plan app; the notice had left the developer home page by October 27, 2026, and we could not confirm where it stands.\n- **One brand.** A direct Withings integration covers Withings devices only. An app whose users weigh themselves on several brands of scale needs more than one source.\n\n## The alternatives\n\n**Aggregators that list Withings.** Several unified APIs name Withings as a source, so it becomes one connection among many:\n\n- **Terra** lists Withings as event-driven, with credentials marked \"Managed\", which Terra's table says means the integration works with Terra's credentials, so you don't need an account with Withings; it adds that some Managed integrations also let you use your own. See the [Terra integration guide](/integrate/terra-api).\n- **Thryve** lists Withings as a web source with historic data, and marks it yes in its Shared oAuth-client column. [Terra vs Thryve](/compare/terra-vs-thryve) compares the two.\n- **Rook** lists Withings as an API source covering body, physical and sleep data.\n- **Spike** lists Withings on its integrations page.\n- **Open Wearables**, the self-hosted open-source option, lists Withings as a cloud provider and notes that a Withings account is required and that webhook subscriptions are created per user, not per app. See [Terra vs Open Wearables](/compare/terra-vs-open-wearables).\n- **Sahha** connects to Withings in the cloud, on a Withings developer app you register, as of December 27, 2026.\n\nThe trade-off is a recurring aggregator fee and a normalized schema that may not carry every Withings field; [health data aggregator pricing](/pricing/health-data-aggregator-pricing) compares the bills.\n\n**Apple HealthKit and Google Health Connect.** Both stores have device-neutral types for what Withings measures. Apple documents `bodyMass` as \"A quantity sample type that measures the user's weight\" and `bloodPressureSystolic` for systolic blood pressure; Health Connect has `WeightRecord`, which \"Captures the user's weight\", and `BloodPressureRecord`. An app that reads these gets measurements from whichever scale or cuff wrote them, on the user's phone, with no Withings developer account. Whether a particular user's Withings readings are there depends on how their Withings app is set up; the Withings developer pages we read do not describe that sync, so treat it as something to test, not promise. See [integrating HealthKit](/integrate/healthkit), [integrating Health Connect](/integrate/google-health-connect), and the [blood pressure](/data/blood-pressure-api) and [body composition](/data/body-composition-api) data guides.\n\n**Withings' contracted solutions.** If the Public API is too small rather than too big, Withings itself offers a Cellular Solution, Withings RPM and Logistics Services under contract. Validic, another integration platform, lists Withings Pro cellular devices with the note that approval \"requires direct relationship with Withings\".\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| Terra, Thryve, Rook, Spike | Withings beside many other devices | Recurring fee; normalized fields; check whose credentials each uses |\n| Open Wearables | Self-hosting, no per-user fee | You run it; Withings webhooks are per user |\n| HealthKit or Health Connect | Phone apps that want any brand's weight or blood pressure | On-device only, one platform each, depends on the user's own sync |\n| Withings Cellular, RPM | Remote patient monitoring programs | A contract with Withings |\n\n## Which should you pick?\n\n- **You need Withings and other wearables in one schema.** An aggregator. Pick by price and by whether it brokers Withings with its own credentials or yours.\n- **Your app lives on the phone and only needs the numbers.** Read HealthKit and Health Connect, and treat Withings as one of the sources that may write there.\n- **You run a clinical program that ships devices.** Talk to Withings about its cellular and RPM solutions before building on the Public API.\n- **You only need Withings, at modest volume.** Stay direct: the Public API is free to start and its notifications keep you under the rate limit.\n\nThe closest comparisons on this site are [Dexcom API alternatives](/alternatives/dexcom-api-alternatives) for another health-device maker and the [wearable data APIs comparison](/fitness-apis/wearable-data-apis).\n\n## Is switching easy?\n\nLeaving a direct Withings integration means re-mapping Withings' measure types to the new source's fields and asking every user to connect again through the new flow. Moving to an aggregator is a one-time version of that, after which other devices are connect-flow options; moving to HealthKit or Health Connect changes the architecture, from server-side pulls to reads on the phone.",
    "faqs": [
      {
        "q": "Can I get Withings data without the Withings API?",
        "a": "Through an intermediary, yes. Aggregators such as Terra, Thryve, Rook and Spike list Withings as a source, and Open Wearables connects it in software you host. On the phone, HealthKit and Health Connect have their own weight and blood-pressure types that any scale or cuff app can write to, though whether a user's Withings readings land there depends on their setup."
      },
      {
        "q": "Which aggregators support Withings?",
        "a": "As of October 27, 2026, Terra lists Withings as an event-driven integration, Thryve as a web source, Rook as an API source for body, physical and sleep data, Spike on its integrations page, Open Wearables as a cloud provider, and Sahha, as of December 27, 2026, as one of five cloud connections. Each charges or hosts differently, so compare them before choosing."
      },
      {
        "q": "Do aggregators need my own Withings developer app?",
        "a": "It varies. Thryve marks Withings yes in its Shared oAuth-client column. Terra marks Withings credentials Managed, which its table explains as working with Terra's credentials, so you don't need an account with the integration. Open Wearables, which you host, notes that a Withings account is required. Confirm the arrangement with the vendor you pick."
      },
      {
        "q": "Can I read Withings weight from Apple Health or Health Connect?",
        "a": "Only if the user's Withings app has written it there, which the Withings developer pages we read do not describe. What both stores do document is the type itself: Apple's bodyMass measures the user's weight, and Health Connect's WeightRecord captures it. Reading those gives you weight from any source that writes to them, Withings included when it does."
      }
    ],
    "related": [
      {
        "href": "/integrate/withings-api",
        "label": "Integrate the Withings API"
      },
      {
        "href": "/pricing/withings-api-pricing",
        "label": "Withings API pricing"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Health data aggregator APIs compared"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We track device APIs and the aggregators that resell them, from Withings' plan changes to who brokers which brand, so you can pick a route before you build."
    },
    "sources": [
      {
        "url": "https://developer.withings.com/developer-guide/v3/integration-guide/public-health-data-api/developer-account/create-your-accesses-no-medical-cloud/",
        "checked": "2026-10-27",
        "note": "free access with no prerequisites"
      },
      {
        "url": "https://developer.withings.com/developer-guide/v3/integration-guide/public-health-data-api/data-api/notifications/notification-overview/",
        "checked": "2026-10-27",
        "note": "120 requests a minute, Enterprise plan"
      },
      {
        "url": "https://developer.withings.com/developer-guide/v3/data-api/all-available-health-data/",
        "checked": "2026-10-27",
        "note": "Advanced Biomarkers plan"
      },
      {
        "url": "https://developer.withings.com/",
        "checked": "2026-10-27",
        "note": "Cellular Solution, Withings RPM, Logistics Services"
      },
      {
        "url": "https://web.archive.org/web/20261016222934id_/https://developer.withings.com/",
        "checked": "2026-10-27",
        "note": "Withings+ notice as captured October 16, 2026"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/supported-integrations",
        "checked": "2026-10-27",
        "note": "Withings integration, managed credentials"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-10-27",
        "note": "Withings data source row"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-10-27",
        "note": "Withings data source row"
      },
      {
        "url": "https://www.spikeapi.com/integrations",
        "checked": "2026-10-27",
        "note": "Withings on the integrations list"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-10-27",
        "note": "Withings provider notes"
      },
      {
        "url": "https://sahha.ai/integrations/",
        "checked": "2026-12-27",
        "note": "Withings among on-device sources"
      },
      {
        "url": "https://validic.com/features/supported-devices/",
        "checked": "2026-10-27",
        "note": "Withings Pro cellular devices"
      },
      {
        "url": "https://developer.apple.com/tutorials/data/documentation/healthkit/hkquantitytypeidentifier/bodymass.json",
        "checked": "2026-10-27",
        "note": "HealthKit bodyMass"
      },
      {
        "url": "https://developer.apple.com/tutorials/data/documentation/healthkit/hkquantitytypeidentifier/bloodpressuresystolic.json",
        "checked": "2026-10-27",
        "note": "HealthKit bloodPressureSystolic"
      },
      {
        "url": "https://developer.android.com/reference/kotlin/androidx/health/connect/client/records/WeightRecord?hl=en",
        "checked": "2026-10-27",
        "note": "Health Connect WeightRecord"
      },
      {
        "url": "https://developer.android.com/reference/kotlin/androidx/health/connect/client/records/BloodPressureRecord?hl=en",
        "checked": "2026-10-27",
        "note": "Health Connect BloodPressureRecord"
      }
    ]
  },
  {
    "slug": "samsung-health-api-alternatives",
    "primaryQuery": "samsung health api alternatives",
    "h1": "Samsung Health API Alternatives: Health Connect and More (2026)",
    "metaTitle": "Samsung Health API Alternatives (2026): Health Connect",
    "metaDescription": "Samsung says Samsung Health syncs with Health Connect, so Android apps can read its data there. Other routes: watch SDKs, Health Services, aggregators.",
    "updated": "2026-10-27",
    "answer": "The main alternative to the Samsung Health Data SDK is Google's Health Connect: Samsung says Samsung Health has synchronized data with Health Connect since version 6.22.5 (October 2022), including activity such as steps and exercise, heart rate and sleep, and Galaxy Watch data reaches it through the phone. For readings on the watch itself there is the Samsung Health Sensor SDK and Wear OS Health Services, and for many devices at once, aggregators whose mobile SDKs read Samsung Health. The Data SDK stays the direct route, but a released app needs Samsung's partnership approval, as of October 27, 2026.",
    "body": "Samsung's own route to Samsung Health data is the Samsung Health Data SDK, covered in [how to integrate Samsung Health](/integrate/samsung-health-api). This page is for when that route does not fit, as of October 27, 2026.\n\n## Why teams look for a Samsung Health API alternative\n\n- **Partnership before release.** Samsung asks you to \"submit partner request before your app distribution\"; without approval, an app using the Data SDK works only with developer mode turned on. Samsung calls the partnership \"an exclusive service for the Samsung Health Data SDK\".\n- **Android, on the phone.** The Data SDK reads the Samsung Health app on the user's Android phone. Terra's documentation lists Samsung Health with Apple Health and Health Connect as mobile-based integrations that \"require a mobile app with a Mobile SDK integration on the user's device\".\n- **Brokers hit the same gate.** Validic lists Samsung under vendors not accepting new applications, saying approval \"requires direct relationship with Samsung Health\".\n\n## The alternatives\n\n**Google Health Connect.** Samsung's own Health Connect FAQ answers the question directly: Samsung Health \"synchronizes data with Health Connect since version 6.22.5 (October 2022) and later\". Samsung lists activity data such as steps and exercise, heart rate and sleep as synchronized, and says Galaxy Watch data is transferred to Samsung Health on the phone and synchronized to Health Connect. Reading or writing it needs the user's Health Connect data permission. Two limits: the Health Connect app runs on Android phones and does not support Wear OS devices, and Samsung lists those data types, not everything Samsung Health holds. See [integrating Health Connect](/integrate/google-health-connect).\n\n**On the watch: the Samsung Health Sensor SDK and Health Services.** For an app that runs on the wrist, Samsung's Sensor SDK is compatible with Galaxy Watch4 and later and provides both raw signals from the BioActive Sensor and processed data, in a watch app running on Wear OS powered by Samsung. Google's Health Services is the platform-wide equivalent: Google says Wear OS 3 and higher includes it. The [Wear OS data types reference](/wear-os-data-types) lists what Health Services exposes.\n\n**Aggregators with mobile SDKs.** These read Samsung Health or Health Connect inside your app and deliver the data to your backend with other sources:\n\n- **Terra** lists Samsung as event-driven with credentials \"Required\", and its docs send Samsung Health to the Terra Mobile SDK.\n- **Rook** lists Samsung Health as an SDK source and says that to integrate with it, \"clients are required to create their own developer accounts\", which \"can take several weeks\".\n- **Thryve** lists Samsung Health as a native source read through its SDK.\n- **Open Wearables** lists Samsung Health via its Android, Flutter and React Native SDK.\n- **Spike** lists Samsung Health on its integrations page, and **Sahha** says Samsung Health is among the Android apps that write to Health Connect, which its SDK reads.\n\nThe point to check before you buy: an aggregator's direct Samsung Health route can still need your own Samsung relationship, as Rook says outright. [Health data aggregator APIs](/fitness-apis/health-data-aggregator-apis) compares them.\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| Health Connect | Android apps that need steps, exercise, heart rate or sleep | The types Samsung syncs; phone only; user permission |\n| Samsung Health Sensor SDK | Watch apps that need raw sensor signals | Galaxy Watch4 and later only |\n| Health Services on Wear OS | Watch apps across Wear OS brands | On the watch, not historical cloud data |\n| Aggregator mobile SDKs | Samsung Health beside many other sources | Fees; some still need your own Samsung developer account |\n\n## Which should you pick?\n\n- **Your Android app needs everyday activity, heart rate and sleep.** Health Connect, which Samsung itself points to, without a Samsung partnership.\n- **You need data types Samsung does not sync to Health Connect, or you write data back.** The Data SDK with a partnership request; writing needs Samsung's access code.\n- **You are building for the watch.** The Sensor SDK for Galaxy-specific signals, Health Services for anything that runs on Wear OS.\n- **You also need iPhone users and cloud wearables.** An aggregator, accepting that Samsung access may still go through your own developer account.\n\nFor the comparable Apple platform, see [HealthKit alternatives](/alternatives/healthkit-alternatives); for Galaxy Ring data specifically, [smart ring APIs](/fitness-apis/smart-ring-apis).\n\n## Is switching easy?\n\nMoving from the Data SDK to Health Connect is mostly a change of client library on the same phone: Health Connect records instead of Samsung's data types, and a Health Connect permission prompt instead of Samsung Health's. Moving to an aggregator adds a vendor and a backend pipeline but makes iOS and cloud devices connect-flow options rather than new projects.",
    "faqs": [
      {
        "q": "Can I read Samsung Health data through Health Connect?",
        "a": "Yes, for the types Samsung syncs. Samsung's Health Connect FAQ says Samsung Health has synchronized data with Health Connect since version 6.22.5 (October 2022), lists activity data such as steps and exercise, heart rate and sleep, and says the user must grant Health Connect data permission. Galaxy Watch data reaches Health Connect through Samsung Health on the phone."
      },
      {
        "q": "Do aggregators remove the need for Samsung partnership approval?",
        "a": "Not always. Rook says that to integrate with Samsung Health, clients are required to create their own developer accounts, which can take several weeks, and Terra's table marks Samsung credentials as Required. Validic lists Samsung as not accepting new applications. The Health Connect route, which Samsung documents, avoids the Samsung partnership for the types it syncs."
      },
      {
        "q": "Can Health Connect read data on a Galaxy Watch directly?",
        "a": "No. Samsung says the Health Connect app can be installed on Android mobile devices and does not support Wear OS devices; Galaxy Watch data is sent to Samsung Health on the phone and synchronized to Health Connect from there. On the watch itself, use the Samsung Health Sensor SDK or Wear OS Health Services."
      },
      {
        "q": "What is the Samsung Health Sensor SDK for?",
        "a": "Apps that run on the watch. Samsung says it is compatible with Galaxy Watch4 series and later and provides both raw sensor signal data from the BioActive Sensor and processed data, for a watch application on Wear OS powered by Samsung. It complements, rather than replaces, the phone-side Data SDK."
      }
    ],
    "related": [
      {
        "href": "/integrate/samsung-health-api",
        "label": "Integrate Samsung Health"
      },
      {
        "href": "/integrate/google-health-connect",
        "label": "Integrate Google Health Connect"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Health data aggregator APIs compared"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We track the platform health stores and the SDKs around them, from Samsung's partnership rules to Health Connect sync, so your Android integration takes the shortest route."
    },
    "sources": [
      {
        "url": "https://developer.samsung.com/health/data/process.html",
        "checked": "2026-10-27",
        "note": "partner request before distribution, developer mode, exclusive service, access code for writing"
      },
      {
        "url": "https://developer.samsung.com/health/health-connect-faq.html",
        "checked": "2026-10-27",
        "note": "Samsung Health sync with Health Connect, synced data types, Galaxy Watch data, Wear OS support"
      },
      {
        "url": "https://developer.samsung.com/health/sensor/overview.html",
        "checked": "2026-10-27",
        "note": "Samsung Health Sensor SDK on Galaxy Watch4 and later"
      },
      {
        "url": "https://developer.android.com/health-and-fitness/health-services?hl=en",
        "checked": "2026-10-27",
        "note": "Health Services on Wear OS 3 and higher"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/supported-integrations",
        "checked": "2026-10-27",
        "note": "Samsung integration row"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/setting-up-data-sources",
        "checked": "2026-10-27",
        "note": "mobile-based integrations need the Mobile SDK"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-10-27",
        "note": "Samsung Health row and own developer accounts"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-10-27",
        "note": "Samsung Health row"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-10-27",
        "note": "Samsung Health via SDK"
      },
      {
        "url": "https://www.spikeapi.com/integrations",
        "checked": "2026-10-27",
        "note": "Samsung Health on the integrations list"
      },
      {
        "url": "https://sahha.ai/integrations/",
        "checked": "2026-10-27",
        "note": "Samsung Health writes to Health Connect"
      },
      {
        "url": "https://validic.com/features/supported-devices/",
        "checked": "2026-10-27",
        "note": "Samsung not accepting new applications"
      }
    ]
  },
  {
    "slug": "suunto-api-alternatives",
    "primaryQuery": "suunto api alternatives",
    "h1": "Suunto API Alternatives for Partners and Personal Projects (2026)",
    "metaTitle": "Suunto API Alternatives (2026): Aggregators, Strava, Others",
    "metaDescription": "Suunto's API is partners only, with no personal use. Other routes to Suunto data: aggregators such as Thryve and Terra, Strava, and other watch APIs.",
    "updated": "2026-10-27",
    "answer": "If Suunto's partner-only Cloud API does not fit, the main alternatives are aggregators that list Suunto, such as Thryve, Terra, Spike and Open Wearables, the phone health stores that Rook and Sahha read Suunto data from, and Strava, which Suunto names among its published partners. Another sports-watch API is the answer when the brand is negotiable: COROS documents a self-service route with no application. As of October 27, 2026, Suunto says it does not offer API access for personal use, which rules the direct route out for hobby projects.",
    "body": "Suunto's Cloud API is free, but only for companies and organizations it accepts as partners; the [Suunto API integration guide](/integrate/suunto-api) covers that route, and [Suunto API pricing](/pricing/suunto-api-pricing) what it costs. This page is for when it does not fit, as of October 27, 2026.\n\n## Why teams look for a Suunto API alternative\n\n- **No personal use.** Suunto says \"We currently don't offer the API access for personal use.\" A dashboard over your own workouts cannot get a key.\n- **An application and an agreement.** Companies apply to Suunto's partner program and sign an API agreement shown on the form; Suunto reviews weekly, with a maximum two-week wait.\n- **Data gaps.** Suunto's FAQ says the Cloud API does not yet support sleep data, and that personal data such as weight or heart rate zones is not available yet.\n- **Mixed signals on new applications.** Terra's supported-integrations table, in its developer-portal column for Suunto, reads \"Applications no longer open\". Suunto's own API Zone still describes the application process on October 27, 2026, so ask Suunto rather than assume either.\n\n## The alternatives\n\n**Aggregators that list Suunto.**\n\n- **Thryve** lists Suunto as a web source with historic data and marks it yes in its Shared oAuth-client column, which suggests Thryve connects it with its own client. [Terra vs Thryve](/compare/terra-vs-thryve) compares the two.\n- **Terra** lists Suunto as event-driven with credentials \"Managed\", which its table says means the integration works with Terra's credentials, so you don't need an account with Suunto, next to the \"Applications no longer open\" note above.\n- **Open Wearables**, which you host, lists Suunto with the note \"You must apply for Suunto Developer Program\", so it does not remove the partner gate.\n- **Spike** lists Suunto on its integrations page.\n- **Rook** and **Sahha** read Suunto data from the phone's health stores rather than through Suunto's cloud. Sahha gets it from Apple Health on iOS only: its Suunto page says Android is \"Not through Sahha today\" (December 27, 2026).\n\n**Strava.** Suunto's API Zone names Strava and TrainingPeaks among the latest partners it has published, so a Suunto user can have workouts in Strava, where the [Strava API](/integrate/strava-api) can read them with that user's consent. It suits activity apps and does nothing for daily steps or the data Suunto's own API lacks; [Strava API alternatives](/alternatives/strava-api-alternatives) covers Strava's own limits.\n\n**Another sports-watch API.** If your users are not tied to Suunto, COROS documents a self-service route: its help center says building on the COROS MCP needs \"No application or approval required\", one authorizing user at a time. For other brands, see [COROS API alternatives](/alternatives/coros-api-alternatives), the [Garmin API guide](/integrate/garmin-api) and the [Polar API guide](/integrate/polar-api).\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| Thryve, Terra, Spike | Suunto beside other devices, without your own Suunto contract where the vendor brokers it | Fees; confirm whose credentials and whether new Suunto connections are open |\n| Open Wearables | Self-hosting | You still apply to Suunto's program |\n| Rook, Sahha via phone health stores | Mobile apps | Only what reaches Apple Health or Health Connect |\n| Strava | Workouts and GPS | Activities only; Strava's own terms |\n| COROS, Garmin, Polar | Users who can choose their watch | A different brand, a separate integration each |\n\n## Which should you pick?\n\n- **You are a company that fits Suunto's partner criteria.** Apply directly; the API is free and the review takes at most two weeks.\n- **You need Suunto with other brands and no Suunto contract of your own.** An aggregator that brokers Suunto, after confirming it can still add new connections.\n- **You only need workouts.** Strava, if your users already sync Suunto there.\n- **It is a personal project.** Suunto's direct route is not open to you; read your workouts from a service you sync Suunto to, such as Strava, or use a watch brand with a self-service API.\n\n## Is switching easy?\n\nSuunto's API delivers workouts as FIT files, and so do both of COROS's routes, so a FIT parser you build carries over between those two brands. What does not carry over is the user connection: every route above needs each user to authorize again.",
    "faqs": [
      {
        "q": "Can I get Suunto data without joining Suunto's partner program?",
        "a": "Through an intermediary, sometimes. Thryve marks Suunto yes in its Shared oAuth-client column, Terra and Spike list Suunto, and Rook and Sahha read Suunto data that reaches the phone's health stores (Sahha on iOS only). Open Wearables, which you host, says you must apply for the Suunto program yourself. Strava, a published Suunto partner, has the workouts users sync to it."
      },
      {
        "q": "Is the Suunto API available for personal projects?",
        "a": "No. Suunto's API Zone says it currently does not offer API access for personal use; access is for companies and organizations building tools, apps or services for a public audience. For your own data, look at a service you already sync Suunto to, such as Strava, one of Suunto's published partners."
      },
      {
        "q": "Which aggregators connect to Suunto?",
        "a": "As of October 27, 2026, Terra lists Suunto as an event-driven integration, Thryve as a web source with historic data, Spike on its integrations page, Open Wearables as a cloud provider that needs your own Suunto program access, and Rook and Sahha among sources read through the phone's health stores, Sahha from Apple Health only. Terra's table also notes that applications are no longer open, so confirm before relying on it."
      },
      {
        "q": "Are Suunto API applications still open?",
        "a": "Suunto's own API Zone still described how to apply on October 27, 2026, with weekly reviews and a maximum two-week wait. Terra's supported-integrations table, in its developer-portal column for Suunto, reads Applications no longer open. The two disagree, so ask Suunto at partners@suunto.com before you plan around either."
      }
    ],
    "related": [
      {
        "href": "/integrate/suunto-api",
        "label": "Integrate the Suunto API"
      },
      {
        "href": "/pricing/suunto-api-pricing",
        "label": "Suunto API pricing"
      },
      {
        "href": "/alternatives/coros-api-alternatives",
        "label": "COROS API alternatives"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We track sports-watch API programs, from Suunto's partner gate to COROS's self-service route, and report changes weekly so your plan matches what is open."
    },
    "sources": [
      {
        "url": "https://apizone.suunto.com/",
        "checked": "2026-10-27",
        "note": "no personal use, partner application, review timing, published partners"
      },
      {
        "url": "https://apizone.suunto.com/faq",
        "checked": "2026-10-27",
        "note": "sleep and personal data not available, partners contact"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/supported-integrations",
        "checked": "2026-10-27",
        "note": "Suunto row, managed credentials, applications no longer open"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-10-27",
        "note": "Suunto data source row"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-10-27",
        "note": "Suunto provider note"
      },
      {
        "url": "https://www.spikeapi.com/integrations",
        "checked": "2026-10-27",
        "note": "Suunto on the integrations list"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-10-27",
        "note": "Suunto among SDK-connected sources"
      },
      {
        "url": "https://sahha.ai/integrations/",
        "checked": "2026-12-27",
        "note": "Suunto among on-device sources"
      },
      {
        "url": "https://support.coros.com/api/v2/help_center/en-us/articles/53181619102996.json",
        "checked": "2026-10-27",
        "note": "COROS MCP needs no application"
      }
    ]
  },
  {
    "slug": "coros-api-alternatives",
    "primaryQuery": "coros api alternatives",
    "h1": "COROS API Alternatives: Beyond the MCP and the Partner API (2026)",
    "metaTitle": "COROS API Alternatives (2026): Aggregators and Other Watches",
    "metaDescription": "When COROS's single-user MCP is too small and the Partner API is out of reach: aggregators that list COROS, phone health stores and other watch APIs.",
    "updated": "2026-10-27",
    "answer": "COROS already has a no-approval route, its self-service MCP, so the alternatives matter when that is too small: it serves one authorizing user at a time, sends no webhooks and caps FIT files at 50 requests a day, while the Partner API needs an established platform. The main alternatives are aggregators that list COROS, such as Terra and Spike, the phone health stores that Rook and Sahha read COROS data from, and other sports-watch APIs. As of October 27, 2026, COROS says its Partner API terms are standard and non-discriminatory, so growing into it later is also a real path.",
    "body": "COROS documents two routes of its own, compared in the [COROS API integration guide](/integrate/coros-api): a self-service MCP endpoint and the Partner API. This page covers what else there is, as of October 27, 2026. COROS's help center states no price for either route, which is why this site has no COROS pricing page.\n\n## Why teams look for a COROS API alternative\n\n- **The MCP is one user at a time.** COROS says \"All data access is scoped to the authorizing user only (single-user)\", with no webhook push notifications, so your app polls.\n- **FIT files are rationed.** COROS caps FIT file requests through the MCP at 50 per day.\n- **The Partner API has an entry bar.** It requires an \"Established platform with demonstrated user base\" and a registered company, and its workout records reach back three months in 30-day windows.\n- **Some data is missing.** COROS says cycling power is not part of the standard query set.\n\n## The alternatives\n\n**Aggregators that list COROS.**\n\n- **Terra** lists COROS as periodically fetched, with credentials \"Managed\", which its table explains as working with Terra's credentials, so you don't need an account with COROS, though some Managed integrations also take your own; the developer-portal link it gives is COROS's own API application page. See the [Terra integration guide](/integrate/terra-api).\n- **Spike** lists COROS on its integrations page.\n- **Rook** and **Sahha** list COROS among sources they read on the phone through Apple Health and Health Connect, not through COROS's cloud.\n\nOf the other aggregators this site covers, Thryve's data-sources table and Open Wearables' provider list did not include COROS when we read them on October 27, 2026. Compare fees in [health data aggregator pricing](/pricing/health-data-aggregator-pricing).\n\n**Another sports-watch API.** If your users can choose their watch, Suunto runs a partner program for companies, and this site covers Garmin and Polar too; see the [Garmin API guide](/integrate/garmin-api), [Suunto API alternatives](/alternatives/suunto-api-alternatives) and the [Polar API guide](/integrate/polar-api).\n\n**Growing into the Partner API.** COROS says platforms not yet at scale can build on the MCP and apply for full Partner API access as they grow, and describes its terms as \"standard, non-discriminatory API Terms of Use\". For a product with a real user base, that may be the shortest path to webhooks and multi-user credentials.\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| COROS MCP | One user's own data, AI tools, prototypes | Single-user, polling, 50 FIT files a day |\n| COROS Partner API | Established platforms | Entry bar; 3-month lookback |\n| Terra, Spike | COROS beside many other devices | Fees; check whose COROS credentials are used |\n| Rook, Sahha via phone health stores | Mobile apps | Only what reaches Apple Health or Health Connect |\n| Garmin, Suunto, Polar | Users who can choose their watch | A separate integration each |\n\n## Which should you pick?\n\n- **A personal tool or prototype.** COROS's own MCP; nothing else is simpler.\n- **A product that needs many users and push.** Apply for the Partner API if you meet its bar; otherwise an aggregator that lists COROS.\n- **A mobile app that only needs what syncs to the phone.** Read Apple Health or Health Connect, directly or through Rook or Sahha.\n- **A multi-brand training platform.** An aggregator, or direct integrations brand by brand.\n\n## Is switching easy?\n\nCOROS workouts come as FIT files on both COROS routes, and Suunto's API delivers FIT files too, so a FIT parser carries over between them. What does not carry over is the authorization: each user connects again on every new route.",
    "faqs": [
      {
        "q": "Can I get COROS data for many users without the Partner API?",
        "a": "Through an aggregator, yes: Terra lists COROS as a periodically fetched integration and Spike lists it on its integrations page, and Rook and Sahha read COROS data that reaches Apple Health or Health Connect. COROS's own MCP route needs no approval but serves one authorizing user at a time, with no webhooks."
      },
      {
        "q": "Which aggregators support COROS?",
        "a": "As of October 27, 2026, Terra lists COROS as periodically fetched with managed credentials, Spike lists it, and Rook and Sahha list it among sources read through the phone health stores. Thryve's data-sources table and Open Wearables' provider list did not include COROS when we read them."
      },
      {
        "q": "Is the COROS MCP enough for a production app?",
        "a": "For a single-user tool, it can be. COROS says MCP access is scoped to the authorizing user only, has no webhook push notifications, no GPX route import or export and no two-way activity sync, and caps FIT file requests at 50 a day. COROS points platforms that need more to its Partner API."
      },
      {
        "q": "Does COROS charge for its API?",
        "a": "COROS's help center does not state a price for either route as of October 27, 2026. The MCP path is self-service with no application, and the Partner API requires agreeing to what COROS calls standard, non-discriminatory API Terms of Use. We did not find a fee in the articles we read."
      }
    ],
    "related": [
      {
        "href": "/integrate/coros-api",
        "label": "Integrate the COROS API"
      },
      {
        "href": "/alternatives/suunto-api-alternatives",
        "label": "Suunto API alternatives"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Health data aggregator APIs compared"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We track how sports-watch makers open their data, from COROS's self-service MCP to partner programs, and report what changes each week."
    },
    "sources": [
      {
        "url": "https://support.coros.com/api/v2/help_center/en-us/articles/53181619102996.json",
        "checked": "2026-10-27",
        "note": "MCP: no application, single-user, no webhooks, no GPX or two-way sync"
      },
      {
        "url": "https://support.coros.com/api/v2/help_center/en-us/articles/53181766856724.json",
        "checked": "2026-10-27",
        "note": "Partner API requirements, terms, lookback, not-at-scale path"
      },
      {
        "url": "https://support.coros.com/api/v2/help_center/en-us/sections/53180979524884/articles.json",
        "checked": "2026-10-27",
        "note": "FIT file cap, cycling power not in the standard query set"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/supported-integrations",
        "checked": "2026-10-27",
        "note": "COROS row, managed credentials"
      },
      {
        "url": "https://www.spikeapi.com/integrations",
        "checked": "2026-10-27",
        "note": "COROS on the integrations list"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-10-27",
        "note": "COROS among SDK-connected sources"
      },
      {
        "url": "https://sahha.ai/integrations/",
        "checked": "2026-12-27",
        "note": "Coros among on-device sources"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-10-27",
        "note": "no COROS row"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-10-27",
        "note": "no COROS provider"
      }
    ]
  },
  {
    "slug": "wahoo-api-alternatives",
    "primaryQuery": "wahoo api alternatives",
    "h1": "Wahoo API Alternatives: Apple Health, Strava and Aggregators (2026)",
    "metaTitle": "Wahoo API Alternatives (2026): Apple Health, Strava, Terra",
    "metaDescription": "Wahoo says its apps send completed activities to Strava, TrainingPeaks and Apple Health. Other routes to Wahoo data: aggregators and the EU Data Act.",
    "updated": "2026-10-27",
    "answer": "The main alternatives to the Wahoo Cloud API are the places Wahoo already sends its users' data: Wahoo says its apps sync routes and workouts or send completed activities to Strava, TrainingPeaks, Apple Health, Komoot and more, so an app can read Wahoo rides through Apple HealthKit or the Strava API. Aggregators that list Wahoo, such as Terra, Spike, Rook and Sahha, are the multi-device option, and EU users can ask Wahoo for their own data under the EU Data Act. The Cloud API stays the direct route, free for now but approval-gated, as of October 27, 2026.",
    "body": "Wahoo's Cloud API is free to use under its Public API Agreement, but access is by request and the terms are strict; the [Wahoo API integration guide](/integrate/wahoo-api) covers the build and [Wahoo API pricing](/pricing/wahoo-api-pricing) the terms. This page covers the other routes, as of October 27, 2026.\n\n## Why teams look for a Wahoo API alternative\n\n- **Approval first.** Wahoo is \"currently limiting use of the API to those who request it\", and production apps go through a further review.\n- **Tight sandbox limits.** A sandbox app gets 250 requests a day, and a sandbox app cannot later be converted into a production app.\n- **No third-party workouts.** Wahoo says it \"does not share completed workout data that originates from third-party applications\".\n- **Competitive-use terms.** The agreement bars using Wahoo's API in an app that also supports a third party providing services competitive to Wahoo's products, as Wahoo determines. A multi-brand app may need another route, or Wahoo's blessing.\n\n## The alternatives\n\n**Apple Health, Strava and other apps Wahoo syncs to.** Wahoo's apps page says: \"Sync routes and workouts or send completed activities to Strava, TrainingPeaks, Apple Health, Komoot, and more\", and that Wahoo works with over 110 training and fitness apps. So, with the user's own sync turned on:\n\n- An iPhone app can read Wahoo activities from **Apple Health** through HealthKit, on the device and with no Wahoo developer account. See [integrating HealthKit](/integrate/healthkit).\n- A web app can read them from **Strava** through the [Strava API](/integrate/strava-api), under Strava's own approval and limits; [Strava API alternatives](/alternatives/strava-api-alternatives) covers those.\n\nThe catch is that you get what those platforms store, not Wahoo's own resources such as profile data and power zones, and only for users who switched the sync on.\n\n**Aggregators that list Wahoo.**\n\n- **Terra** lists Wahoo as event-driven, with credentials \"Managed\", which its table explains as working with Terra's credentials, so you don't need an account with Wahoo, though some Managed integrations also take your own; the developer-portal link it gives is Wahoo's own. See the [Terra integration guide](/integrate/terra-api).\n- **Spike** lists Wahoo on its integrations page.\n- **Rook** and **Sahha** list Wahoo among sources they read through Apple Health and Health Connect on the phone.\n\nThryve's data-sources table and Open Wearables' provider list did not include Wahoo when we read them on October 27, 2026. Note that if an aggregator connects Wahoo with your own Wahoo credentials, Wahoo's agreement still applies to you.\n\n**The EU Data Act, for EU users.** Wahoo's EU Data Act Addendum, effective September 12, 2025, gives EU users, businesses and other entities the right to access their data, delete it and request that it be shared with a third party; access requests are free of charge, and Wahoo says data comes in formats such as .FIT, .CSV or .JSON. It is a per-user request process, not an API, and Wahoo says it may decline a request for reasons the Data Act permits.\n\n**Another device maker.** If your users are not tied to Wahoo, this site's [Garmin API guide](/integrate/garmin-api) and [COROS API alternatives](/alternatives/coros-api-alternatives) cover other cycling and running devices.\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| Apple Health via HealthKit | iPhone apps | Only users who sync Wahoo to Apple Health; on-device |\n| Strava API | Web apps that need rides and runs | Strava's approval and limits; activities only |\n| Terra, Spike | Wahoo beside other devices | Fees; Wahoo's terms if your credentials are used |\n| Rook, Sahha | Mobile apps reading the phone health stores | Only what reaches Apple Health or Health Connect |\n| EU Data Act request | An EU user's own data | Per-user request, not an API |\n\n## Which should you pick?\n\n- **Your app is on the iPhone and needs completed rides.** Apple Health, which Wahoo names as a sync destination.\n- **Your users already live in Strava.** The Strava API, if activity summaries and streams are enough.\n- **You need Wahoo's own resources, such as profile data or power zones.** Those come through the Cloud API; request access.\n- **You support many brands.** An aggregator, and a read of Wahoo's competitive-use clause either way.\n\n## Is switching easy?\n\nWahoo's API, Strava and Apple Health each hold the same activities in their own shapes, so plan to re-map fields. Every route needs each user to connect again, and the Apple Health route moves your reads from your server to the phone.",
    "faqs": [
      {
        "q": "Can I read Wahoo workouts through Apple Health or Strava?",
        "a": "For users who turn the sync on, yes. Wahoo's apps page says Wahoo can sync routes and workouts or send completed activities to Strava, TrainingPeaks, Apple Health, Komoot and more. An iPhone app can then read them through HealthKit and a web app through the Strava API, though you get those platforms' fields rather than Wahoo's own."
      },
      {
        "q": "Which aggregators connect to Wahoo?",
        "a": "As of October 27, 2026, Terra lists Wahoo as an event-driven integration with managed credentials, Spike lists it on its integrations page, and Rook and Sahha list it among sources read through Apple Health and Health Connect. Thryve's data-sources table and Open Wearables' provider list did not include Wahoo when we read them."
      },
      {
        "q": "Can EU users get their Wahoo data under the Data Act?",
        "a": "Yes. Wahoo's EU Data Act Addendum, effective September 12, 2025, lets EU users access and delete their data and request that it be shared with a third party. Access requests are free of charge, and data comes in formats such as .FIT, .CSV or .JSON. Wahoo may decline requests for reasons the Data Act permits."
      },
      {
        "q": "Does the Wahoo API include workouts from other apps?",
        "a": "No. Wahoo's Cloud API documentation says Wahoo does not share completed workout data that originates from third-party applications, so a workout a user recorded in another app is not available through the Wahoo API. If you need those, read them from where the user records them."
      }
    ],
    "related": [
      {
        "href": "/integrate/wahoo-api",
        "label": "Integrate the Wahoo Cloud API"
      },
      {
        "href": "/pricing/wahoo-api-pricing",
        "label": "Wahoo API pricing"
      },
      {
        "href": "/alternatives/strava-api-alternatives",
        "label": "Strava API alternatives"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We track cycling and training APIs, from Wahoo's terms to where its data syncs, and report changes weekly so your integration takes the route that fits."
    },
    "sources": [
      {
        "url": "https://developers.wahooligan.com/cloud",
        "checked": "2026-10-27",
        "note": "access by request, separate sandbox and production apps"
      },
      {
        "url": "https://cloud-api.wahooligan.com/",
        "checked": "2026-10-27",
        "note": "production review, sandbox limits, third-party workouts"
      },
      {
        "url": "https://www.wahoofitness.com/wahoo-api-agreement",
        "checked": "2026-10-27",
        "note": "competitive-use clause"
      },
      {
        "url": "https://www.wahoofitness.com/fitness-apps",
        "checked": "2026-10-27",
        "note": "sync to Strava, TrainingPeaks, Apple Health, Komoot; over 110 apps"
      },
      {
        "url": "https://www.wahoofitness.com/eu-data-act",
        "checked": "2026-10-27",
        "note": "EU Data Act Addendum: rights, free access requests, formats, effective date"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/supported-integrations",
        "checked": "2026-10-27",
        "note": "Wahoo row, managed credentials"
      },
      {
        "url": "https://www.spikeapi.com/integrations",
        "checked": "2026-10-27",
        "note": "Wahoo on the integrations list"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-10-27",
        "note": "Wahoo among SDK-connected sources"
      },
      {
        "url": "https://sahha.ai/integrations/",
        "checked": "2026-12-27",
        "note": "Wahoo among on-device sources"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-10-27",
        "note": "no Wahoo row"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-10-27",
        "note": "no Wahoo provider"
      }
    ]
  },
  {
    "slug": "dexcom-api-alternatives",
    "primaryQuery": "dexcom api alternatives",
    "h1": "Dexcom API Alternatives: What Changes and What Does Not (2026)",
    "metaTitle": "Dexcom API Alternatives (2026): Aggregators, HealthKit",
    "metaDescription": "Aggregators that list Dexcom, Apple HealthKit and Health Connect glucose types, and Dexcom Clarity. Most routes still need Dexcom's approval.",
    "updated": "2026-10-27",
    "answer": "There is no route to Dexcom CGM data at scale that skips Dexcom's own approval: aggregators that list Dexcom, such as Terra, Rook, Thryve and Validic, say you need your own Dexcom developer account or may need to apply to Dexcom. The real alternatives are the phone health stores, where Apple HealthKit's bloodGlucose and Health Connect's BloodGlucoseRecord hold readings from any source that writes them, Dexcom's research portal for studies, and Dexcom Clarity for a user's own data. As of October 27, 2026, Dexcom says it reserves the right to decline access requests that do not meet its commercial and technical standards.",
    "body": "Dexcom's API gives authorized apps a user's continuous glucose monitor data after a staged approval, covered in the [Dexcom API integration guide](/integrate/dexcom-api). This page sets out the other routes and, as importantly, which apparent alternatives still lead back to Dexcom, as of October 27, 2026. It makes no regulatory claims beyond what Dexcom's own pages state.\n\n## Why teams look for a Dexcom API alternative\n\n- **Staged approval.** Registration is free, but real data needs Limited Access, where an app can have up to 5 authorized users, and then Full Access after Dexcom \"will setup a technical and commercial review of your app\".\n- **A fixed contract.** If Dexcom authorizes a Limited Access request, it sends \"a standard, non-negotiable Data Licensing Agreement\".\n- **No guarantee.** Dexcom says it \"reserves the right to decline Limited or Full Access requests for apps that do not meet certain commercial and technical standards\".\n- **Regulation is on you.** Dexcom states that developers are responsible for ensuring that their apps comply with all applicable regulations, and points to the FDA's Digital Health site for US information.\n\n## Aggregators: one integration, the same Dexcom gate\n\nSeveral aggregators list Dexcom, and the four whose pages describe how they connect it route you back to Dexcom's own process:\n\n- **Terra** says \"Dexcom requires every company to connect users through its own app on the Dexcom developer portal\", and that when you discuss the production upgrade the relationship is entirely between your company and Dexcom. Its table marks Dexcom credentials \"Required\". See the [Terra integration guide](/integrate/terra-api).\n- **Rook** marks Dexcom \"Requires developer account\" and says the process \"can take several weeks\".\n- **Thryve** lists Dexcom as a web source with \"no\" in its Shared oAuth-client column.\n- **Validic** says the customer \"may need to apply with the vendor in certain circumstances\", that Dexcom is supported in the US and EU only, and that the EU is currently not accepting applications.\n- **Spike** lists Dexcom on its integrations page, without saying on the page we read whose Dexcom credentials are used. **Sahha** does not use the Dexcom API: its Dexcom page says it reads the glucose Dexcom's apps write to Apple Health and Health Connect, which arrives three hours behind (December 27, 2026).\n\nWhat an aggregator adds is the plumbing: one schema with your other devices, and someone else maintaining the connection once you are approved. [Health data aggregator APIs](/fitness-apis/health-data-aggregator-apis) compares them, and [Terra vs Open Wearables](/compare/terra-vs-open-wearables) covers the self-hosted option.\n\n## The alternatives that do change the route\n\n**Apple HealthKit and Google Health Connect.** Both stores have a device-neutral glucose type: Apple documents `bloodGlucose` as \"A quantity sample type that measures the user's blood glucose level\", and Health Connect's `BloodGlucoseRecord` \"Captures the concentration of glucose in the blood\", one reading per record. An app that reads them gets glucose from any source that writes there, on the user's phone, without a Dexcom developer account. Whether a user's Dexcom readings are there, and how often, depends on their own setup; the Dexcom developer pages we read do not describe that sync, so test it rather than promise it. Rook and Sahha both list Dexcom among sources they read this way. See the [blood glucose data guide](/data/blood-glucose-api).\n\n**Research.** For studies, Dexcom's access page sends researchers to its research portal rather than the developer program: \"If you are looking to access the Dexcom Web API for research purposes, clinical studies, etc., please visit our research portal\". Platforms built for study teams are compared in [wearable research data platforms](/fitness-apis/wearable-research-data-platforms).\n\n**A user's own data.** Dexcom points users who want to see their data in the cloud, do retrospective analysis or download it as a CSV to Dexcom Clarity, not to the API.\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| Aggregators (Terra, Rook, Thryve, Validic, Spike, Sahha) | Dexcom beside other devices, once approved | You still go through Dexcom; fees |\n| HealthKit or Health Connect glucose types | Phone apps that accept any glucose source | Depends on the user's own sync; on-device |\n| Dexcom research portal | Clinical and academic studies | A separate Dexcom process |\n| Dexcom Clarity | A user looking at or exporting their own data | Not an API for your app |\n\n## Which should you pick?\n\n- **A commercial app built around Dexcom CGM data.** Dexcom's developer program, directly or through an aggregator, and plan for the review and the Data Licensing Agreement either way.\n- **A phone app that wants glucose from whatever meter or sensor a user has.** Read HealthKit and Health Connect, and treat Dexcom as one possible source.\n- **A study.** Start with Dexcom's research portal.\n- **One person's own data.** Dexcom Clarity's export.\n\nFor another health-device maker's options, see [Withings API alternatives](/alternatives/withings-api-alternatives).\n\n## Is switching easy?\n\nMoving between aggregators after approval is mostly re-mapping fields, because the Dexcom relationship stays yours. Moving to HealthKit or Health Connect changes the architecture from server-side pulls to reads on the phone, and the data you get is whatever the user's apps wrote, so validate it against your product's needs.",
    "faqs": [
      {
        "q": "Do aggregators let me skip Dexcom's approval?",
        "a": "Not in the documentation we read on October 27, 2026. Terra says Dexcom requires every company to connect users through its own app on the Dexcom developer portal, Rook marks Dexcom as requiring a developer account, Thryve shows no shared OAuth client for Dexcom, and Validic says customers may need to apply with Dexcom and that the EU is not accepting applications."
      },
      {
        "q": "Can I read Dexcom glucose from Apple Health or Health Connect?",
        "a": "If the user's Dexcom readings are written there, which the Dexcom developer pages we read do not describe. Both stores document the type: Apple's bloodGlucose measures the user's blood glucose level, and Health Connect's BloodGlucoseRecord captures one blood glucose reading per record. Reading them gives you glucose from any source that writes to them."
      },
      {
        "q": "How can a Dexcom user get their own data without building an app?",
        "a": "Dexcom points users who want to see their data in the cloud, do retrospective analysis or download it as a CSV to Dexcom Clarity, its own web tool. Dexcom says Clarity shows trends, statistics and day-by-day data and can email them to the user's healthcare professional, all without registering as a developer."
      },
      {
        "q": "Is there a Dexcom route for research studies?",
        "a": "Yes. Dexcom's Scopes and Access page tells developers who want the Dexcom Web API for research purposes or clinical studies to visit its research portal instead of applying through the standard developer upgrade. This site's research data platforms comparison covers tools built for study teams."
      }
    ],
    "related": [
      {
        "href": "/integrate/dexcom-api",
        "label": "Integrate the Dexcom API"
      },
      {
        "href": "/data/blood-glucose-api",
        "label": "Blood glucose data APIs"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Health data aggregator APIs compared"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We track health-device APIs as their access rules change, from Dexcom's review stages to which aggregators broker which devices, so your plan matches what is actually open."
    },
    "sources": [
      {
        "url": "https://developer.dexcom.com/docs/dexcom/scopes-access",
        "checked": "2026-10-27",
        "note": "free registration, Limited and Full Access, Data Licensing Agreement, technical and commercial review, research portal, developers' regulatory responsibility"
      },
      {
        "url": "https://developer.dexcom.com/docs/",
        "checked": "2026-10-27",
        "note": "right to decline, Dexcom Clarity"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/dexcom",
        "checked": "2026-10-27",
        "note": "own Dexcom app required, relationship between you and Dexcom"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/supported-integrations",
        "checked": "2026-10-27",
        "note": "Dexcom row, credentials required"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-10-27",
        "note": "Dexcom requires developer account; SDK-connected list"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-10-27",
        "note": "Dexcom data source row"
      },
      {
        "url": "https://validic.com/features/supported-devices/",
        "checked": "2026-10-27",
        "note": "Dexcom restrictions"
      },
      {
        "url": "https://www.spikeapi.com/integrations",
        "checked": "2026-10-27",
        "note": "Dexcom on the integrations list"
      },
      {
        "url": "https://sahha.ai/integrations/",
        "checked": "2026-10-27",
        "note": "Dexcom with cloud API"
      },
      {
        "url": "https://developer.apple.com/tutorials/data/documentation/healthkit/hkquantitytypeidentifier/bloodglucose.json",
        "checked": "2026-10-27",
        "note": "HealthKit bloodGlucose"
      },
      {
        "url": "https://developer.android.com/reference/kotlin/androidx/health/connect/client/records/BloodGlucoseRecord?hl=en",
        "checked": "2026-10-27",
        "note": "Health Connect BloodGlucoseRecord"
      }
    ]
  },
  {
    "slug": "rook-alternatives",
    "primaryQuery": "ROOK alternatives",
    "h1": "The Best ROOK (tryrook.io) Alternatives (2026)",
    "metaTitle": "ROOK API Alternatives (2026): 6 Health-Data Options",
    "metaDescription": "ROOK (tryrook.io) alternatives as of November 2026: Terra, Junction, Spike, Sahha, Thryve and Open Wearables, with prices, trade-offs and when to stay.",
    "updated": "2026-11-02",
    "answer": "The main ROOK (tryrook.io) alternatives, from the vendors' own pages on November 2, 2026, are Terra for lab ordering in the US and UK and delivery into your own storage, Junction (formerly Vital) for a flat $300 a month up to 500 users and US lab testing, Spike for a dedicated implementation engineer, food-photo nutrition and EMR data, Sahha for phone-first data and ready-made scores, Thryve for hosting in Germany, and Open Wearables if you want MIT-licensed software you run yourself. Pick by what is pushing you off ROOK: its 12-month standard contract, add-on prices on Core, the four providers that need your own developer accounts, or something it does not sell, such as ordering lab tests. Stay with ROOK if you want published active-user tiers from $399 a month for up to 750 users and medical-device readings tagged with the device that took them.",
    "body": "ROOK is a health-data aggregator: one API and set of mobile SDKs that reach wearables, phone health stores, medical devices and lab reports, priced by plan and active users. Teams that shop around are rarely unhappy with the data; they have hit a contract term, an add-on bill, a provider that needs their own developer account, or something ROOK does not sell. Everything below is from the vendors' own pages as we read them on November 2, 2026. For a head-to-head with the category's best-known name, see [Terra vs ROOK](/compare/terra-vs-rook).\n\n## First, what ROOK is and what it costs\n\nROOK describes itself as \"the health data aggregation and intelligence platform for digital health, wellness and insurance products\", founded by biomedical engineers; its docs name Rookeries Development Corp (RookDev) as \"the company behind the ROOK platform\". Its homepage pitch is \"Wearables, medical devices, EHR/EMR and labs.\"\n\n- **ROOK Connect.** A Wearable API and SDK, a Medical Device API that tags glucose, blood pressure, SpO2, temperature and ECG readings with the device that recorded them, a Lab Data API that turns PDF and image lab reports into LOINC-coded biomarkers, and an EHR/EMR API that is still a waitlist item on the pricing page.\n- **Coverage.** Its docs say \"400+ wearables and health data sources\"; its integrations page counts 72 sources, of which 9 connect by API, 4 by SDK and 59 indirectly through Apple Health and Health Connect.\n- **Price.** \"ROOK pricing is based on the plan and the number of active users\": Core $399 a month for up to 750 active users, Core+ $999 for up to 5,000, Business $1,999 for up to 15,000, and custom Enterprise. Past a plan's limit, \"billing adjusts based on usage\", at a rate the page does not publish.\n- **Contract.** \"ROOK's standard contract term is 12 months, with the flexibility to cancel with 30 days' prior notice.\" Sandbox access is available before you buy.\n\n## Why teams look for a ROOK alternative\n\n- **The contract.** A 12-month standard term is a commitment many early products would rather not make before they know their retention.\n- **Add-ons on Core.** Health Scores, Health Monitor and Granular Data each list at $249 a month on Core, the ROOK App at $499 and the Notification Webhook at $99; Core+ includes three add-ons of your choice and Business includes all of them.\n- **Your own developer accounts.** ROOK's docs say that for Dexcom, Samsung Health, Strava and WHOOP \"clients are required to create their own developer accounts with these providers\", which \"can take several weeks\".\n- **History on connect.** ROOK's FAQ gives, \"as a reference\", up to seven previous days from API-based sources and up to 29 days from SDK-based ones. Products that need a long baseline on day one may want more.\n- **Something ROOK does not sell.** We found no lab-test ordering on ROOK's pages (it parses reports users already have), no EU-only hosting statement, and no self-hosted option.\n\n## The alternatives\n\n### Terra (tryterra.co)\n\n**What it is.** The best-known aggregator, billed in credits. Terra's docs put the Quick Start plan at 100,000 Unified API credits a month that \"don't roll over\", with 200 credits a month for each active authentication (one connected source for one user), 400 free events added per active authentication and shared across the account, and extra credits at $0.005 up to 1,000,000. The pricing page text we fetched shows Quick Start \"From $499 / month\", with a 30-day money-back guarantee. It orders blood and DNA tests (\"Nationwide US, plus the UK\") and lists \"Access to 9 destinations\" for delivery, such as AWS S3, Google Cloud Storage and MongoDB.\n\n**Best for.** Ordering lab tests for users in the US or UK, or pushing data straight into your own storage instead of handling webhooks.\n\n**Trade-off.** The bill grows with every source a user connects, not with every person, and Terra lists the signed BAA under Enterprise. See [Terra vs ROOK](/compare/terra-vs-rook).\n\n### Junction (formerly Vital)\n\n**What it is.** Wearables plus lab testing. Junction's Launch plan is \"$300 /mo\", billed monthly, for 1 to 500 connected users and \"300+ devices\"; its Enterprise plan, billed annually, adds the \"Lab testing API and ETL pipelines\", with lab testing \"spanning all 50 states\" through \"a nationwide network of labs (NY, NJ, and RI included)\".\n\n**Best for.** US lab ordering at scale, and the simplest flat bill at small user counts.\n\n**Trade-off.** Labs and anything past 500 users mean a custom Enterprise quote. See [Terra vs Vital (Junction)](/fitness-apis/terra-vs-vital).\n\n### Spike (spikeapi.com)\n\n**What it is.** The closest match to ROOK's scope: wearables, medical IoT devices, lab-report data, EMR and EHR connections, plus food-photo nutrition (\"Convert any food image into complete nutritional data\"). Its Sandbox plan \"Starts from $450 /month\" and lists \"Access 40+ providers and 500+ devices via single SDK\", and \"Every organization gets a dedicated implementation engineer from the sandbox level\".\n\n**Best for.** Teams that want a person on their implementation, food logging from photos, or EMR data today; ROOK's own EHR/EMR API is still on a waitlist.\n\n**Trade-off.** Pricing past the starting point is not itemized, and Spike's integrations page carries the banner \"Raintree Systems Acquires Spike Technologies\". See [ROOK vs Spike](/compare/rook-vs-spike).\n\n### Sahha (sahha.ai)\n\n**What it is.** Phone-first health data: Sahha \"turns the smartphone itself into a passive sensor for sleep, activity, and behavior\" and returns biomarkers, scores and archetypes. Starter is $299 a month billed annually with \"1,000 users included, then $0.40/user\", and \"Every plan starts with a 30-day free trial.\"\n\n**Best for.** Users who do not own a wearable, and products that want scores rather than raw data.\n\n**Trade-off.** Its direct cloud integrations cover five providers, Garmin, Oura, Polar, WHOOP and Withings, each on an app you register with the provider (December 27, 2026), Starter keeps 30 days of data, and the BAA starts at Pro. See [Sahha alternatives](/alternatives/sahha-alternatives) and [Sahha API pricing](/pricing/sahha-api-pricing).\n\n### Thryve (thryve.health)\n\n**What it is.** A European aggregator, \"Developed and hosted entirely in Europe\"; its pricing FAQ says \"All data processed and stored by Thryve is hosted in Germany.\" Start Up is 499 euros a month for up to 500 users plus \"€0.50 per additional user\".\n\n**Best for.** EU buyers whose data-protection review wants German hosting.\n\n**Trade-off.** Its docs say that \"When no shared oAuth-client is available, you must bring your own oAuth-client\", and its data-sources table marks WHOOP and Dexcom among those without one. See [Terra vs Thryve](/compare/terra-vs-thryve).\n\n### Open Wearables (openwearables.io)\n\n**What it is.** Open-source software you run in your own cloud. The Core is \"$0 Forever\", self-hosted, and its pricing FAQ answers \"Is Core really free?\" with \"Yes. MIT licence and the full source.\" Health scores and the other modules come with Enterprise, which is \"Custom\" (December 27, 2026).\n\n**Best for.** Health data that never leaves your infrastructure, and no per-user fee.\n\n**Trade-off.** You register with each provider yourself: its provider table says \"You must apply for Garmin Developer Program\", and lists registration steps for Polar and Suunto too. See [Terra vs Open Wearables](/compare/terra-vs-open-wearables).\n\n| Alternative | Best for | Entry price (Nov 2, 2026) | Watch out |\n| --- | --- | --- | --- |\n| Terra | Lab ordering in the US and UK; delivery into your own storage | From $499 a month, 100,000 credits | Billed per connected source; BAA on Enterprise |\n| Junction | US labs; a flat bill up to 500 users | $300 a month, billed monthly | Labs and more users need Enterprise |\n| Spike | An implementation engineer; food photos; EMR data | From $450 a month | Pricing not itemized; announced acquisition |\n| Sahha | Users without wearables; ready-made scores | $299 a month billed annually, 1,000 users | Cloud integrations for five providers, on your own apps |\n| Thryve | Hosting in Germany | 499 euros a month, 500 users | Own OAuth client for some providers |\n| Open Wearables | Data that stays on your servers | $0 to self-host | You hold every provider registration |\n\nGoing direct to each provider, or reading HealthKit and Health Connect on the phone yourself, is the other way out of an aggregator; the [health-data aggregator comparison](/fitness-apis/health-data-aggregator-apis) covers when that pays.\n\n## Which should you pick?\n\n- **You need lab tests ordered, not just parsed** → Junction for US users across every state, Terra for the US and the UK.\n- **You want data pushed into your warehouse or bucket** → Terra's destinations.\n- **You want help building, or nutrition from photos** → Spike.\n- **Many of your users have no wearable** → Sahha.\n- **Your buyers require EU hosting** → Thryve.\n- **Health data must stay on your own servers** → Open Wearables.\n\n[Aggregator pricing](/pricing/health-data-aggregator-pricing) runs the same user counts through each vendor's price sheet.\n\n## When to stay with ROOK\n\nROOK is a sound choice for a lot of products, and switching costs a reconnect campaign. Stay if:\n\n- **You want a bill you can read off one table.** ROOK publishes every self-serve ceiling, and at a few thousand users with one device each, Core+ at $999 for up to 5,000 active users is easy to plan against.\n- **The device behind a reading matters.** The Medical Device API sends the manufacturer, model, device type and source type with each glucose, blood pressure, SpO2, temperature or ECG reading, which remote-monitoring programs need.\n- **You read lab reports users already have.** The Lab Data API parses PDF and image reports into LOINC-coded biomarkers with FHIR R4 output, billed by files processed from $249 a month for up to 300 files.\n- **You have no mobile app.** The ROOK App \"lets end users connect supported sources without embedding the SDKs\".\n- **You need a BAA.** ROOK's compliance page says it \"signs BAAs with covered entities\", and its pricing FAQ reviews eligibility during contracting.\n\n## Is switching easy?\n\nIt is a re-integration, not a config change. Expect a new app registration with the new vendor and with any provider that needs your own credentials, field mapping from ROOK's summaries and events to a different schema, and every existing user reconnecting through the new vendor's flow. Check your contract's notice period first: on ROOK's standard terms that is 30 days. The [guide to migrating between health-data aggregators](/migrate/between-health-data-aggregators) walks the order of work.\n\n## What we could not verify\n\n- ROOK's usage rate past a plan's active-user limit; its pricing page says the sales team shares it at contracting.\n- Terra's price on annual billing: the page has a Monthly and Yearly toggle, and the text we fetched showed only \"From $499 / month\".\n- Which Junction plan includes the BAA: its comparison table lists the row, but the plan marks did not come through in the page text.\n\n*Prices, plans and coverage above are from November 2, 2026 and change often; re-check each vendor's live pricing and integrations pages before you sign.*",
    "faqs": [
      {
        "q": "Why do teams look for a ROOK alternative?",
        "a": "Usually the terms rather than the data. As of November 2, 2026, ROOK's standard contract runs 12 months with 30 days' notice to cancel, add-ons such as health scores cost extra on its Core plan, and Dexcom, Samsung Health, Strava and WHOOP need your own developer accounts, which ROOK says can take several weeks. Others need lab ordering, EU hosting or self-hosting, none of which we found on ROOK's pages."
      },
      {
        "q": "Which ROOK alternative is cheapest for a small app?",
        "a": "On list prices as of November 2, 2026, Junction's Launch plan at $300 a month for up to 500 connected users and Sahha's Starter at $299 a month billed annually for 1,000 users sit below ROOK's Core at $399 for 750 active users. Open Wearables costs nothing to self-host, but you pay for the hosting and the work. Compare what each plan includes, not only the entry price."
      },
      {
        "q": "Is there a ROOK alternative that orders lab tests?",
        "a": "Yes. ROOK's Lab Data API parses lab reports your users already have, and we found no lab ordering on its pages. As of November 2, 2026, Junction orders tests across all 50 US states on its Enterprise plan, and Terra orders blood and DNA tests in the US and the UK. Spike, like ROOK, parses lab reports."
      },
      {
        "q": "When should I stay with ROOK instead of switching?",
        "a": "When its price sheet and products fit. ROOK publishes every self-serve ceiling, from Core at $399 a month for 750 active users to Business at $1,999 for 15,000, as of November 2, 2026. It tags medical-device readings with the device that took them, parses lab reports into LOINC-coded biomarkers, and offers the ROOK App for programs without their own mobile app. A switch also means every user reconnects."
      }
    ],
    "related": [
      {
        "href": "/compare/terra-vs-rook",
        "label": "Terra vs ROOK"
      },
      {
        "href": "/compare/rook-vs-spike",
        "label": "ROOK vs Spike"
      },
      {
        "href": "/alternatives/sahha-alternatives",
        "label": "Sahha alternatives"
      },
      {
        "href": "/alternatives/terra-alternatives",
        "label": "Terra alternatives"
      },
      {
        "href": "/pricing/health-data-aggregator-pricing",
        "label": "Aggregator pricing compared"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We re-read aggregator price sheets and coverage lists as they change. Subscribe and pick your next vendor on current numbers."
    },
    "sources": [
      {
        "url": "https://tryrook.io/",
        "checked": "2026-11-02",
        "note": "ROOK product scope (snapshot)"
      },
      {
        "url": "https://tryrook.io/about-us/",
        "checked": "2026-11-02",
        "note": "ROOK company description (snapshot)"
      },
      {
        "url": "https://docs.tryrook.io/docs/definitions/",
        "checked": "2026-11-02",
        "note": "RookDev, ROOK definitions (snapshot)"
      },
      {
        "url": "https://tryrook.io/pricing/",
        "checked": "2026-11-02",
        "note": "ROOK plans, add-ons, Lab Data API tiers, contract (snapshot)"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-11-02",
        "note": "ROOK data sources and own developer accounts (snapshot)"
      },
      {
        "url": "https://tryrook.io/wearable-api-sdk/integrations/",
        "checked": "2026-11-02",
        "note": "ROOK source catalog (snapshot)"
      },
      {
        "url": "https://tryrook.io/rookconnect/wearable-api/",
        "checked": "2026-11-02",
        "note": "ROOK Wearable API, ROOK App, history (snapshot)"
      },
      {
        "url": "https://tryrook.io/rookconnect/medical-device-api/",
        "checked": "2026-11-02",
        "note": "ROOK Medical Device API (snapshot)"
      },
      {
        "url": "https://tryrook.io/rookconnect/lab-data-api/",
        "checked": "2026-11-02",
        "note": "ROOK Lab Data API (snapshot)"
      },
      {
        "url": "https://tryrook.io/compliance/",
        "checked": "2026-11-02",
        "note": "ROOK BAA and GDPR (snapshot)"
      },
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-11-02",
        "note": "Terra Quick Start, destinations, Enterprise BAA (snapshot)"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/pricing",
        "checked": "2026-11-02",
        "note": "Terra credits (snapshot)"
      },
      {
        "url": "https://tryterra.co/",
        "checked": "2026-11-02",
        "note": "Terra blood and DNA testing (snapshot)"
      },
      {
        "url": "https://tryterra.co/products/lab-testing",
        "checked": "2026-11-02",
        "note": "Terra lab testing geography (snapshot)"
      },
      {
        "url": "https://www.junction.com/",
        "checked": "2026-11-02",
        "note": "Junction labs and devices (snapshot)"
      },
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-11-02",
        "note": "Junction Launch and Enterprise (snapshot)"
      },
      {
        "url": "https://www.spikeapi.com/",
        "checked": "2026-11-02",
        "note": "Spike scope and implementation engineer (snapshot)"
      },
      {
        "url": "https://www.spikeapi.com/pricing",
        "checked": "2026-11-02",
        "note": "Spike Sandbox plan (snapshot)"
      },
      {
        "url": "https://www.spikeapi.com/integrations",
        "checked": "2026-11-02",
        "note": "Spike acquisition banner (snapshot)"
      },
      {
        "url": "https://sahha.ai/",
        "checked": "2026-12-27",
        "note": "Sahha phone-first positioning (snapshot)"
      },
      {
        "url": "https://sahha.ai/pricing/",
        "checked": "2026-12-27",
        "note": "Sahha plans (snapshot)"
      },
      {
        "url": "https://docs.sahha.ai/docs/connect/integrations",
        "checked": "2026-12-27",
        "note": "Sahha cloud integrations (snapshot)"
      },
      {
        "url": "https://www.thryve.health/",
        "checked": "2026-11-02",
        "note": "Thryve hosting (snapshot)"
      },
      {
        "url": "https://www.thryve.health/pricing",
        "checked": "2026-11-02",
        "note": "Thryve plans and hosting (snapshot)"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-11-02",
        "note": "Thryve OAuth clients (snapshot)"
      },
      {
        "url": "https://openwearables.io/pricing",
        "checked": "2026-12-27",
        "note": "Open Wearables Core and Pro (snapshot)"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-11-02",
        "note": "Open Wearables provider registration (snapshot)"
      }
    ]
  },
  {
    "slug": "sahha-alternatives",
    "primaryQuery": "Sahha alternatives",
    "h1": "The Best Sahha (sahha.ai) Alternatives (2026)",
    "metaTitle": "Sahha API Alternatives (2026): 6 Health-Data Options",
    "metaDescription": "Sahha (sahha.ai) alternatives as of November 2026: ROOK, Terra, Junction, Thryve, Open Wearables, or HealthKit and Health Connect direct, and when to stay.",
    "updated": "2026-11-02",
    "answer": "The main Sahha (sahha.ai) alternatives, from the vendors' own pages on November 2, 2026, are ROOK for cloud wearables and medical-device readings in production from $399 a month for 750 active users, Terra for server-side data delivered into your own storage plus lab ordering, Junction (formerly Vital) for a flat $300 a month up to 500 users, Thryve for hosting in Germany, Open Wearables for MIT-licensed software you run yourself, and reading HealthKit and Health Connect directly if you only need phone data. Pick by what Sahha's phone-first, score-first model does not give you: its direct cloud integrations cover five providers, Garmin, Oura, Polar, WHOOP and Withings (December 27, 2026), Starter keeps 30 days of data, and the BAA starts at its $1,499 Pro plan. Stay with Sahha if many of your users have no wearable or you want ready-made scores from $299 a month billed annually for 1,000 users.",
    "body": "Sahha is a health-data platform built around the phone rather than the wearable: it reads Apple Health and Health Connect through its SDK, senses sleep and activity from the phone itself, and returns biomarkers, scores and archetypes instead of raw device payloads. Teams that look elsewhere usually need something that model does not give them: server-side wearable data in production, raw data without the scoring layer, a long history, medical devices or labs, or a different hosting model. Everything below is from the vendors' own pages as we read them on November 2, 2026. For Sahha's full price sheet, see [Sahha API pricing](/pricing/sahha-api-pricing).\n\n## First, what Sahha is and what it costs\n\nSahha's homepage headline is \"Health data from every member. Wearable or not.\" It says \"Sahha turns the smartphone itself into a passive sensor for sleep, activity, and behavior\", and that when members do have a wearable, it uses one source for each measure each day, \"so nothing is counted twice.\"\n\n- **What it returns.** Its pricing page lists 100+ biomarkers, 5 scores, 100+ archetypes, 75+ tags and 100+ insights on every plan. Its docs describe the scores as \"simple 0-1 scores\" with explainable factors; Wellbeing, Activity, Sleep, Mental Wellbeing and Readiness are live.\n- **Where the data comes from.** \"800+ devices across 172 sources\" (December 27, 2026); its integrations page says most come through the phone, where its SDK reads Apple Health and Health Connect, and \"Garmin, Oura, Polar, WHOOP and Withings also connect in the cloud\".\n- **Price.** Starter is $299 a month billed annually with \"1,000 users included, then $0.40/user\" and 30-day data retention; Pro is $1,499 a month billed annually with \"10,000 users included, then $0.20/user\", \"HIPAA (BAA)\" and 120-day retention; Enterprise is custom. Each plan starts with a 30-day free trial, card required.\n\n## Why teams look for a Sahha alternative\n\n- **Server-side data from more cloud providers.** Sahha's integrations page lists five direct cloud connections as of December 27, 2026, Garmin, Oura, Polar, WHOOP and Withings, and each uses an app you register with the provider. Its docs table still lists only Garmin, Oura and WHOOP. Its homepage FAQ also names Dexcom as a partner cloud, but its Dexcom page says it does not use the Dexcom API and reads glucose from the phone's health stores.\n- **Raw data rather than scores.** Sahha's value is the layer it computes. Teams that want device payloads they model themselves may prefer an aggregator that leads with normalized raw data.\n- **History and retention.** Starter keeps data for 30 days and Pro for 120, and Sahha backfills up to 30 days when a user connects.\n- **Compliance tier.** The BAA starts at Pro, $1,499 a month billed annually; Starter includes the DPA only.\n- **Device-tagged readings, labs and hosting.** We found no product that tags medical readings with the device that took them, no lab ordering, no EU-only hosting statement and no self-hosted option on Sahha's pages.\n\n## The alternatives\n\n### ROOK (tryrook.io)\n\n**What it is.** A health-data aggregator with a Wearable API and SDK, a Medical Device API, a Lab Data API that parses lab reports, and 0 to 100 health scores. Core is $399 a month for up to 750 active users, Core+ $999 for up to 5,000, Business $1,999 for up to 15,000. Like Sahha, it reads Apple Health and Health Connect through SDKs, and the ROOK App \"lets end users connect supported sources without embedding the SDKs\".\n\n**Best for.** Products that need cloud wearable data and medical-device readings in production alongside the phone stores, with a published price sheet.\n\n**Trade-off.** \"ROOK's standard contract term is 12 months\", scores are an add-on on Core, and Dexcom, Samsung Health, Strava and WHOOP need your own developer accounts. See [ROOK alternatives](/alternatives/rook-alternatives).\n\n### Terra (tryterra.co)\n\n**What it is.** The best-known aggregator, billed in credits: 100,000 Unified API credits a month on Quick Start, 200 credits a month for each active authentication, which also brings 400 free events. The pricing page text we fetched shows Quick Start \"From $499 / month\". It also orders lab tests (\"Nationwide US, plus the UK\") and delivers to destinations such as AWS S3, Google Cloud Storage and MongoDB.\n\n**Best for.** Server-side wearable data in production, delivery into your own storage, and lab ordering.\n\n**Trade-off.** The bill counts each source a user connects, and the signed BAA is on Enterprise. See [Terra vs Sahha](/compare/terra-vs-sahha).\n\n### Junction (formerly Vital)\n\n**What it is.** Wearables plus US lab testing: Launch is \"$300 /mo\", billed monthly, for 1 to 500 connected users and \"300+ devices\"; Enterprise adds the \"Lab testing API and ETL pipelines\".\n\n**Best for.** A small app that wants a flat monthly bill, or a care product that orders lab tests in the US.\n\n**Trade-off.** Past 500 users, and for labs, you need a custom Enterprise quote. See [Terra vs Vital (Junction)](/fitness-apis/terra-vs-vital).\n\n### Thryve (thryve.health)\n\n**What it is.** A European aggregator, \"Developed and hosted entirely in Europe\", whose pricing FAQ says \"All data processed and stored by Thryve is hosted in Germany.\" Start Up is 499 euros a month for up to 500 users plus \"€0.50 per additional user\".\n\n**Best for.** EU buyers who need German hosting and raw, harmonized data rather than scores.\n\n**Trade-off.** Some providers have no shared OAuth client, and then \"you must bring your own oAuth-client\". See [Thryve API pricing](/pricing/thryve-api-pricing).\n\n### Open Wearables (openwearables.io)\n\n**What it is.** Open-source software you run in your own cloud: Core is \"$0 Forever\", under the MIT license, with SDKs for Apple Health, Health Connect and Samsung Health; its FAQ calls health scores \"an add-on to Core and included in Enterprise\", and Enterprise is \"Custom\" (December 27, 2026).\n\n**Best for.** Teams whose health data must never leave their own infrastructure.\n\n**Trade-off.** You register with each cloud provider yourself (\"You must apply for Garmin Developer Program\") and operate the platform. See [Terra vs Open Wearables](/compare/terra-vs-open-wearables).\n\n### HealthKit and Health Connect, read directly\n\n**What it is.** Apple's and Google's on-device health stores, read by your own app with no vendor in between. Sahha's integrations page says most of its sources come through these two stores, with a direct cloud connection for five brands.\n\n**Best for.** Teams that only need data already on the phone and will build their own scores.\n\n**Trade-off.** Two platform integrations to build and maintain, no server-side pull, and no scores, archetypes or phone sensing unless you build them. See [Apple HealthKit vs Google Health Connect](/fitness-apis/apple-healthkit-vs-google-health-connect).\n\n| Alternative | Best for | Entry price (Nov 2, 2026) | Watch out |\n| --- | --- | --- | --- |\n| ROOK | Cloud wearables and medical devices in production | $399 a month, 750 active users | 12-month standard contract; add-ons on Core |\n| Terra | Server-side data into your storage; lab ordering | From $499 a month, 100,000 credits | Billed per connected source |\n| Junction | A flat bill up to 500 users; US labs | $300 a month, billed monthly | Labs and more users need Enterprise |\n| Thryve | Hosting in Germany | 499 euros a month, 500 users | Own OAuth client for some providers |\n| Open Wearables | Data that stays on your servers | $0 to self-host | You hold every provider registration |\n| HealthKit / Health Connect | Phone data with no vendor | No vendor fee | Two platforms; no scores; no server-side pull |\n\n## Which should you pick?\n\n- **You need server-side data from cloud providers beyond Garmin, Oura, Polar, WHOOP and Withings** → ROOK or Terra, after checking which providers need your own developer account.\n- **You need medical-device readings or lab reports** → ROOK; for lab ordering, Terra or Junction.\n- **You want a flat bill at a few hundred users** → Junction's Launch plan.\n- **You need EU hosting** → Thryve.\n- **Data must stay on your servers** → Open Wearables.\n- **You only need phone data and will model it yourself** → HealthKit and Health Connect directly.\n\n[Aggregator pricing](/pricing/health-data-aggregator-pricing) runs the same user counts through each vendor's price sheet.\n\n## When to stay with Sahha\n\nSahha fits a lot of products better than any of the above. Stay if:\n\n- **Many of your users have no wearable.** None of the alternatives here markets the phone itself as a passive sensor the way Sahha does.\n- **You want scores, not a data-science project.** Sleep, Activity, Readiness, Wellbeing and Mental Wellbeing scores, archetypes and insights come on every plan; with the others you build them, buy them as add-ons, or go without.\n- **You want personalization on day one.** Sahha backfills up to 30 days of history when a user connects.\n- **Your user count is in the thousands.** Starter includes 1,000 users at $299 a month billed annually, and Pro 10,000 at $1,499; by our arithmetic Pro is cheaper than Starter above 4,000 users.\n- **You want to try before you commit.** Every plan starts with a 30-day free trial, and Sahha's homepage describes a separate sandbox with sample profiles.\n\n## Is switching easy?\n\nIt is a re-integration. Sahha's scores and archetypes have no direct equivalent elsewhere, so moving to a raw-data aggregator means either building those features yourself or dropping them. Users who connected through Sahha's SDK will grant permissions again through the new vendor's SDK or your own HealthKit and Health Connect code, and cloud-connected users reconnect through the new vendor's flow. Keep your own copy of the history you need before you switch, since Starter retains 30 days. The [guide to migrating between health-data aggregators](/migrate/between-health-data-aggregators) covers the order of work.\n\n## What we could not verify\n\n- Terra's price on annual billing: the page has a Monthly and Yearly toggle, and the text we fetched showed only \"From $499 / month\".\n\n*Prices, plans and coverage above are from November 2, 2026 and change often; re-check each vendor's live pricing and integrations pages before you sign.*",
    "faqs": [
      {
        "q": "Why do teams look for a Sahha alternative?",
        "a": "Mostly for what its phone-first model does not cover. As of November 2, 2026, Starter keeps 30 days of data and the BAA starts at Pro, $1,499 a month billed annually; as of December 27, 2026, its direct cloud integrations cover five providers, Garmin, Oura, Polar, WHOOP and Withings, each on an app you register with the provider. Others want raw data rather than scores, medical-device readings, lab ordering, EU hosting or self-hosting."
      },
      {
        "q": "Which Sahha alternative works for users without a wearable?",
        "a": "None of the aggregators compared here markets the phone itself as a passive sensor the way Sahha does, so for users without a wearable Sahha is still the closest fit. ROOK, Terra and Open Wearables read Apple Health and Health Connect through mobile SDKs, which captures whatever the phone and other apps write there, but they do not sell phone-sensed sleep or behavior scores. Checked November 2, 2026."
      },
      {
        "q": "Is there a Sahha alternative with medical devices or lab reports?",
        "a": "Yes. As of November 2, 2026, ROOK's Medical Device API delivers glucose, blood pressure, SpO2, temperature and ECG readings tagged with the device that took them, and its Lab Data API parses lab reports into LOINC-coded biomarkers. Terra and Junction order lab tests, Terra in the US and the UK and Junction across all 50 US states on its Enterprise plan. Sahha now reads lab-report PDFs and photos into standard markers (December 27, 2026); we found no lab ordering or device-tagging product on its pages."
      },
      {
        "q": "Can I replace Sahha with HealthKit and Health Connect directly?",
        "a": "For raw phone data, yes: most of Sahha's sources arrive through Apple Health or Health Connect, which your own app can read with no vendor fee. What you give up is Sahha's layer on top, its scores, archetypes, insights and deduplication across devices, plus any cloud wearable data. You also build and maintain two platform integrations, one per operating system."
      }
    ],
    "related": [
      {
        "href": "/pricing/sahha-api-pricing",
        "label": "Sahha API pricing"
      },
      {
        "href": "/compare/terra-vs-sahha",
        "label": "Terra vs Sahha"
      },
      {
        "href": "/alternatives/rook-alternatives",
        "label": "ROOK alternatives"
      },
      {
        "href": "/alternatives/terra-alternatives",
        "label": "Terra alternatives"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We track health-data platforms' prices, beta labels and coverage as they move. Subscribe and choose on what the vendors say today."
    },
    "sources": [
      {
        "url": "https://sahha.ai/",
        "checked": "2026-12-27",
        "note": "Sahha positioning, coverage, FAQ, compliance (snapshot)"
      },
      {
        "url": "https://sahha.ai/pricing/",
        "checked": "2026-12-27",
        "note": "Sahha plans, trial, retention, BAA (snapshot)"
      },
      {
        "url": "https://sahha.ai/integrations/",
        "checked": "2026-12-27",
        "note": "Sahha integrations and cloud API sources (snapshot)"
      },
      {
        "url": "https://docs.sahha.ai/docs/connect/integrations",
        "checked": "2026-12-27",
        "note": "Sahha cloud integrations and backfill (snapshot)"
      },
      {
        "url": "https://www.sahha.ai/docs/products/scores/",
        "checked": "2026-11-02",
        "note": "Sahha scores (snapshot)"
      },
      {
        "url": "https://tryrook.io/pricing/",
        "checked": "2026-11-02",
        "note": "ROOK plans, add-ons, contract (snapshot)"
      },
      {
        "url": "https://tryrook.io/rookconnect/wearable-api/",
        "checked": "2026-11-02",
        "note": "ROOK SDKs and ROOK App (snapshot)"
      },
      {
        "url": "https://tryrook.io/rookconnect/medical-device-api/",
        "checked": "2026-11-02",
        "note": "ROOK Medical Device API (snapshot)"
      },
      {
        "url": "https://tryrook.io/rookconnect/lab-data-api/",
        "checked": "2026-11-02",
        "note": "ROOK Lab Data API (snapshot)"
      },
      {
        "url": "https://docs.tryrook.io/",
        "checked": "2026-11-02",
        "note": "ROOK Score (snapshot)"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-11-02",
        "note": "ROOK own developer accounts (snapshot)"
      },
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-11-02",
        "note": "Terra Quick Start, destinations, Enterprise BAA (snapshot)"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/pricing",
        "checked": "2026-11-02",
        "note": "Terra credits (snapshot)"
      },
      {
        "url": "https://tryterra.co/products/lab-testing",
        "checked": "2026-11-02",
        "note": "Terra lab testing geography (snapshot)"
      },
      {
        "url": "https://www.junction.com/",
        "checked": "2026-11-02",
        "note": "Junction labs (snapshot)"
      },
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-11-02",
        "note": "Junction Launch and Enterprise (snapshot)"
      },
      {
        "url": "https://www.thryve.health/",
        "checked": "2026-11-02",
        "note": "Thryve hosting (snapshot)"
      },
      {
        "url": "https://www.thryve.health/pricing",
        "checked": "2026-11-02",
        "note": "Thryve plans and hosting (snapshot)"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-11-02",
        "note": "Thryve OAuth clients (snapshot)"
      },
      {
        "url": "https://openwearables.io/pricing",
        "checked": "2026-12-27",
        "note": "Open Wearables Core and Pro (snapshot)"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-11-02",
        "note": "Open Wearables provider registration (snapshot)"
      }
    ]
  },
  {
    "slug": "thryve-alternatives",
    "primaryQuery": "Thryve alternatives",
    "h1": "The Best Thryve (thryve.health) Alternatives (2026)",
    "metaTitle": "Thryve API Alternatives (2026): 6 Health-Data Options",
    "metaDescription": "Thryve (thryve.health) alternatives as of November 2026: Terra, ROOK, Junction, Sahha, Spike and Open Wearables, with prices, hosting and when to stay.",
    "updated": "2026-11-18",
    "answer": "The main Thryve (thryve.health) alternatives, from the vendors' own pages on November 18, 2026, are Terra for lab ordering in the US and UK and delivery into your own database, ROOK for published active-user tiers from $399 a month for 750 users plus medical-device and lab-report APIs, Junction (formerly Vital) for a flat $300 a month up to 500 users, Sahha for phone-first scores, Spike for an implementation engineer from $450 a month, and Open Wearables for MIT-licensed software you run in your own cloud and region. Teams usually leave over what Thryve's plans hold back: Start Up keeps data for 2 weeks, custom OAuth credentials are listed from Scale Up, and sources without a shared OAuth client, among them WHOOP, Strava and Dexcom, need your own. Stay with Thryve if you need data hosted in Germany and a BAA and DPA on every plan, which none of the hosted alternatives here offers on its entry plan.",
    "body": "Thryve is a European health-data aggregator: one API and mobile SDKs for wearables, the phone health stores and some medical devices, sold to insurers, digital health products and researchers. Teams that shop around rarely leave over the hosting, which is why many chose Thryve; they have hit a storage window, a provider that needs their own OAuth client, plans priced in euros, or something Thryve does not sell. Everything below is from the vendors' own pages as we read them on November 18, 2026. For Thryve's full price sheet, see [Thryve API pricing](/pricing/thryve-api-pricing), and for a head-to-head with the best-known aggregator, [Terra vs Thryve](/compare/terra-vs-thryve).\n\n## First, what Thryve is and what it costs\n\nThryve's homepage pitch is \"Connect and analyze data from 500+ Wearables & Health Data Sources with One API\".\n\n- **Hosting.** \"Developed and hosted entirely in Europe\", and its pricing FAQ says \"All data processed and stored by Thryve is hosted in Germany.\"\n- **Certifications.** Its certifications page lists ISO/IEC 27001, ISO 9001, GDPR, HIPAA and approval under Germany's DiGA framework, and says \"Business Associate Agreements and Data Processing Agreements are standard on every plan\".\n- **Price.** Start Up starts at 499 euros a month for \"Up to 500 users\", with \"€0.50 per additional user\", one connected app and a 14-day free trial. Scale Up starts at 1,000 euros a month for up to 5,000 users and is a \"Special plan for startups with growth-stage needs (less than 10 years of founding)\", with \"additional €999 per 10,000 users\". Enterprise is bespoke.\n- **What each plan keeps.** The plan table lists data storage of 1 day on the free trial, 2 weeks on Start Up, 1 month on Scale Up and flexible on Enterprise. Scale Up's card adds \"Up to 14 days of Fetching historical data\" and \"Own data source tenant / Custom Auth credentials\", which Start Up's card does not list.\n\n## Why teams look for a Thryve alternative\n\n- **Storage.** Two weeks on Start Up and a month on Scale Up means your own backend keeps the history, whichever plan you are on.\n- **Your own OAuth clients.** Thryve's docs say \"When no shared oAuth-client is available, you must bring your own oAuth-client\", and its data-sources table marks Strava, Dexcom, WHOOP, iHealth, Decathlon, Komoot, FreeStyle Libre and Google Health as having none. The pricing page lists custom credentials on Scale Up and Enterprise.\n- **Former Fitbit users.** The docs say: \"Removed Fitbit from the available sources following the shutdown from Google.\" Google Health is listed as a source, without a shared OAuth client.\n- **Euros and eligibility.** The plans are priced in euros, and Scale Up is limited to companies founded less than 10 years ago.\n- **Something Thryve does not sell.** We found no lab-test ordering, no lab-report parsing and no self-hosted option on the Thryve pages we read.\n\n## The alternatives\n\n### Terra (tryterra.co)\n\n**What it is.** The best-known aggregator, billed in credits. Terra's pricing page says subscriptions \"start from $399 per month billed annually, or $499 per month billed monthly\", with 100,000 Unified API credits a month, and its docs charge 200 credits a month for each active authentication (one connected source for one user); \"Each active authentication adds 400 events to your account's allowance for the month.\" It orders lab tests (\"Nationwide US, plus the UK\") and delivers to webhooks, SQL databases, cloud storage, queues, MongoDB and Firestore.\n\n**Best for.** Lab ordering in the US or UK, and data pushed straight into your own database or bucket.\n\n**Trade-off.** The bill counts each source a user connects, the signed BAA is on Enterprise, and the pages we read name no hosting region for Quick Start; Enterprise lists a \"Dedicated instance to localised area\". See [Terra vs Thryve](/compare/terra-vs-thryve).\n\n### ROOK (tryrook.io)\n\n**What it is.** An aggregator priced by active users: Core is $399 a month for up to 750, Core+ $999 for up to 5,000 and Business $1,999 for up to 15,000. Beyond wearables it sells a Medical Device API that delivers readings \"with the device that recorded each one\" and a Lab Data API that turns PDF and image lab reports into LOINC-coded biomarkers. Its compliance page says ROOK \"processes EU personal data under GDPR as a data processor\".\n\n**Best for.** Published US-dollar tiers into the thousands of users, and medical-device or lab-report data.\n\n**Trade-off.** \"ROOK's standard contract term is 12 months\", Dexcom, Samsung Health, Strava and WHOOP need your own developer accounts, and dedicated servers are an Enterprise item; we found no statement of where data is hosted. See [ROOK alternatives](/alternatives/rook-alternatives).\n\n### Junction (formerly Vital)\n\n**What it is.** Wearables plus US lab testing. Launch is \"$300 /mo\", billed monthly, for 1 to 500 connected users and 300+ devices; Enterprise adds lab testing, unlimited users and the signed BAA.\n\n**Best for.** A small app that wants a flat monthly bill in dollars, or a care product that orders lab tests in the US.\n\n**Trade-off.** Junction's pricing FAQ says \"The signed Business Associate Agreement, our SOC 2 Type 2 and ISO 27001 reports, and customer-managed encryption keys are part of Enterprise.\" Thryve includes the BAA on every plan. See [Junction alternatives](/alternatives/junction-alternatives).\n\n### Sahha (sahha.ai)\n\n**What it is.** Phone-first health data: Sahha \"turns the smartphone itself into a passive sensor for sleep, activity, and behavior\" and returns biomarkers, scores and archetypes. Starter is $299 a month billed annually with \"1,000 users included, then $0.40/user\" and 30-day data retention. Its docs list direct Garmin, Oura and WHOOP cloud integrations as generally available, each through an app you register with the provider.\n\n**Best for.** Users without a wearable, and ready-made scores.\n\n**Trade-off.** The BAA starts at Pro, $1,499 a month billed annually, and the product is the scoring layer rather than raw device payloads. See [Sahha alternatives](/alternatives/sahha-alternatives).\n\n### Spike (spikeapi.com)\n\n**What it is.** Wearables, medical IoT devices, lab reports, EMR connections and food-photo nutrition. Its Sandbox \"Starts from $450 /month\" and lists \"Access 40+ providers and 500+ devices via single SDK\" and \"Full GDPR, HIPAA, CCPA compliance\"; Spike says \"Every organization gets a dedicated implementation engineer from the sandbox level\".\n\n**Best for.** Teams that want help building, or nutrition and EMR data next to wearables.\n\n**Trade-off.** Pricing past the starting point is not itemized, and the site carries the banner \"Raintree Systems Acquires Spike Technologies\". See [Spike API alternatives](/alternatives/spike-api-alternatives).\n\n### Open Wearables (openwearables.io)\n\n**What it is.** Open-source software you run in your own cloud. Core is \"$0 Forever\" under the MIT license; its FAQ prices a one-time deployment service from $4,800.\n\n**Best for.** Teams whose health data must stay in their own cloud account and region, with no per-user fee.\n\n**Trade-off.** You register with each provider yourself (\"You must apply for Garmin Developer Program\") and run the platform, and to \"Do you hold SOC 2 or ISO 27001?\" its FAQ answers \"No.\" See [Terra vs Open Wearables](/compare/terra-vs-open-wearables).\n\n| Alternative | Best for | Entry price (Nov 18, 2026) | Watch out |\n| --- | --- | --- | --- |\n| Terra | Lab ordering in the US and UK; delivery into your own storage | $399 a month billed annually, $499 monthly | Billed per connected source; BAA on Enterprise |\n| ROOK | Published tiers; medical devices and lab reports | $399 a month, 750 active users | 12-month standard contract |\n| Junction | A flat bill up to 500 users; US labs | $300 a month, billed monthly | BAA, labs and more users need Enterprise |\n| Sahha | Users without wearables; ready-made scores | $299 a month billed annually, 1,000 users | BAA from Pro; 30-day retention on Starter |\n| Spike | An implementation engineer; nutrition and EMR | From $450 a month | Pricing not itemized; announced acquisition |\n| Open Wearables | Data in your own cloud and region | $0 to self-host | You hold every provider registration |\n\nGoing direct to each provider, or reading HealthKit and Health Connect on the phone yourself, is the other way out of an aggregator; the [health-data aggregator comparison](/fitness-apis/health-data-aggregator-apis) covers when that pays.\n\n## Which should you pick?\n\n- **Your data must stay in the EU and you will not run the platform yourself** → stay with Thryve; none of the hosted alternatives' pages we read names an EU region for its standard plans.\n- **Your data must stay in your own cloud account** → Open Wearables.\n- **You need lab tests ordered** → Terra for the US and the UK, Junction for the US on its Enterprise plan.\n- **You need medical-device readings or lab reports parsed** → ROOK.\n- **You want a flat bill at a few hundred users** → Junction's Launch plan.\n- **Many of your users have no wearable** → Sahha.\n- **You want a person on your implementation** → Spike.\n\n[Aggregator pricing](/pricing/health-data-aggregator-pricing) runs the same user counts through each vendor's price sheet.\n\n## When to stay with Thryve\n\n- **Hosting in Germany is a requirement.** No hosted alternative here states an EU hosting region on the pages we read.\n- **You want the paperwork without an upgrade.** Thryve includes the BAA and DPA on every plan; Sahha starts the BAA at Pro, and Terra and Junction at Enterprise.\n- **You sell into German digital health.** Thryve's certifications page says it is approved under Germany's DiGA framework.\n- **Your users' devices have a shared OAuth client.** Garmin, Polar, Withings, Oura, Suunto, Huawei Health, Omron and Beurer do, per Thryve's table, along with the SDK-based Apple Health, Samsung Health and Health Connect.\n- **Your company qualifies for Scale Up.** By our arithmetic, Start Up costs 1,249 euros a month at 2,000 users, against 1,000 euros for up to 5,000 on Scale Up, so Scale Up is cheaper above about 1,500 users for companies founded less than 10 years ago.\n\n## Is switching easy?\n\nIt is a re-integration. Users reconnect through the new vendor's flow, since Thryve's FAQ says the user authorizes access at the data source and \"the connection and technical integration in the background are powered by Thryve\". Thryve also says data \"is anonymized with de-identified token\", so keep your own mapping from those tokens to your user IDs, and export the history you need first, because Start Up stores 2 weeks. A move to a vendor that does not state EU hosting reopens your data-protection review. The [guide to migrating between health-data aggregators](/migrate/between-health-data-aggregators) covers the order of work.\n\n## What we could not verify\n\n- Whether Start Up can connect providers that need your own OAuth client, such as WHOOP, Strava or Dexcom: the pricing page lists custom credentials on Scale Up and Enterprise only.\n- Whether Start Up fetches any history when a user connects: only Scale Up's card states a figure, up to 14 days.\n- Where Terra, ROOK, Junction, Sahha and Spike store data on their standard plans: none of the pages we read names a region.\n\n*Prices, plans and coverage above are from November 18, 2026 and change often; re-check each vendor's live pricing and integrations pages before you sign.*",
    "faqs": [
      {
        "q": "Why do teams look for a Thryve alternative?",
        "a": "Mostly for what its plans hold back. As of November 18, 2026, Thryve's Start Up plan stores data for 2 weeks, custom OAuth credentials are listed on Scale Up and Enterprise, and sources without a shared OAuth client, such as WHOOP, Strava and Dexcom, need your own. Others want US-dollar pricing, lab-test ordering, lab-report parsing or software they host themselves, none of which we found on Thryve's pages."
      },
      {
        "q": "Is there a Thryve alternative hosted in the EU?",
        "a": "Not among the hosted aggregators we read on November 18, 2026: Terra, ROOK, Junction, Sahha and Spike state GDPR compliance, but none of their pages names an EU hosting region for standard plans. Terra lists a dedicated instance in a localized area on Enterprise, and ROOK dedicated servers on Enterprise. Open Wearables runs in your own cloud and region, so the region is yours to choose."
      },
      {
        "q": "Which Thryve alternative is cheapest for a small app?",
        "a": "On list prices as of November 18, 2026, Junction's Launch plan is $300 a month, billed monthly, for up to 500 connected users, and Sahha's Starter is $299 a month billed annually for 1,000 users. Terra and ROOK start at $399 a month, Terra billed annually. Thryve's Start Up is 499 euros a month for 500 users. Open Wearables costs nothing to self-host, but you pay for hosting and the work."
      },
      {
        "q": "Which Thryve alternatives include a BAA?",
        "a": "Thryve includes the BAA on every plan, which none of the hosted alternatives does on its entry plan. As of November 18, 2026, Sahha includes it from Pro at $1,499 a month billed annually, Terra and Junction list it under Enterprise, and ROOK signs one when the customer is a covered entity or business associate, reviewed during contracting. Open Wearables signs one while its team can reach your deployment."
      }
    ],
    "related": [
      {
        "href": "/pricing/thryve-api-pricing",
        "label": "Thryve API pricing"
      },
      {
        "href": "/compare/terra-vs-thryve",
        "label": "Terra vs Thryve"
      },
      {
        "href": "/alternatives/terra-alternatives",
        "label": "Terra alternatives"
      },
      {
        "href": "/alternatives/junction-alternatives",
        "label": "Junction alternatives"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We re-read aggregator price sheets, hosting statements and OAuth requirements as they change. Subscribe and choose your next vendor on what the pages say today."
    },
    "sources": [
      {
        "url": "https://www.thryve.health/",
        "checked": "2026-11-18",
        "note": "Thryve coverage and hosting (snapshot)"
      },
      {
        "url": "https://www.thryve.health/pricing",
        "checked": "2026-11-18",
        "note": "Thryve plans, storage, custom credentials, hosting FAQ (snapshot)"
      },
      {
        "url": "https://www.thryve.health/certifications-compliance",
        "checked": "2026-11-18",
        "note": "Thryve certifications, BAA and DPA (snapshot)"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-11-18",
        "note": "Thryve data sources and shared OAuth clients (snapshot)"
      },
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-11-18",
        "note": "Terra plans, BAA, dedicated instance (snapshot)"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/pricing",
        "checked": "2026-11-18",
        "note": "Terra credits (snapshot)"
      },
      {
        "url": "https://tryterra.co/",
        "checked": "2026-11-18",
        "note": "Terra destinations (snapshot)"
      },
      {
        "url": "https://tryterra.co/products/lab-testing",
        "checked": "2026-11-18",
        "note": "Terra lab testing geography (snapshot)"
      },
      {
        "url": "https://tryrook.io/pricing/",
        "checked": "2026-11-18",
        "note": "ROOK plans and contract (snapshot)"
      },
      {
        "url": "https://tryrook.io/compliance/",
        "checked": "2026-11-18",
        "note": "ROOK GDPR and BAA (snapshot)"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-11-18",
        "note": "ROOK own developer accounts (snapshot)"
      },
      {
        "url": "https://tryrook.io/rookconnect/medical-device-api/",
        "checked": "2026-11-18",
        "note": "ROOK Medical Device API (snapshot)"
      },
      {
        "url": "https://tryrook.io/rookconnect/lab-data-api/",
        "checked": "2026-11-18",
        "note": "ROOK Lab Data API (snapshot)"
      },
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-11-18",
        "note": "Junction Launch, Enterprise, BAA (snapshot)"
      },
      {
        "url": "https://sahha.ai/",
        "checked": "2026-11-18",
        "note": "Sahha positioning (snapshot)"
      },
      {
        "url": "https://sahha.ai/pricing/",
        "checked": "2026-11-18",
        "note": "Sahha plans, retention, BAA (snapshot)"
      },
      {
        "url": "https://docs.sahha.ai/docs/connect/integrations",
        "checked": "2026-11-18",
        "note": "Sahha cloud integrations (snapshot)"
      },
      {
        "url": "https://www.spikeapi.com/pricing",
        "checked": "2026-11-18",
        "note": "Spike Sandbox, acquisition banner (snapshot)"
      },
      {
        "url": "https://www.spikeapi.com/",
        "checked": "2026-11-18",
        "note": "Spike implementation engineer (snapshot)"
      },
      {
        "url": "https://openwearables.io/pricing",
        "checked": "2026-12-27",
        "note": "Open Wearables Core, deployment, certifications (snapshot)"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-11-18",
        "note": "Open Wearables provider registration (snapshot)"
      }
    ]
  },
  {
    "slug": "junction-alternatives",
    "primaryQuery": "Junction alternatives",
    "h1": "The Best Junction (formerly Vital) API Alternatives (2026)",
    "metaTitle": "Junction (Vital) API Alternatives (2026): 6 Options",
    "metaDescription": "Alternatives to Junction (formerly Vital) as of November 2026: Terra, ROOK, Thryve, Sahha, Spike and Open Wearables, with prices, labs and BAAs.",
    "updated": "2026-11-18",
    "answer": "Junction is the name Vital now trades under: as of November 18, 2026, tryvital.io redirects to junction.com, which sells wearable data and US lab testing through one API, with a Launch plan at $300 a month, billed monthly, for 1 to 500 connected users and everything else on a custom Enterprise plan. The main alternatives, from the vendors' own pages that day, are Terra for lab ordering in the US and UK and delivery into your own database, ROOK for published active-user tiers up to 15,000 users, Thryve for hosting in Germany with a BAA on every plan, Sahha for phone-first scores, Spike for an implementation engineer from $450 a month, and Open Wearables for MIT-licensed software you run yourself. Teams usually leave over what Junction keeps on Enterprise: more than 500 users, lab testing, custom OAuth credentials and the signed BAA.",
    "body": "Junction (formerly Vital) is a health-data API with two halves: wearables and devices through one integration, and lab testing that ships kits, books phlebotomists and returns results. As of November 18, 2026, tryvital.io redirects to junction.com. Teams that look elsewhere usually like the data and the flat entry price; they have outgrown the 500-user plan, need a document that only Enterprise carries, or want labs outside the US. Everything below is from the vendors' own pages as we read them on November 18, 2026. For Junction's price sheet, see [Junction API pricing](/pricing/junction-api-pricing), and for the head-to-head with the category's best-known name, [Terra vs Vital (Junction)](/fitness-apis/terra-vs-vital).\n\n## First, what Junction is and what it costs\n\nJunction's homepage headline: \"Integrate 300+ wearables, streamline lab operations, and build your own lab testing experience spanning all 50 states – with a single API.\" Its docs add Junction Sense, which \"Automatically transforms raw activity and biometric data from 300+ connected devices into structured, aggregated datasets that update as new data arrives\", mobile SDKs for Apple HealthKit and Android Health Connect, and webhooks with ETL pipeline options.\n\n- **Launch.** \"$300 /mo\", billed monthly, for 1 to 500 connected users and 300+ device integrations, with the Link widget, usage analytics and community Slack support. Junction's FAQ: \"Launch is billed monthly, so there is no annual contract to get started.\"\n- **Enterprise.** Custom, billed annually: unlimited users, premium and Bluetooth integrations, custom OAuth credentials, the Junction iOS app, the lab testing API and ETL pipelines to your warehouse.\n- **Labs.** \"Lab testing is part of Enterprise.\" Junction provides the doctor's order, works only with CLIA and CAP certified labs, and its FAQ gives a minimum of 250 kits and 4 to 6 weeks to set up the kit process.\n- **Compliance.** Every plan is listed as HIPAA compliant and GDPR ready; \"The signed Business Associate Agreement, our SOC 2 Type 2 and ISO 27001 reports, and customer-managed encryption keys are part of Enterprise.\"\n\n## Why teams look for a Junction alternative\n\n- **The 500-user ceiling.** \"Launch covers 1-500 connected users.\" Past that the only published option is a sales call for Enterprise.\n- **The BAA and the audit reports.** A HIPAA product that needs a signed BAA, or a security review that asks for the SOC 2 report, is on Enterprise from day one.\n- **Your own OAuth apps.** Custom OAuth credentials are an Enterprise line on the pricing page, and Junction's docs say \"Some OAuth providers are unavailable unless you can Bring Your Own OAuth (BYOO)\".\n- **Labs outside the US, or in small batches.** Junction's lab network covers the 50 US states, and its FAQ says \"Our current minimum order quantity is 250 kits\".\n- **Hosting.** We found no statement of where Junction stores data on the pages we read; EU buyers who need a named region look elsewhere.\n\n## The alternatives\n\n### Terra (tryterra.co)\n\n**What it is.** The best-known aggregator, billed in credits. Terra's pricing page says subscriptions \"start from $399 per month billed annually, or $499 per month billed monthly\", with 100,000 Unified API credits a month; its docs price an active authentication (one connected source for one user) at \"200 credits each per month.\" and say \"The included credits cover 500 active authentications, with up to 200,000 events between them.\" It orders lab tests (\"Nationwide US, plus the UK\") and delivers to webhooks, SQL databases, cloud storage, queues, MongoDB and Firestore.\n\n**Best for.** Lab ordering that includes UK users, data pushed straight into your own storage, and growth past 500 users on the same plan: credits from 100,001 to 1,000,000 cost $0.005 each.\n\n**Trade-off.** The bill counts each source a user connects, not each person, and the signed BAA is on Enterprise. See [Terra vs Vital (Junction)](/fitness-apis/terra-vs-vital).\n\n### ROOK (tryrook.io)\n\n**What it is.** An aggregator priced by active users with every self-serve ceiling published: Core $399 a month for up to 750, Core+ $999 for up to 5,000, Business $1,999 for up to 15,000. It adds a Medical Device API that delivers readings \"with the device that recorded each one\" and a Lab Data API that turns PDF and image lab reports into LOINC-coded biomarkers.\n\n**Best for.** Growing past 500 users on a published price, and reading lab reports users already have.\n\n**Trade-off.** \"ROOK's standard contract term is 12 months\", it parses lab reports rather than ordering tests, and Dexcom, Samsung Health, Strava and WHOOP need your own developer accounts. See [ROOK alternatives](/alternatives/rook-alternatives).\n\n### Thryve (thryve.health)\n\n**What it is.** A European aggregator, \"Developed and hosted entirely in Europe\"; its pricing FAQ says \"All data processed and stored by Thryve is hosted in Germany.\" Start Up starts at 499 euros a month for up to 500 users plus \"€0.50 per additional user\", and its certifications page says \"Business Associate Agreements and Data Processing Agreements are standard on every plan\".\n\n**Best for.** EU hosting, and a BAA without an enterprise contract.\n\n**Trade-off.** Start Up stores data for 2 weeks, and sources without a shared OAuth client, among them WHOOP, Strava and Dexcom, need your own. See [Thryve alternatives](/alternatives/thryve-alternatives).\n\n### Sahha (sahha.ai)\n\n**What it is.** Phone-first health data: Sahha \"turns the smartphone itself into a passive sensor for sleep, activity, and behavior\" and returns biomarkers, scores and archetypes. Starter is $299 a month billed annually with \"1,000 users included, then $0.40/user\"; Pro is $1,499 a month billed annually with 10,000 users and the BAA.\n\n**Best for.** Users without a wearable, ready-made scores, and a BAA below enterprise pricing.\n\n**Trade-off.** Starter keeps 30 days of data, it reads lab reports but we found no lab ordering on its pages, and its five direct cloud integrations (Garmin, Oura, Polar, WHOOP and Withings, December 27, 2026) each use an app you register with the provider. See [Sahha alternatives](/alternatives/sahha-alternatives).\n\n### Spike (spikeapi.com)\n\n**What it is.** Wearables, medical IoT devices, lab reports, EMR connections and food-photo nutrition. Its Sandbox \"Starts from $450 /month\" and lists \"Access 40+ providers and 500+ devices via single SDK\"; Spike says \"Every organization gets a dedicated implementation engineer from the sandbox level\".\n\n**Best for.** Hands-on implementation help, and EMR or nutrition data next to wearables.\n\n**Trade-off.** Pricing past the starting point is not itemized, and the site carries the banner \"Raintree Systems Acquires Spike Technologies\". See [Spike API alternatives](/alternatives/spike-api-alternatives).\n\n### Open Wearables (openwearables.io)\n\n**What it is.** Open-source software you run in your own cloud: Core is \"$0 Forever\" under the MIT license, with SDKs for iOS, Android, Flutter and React Native.\n\n**Best for.** Health data that never leaves your infrastructure, and no per-user fee at any scale.\n\n**Trade-off.** You register with each provider yourself (\"You must apply for Garmin Developer Program\") and run the platform, and we found no lab products on its pages. See [Terra vs Open Wearables](/compare/terra-vs-open-wearables).\n\n| Alternative | Best for | Entry price (Nov 18, 2026) | Watch out |\n| --- | --- | --- | --- |\n| Terra | UK and US labs; delivery into your own storage | $399 a month billed annually, $499 monthly | Billed per connected source; BAA on Enterprise |\n| ROOK | Published tiers to 15,000 users; lab reports | $399 a month, 750 active users | 12-month standard contract |\n| Thryve | Hosting in Germany; BAA on every plan | 499 euros a month, 500 users | 2-week storage on Start Up |\n| Sahha | Users without wearables; scores | $299 a month billed annually, 1,000 users | 30-day retention on Starter |\n| Spike | An implementation engineer; EMR and nutrition | From $450 a month | Pricing not itemized; announced acquisition |\n| Open Wearables | Data on your own servers | $0 to self-host | You hold every provider registration |\n\n## Which should you pick?\n\n- **You are past 500 users and want a published price** → ROOK's Core+ or Business, or Terra's credits.\n- **You need lab tests for users in the UK as well as the US** → Terra.\n- **You need a BAA without an enterprise contract** → Thryve, where it is on every plan, or Sahha from Pro.\n- **Your data must be hosted in the EU** → Thryve, or Open Wearables in your own cloud.\n- **Many of your users have no wearable** → Sahha.\n- **You want a person on your implementation** → Spike.\n\n[Aggregator pricing](/pricing/health-data-aggregator-pricing) runs the same user counts through each vendor's price sheet.\n\n## When to stay with Junction\n\n- **You are under 500 users and want a flat bill.** $300 a month, billed monthly, is the lowest monthly-billed price among the hosted options here; Sahha's $299 is billed annually.\n- **You want to build before you pay.** Junction's FAQ says \"The sandbox and developer docs are free\", and device data \"is typically flowing within days of picking up the API keys\".\n- **You order lab tests in the US.** Walk-in, at-home kit and mobile phlebotomy across all 50 states, with \"a nationwide network of labs (NY, NJ, and RI included)\", CLIA and CAP certified labs, and, its FAQ says, \"There are no upcharges on the tests themselves.\"\n- **You want labs and wearables in one contract.** Of the alternatives here, only Terra also orders tests.\n\n## Is switching easy?\n\nIt is a re-integration. Every user reconnects through the new vendor's flow, and providers you reached through your own OAuth apps need those apps registered with the new vendor. Expect to map Junction's schemas and Junction Sense datasets onto the new vendor's, and keep your own copy of the history you need. Lab orders are a separate migration: kit logistics, test panels and the physician-order arrangement all move. The [guide to migrating between health-data aggregators](/migrate/between-health-data-aggregators) covers the order of work.\n\n## What we could not verify\n\n- Which plan names Junction's BYOO docs mean: they say \"Bring Your Own OAuth (BYOO) is available for the Grow and Scale plans\" and that \"WHOOP BYOO is available for the Launch, Grow and Scale plans\", while the pricing page lists only Launch and Enterprise.\n- Where Junction hosts data, and whether any region can be chosen.\n- What Junction or Terra charges per lab test: neither pricing page we read lists test prices.\n\n*Prices, plans and coverage above are from November 18, 2026 and change often; re-check each vendor's live pricing and integrations pages before you sign.*",
    "faqs": [
      {
        "q": "Is Vital (tryvital.io) still available?",
        "a": "Yes, under the Junction name. As of November 18, 2026, tryvital.io redirects to junction.com, which sells wearable and device data through one API and lab testing across all 50 US states. Its Launch plan is $300 a month, billed monthly, for 1 to 500 connected users; lab testing, unlimited users and the signed BAA are on a custom Enterprise plan billed annually."
      },
      {
        "q": "Which Junction alternative works past 500 users without a sales call?",
        "a": "On the pages we read on November 18, 2026, ROOK publishes Core+ at $999 a month for up to 5,000 active users and Business at $1,999 for up to 15,000. Terra sells extra credits from $0.005 each past the 100,000 included, Sahha charges $0.40 a user past 1,000 on Starter, and Thryve 0.50 euros a user past 500 on Start Up. Junction's Launch plan stops at 500 connected users."
      },
      {
        "q": "Is there a Junction alternative that orders lab tests outside the US?",
        "a": "Terra. As of November 18, 2026, Terra's lab-testing page says it orders tests nationwide in the US plus the UK, through home kits, mobile phlebotomy or lab walk-ins. Junction's lab network covers the 50 US states, on its Enterprise plan. ROOK and Spike parse lab reports your users already have rather than ordering tests."
      },
      {
        "q": "When should I stay with Junction instead of switching?",
        "a": "When you are under 500 connected users and want a flat $300 a month, billed monthly with no annual contract, or when you order lab tests in the US and want them in the same API as wearables. As of November 18, 2026, Junction's sandbox and docs are free, and it works only with CLIA and CAP certified labs. A switch also means every user reconnects."
      }
    ],
    "related": [
      {
        "href": "/pricing/junction-api-pricing",
        "label": "Junction API pricing"
      },
      {
        "href": "/fitness-apis/terra-vs-vital",
        "label": "Terra vs Vital (Junction)"
      },
      {
        "href": "/alternatives/terra-alternatives",
        "label": "Terra alternatives"
      },
      {
        "href": "/alternatives/thryve-alternatives",
        "label": "Thryve alternatives"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We re-read aggregator price sheets and lab-testing terms as they change. Subscribe and pick your next vendor on current numbers."
    },
    "sources": [
      {
        "url": "https://www.junction.com/",
        "checked": "2026-11-18",
        "note": "Junction devices, lab network, certifications (snapshot)"
      },
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-11-18",
        "note": "Junction Launch, Enterprise, lab and BAA FAQ (snapshot)"
      },
      {
        "url": "https://tryvital.io/",
        "checked": "2026-11-18",
        "note": "tryvital.io redirects to junction.com (snapshot)"
      },
      {
        "url": "https://docs.junction.com/",
        "checked": "2026-11-18",
        "note": "Junction Sense, SDKs, webhooks (snapshot)"
      },
      {
        "url": "https://docs.junction.com/wearables/connecting-providers/bring-your-own-oauth/overview",
        "checked": "2026-11-18",
        "note": "Junction BYOO plans and providers (snapshot)"
      },
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-11-18",
        "note": "Terra plans and BAA (snapshot)"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/pricing",
        "checked": "2026-11-18",
        "note": "Terra credits and overage (snapshot)"
      },
      {
        "url": "https://tryterra.co/",
        "checked": "2026-11-18",
        "note": "Terra destinations (snapshot)"
      },
      {
        "url": "https://tryterra.co/products/lab-testing",
        "checked": "2026-11-18",
        "note": "Terra lab testing geography and collection (snapshot)"
      },
      {
        "url": "https://tryrook.io/pricing/",
        "checked": "2026-11-18",
        "note": "ROOK plans and contract (snapshot)"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-11-18",
        "note": "ROOK own developer accounts (snapshot)"
      },
      {
        "url": "https://tryrook.io/rookconnect/medical-device-api/",
        "checked": "2026-11-18",
        "note": "ROOK Medical Device API (snapshot)"
      },
      {
        "url": "https://tryrook.io/rookconnect/lab-data-api/",
        "checked": "2026-11-18",
        "note": "ROOK Lab Data API (snapshot)"
      },
      {
        "url": "https://www.thryve.health/",
        "checked": "2026-11-18",
        "note": "Thryve hosting (snapshot)"
      },
      {
        "url": "https://www.thryve.health/pricing",
        "checked": "2026-11-18",
        "note": "Thryve plans and hosting FAQ (snapshot)"
      },
      {
        "url": "https://www.thryve.health/certifications-compliance",
        "checked": "2026-11-18",
        "note": "Thryve BAA and DPA (snapshot)"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-11-18",
        "note": "Thryve shared OAuth clients (snapshot)"
      },
      {
        "url": "https://sahha.ai/",
        "checked": "2026-11-18",
        "note": "Sahha positioning (snapshot)"
      },
      {
        "url": "https://sahha.ai/pricing/",
        "checked": "2026-11-18",
        "note": "Sahha plans and BAA (snapshot)"
      },
      {
        "url": "https://docs.sahha.ai/docs/connect/integrations",
        "checked": "2026-11-18",
        "note": "Sahha cloud integrations (snapshot)"
      },
      {
        "url": "https://www.spikeapi.com/pricing",
        "checked": "2026-11-18",
        "note": "Spike Sandbox, acquisition banner (snapshot)"
      },
      {
        "url": "https://www.spikeapi.com/",
        "checked": "2026-11-18",
        "note": "Spike implementation engineer (snapshot)"
      },
      {
        "url": "https://openwearables.io/pricing",
        "checked": "2026-12-27",
        "note": "Open Wearables Core (snapshot)"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-11-18",
        "note": "Open Wearables provider registration (snapshot)"
      }
    ]
  },
  {
    "slug": "spike-api-alternatives",
    "primaryQuery": "spike api alternatives",
    "h1": "The Best Spike API (spikeapi.com) Alternatives (2026)",
    "metaTitle": "Spike API Alternatives (2026): 6 Options With Prices",
    "metaDescription": "Spike (spikeapi.com) alternatives as of November 2026: Terra, ROOK, Junction, Sahha, Thryve and Open Wearables, with prices and when to stay with Spike.",
    "updated": "2026-11-04",
    "answer": "The main Spike (spikeapi.com) alternatives, from the vendors' own pages on November 4, 2026, are Terra for credit-based pricing from $399 a month billed annually and delivery into your own storage, ROOK for a published active-user price sheet from $399 a month for 750 users, Junction for a flat $300 a month up to 500 users and US lab testing, Sahha for phone-first data and scores from $299 a month billed annually, Thryve for hosting in Germany, and Open Wearables for MIT-licensed software you run yourself. Teams usually look because Spike publishes only a starting price, $450 a month for its Sandbox plan, sells every plan through a demo, and carries a banner announcing its acquisition by Raintree Systems. Stay with Spike if you want a dedicated implementation engineer, food-photo nutrition, or medical IoT, lab-report and EMR data from one vendor.",
    "body": "Spike is a health-data aggregator that reaches past wearables: its homepage says you can \"Connect to 500+ wearables & IoT sensors, extract nutrition insights from food photos, and add lab report data via single API.\" Teams that look elsewhere usually want a price they can read before a call, a different billing unit, or certainty about the vendor's future. Everything below is from the vendors' own pages as we read them on November 4, 2026. For head-to-heads, see [Terra vs Spike](/compare/terra-vs-spike) and [ROOK vs Spike](/compare/rook-vs-spike).\n\n## First, what Spike is and what it costs\n\n- **Scope.** Wearables, medical IoT devices (\"glucose monitors, ECGs, blood pressure cuffs, and more\"), nutrition from photos (\"Convert any food image into complete nutritional data\"), lab reports, EMR and EHR connections, and voice AI agents for clinics.\n- **Price.** Two product lines, Wearables & IoT API and Nutrition Scanner AI, each with a Sandbox plan that \"Starts from $450 /month\" and a custom Enterprise plan. The wearables Sandbox lists \"Access 40+ providers and 500+ devices via single SDK\", medical IoT integrations, historic data retrieval and event deduplication. Spike calls its pricing \"Usage-driven, transparent, and flexible\" but does not itemize how the bill grows.\n- **Help.** \"Every organization gets a dedicated implementation engineer from the sandbox level to help with setup and optimization.\"\n- **Enterprise.** Adds bespoke MSAs and SLAs, a dedicated account manager, data \"instantly consumable by LLM agents (MCP-compatible)\", and Spike Analytics, its \"proprietary Sleep, Stress and Activity Scores\".\n\nEvery page on this site about Spike is collected in the [Spike API overview](/apis/spike).\n\n## Why teams look for a Spike alternative\n\n- **A price you can only start from.** $450 a month is a floor; the rate per user or per connection is not published, and every plan's button is \"Book a demo\".\n- **The acquisition.** Spike's integrations page carries the banner \"Raintree Systems Acquires Spike Technologies\". We found no statement on Spike's pages about what changes for API customers, which is a question for a contract review rather than a reason to panic.\n- **Breadth you will not use.** If you only need wearable data, a vendor priced for wearables alone may cost less.\n- **A billing unit you can forecast.** Some alternatives below publish per-user or flat prices.\n\n## The alternatives\n\n### Terra (tryterra.co)\n\n**What it is.** The best-known aggregator, billed in credits: subscriptions \"start from $399 per month billed annually, or $499 per month billed monthly\", with 100,000 Unified API credits a month; each active authentication, one connected source for one user, uses 200 credits a month. Its plan lists \"Access to 9 destinations\", such as AWS S3, Google Cloud Storage and MongoDB, and its homepage says you can \"Order blood and DNA tests for your users through Terra API\".\n\n**Best for.** Delivery straight into your own storage, and lab or DNA test ordering.\n\n**Trade-off.** The bill counts each source a user connects, add-ons such as streaming are billed separately, and the signed BAA is an Enterprise item. See [Terra API pricing](/pricing/terra-api-pricing).\n\n### ROOK (tryrook.io)\n\n**What it is.** The closest match to Spike's medical scope with a published price sheet: Core $399 a month for up to 750 active users, Core+ $999 for up to 5,000, Business $1,999 for up to 15,000. The Wearable API and the Medical Device API are included on every plan; the Lab Data API is billed by files processed, from $249 a month for up to 300 files.\n\n**Best for.** Medical devices and lab reports with a price you can read off one table.\n\n**Trade-off.** \"ROOK's standard contract term is 12 months\", add-ons cost extra on Core, and its EHR/EMR API is still a waitlist item, where Spike markets EMR and EHR connections today. See [ROOK API pricing](/pricing/rook-api-pricing).\n\n### Junction (formerly Vital)\n\n**What it is.** Wearables plus US lab testing. Launch is \"$300 /mo\", billed monthly, for 1 to 500 connected users and 300+ devices; Enterprise, billed annually, adds the \"Lab testing API and ETL pipelines\".\n\n**Best for.** The simplest flat bill at small user counts, and lab tests ordered across the US.\n\n**Trade-off.** Past 500 users, for labs and for the signed BAA you need a custom Enterprise quote. See [Junction API pricing](/pricing/junction-api-pricing).\n\n### Sahha (sahha.ai)\n\n**What it is.** Phone-first health data with ready-made scores. Starter is $299 a month billed annually with \"1,000 users included, then $0.40/user\"; Pro is $1,499 billed annually with 10,000 users and the BAA. \"Every plan starts with a 30-day free trial.\"\n\n**Best for.** Users without a wearable, and products that want scores rather than raw data.\n\n**Trade-off.** Starter keeps 30 days of data, and the BAA starts at Pro. See [Sahha API pricing](/pricing/sahha-api-pricing).\n\n### Thryve (thryve.health)\n\n**What it is.** A European aggregator whose pricing page says \"All data processed and stored by Thryve is hosted in Germany.\" Start Up is 499 euros a month for up to 500 users, with \"Additional users billed at €0.50 each\", and a 14-day free trial.\n\n**Best for.** EU buyers whose data-protection review wants German hosting.\n\n**Trade-off.** Its docs say that \"When no shared oAuth-client is available, you must bring your own oAuth-client\", so some providers need your own developer registration. See [Thryve API pricing](/pricing/thryve-api-pricing).\n\n### Open Wearables (openwearables.io)\n\n**What it is.** Open-source software you run in your own cloud. Core is \"$0 Forever\", self-hosted under the MIT license; Enterprise, which carries health scores, the other modules and medical devices such as Dexcom and Omron, is \"Custom\" (December 27, 2026).\n\n**Best for.** Health data that never leaves your infrastructure, with no per-user fee.\n\n**Trade-off.** You register with each provider yourself; its provider table says, for example, \"You must apply for Garmin Developer Program\". See [Terra vs Open Wearables](/compare/terra-vs-open-wearables).\n\n| Alternative | Best for | Entry price (Nov 4, 2026) | Watch out |\n| --- | --- | --- | --- |\n| Terra | Delivery into your own storage; lab and DNA ordering | $399 a month billed annually, $499 monthly | Billed per connected source; BAA on Enterprise |\n| ROOK | Medical devices and lab reports on a published price sheet | $399 a month, 750 active users | 12-month standard contract; EHR/EMR on a waitlist |\n| Junction | A flat bill up to 500 users; US labs | $300 a month, billed monthly | Labs, BAA and more users need Enterprise |\n| Sahha | Users without wearables; ready-made scores | $299 a month billed annually, 1,000 users | 30-day retention on Starter |\n| Thryve | Hosting in Germany | 499 euros a month, 500 users | Own OAuth client for some providers |\n| Open Wearables | Data that stays on your servers | $0 to self-host | You hold every provider registration |\n\n## Which should you pick?\n\n- **You want to see the bill before a sales call** → ROOK or Sahha for per-user price sheets, Junction for a flat fee up to 500 users.\n- **You want data pushed into your warehouse or bucket** → Terra's destinations.\n- **You need lab tests ordered** → Junction for the US, Terra for blood and DNA tests.\n- **Medical-device readings and lab reports** → ROOK.\n- **EU hosting** → Thryve.\n- **Data must stay on your servers** → Open Wearables.\n\n[Aggregator pricing](/pricing/health-data-aggregator-pricing) runs the same user counts through each vendor's price sheet.\n\n## When to stay with Spike\n\n- **You want a person on your integration.** Every Spike customer gets a dedicated implementation engineer from the Sandbox level. Among the alternatives' published plans, assisted onboarding appears on ROOK's Business plan at $1,999 a month and on Terra's and Junction's custom Enterprise plans.\n- **You log food from photos.** Spike sells a Nutrition Scanner AI line with \"Real-time calorie and nutrient data analysis from pictures\"; we found no food-photo product on the six alternatives' pricing pages.\n- **You need medical IoT, lab reports and EMR data from one vendor.** Spike markets all three alongside wearables.\n- **You want data shaped for LLM agents.** Spike's Enterprise plan lists MCP-compatible data, and its pricing page announces a Spike MCP Server.\n\n## Evaluating Spike before you switch\n\nIf you are evaluating Spike rather than leaving it, check four things in the demo:\n\n- **The price at your volume.** Ask for the rate past the $450 Sandbox floor in writing, per user or per connection, and what moves you to Enterprise.\n- **The acquisition.** Ask what the Raintree Systems acquisition changes for API customers, and whether contract terms carry over.\n- **Authentication.** Spike's docs describe \"Secure authentication using HMAC signatures\"; confirm how your backend signs requests and verifies what Spike sends.\n- **Your providers.** Its integrations page lists, among others, Apple HealthKit, Health Connect, Garmin, Oura, WHOOP, Polar, Suunto, COROS and Dexcom; check each source your users have, and whether any needs your own developer account.\n\n## Is switching easy?\n\nIt is a re-integration, not a config change. Expect a new app registration with the new vendor and with any provider that needs your own credentials, field mapping to a different schema, and every existing user reconnecting through the new vendor's flow. Food-photo nutrition has no equivalent in the aggregators above, so that feature needs a separate vendor. The [guide to migrating between health-data aggregators](/migrate/between-health-data-aggregators) covers the order of work.\n\n## What we could not verify\n\n- Spike's rate past the $450 Sandbox floor, and what Enterprise costs.\n- What the Raintree Systems acquisition changes for Spike's API customers.\n- Which of Spike's providers require your own developer account; the pages we read do not say.\n\n*Prices, plans and coverage above are from November 4, 2026 and change often; re-check each vendor's live pricing and integrations pages before you sign.*",
    "faqs": [
      {
        "q": "Why do teams look for a Spike API alternative?",
        "a": "Mostly price visibility and vendor certainty. As of November 4, 2026, Spike's pricing page shows only a Sandbox plan that starts from $450 a month and a custom Enterprise plan, both bought through a demo, and its integrations page announces that Raintree Systems acquires Spike Technologies. Teams that only need wearable data may also find a wearables-only vendor cheaper."
      },
      {
        "q": "Which Spike alternative publishes a full price sheet?",
        "a": "ROOK and Sahha publish per-user tiers and Junction a flat entry plan. As of November 4, 2026, ROOK's Core is $399 a month for up to 750 active users, Sahha's Starter $299 a month billed annually with 1,000 users included, and Junction's Launch $300 a month for up to 500 connected users. Terra publishes credits per connected source, starting from $399 a month billed annually."
      },
      {
        "q": "Is Spike's acquisition by Raintree a reason to switch?",
        "a": "Not on its own. Spike's integrations page, read on November 4, 2026, carries the banner Raintree Systems Acquires Spike Technologies, and we found nothing on Spike's pages about changes for API customers. Ask Spike what the acquisition changes for your contract and roadmap, and keep an exit plan, before deciding."
      },
      {
        "q": "When should I stay with Spike instead of switching?",
        "a": "When you use what only Spike sells together. As of November 4, 2026, Spike gives every customer a dedicated implementation engineer from its Sandbox plan, sells food-photo nutrition through its Nutrition Scanner AI, and markets medical IoT, lab-report and EMR or EHR data beside wearables. We found no food-photo product on the alternatives' pricing pages."
      }
    ],
    "related": [
      {
        "href": "/compare/terra-vs-spike",
        "label": "Terra vs Spike"
      },
      {
        "href": "/compare/rook-vs-spike",
        "label": "ROOK vs Spike"
      },
      {
        "href": "/alternatives/rook-alternatives",
        "label": "ROOK alternatives"
      },
      {
        "href": "/alternatives/terra-alternatives",
        "label": "Terra alternatives"
      },
      {
        "href": "/pricing/health-data-aggregator-pricing",
        "label": "Aggregator pricing compared"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We re-read aggregator price sheets, coverage lists and ownership news as they change. Subscribe and pick your next vendor on current facts."
    },
    "sources": [
      {
        "url": "https://www.spikeapi.com/",
        "checked": "2026-11-04",
        "note": "Spike scope and implementation engineer (snapshot)"
      },
      {
        "url": "https://www.spikeapi.com/pricing",
        "checked": "2026-11-04",
        "note": "Sandbox and Enterprise plans, both product lines (snapshot)"
      },
      {
        "url": "https://www.spikeapi.com/integrations",
        "checked": "2026-11-04",
        "note": "provider list, acquisition banner (snapshot)"
      },
      {
        "url": "https://docs.spikeapi.com/overview",
        "checked": "2026-11-04",
        "note": "HMAC authentication (snapshot)"
      },
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-11-04",
        "note": "Terra plans and destinations (snapshot)"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/pricing",
        "checked": "2026-11-04",
        "note": "Terra credits (snapshot)"
      },
      {
        "url": "https://tryterra.co/",
        "checked": "2026-11-04",
        "note": "Terra blood and DNA tests (snapshot)"
      },
      {
        "url": "https://tryrook.io/pricing/",
        "checked": "2026-11-04",
        "note": "ROOK plans, Lab Data API, contract (snapshot)"
      },
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-11-04",
        "note": "Junction Launch and Enterprise (snapshot)"
      },
      {
        "url": "https://sahha.ai/pricing/",
        "checked": "2026-11-04",
        "note": "Sahha plans (snapshot)"
      },
      {
        "url": "https://www.thryve.health/pricing",
        "checked": "2026-11-04",
        "note": "Thryve plans and hosting (snapshot)"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-11-04",
        "note": "Thryve OAuth clients (snapshot)"
      },
      {
        "url": "https://openwearables.io/pricing",
        "checked": "2026-12-27",
        "note": "Open Wearables Core and Pro (snapshot)"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-11-04",
        "note": "Open Wearables provider registration (snapshot)"
      }
    ]
  },
  {
    "slug": "polar-api-alternatives",
    "primaryQuery": "polar api alternatives",
    "h1": "Polar API Alternatives: Aggregators, Other Watch APIs and the Polar SDK",
    "metaTitle": "Polar API Alternatives (2026): Aggregators and Watch APIs",
    "metaDescription": "Polar API alternatives as of November 2026: aggregators that list Polar (Terra, ROOK, Thryve, Spike), the Polar SDK, and COROS, Suunto and Garmin APIs.",
    "updated": "2026-11-04",
    "answer": "If Polar's AccessLink API does not fit, the main alternatives as of November 4, 2026 are aggregators that list Polar, such as Terra, ROOK, Thryve, Spike and Validic, which put Polar beside other brands behind one integration; Polar's own mobile SDK, which reads live data from Polar devices on the phone; and another watch maker's API, such as COROS, which documents a route with no application, or Suunto, which says it does not charge for its partner API. AccessLink itself is self-serve and free \"at the moment\" under Polar's API agreement, which reserves the right to charge fees later. So teams usually look elsewhere for its terms or its single-brand coverage, not its price.",
    "body": "Polar's AccessLink API is the cloud route to data from Polar watches and sensors; the [Polar API integration guide](/integrate/polar-api) covers building on it, and [Polar API pricing](/pricing/polar-api-pricing) what it costs. This page is for when it does not fit, as we read the sources on November 4, 2026. Every page on this site about Polar is collected in the [Polar API overview](/apis/polar).\n\n## First, what AccessLink is and what it costs\n\n- **Self-serve.** Polar's documentation says \"Any registered Polar Flow user can create API client to AccessLink\", at admin.polaraccesslink.com, with OAuth2. Each user must accept all of Polar's mandatory consents before their data is available.\n- **Free, for now.** Polar's API agreement, last updated 22 August 2025, says \"At the moment Polar offers the use and activation of Polar API's free of charge\", and that \"Polar reserves the right to charge fees from time to time at its discretion.\"\n- **Data.** Exercises (downloadable as FIT, TCX and GPX), daily activity, continuous heart rate, cardio load, sleep, Nightly Recharge, SleepWise and Elixir Biosensing, which Polar says covers body and skin temperature, wrist ECG test reports and SpO2 test reports.\n- **Limits.** A dynamic rate limit of 500 requests plus 20 per registered user every 15 minutes, and 5,000 plus 100 per user every 24 hours; past it, \"429 - Too Many Requests\".\n\n## Why teams look for a Polar API alternative\n\n- **One brand.** AccessLink is \"the access channel to the training and daily activity data recorded by Polar devices\". A product whose users wear several brands needs one integration per brand, or an aggregator.\n- **Terms Polar can change.** Beyond the fee clause, Polar may change the agreement \"from time to time in its sole discretion\", and \"has the right ... to suspend or terminate Your, Your Corporate Customer's or any Member's access to Polar Ecosystem for any or no reason, with immediate effect\".\n- **What you may build.** You may not use the API \"in creating a service similar to or competing with Polar Ecosystem\", load testing without Polar's approval \"may result in blacklisting\", and companies designated gatekeepers under the EU Digital Markets Act \"shall not be eligible to enter into this Agreement\".\n- **One webhook.** \"Client application can only have one webhook registered\", which matters if several of your services want Polar events.\n\n## The alternatives\n\n### Aggregators that list Polar\n\nAn aggregator puts Polar beside other brands behind one integration and one bill. Read each vendor's Polar row before you choose, because \"supports Polar\" means different things:\n\n- **Terra** lists Polar as event-driven with credentials marked \"Managed\", which its table explains means the integration works \"with Terra's credentials, so you don't need an account with the integration\", and it links admin.polaraccesslink.com as the developer portal. See [Terra API pricing](/pricing/terra-api-pricing).\n- **ROOK** lists Polar among its API-based sources, with body, physical and sleep data, and does not include Polar among the four providers where you need your own developer account. See [ROOK API pricing](/pricing/rook-api-pricing).\n- **Thryve** lists Polar as a web source retrieved by ping, with \"no\" for historic data and \"yes\" for a shared OAuth client, so Thryve connects it with its own client but does not backfill history. See [Thryve API pricing](/pricing/thryve-api-pricing).\n- **Spike** lists Polar on its integrations page as \"A brand of heart rate monitors and fitness watches for athletes and health enthusiasts\". See [Spike API alternatives](/alternatives/spike-api-alternatives) for its pricing.\n- **Validic** is the aggregator Polar names on its own developer page: \"Connections to Polar's devices are available via the Validic platform and integration.\"\n- **Open Wearables**, which you host yourself, lists Polar with the note \"You must register for the Polar API program\", so you still hold the AccessLink client.\n- **Sahha** connects to Polar in the cloud, on a Polar client you register, as of December 27, 2026.\n\n### Polar's mobile SDK\n\nIf what you need is live data during a workout rather than synced history, Polar's developer page offers a different tool: the \"Polar mobile SDK enables you to read and interpret live data from Polar devices, including ECG data, acceleration data and heart rate broadcast.\" It runs in your app over Bluetooth, so there is no cloud client and no AccessLink rate limit, but also no data from sessions recorded while your app was not connected.\n\n### Another watch maker's API\n\nWhen your users can choose their watch, another brand's terms may suit you better:\n\n- **COROS** documents building on the COROS MCP with OAuth 2.0: \"No application or approval required.\" Its help center adds that \"All data access is scoped to the authorizing user only (single-user)\". See [COROS API alternatives](/alternatives/coros-api-alternatives).\n- **Suunto** says \"We do not charge from the use of the API\", but access is for companies building services \"for public audience\": \"We currently don't offer the API access for personal use.\" Applications are reviewed weekly with \"maximum two week waiting period\". See the [Suunto API guide](/integrate/suunto-api).\n- **Garmin** offers a Personal API for \"Secure access to your own Garmin Connect data\", delivered pull only, for your own account; products serving other users go through Garmin's developer program, covered in the [Garmin API guide](/integrate/garmin-api) and [Garmin API alternatives](/alternatives/garmin-api-alternatives).\n\n| Alternative | Best for | Watch out |\n|---|---|---|\n| Terra, ROOK, Spike, Validic | Polar beside other brands, one integration | Per-user or per-source fees; check each vendor's Polar row |\n| Thryve | Polar through a shared OAuth client | No historic Polar data in its table |\n| Open Wearables | Self-hosting | You still register your own AccessLink client |\n| Sahha | Phone-first apps that also want Polar from the cloud | You register your own Polar client |\n| Polar mobile SDK | Live ECG, acceleration and heart rate in your app | No cloud history |\n| COROS, Suunto, Garmin | Users who can choose their watch | A different brand, a separate integration each |\n\n## Which should you pick?\n\n- **Your users wear several brands** → an aggregator; ROOK or Thryve if you want the vendor to hold the Polar client, after confirming whether you need history.\n- **You need live sensor data during a session** → the Polar mobile SDK.\n- **You want to avoid Polar's competing-service clause** → an aggregator does not remove it from Polar's side; read the aggregator's own terms and ask how it applies.\n- **Your users can choose their watch** → COROS for a self-serve route, Suunto for a free partner API.\n\n## When to stay with Polar\n\n- **It is free and self-serve today.** Any registered Polar Flow user can create a client, and the agreement charges nothing \"at the moment\".\n- **You want Polar's own metrics.** Nightly Recharge, SleepWise, cardio load and Elixir Biosensing's ECG and SpO2 test reports come straight from the source.\n- **You want signed webhooks.** Polar signs every webhook payload with HMAC SHA-256, using a key it returns once when you create the webhook.\n- **Your users are mostly Polar owners.** An aggregator adds a per-user or per-source fee for data you can read directly.\n\n## Evaluating Polar AccessLink\n\nIf you are evaluating AccessLink rather than leaving it, check four things against your product:\n\n- **The terms.** Read the fee clause, the suspension clause and the competing-service clause against your business model before you build.\n- **Your request budget.** At 1,000 registered users, Polar's formula gives 20,500 requests per 15 minutes and 105,000 per 24 hours by our arithmetic; size your sync against the long-term limit, which short-term violations also count toward.\n- **Consents.** Users must accept all of Polar's mandatory consents, and can change them at account.polar.com, so handle withdrawn access.\n- **One webhook per client.** Plan a single receiver that fans out events to your services.\n\n## Is switching easy?\n\nFrom AccessLink to an aggregator, it is a re-integration: a new schema, and every user authorizing again through the aggregator's flow. If the aggregator uses your own Polar credentials, as Open Wearables does and as Terra says some Managed integrations allow, you keep your AccessLink client but still map data afresh. Moving to another watch brand means your users change devices, so plan it as a product decision, not a migration.\n\n## What we could not verify\n\n- What each aggregator charges for Polar specifically; none of the price sheets we read prices by provider.\n- Whether Terra lets you bring your own Polar credentials: its table marks Polar \"Managed\", which it defines as working with Terra's credentials, and says only that \"Some also let you use your own credentials\".\n- Validic's prices and how much Polar history it backfills; we read only Polar's description of the connection.\n\n*Terms, coverage and prices above are from November 4, 2026; re-read Polar's agreement and each vendor's Polar row before you commit.*",
    "faqs": [
      {
        "q": "Can I get Polar data without registering my own AccessLink client?",
        "a": "Through some aggregators. As of November 4, 2026, Thryve's data-sources table marks Polar yes for a shared OAuth client, and ROOK lists Polar as an API source without it among the providers that need your own developer account. Terra marks Polar as managed credentials you may supply, Open Wearables says you must register for the Polar API program, and Sahha, as of December 27, 2026, connects to Polar in the cloud on your own Polar client."
      },
      {
        "q": "Which aggregators support Polar watches?",
        "a": "As of November 4, 2026, Terra lists Polar as an event-driven integration, ROOK as an API source, Thryve as a web source without historic data, Spike on its integrations page, and Open Wearables as a cloud provider that needs your own Polar registration. Polar's developer page names Validic, and Sahha, as of December 27, 2026, connects to Polar in the cloud."
      },
      {
        "q": "Is there a cheaper alternative to the Polar API?",
        "a": "Not on price today. Polar's API agreement, read on November 4, 2026, says the API is free of charge at the moment, while the aggregators that list Polar charge monthly fees, such as $399 a month for ROOK's Core plan or Terra's Quick Start billed annually. Teams switch for coverage across brands or for different terms; Polar reserves the right to charge fees later."
      },
      {
        "q": "When should I stay with Polar AccessLink?",
        "a": "When your users mostly wear Polar and its terms suit your product. As of November 4, 2026, any registered Polar Flow user can create a client, use is free of charge at the moment, webhooks are signed with HMAC SHA-256, and the API exposes Polar's own Nightly Recharge, SleepWise, cardio load and Elixir Biosensing data. An aggregator would add a fee for the same data."
      }
    ],
    "related": [
      {
        "href": "/integrate/polar-api",
        "label": "Integrate the Polar API"
      },
      {
        "href": "/pricing/polar-api-pricing",
        "label": "Polar API pricing"
      },
      {
        "href": "/alternatives/suunto-api-alternatives",
        "label": "Suunto API alternatives"
      },
      {
        "href": "/alternatives/coros-api-alternatives",
        "label": "COROS API alternatives"
      },
      {
        "href": "/fitness-apis/wearable-data-apis",
        "label": "Best wearable data APIs"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "Polar's API is free under terms it can change. We watch wearable API agreements and aggregator coverage lists, and report changes weekly."
    },
    "sources": [
      {
        "url": "https://www.polar.com/accesslink-api/",
        "checked": "2026-11-04",
        "note": "self-serve client, consents, data types, rate limits, webhooks and signatures (snapshot)"
      },
      {
        "url": "https://www.polar.com/en/legal/polar-api-agreement",
        "checked": "2026-11-04",
        "note": "fee clause, changes, suspension, competing services, load testing, gatekeepers (snapshot)"
      },
      {
        "url": "https://www.polar.com/en/developers",
        "checked": "2026-11-04",
        "note": "Polar mobile SDK, Validic connection (snapshot)"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/supported-integrations",
        "checked": "2026-11-04",
        "note": "Terra Polar row, managed credentials (snapshot)"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-11-04",
        "note": "ROOK Polar row, own developer accounts (snapshot)"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-11-04",
        "note": "Thryve Polar row (snapshot)"
      },
      {
        "url": "https://www.spikeapi.com/integrations",
        "checked": "2026-11-04",
        "note": "Spike Polar listing (snapshot)"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-11-04",
        "note": "Open Wearables Polar note (snapshot)"
      },
      {
        "url": "https://sahha.ai/integrations/",
        "checked": "2026-11-04",
        "note": "Sahha on-device sources (snapshot)"
      },
      {
        "url": "https://support.coros.com/api/v2/help_center/en-us/articles/53181619102996.json",
        "checked": "2026-11-04",
        "note": "COROS MCP, no application (snapshot)"
      },
      {
        "url": "https://apizone.suunto.com/",
        "checked": "2026-11-04",
        "note": "Suunto partner API, no charge, no personal use (snapshot)"
      },
      {
        "url": "https://developer.garmin.com/gc-developer-program/overview/",
        "checked": "2026-11-04",
        "note": "Garmin Personal API, pull only (snapshot)"
      },
      {
        "url": "https://tryrook.io/pricing/",
        "checked": "2026-11-04",
        "note": "ROOK entry price (snapshot)"
      },
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-11-04",
        "note": "Terra entry price (snapshot)"
      }
    ]
  },
  {
    "slug": "nutritics-alternatives",
    "primaryQuery": "Nutritics alternatives",
    "h1": "The Best Nutritics Alternatives for Developers (2026)",
    "metaTitle": "Nutritics Alternatives (2026): 5 Food Data API Options",
    "metaDescription": "Nutritics alternatives for developers as of November 2026: Edamam, Nutritionix, USDA FoodData Central, Open Food Facts, Spoonacular, and when to stay.",
    "updated": "2026-11-14",
    "answer": "Nutritics (nutritics.com) sells a Food Data API with over one million foods and up to 258 nutrient parameters, but as of November 14, 2026 we found no price, public API reference or self-serve key on its pages: access starts with a quote request. The developer alternatives are Edamam (natural-language parsing, plans from $14 a month), Nutritionix (US restaurant menus, from $499 a month billed annually), USDA FoodData Central (free, public domain), Open Food Facts (free open data, barcode-first) and Spoonacular (recipes, with a free plan of 50 points a day). Stay with Nutritics if you need the national food composition tables it names, such as the UK's McCance and Widdowson data, region-specific food labels, or a dedicated integrations manager.",
    "body": "Nutritics is a food-data company rather than a fitness API: its homepage describes \"Recipe management, meal planning, cost and margin setting, accessible menus, digital publishing, labelling, meal ordering and carbon calculation.\" Developers usually meet it through its Food Data API, which is sold by quote. This page compares that API with the nutrition data sources this site already tracks. Everything below is from the vendors' own pages as we read them on November 14, 2026; Nutritics is a different company from Nutritionix, which has its own [Nutritionix alternatives](/alternatives/nutritionix-alternatives) page.\n\n## What Nutritics offers developers\n\nNutritics's Food Data API page says it lets you use \"the power of Nutritics in your platform's backend.\" What it states:\n\n- **Data.** \"Retrieve nutrient information on up to 258 parameters with access to over one million generic, branded foods and recipes.\" The data is calorie, allergen and nutrition data \"from official national, international and branded databases for multiple regions\".\n- **Interface.** An HTTP REST API whose \"basic authentication is done in the header\", supporting GET and POST and returning JSON.\n- **Search.** Results can be ordered \"by food popularity, allergen, diet types and suppliers\".\n- **Regional output.** Labels for the EU, US, Australia, New Zealand and South Africa, and quantities \"accepted in g, kg, lb, oz, st, ml, l, floz, pt, qt and gl\".\n- **Access.** The page's button is \"Request free quote\". Integration starts with the contact form and a call; \"You will be allocated a dedicated Integrations Manager during implementation\", and afterwards there is \"a dedicated support inbox for API users, with access direct to specialist developers.\"\n\n**Where the data comes from.** Nutritics's FAQ says its database \"is comprised of the official national databases for each country, significantly augmented with additional data\", and lists them, among them the UK's \"2015 COFIDS including McCance and Widdowson 7th edition, 2015\", the Canadian Nutrient File 2015, AUSNUT 2016 for Australia, and \"USDA 28 & Branded Food Products Database\" for the US. It adds that these sources are \"suitable for food labelling and research purposes.\"\n\n**The rest of Nutritics.** The API sits beside end-user software: Nutritics Professional for diet analysis and meal planning, a Performance Edition that Nutritics says \"is tailor-made for sports professionals\", the Libro client app (\"A mobile app for iOS and Android allows your clients to input their food diaries directly\"), Labelmagic for food labels, Tenkites for menu publishing, Foodprint for carbon footprints, Quickdish for meal ordering and Nutritics Research. Its company page dates the launch to 2013 and lists offices in Ireland, the UK and Australia.\n\n## What Nutritics does not publish\n\n- **A price.** Its pricing page is an inquiry form (\"enter your details below\"). The FAQ tells advanced and enterprise buyers to contact it, \"as our basic account offering may not be suitable for your needs.\" Single-site licenses start \"from 10 users\" at what the page calls \"an affordable price\", but the page text we fetched on December 27, 2026 showed no figure and its button books a demo, and the API page offers a quote, not a plan.\n- **Developer documentation.** We found no public API reference, endpoint list, rate limit, SDK or self-serve key on the pages we read. Ask for the reference and the limits before you sign.\n- **One food count.** Its pages give different totals: \"over 750,000 foods\" in the FAQ, \"over one million\" on the API and company pages, \"over 1.5m foods\" on the homepage and \"over 1.6 million products\" on the Nutritics Professional page. Ask which applies to the API and to your region.\n\n## Why developers look for a Nutritics alternative\n\nIn our reading, the reasons are about access rather than data quality:\n\n- **You want to start today.** Nutritics's API begins with a quote and a call; several alternatives below take a card or a free key.\n- **You need a number to budget.** Nutritics publishes none; every alternative below publishes its price or is free.\n- **You want open data you can redistribute.** Nutritics's data is licensed through its products; USDA FoodData Central and Open Food Facts are open.\n- **You need a specific feature.** Natural-language meal logging, barcode lookup, US restaurant menus or recipe search are each another vendor's specialty.\n\n## The alternatives\n\n### Edamam\n\n**What it is.** A food and nutrition API with natural-language parsing: \"The Food API uses Natural Language Processing and semantically structured data.\" The Food and Grocery Database API starts at $14 a month prepaid with a 30-day trial, and the Nutrition Analysis API at $29 a month with a 10-day trial. Edamam says its food data \"is enriched with diet, allergy and nutrition labeling, as calculated by Edamam based on the food's ingredients.\"\n\n**Best for.** Self-serve natural-language meal logging with allergen and diet labels, subscribed online.\n\n**Watch out.** For basic foods it returns \"a total of 28 nutrients\", against the 258 parameters Nutritics names, and \"All plans allow only human, end user driven requests.\" Edamam computes its labels from ingredients; Nutritics cites national composition tables.\n\n### Nutritionix\n\n**What it is.** A proprietary food database with natural-language logging (\"Turn spoken text into precise nutrition analysis\") and US restaurant menus: its database page lists 202,837 items from 860 restaurants and grocery coverage \"in the U.S. and Canada\". Plans run from a free Business Trial to Starter at $499 a month, MVP at $999 and Unicorn from $1,850, and \"API plans are billed annually.\"\n\n**Best for.** US restaurant and grocery data and free-text food logging.\n\n**Watch out.** Like Nutritics, it starts with sales: \"To get started with upgraded API access, please schedule a call with a team member\". The difference is that its prices are published. See [Nutritionix API pricing](/pricing/nutritionix-api-pricing).\n\n### USDA FoodData Central\n\n**What it is.** The US government's food composition data as a free API, public domain under CC0 1.0. You add a free data.gov key to each request, and the default limit is 1,000 requests per hour per IP address. It covers SR Legacy, the USDA Global Branded Foods Database, Foundation Foods and FNDDS.\n\n**Best for.** Authoritative US generic-food data you can store and redistribute. Nutritics lists USDA data as its own US source.\n\n**Watch out.** It is a data source, not a product: you build any labels, meal plans or text parsing yourself.\n\n### Open Food Facts\n\n**What it is.** A crowd-sourced, open food-products database built around barcodes; its site says \"Over 100,000 contributors from 150+ countries have cataloged millions of products\". Reads need no authentication beyond a custom User-Agent.\n\n**Best for.** Packaged-product and barcode lookup at no API cost, across many countries.\n\n**Watch out.** It is under the Open Database License (ODbL), and if you publicly use an adapted version of the database you must offer it under the ODbL too. In our reading, crowd-sourced entries vary in completeness.\n\n### Spoonacular\n\n**What it is.** A recipe and meal-planning API on a daily points model: a free plan at 50 points a day, then Cook at $29 a month for 1,500 points a day, Culinarian at $79, Chef at $149 and custom Enterprise.\n\n**Best for.** Apps built around recipes and meal plans rather than composition data or labels.\n\n**Watch out.** Paid plans bill each point past the daily allowance, so model the cost at your volume.\n\n| Alternative | Best for | Entry price (Nov 14, 2026) | Watch out |\n| --- | --- | --- | --- |\n| Edamam | Self-serve natural-language parsing, allergen and diet labels | $14 a month, 30-day trial | 28 nutrients for basic foods; end-user requests only |\n| Nutritionix | US restaurants and grocery, free-text logging | Free trial, then $499 a month billed annually | Sales call for paid access |\n| USDA FoodData Central | Open US composition data | Free, data.gov key | You build labels and parsing |\n| Open Food Facts | Barcode lookup, open data | Free, no key to read | ODbL share-alike; crowd-sourced |\n| Spoonacular | Recipes and meal planning | Free plan, then $29 a month | Points billed past the allowance |\n| Nutritics | National tables, 258 parameters, regional labels | Not published (quote) | No public API reference found |\n\nFor the wider field and how these compare on licensing, see [nutrition and food database APIs](/fitness-apis/nutrition-apis); for every price above side by side, [nutrition API pricing](/pricing/nutrition-api-pricing).\n\n## Which should you pick?\n\n- **You want natural-language meal logging and to sign up today** → Edamam.\n- **You need US restaurant menus** → Nutritionix, budgeting for an annual plan.\n- **You want free, redistributable US data** → USDA FoodData Central.\n- **You are building a barcode scanner** → Open Food Facts, with USDA as a fallback for nutrients.\n- **Your app is about recipes** → Spoonacular.\n- **You want to pay only for what is missing** → combine the two free sources and add a paid layer for what they lack. [Free fitness APIs](/fitness-apis/free-fitness-apis) lists the free options across fitness data.\n\n## When to stay with Nutritics\n\nNutritics fits some products better than anything above. Stay if:\n\n- **You need national composition tables outside the US.** Its FAQ names the UK, Canadian, Australian, Dutch, German, New Zealand, Polish, Spanish and Swiss databases. Of the alternatives here, only USDA FoodData Central is a government composition database, and it is the US one.\n- **You need depth.** Up to 258 nutrient parameters per food, against 28 for Edamam's basic foods.\n- **You publish food labels.** Region-specific label output for the EU, US, Australia, New Zealand and South Africa is on its API page, and Labelmagic is built for it.\n- **You want hands-on integration.** A named Integrations Manager and a developer support inbox are part of the offer.\n- **Your users are dietitians or sports nutritionists.** Nutritics Professional, the Performance Edition and the Libro app already cover that workflow.\n\n## Is switching easy?\n\nIt is a re-integration. Food IDs, nutrient names and serving units differ between every database, so budget for a mapping exercise, and check that the new source covers the countries and nutrients your users rely on before you move. If you store Nutritics data today, read your contract for what you may keep after the service ends. Moving to USDA or Open Food Facts trades a license for open data you hold yourself; moving to Edamam or Nutritionix keeps a vendor, with a published price.\n\n## What we could not verify\n\n- Any Nutritics price: the pricing page is a form and the API is quoted.\n- The API's endpoints, rate limits and terms: no public reference was linked from the pages we read.\n- Which of the four food counts Nutritics gives applies to the API.\n\n*Prices, plans and counts above are from the vendors' pages on November 14, 2026 and change often; re-check them against the live pages before you commit.*",
    "faqs": [
      {
        "q": "Does Nutritics have a public API with published pricing?",
        "a": "It has a Food Data API, but no published price. As of November 14, 2026, Nutritics's API page offers a free quote and an integration that starts with a call and a dedicated Integrations Manager, and its pricing page is an inquiry form. We found no public API reference, rate limits or self-serve key on the pages we read."
      },
      {
        "q": "Is Nutritics the same company as Nutritionix?",
        "a": "No. Nutritics (nutritics.com) launched in 2013 and lists offices in Ireland, the UK and Australia; it sells food-data software and a quoted Food Data API. Nutritionix (nutritionix.com) is a separate food database with published API plans from $499 a month, billed annually, as of November 14, 2026."
      },
      {
        "q": "Which Nutritics alternative is free?",
        "a": "USDA FoodData Central and Open Food Facts. FoodData Central is public domain under CC0 1.0 and needs a free data.gov key on each request, with a default limit of 1,000 requests per hour per IP address; Open Food Facts is open data under the ODbL and needs no key to read. Spoonacular has a free plan of 50 points a day. Checked November 14, 2026."
      },
      {
        "q": "Where does Nutritics get its food data?",
        "a": "From official national food composition databases, augmented by its own team, according to its FAQ. It lists the UK's CoFID tables including McCance and Widdowson, the Canadian Nutrient File, AUSNUT for Australia, USDA data for the US, and databases for the Netherlands, Germany, New Zealand, Poland, Spain and Switzerland, plus brand, supplier and clinical-feed data."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/nutrition-apis",
        "label": "Best nutrition APIs"
      },
      {
        "href": "/pricing/nutrition-api-pricing",
        "label": "Nutrition API pricing"
      },
      {
        "href": "/alternatives/nutritionix-alternatives",
        "label": "Nutritionix alternatives"
      },
      {
        "href": "/compare/nutritionix-vs-edamam",
        "label": "Nutritionix vs Edamam"
      },
      {
        "href": "/alternatives",
        "label": "All fitness & health API alternatives"
      }
    ],
    "cta": {
      "pitch": "We track food and nutrition APIs' prices, licenses and access terms as they move. Subscribe and choose on what the vendors say today."
    },
    "sources": [
      {
        "url": "https://www.nutritics.com/en/product/food-data-api/",
        "checked": "2026-11-14",
        "note": "Nutritics Food Data API: data, REST interface, labels, quote and integration process (snapshot)"
      },
      {
        "url": "https://www.nutritics.com/en/pricing",
        "checked": "2026-11-14",
        "note": "Nutritics pricing page: inquiry form, no published price (snapshot)"
      },
      {
        "url": "https://www.nutritics.com/en/faqs/",
        "checked": "2026-11-14",
        "note": "Nutritics FAQ: food databases by country, food count, enterprise pricing by contact (snapshot)"
      },
      {
        "url": "https://www.nutritics.com/en/single-site/",
        "checked": "2026-12-27",
        "note": "Nutritics single-site licenses and editions, Libro app (snapshot)"
      },
      {
        "url": "https://www.nutritics.com/en/sectors/sports-nutrition/",
        "checked": "2026-11-14",
        "note": "Nutritics sports nutrition and Performance Edition (snapshot)"
      },
      {
        "url": "https://www.nutritics.com/en/",
        "checked": "2026-11-14",
        "note": "Nutritics homepage: product scope, food count (snapshot)"
      },
      {
        "url": "https://www.nutritics.com/en/sectors/education/diet-nutrition-management-sign-up/",
        "checked": "2026-11-14",
        "note": "Nutritics Professional: food count in its FAQ (snapshot)"
      },
      {
        "url": "https://www.nutritics.com/en/our-story/company/",
        "checked": "2026-11-14",
        "note": "Nutritics launch year and offices (snapshot)"
      },
      {
        "url": "https://developer.edamam.com/food-database-api",
        "checked": "2026-11-14",
        "note": "Edamam Food Database API plans, NLP, labels, nutrients, request terms (snapshot)"
      },
      {
        "url": "https://developer.edamam.com/edamam-nutrition-api",
        "checked": "2026-11-14",
        "note": "Edamam Nutrition Analysis API entry plan (snapshot)"
      },
      {
        "url": "https://www.nutritionix.com/api",
        "checked": "2026-11-14",
        "note": "Nutritionix plans, annual billing, sales call, natural language (snapshot)"
      },
      {
        "url": "https://www.nutritionix.com/database",
        "checked": "2026-11-14",
        "note": "Nutritionix restaurant and grocery coverage (snapshot)"
      },
      {
        "url": "https://fdc.nal.usda.gov/api-guide",
        "checked": "2026-11-14",
        "note": "FoodData Central key, rate limit, datasets, CC0 (snapshot)"
      },
      {
        "url": "https://world.openfoodfacts.org/discover",
        "checked": "2026-11-14",
        "note": "Open Food Facts contributors and products (snapshot)"
      },
      {
        "url": "https://world.openfoodfacts.org/data",
        "checked": "2026-11-14",
        "note": "Open Food Facts ODbL license (snapshot)"
      },
      {
        "url": "https://openfoodfacts.github.io/openfoodfacts-server/api/",
        "checked": "2026-11-14",
        "note": "Open Food Facts read authentication (snapshot)"
      },
      {
        "url": "https://spoonacular.com/food-api/pricing",
        "checked": "2026-11-14",
        "note": "Spoonacular plans and points (snapshot)"
      }
    ]
  }
];
