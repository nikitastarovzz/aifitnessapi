import type { ClusterEntry } from "@/lib/cluster";

/**
 * AUTO-ASSEMBLED fitness/health API pricing pages (originally auto-assembled;
 * since hand-edited — edit here). Article + FAQPage (no HowTo). Every figure is
 * hedged "verify current pricing"; the honest through-line is that most
 * first-party wearable APIs are free to call.
 */
export const pricingEntries: ClusterEntry[] =
[
  {
    "slug": "fitbit-api-pricing",
    "primaryQuery": "fitbit api pricing",
    "h1": "Fitbit API Pricing: What Does It Actually Cost?",
    "metaTitle": "Fitbit API Pricing: Is It Free? (2026 Guide)",
    "metaDescription": "The Fitbit Web API was free to call and now answers 410 Gone. What its successor costs: no published price, a security review past 100 users, quotas.",
    "updated": "2026-11-18",
    "answer": "The legacy Fitbit Web API was free to call: Fitbit documented no per-request fee, and its app-registration steps ask for no payment. It is gone now: Google set November 2, 2026 as its turn-off, and its token endpoint answered 410 Gone when we tried it on November 18, 2026, so the cost that matters is the successor's. None of the thirteen Google Health API documentation pages we read that day states a price; what Google does publish is the effort: a Google Cloud project, a 100-user cap until your app passes OAuth verification with a third-party security review, and default quotas of 300 requests a minute per user.",
    "body": "## What it actually costs\n\nThe honest way to read Fitbit's cost is to split it into separate buckets that people constantly conflate. The legacy API being free to call never meant the product was free to *use*, and since its turn-off the bucket that matters is the Google Health API's.\n\nThe [Fitbit API overview](/apis/fitbit) sums up how Fitbit bills developers, what each user needs and what gates your launch; the [Fitbit API deprecation status](/fitbit-api-shutdown) page tracks what is confirmed and what is only reported about the legacy Web API's turndown.\n\n| Cost bucket | Who pays | Notes (checked November 18, 2026) |\n|---|---|---|\n| Legacy Fitbit Web API access | You (the developer) | No documented per-call fee, and registration asked for no payment. 150 requests/hour per consented user, per Fitbit's developer guide. Its token endpoint answered 410 Gone on November 18, 2026. |\n| Google Health API access | You (the developer) | No price on any of the thirteen Google documentation pages we read on November 18, 2026. Needs a Google Cloud project; past 100 users, OAuth verification with a third-party security review, whose cost those pages do not state. Default quotas: 300 requests a minute per user. |\n| Your own infrastructure | You (the developer) | Servers, data storage, OAuth token refresh, webhook handling, monitoring, maintenance. Neither Fitbit nor Google hosts your integration. |\n| Device + account | Your end user | Google says the data comes from Fitbit devices and Google Pixel watches, and its migration guide says each user must link Google Health to their Google Account. This is $0 to you but gates who can use your app. |\n| Consumer subscription | Your end user (optional) | Google's help pages name Google Health Premium for features such as Google Health Coach. It is **not** an API access fee — do not conflate it with API cost. |\n\nThe line that matters most: \"free to call\" was never \"free to use.\" You paid nothing to Fitbit for API requests, and no Google page we read charges for Google Health API requests either, but the integration is worthless unless your users own the hardware.\n\n## The catch — what to budget for\n\nThe real spend on a Fitbit integration is engineering time and infrastructure, not an API bill.\n\n- **Approval and setup effort.** On the Google Health API you create a Google Cloud project, wire up Google OAuth 2.0, and, to serve more than 100 users, submit the app for OAuth verification, which Google says can take several days and includes a third-party security review and a check of your privacy policy and terms of service. That is time on a roadmap, and what the security review costs is not stated on those pages.\n- **Your infrastructure and storage.** Wearable data (per-minute heart rate, sleep, activity) accumulates quickly. Storing history, refreshing tokens, and handling retries is an ongoing cost that dwarfs the (zero) API fee.\n- **The 2026 migration — the biggest budget item.** Fitbit moved developers to the **Google Health API**. [Google's Google Health API page](https://developers.google.com/health/about) (last updated October 30, 2026, re-read November 18, 2026) lists end of support for the legacy Fitbit Web API on September 30, 2026, the date third-party guides had reported as the shutoff, and a full turn-off on November 2, 2026, with the legacy API running unsupported until then; on November 18, 2026 its token endpoint answered a request we sent with 410 Gone. Google's Fit migration guide (updated September 10, 2026) lists the Google Health API as the recommended path for Fitbit Web API integrations. Google's setup guide says access is provided through Google Cloud and needs a Google Cloud project, and its [Health API migration guide](https://developers.google.com/health/migration) says existing tokens cannot be transferred, so every user must re-consent; each re-consent counts toward your project's OAuth token grant rate limit, and Google says to request a higher quota in advance if you expect more than 10,000 in a 24-hour window. Budget engineering time for a re-integration.\n- **Successor pricing is unconfirmed.** The consumer **Google Health API** (the Fitbit replacement, documented at developers.google.com/health) is **not** the same product as the enterprise **Google Cloud Healthcare API**, which has its own published per-request FHIR/DICOM pricing. Do not assume the Cloud Healthcare API's figures describe the cost of the Fitbit replacement. We could not verify a price for the consumer Google Health API: none of the thirteen Google Health API documentation pages we read on November 18, 2026 states one, so verify before you commit. Its default quotas are published: [Google's Quotas and Rate Limits page](https://developers.google.com/health/rate-limits) (last updated October 30, 2026, read November 18, 2026) allows 86.4M requests a day and 120,000 a minute per project and 300 a minute per user, caps an unverified app at 100 users, and says to request an increase through the Google Cloud Console. [Google Health API access and limits](/google-health-api/access-and-limits) carries the full table, and [the Google Health API reference](/google-health-api) lists every data type on Google's data-types page.\n\n## How it compares and cheaper paths\n\nIf you only need Fitbit data, the Google Health API is now the direct path, and no Google page we read prices its requests — you pay in integration, review and maintenance effort, not per request. Where it gets expensive is scale and breadth: supporting many wearables means either N separate first-party integrations or paying a cross-device aggregator on a per-connected-user or per-MAU model.\n\n- For how the legacy Fitbit flow worked and how it maps onto Google Health, see the [Fitbit API integration guide](/integrate/fitbit-api).\n- If the Google Health API's review and re-consent work pushes you toward other options, compare the [Fitbit API alternatives](/alternatives/fitbit-api-alternatives).\n- Choosing between the two most common first-party wearable APIs? See [Fitbit API vs Garmin API](/fitness-apis/fitbit-api-vs-garmin-api).\n- For the broader \"is any of this free\" picture, see [free fitness APIs](/fitness-apis/free-fitness-apis) and the [wider fitness API cost breakdown](/pricing/how-much-does-a-fitness-api-cost).\n\n## Honest close\n\nThe Fitbit Web API never had a documented per-call fee, and on November 18, 2026 no Google Health API documentation page we read stated one for its successor either. That is an absence, not a promise: Google calls the API \"actively evolving\", and pricing and access terms for health data change often. Re-open Google's own developer pages, and read the current terms, before you build or budget against them.",
    "faqs": [
      {
        "q": "Is the Fitbit API free?",
        "a": "It was, and it no longer answers. The legacy Fitbit Web API had no documented per-request fee, and the app-registration steps in Fitbit's developer guide ask for no payment. 'Free to call' was never 'free to use': your users needed a Fitbit device and account, and you paid for your own infrastructure. Google set November 2, 2026 as the turn-off, and on November 18, 2026 the token endpoint answered 410 Gone. None of the Google Health API documentation pages we read that day states a price for the successor."
      },
      {
        "q": "What do you actually pay for with a Fitbit integration?",
        "a": "Not the API calls themselves. On the legacy API you paid in engineering time (app registration, OAuth 2.0 setup) and in your own infrastructure - servers, data storage, token refresh, webhook handling, and maintenance. The move to the Google Health API adds a Google Cloud project, Google's OAuth verification, which includes a third-party security review once your app serves more than 100 users, and a re-consent flow for every existing user. The user-side dependency stays: Google says the data comes from Fitbit devices and Google Pixel watches."
      },
      {
        "q": "Is there a rate limit on the Fitbit API?",
        "a": "Fitbit's developer guide, still online on November 18, 2026, documents 150 requests per hour for each consented user, resetting approximately at the top of each hour; with the API turned off, that limit is history. The Google Health API's default quotas, on Google's Quotas and Rate Limits page (last updated October 30, 2026, read November 18, 2026), are 86.4M requests a day and 120,000 a minute per project and 300 a minute per user, with unverified apps capped at 100 users. Google says to request an increase through the Google Cloud Console."
      },
      {
        "q": "How does the Google Health API migration affect Fitbit pricing?",
        "a": "It replaces it. Google's Google Health API page (re-read November 18, 2026) lists end of support for the legacy Fitbit Web API on September 30, 2026, the date third-party guides had reported as the shutoff, and a full turn-off on November 2, 2026; the token endpoint answered 410 Gone when we tried it on November 18. Google's Fit migration guide (updated September 10, 2026) lists the Google Health API as the recommended path for Fitbit Web API integrations. Google publishes the successor's default quotas on its Quotas and Rate Limits page (last updated October 30, 2026, read November 18, 2026): 86.4M requests a day and 120,000 a minute per project, and 300 a minute per user. None of the thirteen Google Health API documentation pages we read that day states a price, so we could not verify its pricing. It is a different product from the enterprise Google Cloud Healthcare API, whose published per-request pricing does not describe the Fitbit replacement."
      },
      {
        "q": "Is Fitbit Premium the same as paying for the API?",
        "a": "No. A consumer subscription is not an API access fee. Google's help article on connecting apps to the Google Health app, read November 18, 2026, names one, Google Health Premium, which an end user needs for features such as Google Health Coach; none of the Google Health API documentation pages we read ties developer access to it. Do not conflate the two when budgeting."
      }
    ],
    "related": [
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
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Fitbit's move to the Google Health API rewrote the access rules in 2026 - subscribe for plain-English updates when Google publishes a price or changes a quota."
    },
    "sources": [
      { "url": "https://developers.google.com/health/about", "checked": "2026-11-25", "note": "Timeline and turn-off; devices; \"actively evolving\"; no price stated" },
      { "url": "https://developers.google.com/health/rate-limits", "checked": "2026-11-18", "note": "Default quotas; unverified apps capped at 100 users; last updated October 30, 2026" },
      { "url": "https://developers.google.com/health/setup", "checked": "2026-11-18", "note": "Google Cloud project; third-party security review past 100 users" },
      { "url": "https://developers.google.com/health/developer-checklist", "checked": "2026-11-18", "note": "OAuth verification can take several days" },
      { "url": "https://developers.google.com/health/migration", "checked": "2026-11-18", "note": "Tokens cannot be transferred; OAuth token grant rate limit" },
      { "url": "https://developer.android.com/health-and-fitness/health-connect/migration/fit", "checked": "2026-11-18", "note": "Recommended path for Fitbit Web API integrations" },
      { "url": "https://cloud.google.com/healthcare-api/pricing", "checked": "2026-11-18", "note": "Cloud Healthcare API publishes per-request pricing, a different product" },
      { "url": "https://support.google.com/googlehealth/answer/14236613", "checked": "2026-11-18", "note": "Google Health Premium named as a consumer subscription" },
      { "url": "https://api.fitbit.com/oauth2/token", "checked": "2026-11-18", "note": "Answers HTTP 410 (via source-snapshot)" },
      { "url": "https://dev.fitbit.com/build/reference/web-api/developer-guide/application-design/", "checked": "2026-11-18", "note": "150 requests per hour per user (via source-snapshot)" },
      { "url": "https://dev.fitbit.com/build/reference/web-api/developer-guide/getting-started/", "checked": "2026-11-18", "note": "Registration steps (via source-snapshot)" }
    ]
  },
  {
    "slug": "garmin-api-pricing",
    "primaryQuery": "garmin api pricing",
    "h1": "Garmin API Pricing: What Does It Actually Cost?",
    "metaTitle": "Garmin API Pricing (2026): Personal, Starter, Enterprise",
    "metaDescription": "Garmin now offers Personal, Starter and Enterprise API access, publishes no price for any of them and tailors Enterprise terms. What we know, what to ask.",
    "updated": "2026-10-22",
    "answer": "Garmin publishes no price for its APIs. Its developer site, re-read on October 22, 2026, now offers three kinds of access: a Personal API for your own data, Starter Access for organizations building apps, and Enterprise Access, where \"commercial terms are tailored based on business and technical requirements\". The program FAQ that said there were no licensing or maintenance fees, with license fees for some metrics, has been replaced by one that says nothing about fees. Ask Garmin for terms in writing before you budget.",
    "body": "## What Garmin says about cost now\n\nNothing with a number in it. Garmin reorganized its developer program between our October 17 and October 22, 2026 reads, and none of the pages we read on October 22 states a fee, a free tier or a price list. What they do describe is three kinds of access, and one of them comes with an explicit note about commercial terms.\n\nThe [Garmin API overview](/apis/garmin) sums up how Garmin bills developers, what each user needs and what gates your launch, alongside every page we have on Garmin.\n\n| Access | Who Garmin says it is for | What Garmin lists | What Garmin says about cost |\n| --- | --- | --- | --- |\n| Personal API | Individuals reading their own Garmin Connect data | Activity, health and women's health data, pull only | Nothing; you create a key on Garmin Connect Web |\n| Starter Access | \"The starting point for organizations building apps with Garmin Connect API access\" | Activity, Courses, Health, Training and Women's Health APIs; push delivery; no historical data; limited user capacity | Nothing |\n| Enterprise Access | \"Companies operating at scale requiring capabilities beyond Starter Access\" | The same APIs plus a Golf API, push or ping/pull delivery, a month or more of history, unlimited user capacity and technical support | \"Commercial terms are tailored based on business and technical requirements\" |\n\nThe overview says you \"create an app with Starter Access\" and, as your needs grow, \"request Enterprise Access through Garmin Developer Portal\". Read that as our interpretation, not Garmin's words: Enterprise is the tier where a commercial negotiation is stated, and Starter is the tier where nothing about money is stated either way.\n\n## What changed on October 22, 2026\n\nThis page used to answer the price question from Garmin's program FAQ, which a Wayback Machine capture shows as it read on October 17, 2026: \"There are no licensing or maintenance fees for access to the Garmin Connect Developer Program, but it is only for business use. Access to some metrics may require a license fee payment or minimum device order quantity for commercial use.\"\n\nOn October 22 that FAQ address returns a 404. Its replacement, under the program's new Business section, describes Starter and Enterprise Access, sends personal-use questions to the Personal API and contains neither the fee sentence nor the business-use-only sentence. The Health API page lists enhanced beat-to-beat interval with an asterisk that now reads \"Supported with Enterprise Access only\", where this page used to report a license-fee note. We have not seen a Garmin statement that the old terms were withdrawn or kept, so treat both the old free-access sentence and the old per-metric license fee as unconfirmed until Garmin puts terms in writing for you.\n\n## Features that sit behind Enterprise Access\n\nGarmin's API pages mark several features with the same asterisk, \"Supported with Enterprise Access only\":\n\n- **Enhanced beat-to-beat interval** in the Health API's metric list.\n- **Ping/pull delivery.** The Health and Women's Health pages offer \"Push or *Ping/Pull Architecture\".\n- **Multi-project support** and **backfill of user data** in the developer web tools.\n\nThe overview's plan cards say the same thing at plan level: Starter is push only with no historical data and limited user capacity, Enterprise adds ping/pull, history and unlimited users. If any of those matters to your product, you are pricing Enterprise, and Enterprise is a conversation.\n\n## The costs you can plan for\n\n- **Time.** Garmin's FAQ says that after your request is approved you get the Garmin Developer Portal and \"A typical integration takes between 1 and 4 weeks.\" It no longer states how long the review takes.\n- **Devices.** Your users sync their own Garmin devices. If you want to offer Garmin wearables as part of your product, the FAQ says to request the program \"and contact us using the inquiry form\".\n- **Your infrastructure.** Servers, storage, OAuth 2.0 token handling, an endpoint for Garmin's push delivery, and monitoring.\n\n## How it compares and cheaper paths\n\nIf the data you want is your own, you do not need the developer program at all: Garmin's Personal API gives you a key for your own account, covered in [Garmin API for personal use](/fix/garmin-api-personal-use). Garmin says that API is not intended for commercial applications serving multiple end users.\n\nFor a product, there are two alternatives worth weighing before you commit. One is to compare Garmin with another first-party wearable API whose access model suits you better; [Fitbit API vs Garmin API](/fitness-apis/fitbit-api-vs-garmin-api) lays out that trade-off. The other is to reach Garmin data through a health-data aggregator instead of integrating directly. Aggregators usually price per active or connected user and take on the per-provider approval work, a classic build-versus-buy decision. See the [Garmin API alternatives](/alternatives/garmin-api-alternatives) for the options and the [wearable data APIs overview](/fitness-apis/wearable-data-apis) for how the aggregator layer works.\n\nFor the mechanics of requesting access and wiring up the APIs, see the [Garmin API integration guide](/integrate/garmin-api).\n\n## Bottom line\n\nGarmin does not publish a price for Personal, Starter or Enterprise access, and it says Enterprise commercial terms are tailored. The old \"no licensing or maintenance fees\" sentence is no longer on Garmin's site. Decide which tier your features need, then get the terms for that tier in writing before you promise anything to a customer.",
    "faqs": [
      {
        "q": "Is the Garmin API free?",
        "a": "Garmin no longer says. Its program FAQ, read on October 17, 2026, said there were no licensing or maintenance fees for access, with license fees for some metrics used commercially. The reorganized pages read on October 22 state no price for the Personal API or Starter Access and say Enterprise commercial terms are tailored to business and technical requirements. Get terms in writing."
      },
      {
        "q": "Which Garmin API features need Enterprise Access?",
        "a": "Garmin's Health API page marks enhanced beat-to-beat interval, ping/pull delivery, multi-project support and backfill of user data as supported with Enterprise Access only. Its overview's Enterprise card also adds a Golf API, a month or more of historical data, unlimited user capacity and technical support, while Starter is push only, without historical data and with limited user capacity."
      },
      {
        "q": "Does Garmin charge a setup fee for API access?",
        "a": "Garmin's pages mention no setup fee, and since October 22, 2026 they mention no fee of any kind for the Personal API or Starter Access. The one cost statement left is that Enterprise commercial terms are tailored. Earlier versions of this page repeated third-party reports of a setup fee, which Garmin's own pages never supported."
      },
      {
        "q": "When does Garmin answer an API application?",
        "a": "Garmin no longer states a review time. On October 17, 2026 its FAQ said it confirmed an application's status within two business days; the current FAQ says that once your request is approved you get the Garmin Developer Portal and can start right away, and that a typical integration takes between one and four weeks."
      },
      {
        "q": "Is there a cheaper or more predictable alternative to Garmin's direct API?",
        "a": "For your own data, Garmin's Personal API needs no developer-program approval. For a product, a health-data aggregator can deliver Garmin data through one integration, usually priced per active or connected user, which is a build-versus-buy decision. Compare the alternatives and the wearable data API pages, and verify each vendor's pricing directly."
      }
    ],
    "related": [
      {
        "href": "/integrate/garmin-api",
        "label": "Integrate the Garmin API"
      },
      {
        "href": "/fix/garmin-api-personal-use",
        "label": "Garmin API for personal use"
      },
      {
        "href": "/alternatives/garmin-api-alternatives",
        "label": "Garmin API alternatives"
      },
      {
        "href": "/fitness-apis/fitbit-api-vs-garmin-api",
        "label": "Fitbit API vs Garmin API"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Get a heads-up when Garmin and other fitness APIs change their access tiers, program status or commercial terms before it affects your budget."
    },
    "sources": [
      {
        "url": "https://developer.garmin.com/gc-developer-program/overview/",
        "checked": "2026-10-22",
        "note": "Personal, Starter and Enterprise access; plan contents; Enterprise commercial terms tailored"
      },
      {
        "url": "https://developer.garmin.com/gc-developer-program/enterprise/program-faq/",
        "checked": "2026-10-22",
        "note": "Starter and Enterprise Access, personal use sent to the Personal API, approval and Developer Portal, 1 to 4 weeks, inquiry form for wearables"
      },
      {
        "url": "https://developer.garmin.com/gc-developer-program/enterprise/health-api/",
        "checked": "2026-10-22",
        "note": "Health API metrics and the features marked Supported with Enterprise Access only"
      },
      {
        "url": "https://developer.garmin.com/gc-developer-program/personal/personal-faq/",
        "checked": "2026-10-22",
        "note": "Personal API not intended for commercial multi-user applications"
      },
      {
        "url": "https://web.archive.org/web/20261017191828id_/https://developer.garmin.com/gc-developer-program/program-faq",
        "checked": "2026-10-22",
        "note": "the former program FAQ as captured on October 17, 2026: fee and business-use sentences, two business days"
      }
    ]
  },
  {
    "slug": "strava-api-pricing",
    "primaryQuery": "strava api pricing",
    "h1": "Strava API Pricing: What Does It Actually Cost?",
    "metaTitle": "Strava API Pricing (2026): Free, But Needs a Subscription",
    "metaDescription": "Is the Strava API free? Its 2026 API Agreement says access is currently at no charge, but creating an app needs a Strava subscription. Tiers and AI ban.",
    "updated": "2026-10-17",
    "answer": "The Strava API has no per-call fee: Strava's 2026 API Agreement says access is currently provided at no charge. The cost that gates it is a subscription, which Strava's getting-started guide calls a prerequisite for creating an app, and its API Policy makes Standard Tier apps subject to subscription requirements for the developer or specified end users, while the Extended Access Tier for apps generally serving 10,000 or more users is exempt. The bigger costs are architectural: data may be shown only to the athlete it belongs to, AI use is banned and caches expire after seven days.",
    "body": "## What the Strava API actually costs\n\nKeep three costs separate: what Strava charges you for API access, what a Strava subscription costs and who has to hold one, and what you spend on your own build. They are different line items, and conflating them is the most common pricing mistake. The [Strava API overview](/apis/strava) sums up how Strava bills developers, what each user needs and what gates your launch, and [the API comparison tool](/compare-apis) puts those same fields beside any other API in the directory.\n\nStrava's API Agreement (2026), effective June 1, 2026, says access to and use of the API materials \"are currently provided at no charge\", and that Strava reserves the right to start charging later, with notice. There is no per-call fee. What there is, since 2026, is a subscription requirement, and Strava now documents it on its own pages rather than leaving it to reports.\n\n| Cost | Who pays | What Strava's pages say (read October 17, 2026) |\n| --- | --- | --- |\n| API access, per call | Developer | No charge \"currently\"; Strava may introduce charges with notice |\n| Strava subscription to create an app | Developer | The getting-started guide calls a subscription \"a prerequisite for creating an app\" |\n| Subscription for Standard Tier apps | Developer or specified end users | The API Policy makes Standard Tier apps \"subject to subscription requirements\", including \"that the developer or specified end users maintain an active Strava subscription\" |\n| Extended Access Tier | Developer | Apps generally serving 10,000 or more users, approved case by case, \"not subject to subscription requirements\" unless Strava publishes otherwise |\n| A Strava account | End user | The athlete's data has to exist on Strava, and they authorize your app themselves |\n| Your own infrastructure | You | Servers, OAuth token storage and refresh, webhook handling, monitoring |\n\nThe subscription price is not on the developer pages we read, so check Strava's own subscription page for your country before you budget; we do not print a figure we could not source.\n\n## Tiers decide the bill more than the price does\n\nStrava's API Policy sorts apps into access tiers, and the tier decides whether the subscription requirement applies at all:\n\n- **Standard Tier, up to 10 users.** Strava describes this level as \"generally intended for hobbyists, side projects, and early development\". New apps also start in single-player mode, where only your own account can connect, and the self-service upgrade raises the athlete capacity to 10.\n- **Standard Tier, up to 9,999 users.** For \"growing apps with a substantial user base\". To connect more than 10 athletes, Strava's getting-started guide says to submit your app for review.\n- **Extended Access Tier.** Generally 10,000 users or more, admitted case by case, outside the subscription requirement.\n\nSo a side project pays for one subscription and stays small; a growing consumer app may need its developer, or the end users Strava specifies, to hold subscriptions; a large partner negotiates Extended Access. Strava does not commit to a review-time service level for admissions or capacity increases, so the calendar is a cost too.\n\n## The catch: rules that cost more than any fee\n\nThe 2026 terms restrict what you may build, which can rule out a product idea whatever you pay:\n\n- **Display only to the athlete who owns the data.** Strava Data from one user may be shown only to that user, even if it is public on Strava.\n- **No AI use at all.** The API Policy forbids using Strava data in the development, training, evaluation or operation of any AI application, down to embeddings, retrieval and context windows.\n- **No end-user charges for Strava itself.** You may not charge users for access to the API or to Strava functionality, though you may charge for functionality Strava does not provide.\n- **Seven-day cache, 48-hour deletions.** Strava Data may not sit in a cache longer than seven days, and deletions must reach your app within 48 hours.\n- **No competing or replicating apps**, and no proxies, aggregators or MCP servers that re-expose Strava data.\n\nRate limits are the other ceiling. Strava documents a default of 200 requests per 15 minutes and 2,000 per day overall, with a tighter non-upload limit of 100 and 1,000; the self-service upgrade lifts them to 400 and 4,000 overall and 200 and 2,000 for reads. Higher limits are at Strava's discretion. The integration side, including the headers to watch, is in the [Strava API integration guide](/integrate/strava-api), and bringing an existing integration in line with the new terms is covered in [adapting to Strava's API changes](/migrate/adapt-to-strava-api-changes).\n\n## How it compares and cheaper paths\n\nWhether Strava's model is worth it depends on the product. If the subscription requirement, the display rule or the AI ban conflicts with what you are building, it may be cheaper overall to reach the same athletes another way. A cross-device aggregator removes per-provider integration work but adds a recurring fee and a middle layer; note that Strava's policy prohibits aggregators that re-expose its API, so check how any aggregator reaches Strava data before you rely on it. Other first-party wearable APIs carry their own gates. Weigh those trade-offs in the [Strava API alternatives](/alternatives/strava-api-alternatives), and see the wider landscape in the [wearable data APIs overview](/fitness-apis/wearable-data-apis). If you only need workout or exercise content rather than a specific athlete's history, the [free fitness APIs roundup](/fitness-apis/free-fitness-apis) covers open options.\n\n## The honest close\n\nThe Strava API is free to call but not free to use: Strava's own pages now make a subscription a prerequisite for creating an app and tie Standard Tier apps to subscription requirements, while the 2026 terms constrain display, AI use, caching and resale. Every specific here was read on Strava's pages on October 17, 2026; the subscription price itself is not on those pages, so confirm it on Strava's subscription page for your market.",
    "faqs": [
      {
        "q": "Is the Strava API free?",
        "a": "Free to call, not free to use. Strava's API Agreement (2026) says access is currently provided at no charge and that Strava may start charging later with notice, but its getting-started guide calls a Strava subscription a prerequisite for creating an app. There is no per-request fee; the subscription is the gate."
      },
      {
        "q": "Who needs a Strava subscription to use the API?",
        "a": "The developer, to create an app, per Strava's getting-started guide. Strava's API Policy also makes Standard Tier apps, those limited to 10 or to 9,999 registered users, subject to subscription requirements that can cover the developer or specified end users, while Extended Access Tier apps are not subject to them unless Strava publishes otherwise."
      },
      {
        "q": "Can I charge users for a Strava-powered app?",
        "a": "Only for what Strava does not provide. Strava's API Policy says you may not charge end users for access to the Strava API or to Strava's own functionality, and may not resell or syndicate API access, but it does not prohibit charging for functionality your app provides that is not substantially duplicative of Strava's."
      },
      {
        "q": "Can I use Strava API data with AI or machine learning?",
        "a": "No. Strava's API Policy (2026) prohibits using Strava API materials or data in the development, training, evaluation or operation of any AI application, including fine-tuning, embeddings, retrieval-augmented generation and putting the data in a context window. The only exception it names is Strava's own MCP for a subscriber's personal use of their own data."
      },
      {
        "q": "How much does the Strava subscription cost for developers?",
        "a": "Strava's developer pages do not state the price, so this page does not quote one. Check Strava's subscription page for your country, and remember that the tier your app sits in, not the price, decides whether the requirement applies beyond the developer."
      }
    ],
    "related": [
      {
        "href": "/integrate/strava-api",
        "label": "Integrate the Strava API"
      },
      {
        "href": "/alternatives/strava-api-alternatives",
        "label": "Strava API alternatives"
      },
      {
        "href": "/migrate/adapt-to-strava-api-changes",
        "label": "Adapt to Strava API changes"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Get a heads-up when Strava and other fitness APIs change their pricing, access tiers or terms before it hits your budget."
    },
    "sources": [
      {
        "url": "https://www.strava.com/legal/api",
        "checked": "2026-10-17",
        "note": "API Agreement (2026): no charge currently, right to charge with notice, display and no-replication highlights"
      },
      {
        "url": "https://www.strava.com/legal/api_policy",
        "checked": "2026-10-17",
        "note": "API Policy (2026): access tiers, subscription requirements, end-user charges, AI, cache, deletion, proxy rules"
      },
      {
        "url": "https://developers.strava.com/docs/getting-started/",
        "checked": "2026-10-17",
        "note": "subscription prerequisite, single-player mode, self-service upgrade, review beyond 10 athletes"
      },
      {
        "url": "https://developers.strava.com/docs/rate-limits/",
        "checked": "2026-10-17",
        "note": "default and upgraded rate limits"
      }
    ]
  },
  {
    "slug": "oura-api-pricing",
    "primaryQuery": "oura api pricing",
    "h1": "Oura API pricing: what it actually costs",
    "metaTitle": "Oura API Pricing (2026): Free API, $5.99 Membership",
    "metaDescription": "Oura says its API is free for personal and commercial apps. Your users need a ring and a membership, $5.99 a month in the US, or calls return 403.",
    "updated": "2026-10-17",
    "answer": "The Oura API is free: Oura's own API FAQ says it is free to use for both personal and commercial applications, and that apps accessing more than 10 users need Oura's approval. The cost sits with your users: they need an Oura Ring and an active Oura Membership, because Oura's API returns 403 when a user's subscription has expired. Oura lists the membership at $5.99 USD a month or $69.99 USD a year before tax in the US, with the first month free for new members.",
    "body": "## What it actually costs\n\nOura's cost splits into buckets that are easy to conflate. The API itself is free, Oura says so in its own documentation, but nothing flows unless your users own a ring, and Oura's API answers 403 when a user's Oura subscription has expired.\n\nThe [Oura API overview](/apis/oura) sums up how Oura bills developers, what each user needs and what gates your launch, alongside every page we have on Oura.\n\n| Cost bucket | Who pays | What Oura's pages say (read October 17, 2026) |\n|---|---|---|\n| API access | You (the developer) | Oura's API FAQ: \"the Oura API is free to use for both personal and commercial applications\" |\n| Going past 10 users | You (the developer) | No fee, but \"API applications accessing more than 10 users require approval from Oura\" |\n| Oura Ring | Your end user | Oura's membership FAQ says purchasing, activating and wearing a ring is the only way to unlock the membership's insights |\n| Oura Membership | Your end user | $5.99 USD a month or $69.99 USD a year before tax for US members, with the first month free for new members |\n| Your own infrastructure | You (the developer) | Servers, storage, OAuth token refresh, webhook handling, monitoring |\n\nMembership prices on Oura's membership page by region, as listed on October 17, 2026:\n\n| Region | Monthly | Annual | Tax |\n|---|---|---|---|\n| United States | $5.99 USD | $69.99 USD | before tax |\n| European Union | €5.99 | €69.99 | after tax |\n| United Kingdom | £5.99 | £69.99 | after tax |\n| Canada | CA$7.99 CAD | CA$89.99 CAD | before tax |\n| Australia | A$9.99 AUD | A$109.99 AUD | after tax |\n| Rest of world | $6.99 USD | $79.00 USD | after tax |\n\nThe page also lists Japan and Switzerland. Prices change, so check the page for your users' market before you quote one in your own product.\n\n## The catch: the membership on your users' side\n\nThe real spend on an Oura integration is engineering time and the membership dependency, not an API bill.\n\n- **A lapsed membership shows up as a 403.** Oura's API spec says a 403 means the requested resource requires additional permissions or the user's Oura subscription has expired. Build a clear \"your Oura membership has ended\" state into your app rather than treating it as a broken connection.\n- **Without a membership, Oura's own app is limited too.** Oura says the ring and app still work without a membership, but the insights, personal health data and benefits are \"much more limited\". Expect your audience to be paying members.\n- **The 10-user limit is time, not money.** A new API application is limited to 10 users until Oura approves it, and there is no limit once it is approved. Submit for review from the application's page before launch.\n- **Rate limits are free, and generous with webhooks.** Oura's FAQ and error-handling page give 5,000 requests per 5-minute period, and Oura says customers who implement webhooks properly have not hit rate limits. Ask Oura's API support if you expect to need more.\n- **Personal access tokens are gone.** Oura's spec says they were deprecated in December 2025 and are no longer available for use, so even a single-account script now goes through OAuth. For Python, [oura-ring vs oura](/libraries/compare/oura-ring-vs-oura-python) compares the two third-party clients' OAuth2 support.\n\nThe mechanics, from PKCE to signed webhooks, are in the [Oura API integration guide](/integrate/oura-api).\n\n## How it compares and cheaper paths\n\nIf you only ever need Oura data, calling the API directly is the low-fee path: you pay in integration effort and your users pay for their membership, not you per request. Where it gets expensive is breadth: supporting many wearables means several first-party integrations or a cross-device aggregator with its own fees.\n\n- If the membership dependency or the approval step pushes you toward other options, compare the [Oura API alternatives](/alternatives/oura-api-alternatives).\n- WHOOP has a similar model, free to call with a paid membership on the user's side: see [WHOOP API pricing](/pricing/whoop-api-pricing).\n- Polar is also free to call, with the spending on integration work, the user's device and your own servers: see [Polar API pricing](/pricing/polar-api-pricing).\n- For the broader \"is any of this free\" picture, see [free fitness APIs](/fitness-apis/free-fitness-apis).\n\n## Honest close\n\nThe Oura API is free for personal and commercial apps by Oura's own account, and approval past 10 users costs time rather than money. What your users pay is the ring and a membership, $5.99 a month or $69.99 a year in the US on October 17, 2026, and when that membership lapses your API calls return 403. Re-check the membership page for current prices before you budget around them.",
    "faqs": [
      {
        "q": "Is the Oura API free?",
        "a": "Yes. Oura's API FAQ says the Oura API is free to use for both personal and commercial applications. The one gate is approval: API applications accessing more than 10 users require approval from Oura, which costs review time rather than a fee. Your own servers, storage and token handling are the developer-side costs."
      },
      {
        "q": "Do users need an Oura Membership for the API to work?",
        "a": "Plan on it. Oura's API spec says a 403 means the requested resource requires additional permissions or the user's Oura subscription has expired, so a lapsed membership shows up as failed calls. Oura's membership page adds that without a membership the ring and app still work, but insights and personal health data are much more limited."
      },
      {
        "q": "How much does an Oura Membership cost?",
        "a": "Oura's membership page listed $5.99 USD a month or $69.99 USD a year before tax for US members on October 17, 2026, with the first month free for new members. EU members pay €5.99 a month or €69.99 a year and UK members £5.99 or £69.99, both after tax. The ring is a separate purchase."
      },
      {
        "q": "Can I still use an Oura personal access token for free?",
        "a": "No. Oura's API spec says personal access tokens were deprecated in December 2025 and are no longer available for use. Every integration, including a script for your own ring, now goes through OAuth 2.0 with a registered API application, which is also free."
      },
      {
        "q": "Does Oura charge for higher rate limits?",
        "a": "Oura publishes no fee for them. Its FAQ and error-handling page give 5,000 requests per 5-minute period, and the spec says to contact Oura's API support if you expect to need higher limits. Oura says customers who implement webhooks properly have not hit rate limits, so use webhooks before you ask."
      }
    ],
    "related": [
      {
        "href": "/integrate/oura-api",
        "label": "Integrate the Oura API"
      },
      {
        "href": "/alternatives/oura-api-alternatives",
        "label": "Oura API alternatives"
      },
      {
        "href": "/pricing/whoop-api-pricing",
        "label": "WHOOP API pricing"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Oura's membership prices and API rules change, so join the newsletter for plain-English updates when wearable API pricing and access rules move."
    },
    "sources": [
      {
        "url": "https://cloud.ouraring.com/v2/static/json/openapi-1.43.json",
        "checked": "2026-10-17",
        "note": "API V2 spec FAQ: free for personal and commercial use, approval past 10 users, 403 on expired subscription, rate limits, personal access tokens (read as spec 1.42 on 2026-10-17; Oura has since replaced that file with openapi-1.43.json, which answered on 2026-11-14 and is linked here, not re-read for this page)"
      },
      {
        "url": "https://cloud.ouraring.com/docs/",
        "checked": "2026-10-17",
        "note": "ten-user default limit and review"
      },
      {
        "url": "https://cloud.ouraring.com/docs/error-handling",
        "checked": "2026-10-17",
        "note": "5,000 requests per 5-minute period"
      },
      {
        "url": "https://ouraring.com/membership",
        "checked": "2026-10-17",
        "note": "membership prices by region, first month free, ring required, limits without a membership"
      }
    ]
  },
  {
    "slug": "whoop-api-pricing",
    "primaryQuery": "whoop api pricing",
    "h1": "WHOOP API Pricing: What Does It Actually Cost?",
    "metaTitle": "WHOOP API Pricing: Free to Call, Membership Required",
    "metaDescription": "Is the WHOOP API free? To call, yes: WHOOP's API terms say access is currently at no charge. But you and every user need a WHOOP membership to use it.",
    "updated": "2026-10-17",
    "answer": "The WHOOP API is free to call: WHOOP's API Terms of Use, effective October 6, 2026, say access is currently provided at no charge, with notice before that changes. The costs that bite are memberships and tiers: WHOOP says you must have a WHOOP membership to develop an app, your users connect with their own WHOOP accounts, and a new app reaches only 10 members until WHOOP reviews it up through tiers of 100, 1,000, 5,000 and unlimited. WHOOP's developer site does not publish the membership price.",
    "body": "## What it actually costs\n\nThe honest way to read WHOOP's cost is to separate the developer API from the membership. They get conflated constantly: the API is free to call, but nothing flows without a membership on both sides of the integration.\n\nThe [WHOOP API overview](/apis/whoop) sums up how WHOOP bills developers, what each user needs and what gates your launch, alongside every page we have on WHOOP.\n\n| Cost bucket | Who pays | What WHOOP's pages say (read October 17, 2026) |\n|---|---|---|\n| API access | You (the developer) | WHOOP's API Terms of Use, effective October 6, 2026, say access \"is currently provided at no charge\", with prior notice if that changes |\n| WHOOP membership to build | You (the developer) | \"You must have a WHOOP membership to develop an app on the Developer Platform\" |\n| WHOOP membership to have data | Your end users | Your users authorize your app with their own WHOOP accounts, so they are WHOOP members already |\n| Usage beyond WHOOP's limits | You (the developer) | The terms let WHOOP decline, or attach \"additional terms and/or charges\" to, use beyond the API limits |\n| Your own infrastructure | You (the developer) | Servers, storage, OAuth token refresh, webhook handling, monitoring |\n\nThe membership price is not published on the developer site, so this page does not quote one; check WHOOP's own membership pages for your market. What the developer site does show is a trial offer: \"Try WHOOP free for 1 month\", with a Peak membership, 5.0 hardware, an Onyx SuperKnit band and a battery pack, which is a cheap way to get a developer account running.\n\n## The catch: tiers, not invoices\n\nThe real spend on a WHOOP integration is review time and the membership dependency, not an API bill.\n\n- **Member tiers cap your growth.** Every new app starts on the Sandbox tier with up to 10 members. WHOOP's tiers then run Build (100), Growth (1,000), Scale (5,000) and Production (unlimited), requested one at a time from the Developer Dashboard. From Build onward you need at least half of your current tier's member limit connected before you can ask for the next, and each request is reviewed by hand.\n- **Rate limits are generous but finite.** The default is 100 requests per minute and 10,000 per day per client; WHOOP raises them on request, and its terms reserve the right to attach charges to use beyond its limits.\n- **Your market is WHOOP members.** The membership is a recurring dependency on the user's side, so your addressable audience is people who already pay for WHOOP.\n- **Some uses are off the table.** The terms forbid using WHOOP data to train or improve any machine-learning or AI model, and caching data longer than the cache header allows.\n\nThe mechanics of each gate, from scopes to signed webhooks, are in the [WHOOP API integration guide](/integrate/whoop-api).\n\n## How it compares and cheaper paths\n\nIf you only ever need WHOOP data, calling the API directly is the low-fee path: you pay in integration effort and the membership dependency, not per request. Where it gets limiting is breadth: supporting many wearables means several first-party integrations or a cross-device aggregator with its own fees.\n\n- If the membership requirement or the tier ladder pushes you to look elsewhere, compare the [WHOOP API alternatives](/alternatives/whoop-api-alternatives).\n- Oura has a similar model: free to call, with a paid membership on the user's side. See [Oura API pricing](/pricing/oura-api-pricing) for the closest comparison.\n- For a wearable API whose terms say it is free of charge for now, see [Polar API pricing](/pricing/polar-api-pricing).\n- For the broader \"is any of this free\" picture, see [free fitness APIs](/fitness-apis/free-fitness-apis) and the [wider fitness API cost breakdown](/pricing/how-much-does-a-fitness-api-cost).\n\n## Honest close\n\nWHOOP's API is free to call under terms that took effect on October 6, 2026, but you need a membership to build, your users need one to have data, and your app's reach grows only as fast as WHOOP's tier reviews allow. The membership price is not on the developer site; confirm it on WHOOP's own pages before you budget.",
    "faqs": [
      {
        "q": "Is the WHOOP API free?",
        "a": "Free to call. WHOOP's API Terms of Use, effective October 6, 2026, say access to and use of the APIs is currently provided at no charge and that WHOOP will give prior notice if it starts charging. It is not free to use in practice, because you need a WHOOP membership to develop an app and your users need WHOOP accounts for their data to exist."
      },
      {
        "q": "What does the WHOOP member tier system mean for cost?",
        "a": "It caps growth rather than adding a bill. WHOOP's app approval page lists Sandbox at 10 members, then Build at 100, Growth at 1,000, Scale at 5,000 and Production unlimited. You request each tier from the Developer Dashboard, and from Build onward you need half of your current limit connected first, so plan review time into a launch."
      },
      {
        "q": "Do I need a WHOOP membership to use the API?",
        "a": "Yes. WHOOP's developer overview says you must have a WHOOP membership to develop an app on the Developer Platform, and your WHOOP account is also your developer login. The developer site also advertises a one-month free trial that includes a Peak membership and 5.0 hardware."
      },
      {
        "q": "How much is a WHOOP membership?",
        "a": "WHOOP's developer site does not publish membership prices, so we do not quote one here. Check WHOOP's own membership pages for your country before you rely on any figure; the developer site's trial offer of one free month is the only price-related statement we could source on October 17, 2026."
      },
      {
        "q": "Can WHOOP charge for heavy API use?",
        "a": "Its terms leave the door open. WHOOP may set limits on requests and on the number of users you serve, and if you want to go beyond them it may decline or attach additional terms or charges. The default rate limit is 100 requests per minute and 10,000 per day per client."
      }
    ],
    "related": [
      {
        "href": "/integrate/whoop-api",
        "label": "Integrate the WHOOP API"
      },
      {
        "href": "/alternatives/whoop-api-alternatives",
        "label": "WHOOP API alternatives"
      },
      {
        "href": "/pricing/oura-api-pricing",
        "label": "Oura API pricing"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "We track how wearable APIs price and gate access, from membership requirements to tier reviews and terms that change, so you know what a WHOOP integration costs before you build it."
    },
    "sources": [
      {
        "url": "https://developer.whoop.com/api-terms-of-use/",
        "checked": "2026-10-17",
        "note": "no charge currently, notice before charging, charges for use beyond limits, AI and caching restrictions"
      },
      {
        "url": "https://developer.whoop.com/docs/developing/overview/",
        "checked": "2026-10-17",
        "note": "membership required to develop"
      },
      {
        "url": "https://developer.whoop.com/docs/developing/app-approval/",
        "checked": "2026-10-17",
        "note": "member tiers and request rules"
      },
      {
        "url": "https://developer.whoop.com/docs/developing/rate-limiting/",
        "checked": "2026-10-17",
        "note": "default rate limits and increases"
      },
      {
        "url": "https://developer.whoop.com/",
        "checked": "2026-10-17",
        "note": "one-month free trial offer"
      }
    ]
  },
  {
    "slug": "health-data-aggregator-pricing",
    "primaryQuery": "health data aggregator api pricing",
    "h1": "Health data aggregator API pricing: what Terra, Junction, Rook, Spike and four more charge",
    "metaTitle": "Health Data Aggregator API Pricing Compared (2026)",
    "metaDescription": "Published prices for Terra, Junction, Rook, Spike, Sahha, Thryve, Validic and Open Wearables as of October 2026, and what each counts as a billable user.",
    "updated": "2026-10-17",
    "answer": "As of October 17, 2026, eight health-data aggregators publish an entry price on their own pages: Validic's Inform developer tier and the open-source Open Wearables are free, Junction's Launch plan is a flat $300 a month for up to 500 connected users, Sahha's Starter is $299 a month billed annually with 1,000 users, Terra starts at $399 a month billed annually and Rook at $399 a month for 750 active users, Spike's Sandbox starts from $450 a month, and Thryve's Start Up starts at 499 euros a month for 500 users. The units differ: Terra bills credits per connected data source and per event past an allowance, Rook bills active users, Sahha and Thryve charge per user above an included number, and every vendor moves you to a custom contract at scale. LexisNexis Human API and Metriport publish no prices.",
    "body": "## What each aggregator publishes\n\nUntil this revision, this page said aggregator prices were mostly not public. That is no longer true: when we read the vendors' pricing pages on October 17, 2026, eight of them showed an entry price.\n\n| Vendor | Entry plan and list price | What it includes | How the bill grows |\n|---|---|---|---|\n| Terra | Quick Start: $399 a month billed annually, or $499 billed monthly | 100,000 credits a month, all integrations and data types | 200 credits per connected data source per month; events past 400 per source cost 0.5 credits; extra credits from $0.005, $0.003 past 1,000,000 |\n| Junction | Launch: a flat $300 a month, billed monthly | 1 to 500 connected users, 300+ device integrations, the Link widget | Enterprise (custom, billed annually) for unlimited users, lab testing and a signed BAA |\n| Rook | Core: $399 a month | Up to 750 active users, all Wearable API integrations | Core+ $999 (5,000 users), Business $1,999 (15,000), Enterprise custom; past a plan's limit, \"billing adjusts based on usage\" |\n| Spike | Sandbox: \"Starts from $450 /month\" | 40+ providers and 500+ devices, a dedicated implementation engineer | Enterprise is custom; scaling is not itemized |\n| Sahha | Starter: $299 a month billed annually | 1,000 users, every product | $0.40 per extra user; Pro at $1,499 a month billed annually includes 10,000 users, then $0.20 each |\n| Thryve | Start Up: from 499 euros a month | 500 users, one app connection | 0.50 euros per extra user; Scale Up from 1,000 euros a month for startups under ten years old (up to 5,000 users, then 999 euros per 10,000) |\n| Validic | Inform Developer: free | 5 users, 5 cloud integrations, 90-day retention | Enterprise is negotiated; a Business plan is listed as coming soon |\n| Open Wearables | Core: free | MIT-licensed software you host; health scores and other modules are add-ons, and a one-time Deployment service starts \"From $4,800\" (November 18, 2026) | Enterprise is a custom-priced license, not a per-user price |\n\nTwo more vendors that show up in aggregator shortlists publish no price: LexisNexis Human API offers a contact form, and Metriport asks you to book an intro call before production access. Read every figure as \"list price as of October 17, 2026\", before taxes, add-ons and negotiated discounts.\n\n## What each vendor counts as a user\n\nThe unit matters as much as the rate:\n\n- **Terra** bills \"active authentications\". Its pricing FAQ says \"An active authentication is one connected data source for one end user, and costs 200 Unified API credits per month\", so one person with a watch and a ring is two.\n- **Rook** prices \"based on the plan and the number of active users\".\n- **Sahha** and **Thryve** include a number of users and charge per extra user. Sahha's pricing page has an FAQ titled \"What counts as a user?\" whose answer did not appear in the page text we fetched, so confirm the definition with Sahha.\n- **Junction**'s Launch plan \"covers 1-500 connected users\" at a flat rate.\n\n## Our arithmetic: the same user counts on each price sheet\n\nThese are our own calculations from the list prices above, not vendor quotes. They assume one connected data source per person, annual billing where it is offered, Terra events within the free allowance (Terra says 95% of customers are never charged for events), and no add-ons.\n\n| Connected users | Terra | Rook | Sahha | Thryve | Junction |\n|---|---|---|---|---|---|\n| 1,000 | About $899 a month ($399 plus 100,000 extra credits at $0.005) | $999 on Core+ (Core stops at 750) | $299 on Starter | About 749 euros on Start Up | Enterprise (custom) |\n| 5,000 | About $4,899 a month ($399 plus 900,000 extra credits) | $999 on Core+ | $1,499 on Pro (Starter would be about $1,899) | About 2,749 euros on Start Up, or 1,000 euros on Scale Up if eligible | Enterprise (custom) |\n\nSpike, Validic past its free tier, and every vendor's Enterprise plan need a quote. Open Wearables has no license fee, but the hosting, security and provider registrations are yours. If your users connect more than one source each, Terra's column grows with them while the per-user columns do not.\n\n## Where the BAA and the contract terms sit\n\nFor a HIPAA product the plan that carries the Business Associate Agreement can matter more than the entry price:\n\n- **Terra** lists a \"Signed BAA (data protection agreement)\" on Enterprise.\n- **Junction** puts \"The signed Business Associate Agreement, our SOC 2 Type 2 and ISO 27001 reports, and customer-managed encryption keys\" in Enterprise.\n- **Rook** signs one \"when the customer is a Covered Entity or Business Associate and a BAA applies\", reviewed during contracting, and its \"standard contract term is 12 months, with the flexibility to cancel with 30 days' prior notice\".\n- **Sahha**: \"A BAA is included from Pro.\"\n- **Thryve** says \"Business Associate Agreements and Data Processing Agreements are standard on every plan\".\n- **Validic** offers a BAA \"for Enterprise customers\".\n- **Open Wearables**: \"A BAA comes with Enterprise, where your cloud provider and your scope support it.\"\n\nThis is general information, not legal advice; whether you need a BAA depends on your role under HIPAA, which our [HIPAA compliance guide for fitness apps](/compliance/hipaa-compliance-fitness-app) explains.\n\n## Add-ons and second meters\n\n- Terra prices \"Add-ons such as the Streaming API and Planned Workouts\" separately, and its Health Scores add-on starts from $499 a month on Quick Start.\n- Rook's Business and Enterprise plans include every add-on, Core+ includes three, and Core pays per add-on; its Lab Data API is \"billed by the files processed each month, on every plan\", from $249 a month for up to 300 files.\n- Spike lists its Nutrition Scanner AI as a separate Sandbox plan.\n\n## The catch: what the aggregator fee does not cover\n\n- **Your own provider registrations.** Several providers need your own developer account behind any aggregator; Rook says that \"can take several weeks\". See the credential column in our [aggregator comparison](/fitness-apis/health-data-aggregator-apis).\n- **Retention.** Short retention windows (two weeks on Thryve's Start Up, 30 days on Sahha's Starter) mean you store history yourself.\n- **Your platform costs.** Infrastructure, storage of high-volume history, token and webhook handling and compliance work stay with you. The aggregator removes integration labor, not your platform.\n\n## Why it costs money but can still save you money\n\nFirst-party wearable APIs are mostly [free to call](/pricing/are-fitness-apis-free), so an aggregator is a build-vs-buy trade: one integration and one normalized stream instead of a separate OAuth flow, approval, schema and maintenance burden per provider. In our experience the trade favors going direct when you need one or two providers and favors an aggregator when you need many. The [wider fitness API cost breakdown](/pricing/how-much-does-a-fitness-api-cost) covers the full math.\n\n## Honest close\n\nThe category moved from contact-sales to published price sheets, which makes it possible to budget before a sales call. The sheets are not comparable at a glance, because the vendors bill different units, so run your own user count through each one, and re-open the live pricing pages before you commit: two of the vendors here changed owners in 2026.",
    "faqs": [
      {
        "q": "How do health data aggregators charge for API access?",
        "a": "By connected users or connected sources, in tiers, with a custom contract at the top. As of October 17, 2026, Terra bills credits for each connected data source plus events past a free allowance, Rook prices by plan and active users, Sahha and Thryve include a number of users and charge per extra user, and Junction's Launch plan is flat for up to 500 connected users. You generally pay per connection per month, not per API call."
      },
      {
        "q": "How much does a health data aggregator cost for 1,000 users?",
        "a": "By our arithmetic from the list prices on October 17, 2026, with one data source per person and annual billing: about $899 a month on Terra, $999 on Rook's Core+ plan, $299 on Sahha's Starter, about 749 euros on Thryve's Start Up, and a custom Enterprise quote on Junction, whose Launch plan stops at 500 connected users. Spike's scaling is not published. These are our calculations, not vendor quotes."
      },
      {
        "q": "Which aggregator plans include a HIPAA BAA?",
        "a": "It varies by plan. As of October 17, 2026, Thryve says BAAs are included on all plans, Sahha includes one from its Pro plan, Rook signs one when a BAA applies to the relationship, and Terra, Junction, Validic and Open Wearables list it on their Enterprise plans. Whether you need one depends on your role under HIPAA, so check that first."
      },
      {
        "q": "Is there a free health data aggregator API?",
        "a": "Two free routes exist as of October 17, 2026. Validic's Inform Developer plan is free with no contract or credit card, covering 5 users and 5 cloud integrations, and Open Wearables is MIT-licensed software you can self-host at no license cost, though you register with each provider and run it yourself. Paid aggregators offer sandboxes or trials: Sahha's free trial lasts 30 days, Thryve offers a 14-day trial and Junction's sandbox is free."
      },
      {
        "q": "Does the aggregator fee replace my other costs?",
        "a": "No. It removes integration labor, not your platform costs. You still pay for your own infrastructure, storage of high-volume wearable history, token and webhook handling, and health-data compliance such as HIPAA or GDPR handling, encryption, and BAAs. Budget the aggregator fee as one layer on top of those, not a replacement for them."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/pricing/sahha-api-pricing",
        "label": "Sahha API pricing"
      },
      {
        "href": "/pricing/thryve-api-pricing",
        "label": "Thryve API pricing"
      },
      {
        "href": "/fitness-apis/terra-vs-vital",
        "label": "Terra vs Vital (Junction)"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Get a heads-up when an aggregator changes a plan, a per-user price or the plan its BAA sits on, so your budget isn't the last to hear about it."
    },
    "sources": [
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-10-27",
        "note": "Terra plans, credits, add-ons and Enterprise terms"
      },
      {
        "url": "https://tryterra.co/",
        "checked": "2026-10-17",
        "note": "Terra coverage, data types, destinations, labs, compliance and pricing FAQ"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/pricing",
        "checked": "2026-10-17",
        "note": "Terra credit tiers"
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
        "url": "https://www.spikeapi.com/pricing",
        "checked": "2026-10-17",
        "note": "Spike Sandbox and Enterprise plans"
      },
      {
        "url": "https://www.spikeapi.com/",
        "checked": "2026-10-17",
        "note": "Spike scope, implementation engineer and customers"
      },
      {
        "url": "https://sahha.ai/",
        "checked": "2026-10-17",
        "note": "Sahha coverage, pricing FAQ and compliance"
      },
      {
        "url": "https://sahha.ai/pricing/",
        "checked": "2026-10-27",
        "note": "Sahha plans"
      },
      {
        "url": "https://www.thryve.health/pricing",
        "checked": "2026-10-17",
        "note": "Thryve plans, storage and hosting"
      },
      {
        "url": "https://validic.com/blog/Validic-Inform-Is-Now-Free/",
        "checked": "2026-10-17",
        "note": "Validic Inform free tier"
      },
      {
        "url": "https://validic.com/inform-signup/",
        "checked": "2026-10-17",
        "note": "Validic Inform plans"
      },
      {
        "url": "https://openwearables.io/pricing",
        "checked": "2026-10-27",
        "note": "Open Wearables license and Enterprise"
      },
      {
        "url": "https://risk.lexisnexis.com/products/humanapi",
        "checked": "2026-10-17",
        "note": "LexisNexis Human API"
      },
      {
        "url": "https://docs.metriport.com/medical-api/getting-started/quickstart",
        "checked": "2026-10-17",
        "note": "Metriport Medical API access"
      },
      {
        "url": "https://www.thryve.health/certifications-compliance",
        "checked": "2026-10-27",
        "note": "Thryve certifications and BAA"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-10-17",
        "note": "Rook data sources and own developer accounts"
      },
      {
        "url": "https://validic.com/news/chartspan/",
        "checked": "2026-10-17",
        "note": "ChartSpan acquisition of Validic"
      },
      {
        "url": "https://www.spikeapi.com/integrations",
        "checked": "2026-10-17",
        "note": "Spike integrations and acquisition banner"
      },
      {
        "url": "https://openwearables.io/docs",
        "checked": "2026-10-17",
        "note": "Open Wearables docs"
      },
      {
        "url": "https://openwearables.io/docs/providers/supported",
        "checked": "2026-10-17",
        "note": "Open Wearables provider setup"
      }
    ]
  },
  {
    "slug": "nutrition-api-pricing",
    "primaryQuery": "nutrition api pricing",
    "h1": "What does a nutrition API cost?",
    "metaTitle": "Nutrition API Pricing: Free vs Paid (2026)",
    "metaDescription": "What nutrition APIs cost: Nutritionix, Edamam, and Spoonacular are paid; USDA and Open Food Facts are free. Compare the models. Verify current pricing.",
    "updated": "2026-11-05",
    "answer": "It depends which kind you pick. As of November 5, 2026, Nutritionix's published API plans run $499, $999 and from $1,850 a month, billed annually; Edamam's Food Database API starts at $14 a month and its Nutrition Analysis API at $29; and Spoonacular has a free plan of 50 points a day, then paid plans from $29 a month. Two options cost nothing to call: USDA FoodData Central, public domain under CC0 with a free data.gov key, and Open Food Facts, open data under the ODbL with no key needed to read. The cost that bites is often the usage terms, not the price: Edamam allows only end-user-driven requests, and Open Food Facts requires attribution and share-alike.",
    "body": "We read every vendor's own pricing, terms and documentation pages on November 5, 2026; every number below is from those pages, and each one can change without notice. The headline correction from earlier versions of this page: Nutritionix's tier prices are published on its own API page, so they are no longer \"not confirmable\". The full plan-by-plan breakdown is on [Nutritionix API pricing](/pricing/nutritionix-api-pricing).\n\n## The free/open vs paid split\n\nThe cleanest way to think about nutrition data pricing is to separate the two worlds first, then look at the model inside each. A vendor's free plan or trial is not the same thing as a free/open dataset: free plans are limited and lead into paid tiers, and the vendor can withdraw them, while open datasets are licensed to be free but shift work and obligations onto you.\n\n| Option | Model | What the vendor's own pages say (read November 5, 2026) |\n|---|---|---|\n| USDA FoodData Central | **Free**, public domain (CC0 1.0) | A free data.gov API key on every request. Default limit of 1,000 requests per hour per IP address; going over blocks the key for an hour. Covers Foundation Foods, SR Legacy, FNDDS and the USDA Global Branded Foods Database. |\n| Open Food Facts | **Free**, open data (ODbL) | No authentication to read beyond a custom User-Agent. 15 product reads and 10 searches per minute per IP. Attribution and share-alike obligations apply. |\n| Nutritionix | Paid, billed annually | Business Trial free (up to 2 monthly active users); Starter $499 a month (up to 200); MVP $999 (up to 1,000); Unicorn from $1,850 (customizable). No public free-access tier; upgrades start with a scheduled call. |\n| Edamam | Paid, prepaid month to month, priced per API | Food Database API from $14 a month (30-day trial), Nutrition Analysis API from $29 (10-day trial), Meal Planner API with a free Developer plan. Only human, end-user-driven requests are allowed. |\n| Spoonacular | Freemium **daily points** | Free: 50 points a day, then no more calls. Cook $29 a month (1,500 points a day), Culinarian $79 (4,500), Chef $149 (10,000), Enterprise from $300. Paid plans bill overage per point. |\n\nThe line that matters most: \"free plan of a paid API\" and \"free/open dataset\" are different in both licensing and longevity. Do not conflate them when you budget.\n\n## How the paid models actually work\n\nEach of the three commercial vendors prices differently, so the model matters more than any single number.\n\n- **Nutritionix** publishes four plans on its API page: a free Business Trial and three paid tiers at \"$ 499 /Month\", \"$ 999 /Month\" and \"starting at $ 1850 /Month\", sized by monthly active users (up to 2, 200 and 1,000, then customizable). Nutritionix says \"API plans are billed annually\", so the entry paid tier is a $5,988 annual commitment by our arithmetic. Attribution is required on every plan except Unicorn, where it is a removable option. Its developer portal says that \"due to increased misuse of free trial accounts, we are no longer able to maintain a public free-access tier\", and offers a limited trial through sales instead; the API page says \"we no longer offer non-commercial free trials\". Freemium apps, hardware products and apps over 100K monthly active users are told to ask for a custom plan.\n- **Edamam** sells each API separately, all prepaid and month to month. The Food Database API runs Enterprise Basic Vision at $14 a month (30-day trial, 100,000 calls a month), Enterprise Core at $69 (750,000 calls), Enterprise Plus at $299 (5,000,000 calls) and a custom Enterprise Unlimited. The Nutrition Analysis API runs Enterprise Basic Multilingual at $29 a month (10-day trial, 2,500 recipes a month), Enterprise Core Multilingual at $299 (50,000 recipes) and a custom Enterprise Unlimited. Only the Meal Planner API has a free plan: Developer, at 10,000 meal-plan calls a month. Earlier versions of this page said Edamam starts with a free Developer tier generally; on November 5, 2026 that was true of the Meal Planner API only.\n- **Spoonacular** runs a points system. Its FAQ says every call costs \"usually 1 point per request plus 0.01 points per result, with exceptions\", against a daily quota that resets at midnight UTC. On the free plan, \"when daily quota is used up, the API responds with error code 402 until quota resets\", and subscribing directly needs no credit card. Paid plans keep working past the quota at a per-point price: $0.005 on Cook, $0.004 on Culinarian, $0.002 on Chef. All plans are month to month. Spoonacular is also sold through RapidAPI, whose free plan needs a credit card because overage charges apply there.\n\n## The catch: what to budget for\n\nThe trap in nutrition pricing is assuming the free options are cost-free and the paid tiers are simple. Neither is quite true.\n\n- **Free does not mean effort-free.** USDA FoodData Central and Open Food Facts cost nothing to call, but you integrate, normalize and maintain everything yourself, inside rate limits sized for exploration rather than heavy client traffic (1,000 requests an hour per IP for USDA; 15 product reads a minute per IP for Open Food Facts). USDA says to contact FoodData Central if you need a higher rate.\n- **Licensing is a real cost.** Open Food Facts is under the ODbL: you must attribute any public use, and if you publicly use an adapted version of the database you must offer it under the ODbL too. Edamam's pricing pages say \"All plans allow only human, end user driven requests\" and prohibit automated requests made to collect, scrape or save its data; its data may be cached only where a plan says so, and then only the four basic macronutrients. Spoonacular lets you cache user-requested data for at most an hour. These constraints can matter more than the monthly fee.\n- **Annual billing changes the math.** Nutritionix's per-month prices are billed annually, while Edamam and Spoonacular bill month to month. Compare a year's commitment against a year's commitment.\n- **Free plans can disappear.** Nutritionix withdrew its public free-access tier, citing misuse of free trial accounts. A free plan is a business decision the vendor can reverse; an open dataset's license is far more durable. Weigh longevity, not just today's price.\n\n## Cheaper paths and how to compare\n\nIf cost is the deciding factor, start with the two genuinely free datasets and only move to a paid vendor when you need what they lack: natural-language food logging, recipe analysis, meal planning, or curated restaurant data.\n\n- For the full landscape of what each vendor offers (not just price), see the [nutrition APIs roundup](/fitness-apis/nutrition-apis).\n- For Nutritionix's plan table, monthly active user limits and what each tier includes, see [Nutritionix API pricing](/pricing/nutritionix-api-pricing).\n- If Nutritionix's annual commitment or missing free tier is pushing you to look elsewhere, compare the [Nutritionix alternatives](/alternatives/nutritionix-alternatives).\n- Ready to wire one up? See the [Nutritionix API integration guide](/integrate/nutritionix-api).\n- For the broader \"is any of this free\" picture across fitness data, see [free fitness APIs](/fitness-apis/free-fitness-apis) and the [wider fitness API cost breakdown](/pricing/how-much-does-a-fitness-api-cost).\n\n## Honest close\n\nEvery price and limit above was read on the vendor's own page on November 5, 2026, and nutrition API pricing changes often: Edamam's free tiers and Nutritionix's free access have both narrowed since this page was first written. Re-open each vendor's pricing and terms pages, and read the license on the free datasets, before you build or budget against them.",
    "faqs": [
      {
        "q": "Is there a free nutrition API?",
        "a": "Yes. USDA FoodData Central is free and public domain (CC0) with a free data.gov API key, limited by default to 1,000 requests per hour per IP address, and Open Food Facts is free open data (ODbL) that needs no authentication to read beyond a custom User-Agent. Both cost nothing to call, but you integrate and maintain everything, and Open Food Facts carries attribution and share-alike obligations. These are different from a paid API's free plan, such as Spoonacular's 50 points a day, which is limited and can be withdrawn. Figures as read November 5, 2026."
      },
      {
        "q": "How much does Nutritionix cost?",
        "a": "As of November 5, 2026, Nutritionix's API page lists a free Business Trial for up to 2 monthly active users, then Starter at $499 a month (up to 200), MVP at $999 (up to 1,000) and Unicorn from $1,850 (customizable), and says API plans are billed annually. It no longer keeps a public free-access tier, and upgrades start with a scheduled call. Freemium apps, hardware products and apps over 100K monthly active users are directed to a custom plan."
      },
      {
        "q": "How does Spoonacular pricing work?",
        "a": "Spoonacular sells daily points. As of November 5, 2026, the free plan gives 50 points a day and then stops, returning HTTP 402 until the quota resets at midnight UTC; Cook costs $29 a month for 1,500 points a day, Culinarian $79 for 4,500 and Chef $149 for 10,000, with overage billed per point on paid plans, and Enterprise starts at $300. Spoonacular says a call usually costs 1 point plus 0.01 points per result, with exceptions."
      },
      {
        "q": "Is a free tier the same as a free dataset?",
        "a": "No, and conflating them is a common budgeting mistake. A paid API's free plan (Spoonacular's free plan, Edamam's Meal Planner Developer plan, Nutritionix's former public free tier) is limited, funnels you toward paid tiers, and can be reduced or removed at the vendor's discretion, as Nutritionix did. A free/open dataset (USDA FoodData Central, Open Food Facts) is licensed to be free and is far more durable, though it shifts integration work and license obligations onto you."
      },
      {
        "q": "What is the biggest hidden cost of a nutrition API?",
        "a": "Usually the usage terms, not the monthly fee. Open Food Facts is ODbL, with attribution and share-alike duties; Edamam allows only human, end-user-driven requests and limits caching to four macronutrients on plans that allow it; Spoonacular allows caching for at most an hour; Nutritionix bills annually. On the free datasets, the hidden cost is integration, normalization and rate limits. Model these against your real request volume and re-read each vendor's terms."
      }
    ],
    "related": [
      {
        "href": "/pricing/nutritionix-api-pricing",
        "label": "Nutritionix API pricing"
      },
      {
        "href": "/fitness-apis/nutrition-apis",
        "label": "Best nutrition APIs"
      },
      {
        "href": "/alternatives/nutritionix-alternatives",
        "label": "Nutritionix alternatives"
      },
      {
        "href": "/integrate/nutritionix-api",
        "label": "Integrate the Nutritionix API"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Get a heads-up when nutrition and fitness APIs change their pricing, free tiers, or usage terms before it hits your budget."
    },
    "sources": [
      {
        "url": "https://www.nutritionix.com/api",
        "checked": "2026-11-05",
        "note": "Nutritionix plan table, monthly active user limits, annual billing, attribution, custom plans and no non-commercial trials."
      },
      {
        "url": "https://developer.nutritionix.com/",
        "checked": "2026-11-05",
        "note": "Nutritionix withdrew its public free-access tier; limited trial through sales."
      },
      {
        "url": "https://fdc.nal.usda.gov/api-guide",
        "checked": "2026-11-05",
        "note": "FoodData Central API key, rate limits, datasets and CC0 licensing."
      },
      {
        "url": "https://fdc.nal.usda.gov/",
        "checked": "2026-11-05",
        "note": "FoodData Central public-domain licensing."
      },
      {
        "url": "https://world.openfoodfacts.org/data",
        "checked": "2026-11-05",
        "note": "Open Food Facts licenses and the attribution and share-alike summary."
      },
      {
        "url": "https://openfoodfacts.github.io/openfoodfacts-server/api/",
        "checked": "2026-11-05",
        "note": "Open Food Facts read authentication and rate limits."
      },
      {
        "url": "https://developer.edamam.com/food-database-api",
        "checked": "2026-11-05",
        "note": "Edamam Food Database API plans, call limits, caching and end-user-request terms."
      },
      {
        "url": "https://developer.edamam.com/edamam-nutrition-api",
        "checked": "2026-11-05",
        "note": "Edamam Nutrition Analysis API plans and limits."
      },
      {
        "url": "https://developer.edamam.com/meal-planner-api",
        "checked": "2026-11-05",
        "note": "Edamam Meal Planner API plans, including the free Developer plan."
      },
      {
        "url": "https://spoonacular.com/food-api/pricing",
        "checked": "2026-11-05",
        "note": "Spoonacular plans, daily points, overage, points per call, HTTP 402, caching and RapidAPI."
      }
    ]
  },
  {
    "slug": "exercise-database-api-pricing",
    "primaryQuery": "exercise database api pricing",
    "h1": "Exercise Database API Pricing: What Does It Cost?",
    "metaTitle": "Exercise Database API Pricing: Free Tiers vs Paid Plans",
    "metaDescription": "ExerciseDB free to start (1,500 GIFs, no key). API Ninjas $39-$59/mo, Your Move $19-$349/mo with HD video, wger and free-exercise-db $0.",
    "updated": "2026-10-22",
    "answer": "As of October 22, 2026 you can start on exercise data for $0: AscendAPI, the company formerly branded ExerciseDB, serves 1,500 exercises with GIFs free and without an API key, and its ExerciseDB V2 has a free Basic plan on RapidAPI with 2,000 requests a month, 200 exercises and watermarked video, though AscendAPI's paid prices sit on RapidAPI pages we could not read. API Ninjas' free plan is for evaluation only, so commercial use starts at its Developer plan, listed at $59 a month or $39 a month billed yearly, and storing its data needs the Business plan at $149 or $99. Your Move (ymove.app) publishes prices from $19 a month after a 7-day trial, with no free tier, and as of November 30, 2026 its API Terms allow commercial use on every paid plan for the apps and sites you register. wger and free-exercise-db cost nothing for the data, but you host them, and wger's code is AGPL.",
    "body": "Searching for ExerciseDB itself? The [ExerciseDB API integration guide](/integrate/exercisedb-api) covers subscribing and querying it through RapidAPI; this page compares what each exercise database costs.\n\n## What each option costs\n\nRead the market as two kinds of deal: renting a hosted API, or taking an open dataset and serving it yourself. Everything in this table was read from the provider's own pages or repository on October 22, 2026, apart from the Your Move row.\n\n| Option | Free entry point | Paid | License or terms | Media |\n|---|---|---|---|---|\n| ExerciseDB V1 (AscendAPI) | 1,500 exercises, no key, no sign-up, at `oss.exercisedb.dev` | Paid V1 tier on RapidAPI; price not read | Terms of use not readable from our environment | GIFs: 180p free, 360p to 1080p paid |\n| ExerciseDB V2 (AscendAPI) | Basic plan on RapidAPI: 2,000 requests a month, 200 exercises, no credit card | Paid plans on RapidAPI, watermark-free; prices not read | Same | MP4 video and images; free-tier media watermarked |\n| ExerciseDB listing by justin-WFnsXH_t6 (RapidAPI) | Could not read: the listing renders only its title | Could not read | Could not read | Animated GIFs (our July review) |\n| API Ninjas Exercises | Free plan: 3,000 calls a month, 100 an hour, evaluation and demo only | Developer $59 a month ($39 billed yearly); Business $149 ($99); Professional $299 ($199) | Free plan: no commercial use, no storing data, attribution required | Still images, premium plans only |\n| wger | Free, open source; you host it, or read the public instance at wger.de | None | Code AGPL-3.0-or-later; exercise data Creative Commons per entry | Still images; video supported in its code |\n| free-exercise-db | Free; 876 exercises as JSON on GitHub | None | The Unlicense (public domain) | 1,746 JPEG images |\n| Your Move Exercise API (ymove.app) | 7-day trial on every plan; no free tier (a demo key is capped at 10 exercises) | Starter $19, Pro $29, Scale $79, Growth $149, Enterprise $349 a month; yearly costs 9 times the monthly price | Commercial use on every paid plan, per registered app and site; videos licensed while subscribed; no resale; self-hosting a separate license | HD video per exercise as MP4 and HLS; Starter watermarked |\n\nThe Your Move row was read on November 11, 2026, from Your Move's pricing, signup, docs and terms pages, and its prices and terms were re-read on November 30, 2026; the rest of the table dates from October 22, 2026.\n\nThe split that matters: a hosted API hands you search, media hosting and updates and bills you for calls or plans, while an open dataset costs nothing and moves the hosting, search and maintenance onto you.\n\n## ExerciseDB plans, free tier and rate limits\n\n\"ExerciseDB\" now means AscendAPI for most purposes. The exercisedb.dev home page reads \"Previously ExerciseDB\" above the AscendAPI name, and AscendAPI's documentation names the `ExerciseDB/exercisedb-api` repository as its GitHub. Its documentation, read on October 22, 2026, describes two exercise products.\n\n- **ExerciseDB V1, free and keyless.** \"1,500 exercises with 180p GIFs. No authentication required, just call the hosted API directly\", at `oss.exercisedb.dev/api/v1/exercises`. The endpoint itself reported a total of 1,500 when we called it through our snapshot runner. AscendAPI describes the full V1 dataset as \"over 2,000\" exercises, and a paid V1 tier on RapidAPI adds 360p to 1080p images and GIFs, difficulty levels and exercise types.\n- **ExerciseDB V2, free Basic plan.** AscendAPI's quickstart says the Basic plan is \"completely free\": 2,000 requests a month, 200 exercises in the library, exercise images and videos, and no credit card. Its V2 docs say both tiers run through RapidAPI and \"The only difference is that free tier media is watermarked\"; the paid tier \"serves clean, watermark-free assets\". AscendAPI's own figures for the full V2 catalog are 11,000+ exercises, 15,000+ videos and 20,000+ images, vendor numbers we have not counted.\n- **Rate limits.** AscendAPI's rate-limiting guide says \"All free plans include a limit of 1,000 requests per hour per API key\", that \"Paid plans have no strict rate limit\", and that media served through its CDN \"is generally unlimited\". The V2 Basic plan's 2,000-request monthly cap is the tighter limit in practice.\n- **What we could not read.** AscendAPI's paid prices are on its RapidAPI listings, which render nothing without a browser, and its terms of use sit behind a short link that answered our snapshot runner with a bot check. So we cannot tell you a paid price, or whether the free tiers allow commercial use. Ask AscendAPI before you ship on a free tier.\n- **Still nothing to self-host.** When we cloned [the exercisedb-api repository](https://github.com/ExerciseDB/exercisedb-api) on October 22, 2026 it held a README and an AGPL-3.0 LICENSE and no code, in three commits, the last on November 25, 2025.\n\nThe older RapidAPI listing published by justin-WFnsXH_t6 is the one our July review described as a capped free tier, paid tiers and per-request overage. Today its page renders only the word \"ExerciseDB\" to a non-browser client, so we could not re-check those terms or whether it is the same product as AscendAPI's listings.\n\nSo is ExerciseDB free? Yes, to start: V1 free with no key, or V2's Basic plan with watermarked video. Neither free tier comes with readable terms, and a 200-exercise library is a trial, not a catalog. To see which of these APIs actually serve video, read [exercise video APIs compared](/fitness-apis/exercise-video-apis).\n\n## API Ninjas Exercises pricing\n\nAPI Ninjas sells one key across its whole API catalog, so the Exercises API is priced by the account plan. Its pricing page, read on October 22, 2026:\n\n| Plan | Price (monthly, or per month billed yearly) | Calls a month | Commercial use | Caching or storing data |\n|---|---|---|---|---|\n| Free | $0 | 3,000 (and 100 an hour) | No | No |\n| Developer | $59, or $39 yearly | 100,000 | Yes | No |\n| Business | $149, or $99 yearly | 1,000,000 | Yes | Yes |\n| Professional | $299, or $199 yearly | 10,000,000 | Yes | Yes |\n| Enterprise | Custom | Custom | Yes | Yes |\n\nThe pricing page lists the two figures per plan beside a \"Monthly Yearly 34% off\" toggle; we read the lower one as the yearly rate because that is the gap the toggle advertises. The Free plan is \"Evaluation and demo purposes only\" and requires attribution.\n\nThree things in the Exercises reference change what you pay for. `/v1/exercises` \"Returns up to 5 exercises\" per call, and paging further uses an `offset` parameter marked premium. The `images` field, start and finish photos \"in movement order\", is premium only. And `/v1/allexercises`, the full list of names for a muscle group, needs \"Business tier and above, or any annual plan\". If your app keeps a local copy of the catalog, as most exercise apps do, note that the Developer plan does not allow caching or storing data; Business does.\n\n## Your Move Exercise API pricing\n\nYour Move rents its exercise library as a hosted API with filmed HD video, and it publishes its prices. Its pricing page, as of November 30, 2026, lists five plans at these monthly prices, and says \"Every paid plan starts with a 7-day free trial.\" On November 11, 2026 it listed four, with Enterprise at $299 a month, 100,000 minutes and 10 brands. Its product page counts 2,200+ exercises with 2,600+ HD videos, and every plan includes the full library.\n\n| Plan | Price a month | Video minutes a month | Distinct exercises with video (monthly billing) | Videos | Brand licenses | AI form analyses a month |\n|---|---|---|---|---|---|---|\n| Starter | $19 | 10,000 (about 40,000 plays) | 250 | Watermarked | 1 | 10 |\n| Pro | $29 | 25,000 (about 100,000 plays) | 350 | Clean | 1 | 25 |\n| Scale | $79 | 50,000 (about 200,000 plays) | No limit | Clean | 3 | 50 |\n| Growth | $149 | 75,000 (about 300,000 plays) | No limit | Clean | 10 | 100 |\n| Enterprise | $349 | Unlimited (fair use) | No limit | Clean | 25 | 200 |\n\nTwo counters meter a plan, and the pricing page says so: \"They are two different counters.\"\n\n- **Video minutes measure volume.** \"A video minute is counted when your API request returns exercise data that includes video URLs.\" The page puts an average exercise clip at 10 to 15 seconds and a yoga pose at about 30. Past your minutes, its FAQ says \"We never block requests\" and that Your Move gets in touch about a bigger plan, with \"no surprise charges\". The API Terms are firmer: \"We may throttle, degrade, or suspend access that exceeds these limits.\"\n- **The exercise video limit measures variety.** As of November 30, 2026, the FAQ says it \"counts how many different exercises you have pulled with video\", and: \"On monthly billing that is 250 on Starter and 350 on Pro per rolling 30 days; on yearly billing, 500 on Starter and 800 on Pro per rolling 365 days.\" Scale, Growth and Enterprise have no limit. The docs' table, read on November 11, 2026, adds a Demo key at 10 and a Trial at 100. Over the cap, the API \"still returns exercise data but removes the video URLs\" from exercises you have not accessed before; thumbnails and metadata stay. Browsing with `includeVideos=false` counts toward neither counter.\n- **Form analyses.** As of November 30, 2026, each plan includes 10, 25, 50, 100 or 200 a month, Starter to Enterprise, then \"additional analyses are billed at $0.25 each.\" Pro and above also include AI food photo analyses (25, 50, 100 and 200 a month).\n- **Unmetered extras.** \"Food searches, barcode scans and recipe searches are unlimited on every plan.\"\n- **Watermarks.** The pricing page says Starter videos carry \"a small Your Move watermark\" and \"Pro and above get clean, unwatermarked videos\". The docs put it differently: \"Trial and Starter plans receive watermarked videos. Pro and Enterprise plans receive clean, unwatermarked videos.\" So trial videos are watermarked, and the docs do not name Scale.\n- **Trial.** The signup page says \"No charge until your trial ends\", and the API Terms say that if you do not cancel, \"your subscription converts to the paid plan you selected and your payment method is charged automatically.\" The docs for the `POST /upgrade` endpoint, which opens a Stripe checkout, say the opposite for that route: \"Subscriptions start immediately (no trial period).\" Sign up through the website if you want the trial.\n- **Yearly billing.** As of November 30, 2026, the FAQ says \"Yearly billing costs 9 times the monthly price, so you get 3 months free.\" The API Terms say \"yearly plans have no monthly exercise cap\", while the FAQ gives yearly Starter and Pro a limit per rolling 365 days. We could not read the yearly prices themselves: the page shows them behind a toggle.\n\nLicensing is where the plan choice bites. As of November 30, 2026, section 4 of the API Terms says \"Commercial use is allowed on every paid plan, including Starter\", in products and services \"for the Brands registered on your license\". The API Terms say \"Every API subscription includes a Brand License that limits API content use to the Brands you register with us. Each Brand covers one website and one mobile application under the same brand name.\" The pricing FAQ says \"Starter and Pro include 1 brand, Scale 3, Growth 10 and Enterprise 25\", and on Growth and Enterprise \"extra brands are $15 per brand per month\". \"Videos are licensed to you only while your subscription is active\": cancel, and you must delete \"any cached or downloaded Video files from your systems.\" Video URLs are signed, and the docs say \"They will stop working after 48 hours.\" The pricing page adds \"You cannot redistribute, sub-license, or resell the video content\", and training models on the videos or bulk downloading them \"needs a separate data license\". The general Terms and Conditions below the API Terms, still headed \"Last updated August 07, 2025\", now provide Content \"for your personal use, internal business purpose, or commercial use as permitted under the API Terms above only\", and \"If these API Terms and the general terms conflict, these API Terms prevail.\" This is not legal advice.\n\nSelf-hosting is not in any plan: every plan streams through Your Move's API and CDN, Scale, Growth and Enterprise may \"cache videos on the user's device for offline workouts\", and running the files on your own servers is \"a separate self-hosting license\". Separately, Your Move gives away 25 royalty-free HD MP4 clips in its free-videos repository, \"Free for commercial use\" with one limit: \"Do not resell.\"\n\nWhat we could not read: the yearly prices and the price of the self-hosting and data licenses (the page asks you to contact Your Move for both). The license page the pricing FAQ points to now exists: ymove.app/exercise-api/license, \"Last updated 30 November 2026\", calls itself \"the short version of the API Terms of Use\". The address ymove.app/exercise-api/terms still returned 404 on November 30, 2026.\n\n## The catch: AGPL, quotas and hidden costs\n\n- **AGPL copyleft (wger).** wger's application code is AGPL-3.0-or-later. AGPL is a strong copyleft license with a network clause: if you run a modified version as a service, you can be obliged to publish your modifications. For a closed-source product that is an architecture and legal question, not a footnote. The exercisedb-api repository carries the same license file but no code, so you meet ExerciseDB as a hosted API under its terms of use instead. free-exercise-db is public domain and carries no such obligation.\n- **Watermarks and caps on free tiers.** AscendAPI's free V2 media is watermarked and limited to 200 exercises; its free V1 media stops at 180p GIFs. Plan the upgrade before you design the UI around them.\n- **Commercial-use and storage terms.** API Ninjas' free plan excludes commercial use, and its Developer plan excludes storing data. Both are restrictions on what you can ship, separate from the price.\n- **Your own infrastructure.** Self-hosting wger or free-exercise-db still costs servers, bandwidth, uptime and the engineering time to search, fix and update the data.\n- **Counts differ by source.** AscendAPI gives 1,500 for free V1, \"over 2,000\" for V1 and 11,000+ for V2; free-exercise-db's README says 800+ while its file held 876 when we counted. Treat any headline number as version-specific.\n- **Exercise caps, signed URLs and brand licenses (Your Move).** Your Move's monthly Starter and Pro plans cap distinct exercises with video at 250 and 350 in a rolling 30 days, so an app that shows the whole catalog needs Scale, Growth or Enterprise; yearly billing raises the Starter and Pro limits to 500 and 800 per rolling 365 days. Its video URLs are signed and stop working after 48 hours, so you re-fetch them rather than store them. Each brand license covers one website and one mobile app, and videos are licensed only while the subscription is active: cancel, and cached files must be deleted.\n\n## How it compares and cheaper paths\n\nIf you need a hosted API at low volume, AscendAPI's free tiers or API Ninjas' Developer plan get you running cheaply; check the terms before launch. If you want no recurring cost and can host files, the open options are genuinely free, and the deciding factor is the license. If you want filmed HD video and will pay for it, Your Move publishes its prices: its $19 Starter costs less than API Ninjas' $39 yearly rate, but it has no free tier at all, while AscendAPI has two.\n\n- For the full landscape, see the [exercise database APIs comparison](/fitness-apis/exercise-database-apis).\n- Leaving ExerciseDB? See [ExerciseDB alternatives](/alternatives/exercisedb-alternatives).\n- Choosing between paying for ExerciseDB and hosting free-exercise-db? See [ExerciseDB vs free-exercise-db](/compare/exercisedb-vs-free-exercise-db).\n- Already on wger and hitting the AGPL or share-alike terms? See [wger alternatives](/alternatives/wger-alternatives).\n- Ready to wire one up? The [ExerciseDB API integration guide](/integrate/exercisedb-api) walks through it.\n- Ready to wire Your Move up? The [Your Move Exercise API integration guide](/integrate/your-move-exercise-api) walks through it.\n- For the wider picture, see [free fitness APIs](/fitness-apis/free-fitness-apis) and the [overall fitness API cost breakdown](/pricing/how-much-does-a-fitness-api-cost).\n\n## Honest close\n\nExercise-content pricing moves on the paid side and is license-gated on the free side. This page was re-checked against AscendAPI's documentation and home page, API Ninjas' pricing and Exercises pages, and the free-exercise-db, wger and exercisedb-api repositories on October 22, 2026. Your Move's pricing, signup, docs and terms pages, its product page and its free-videos README were read on November 11, 2026, and its pricing, terms and license pages on November 30, 2026. AscendAPI's paid prices and terms of use, and the older RapidAPI listing, could not be read. Re-open the live pages before you budget.",
    "faqs": [
      {
        "q": "Is there a free exercise database API?",
        "a": "Yes, several, as of October 22, 2026. AscendAPI, formerly ExerciseDB, serves its V1 dataset free at oss.exercisedb.dev: 1,500 exercises with 180p GIFs, no sign-up and no API key. Its ExerciseDB V2 has a free Basic plan on RapidAPI with 2,000 requests a month, 200 exercises and watermarked images and video. wger (AGPL, self-hosted) and free-exercise-db (public domain) are free for the software and data, though you pay for your own hosting. API Ninjas' free plan is for evaluation only. Your Move has no free tier: it sells a 7-day trial on every paid plan, and separately gives away 25 royalty-free HD MP4 clips that are free for commercial use but may not be resold (read November 11, 2026)."
      },
      {
        "q": "How much does ExerciseDB cost?",
        "a": "It is free to start. AscendAPI, the company now behind exercisedb.dev, offers ExerciseDB V1 free with no key (1,500 exercises, 180p GIFs) and a free ExerciseDB V2 Basic plan on RapidAPI (2,000 requests a month, 200 exercises, watermarked media). Paid plans add the full catalogs, higher-resolution and watermark-free media, and no strict rate limit, but their prices are on AscendAPI's RapidAPI listings, which we could not read on October 22, 2026, so check them there."
      },
      {
        "q": "What is the AGPL licensing implication for exercise APIs?",
        "a": "wger's software is licensed under the GNU AGPL, a strong copyleft license with a network-use trigger: running a modified version as a network service can obligate you to release your modifications under the same license. For a closed-source commercial product this is a real architectural and legal consideration. free-exercise-db, by contrast, is public domain (Unlicense) with no obligations. Get any AGPL dependency reviewed before you build on it."
      },
      {
        "q": "Can I use these exercise APIs for a commercial product?",
        "a": "It depends on the plan, separately from price. API Ninjas' free plan excludes commercial use and its Developer plan excludes storing data, so a catalog you keep locally needs its Business plan. AscendAPI's terms of use were unreadable from our environment on October 22, 2026, so ask it whether its free tiers allow commercial use. free-exercise-db is public domain with no restrictions, and wger is free to use commercially but carries AGPL obligations if you run modified code. Your Move's API Terms, as of November 30, 2026, allow commercial use on every paid plan, including Starter, for the brands registered on your license, each covering one website and one mobile app, and its videos are licensed only while your subscription is active. This is not legal advice."
      },
      {
        "q": "How much does the API Ninjas Exercises API cost?",
        "a": "API Ninjas prices by account plan. Its pricing page, read October 22, 2026, lists a Free plan for evaluation only (3,000 calls a month, no commercial use), Developer at $59 a month or $39 billed yearly (100,000 calls, commercial use, no data storage), Business at $149 or $99 (1,000,000 calls, storage allowed) and Professional at $299 or $199. Exercise images and paging past the first five results are premium features."
      },
      {
        "q": "How much does the Your Move Exercise API cost?",
        "a": "Your Move's pricing page, as of November 30, 2026, lists Starter at $19 a month (10,000 video minutes, watermarked video, 250 distinct exercises with video in a rolling 30 days on monthly billing), Pro at $29 (25,000 minutes, clean video, 350 exercises), Scale at $79 (50,000 minutes, no exercise cap), Growth at $149 (75,000 minutes, no cap) and Enterprise at $349 (unlimited minutes under fair use, no cap). Every paid plan starts with a 7-day free trial, yearly billing costs 9 times the monthly price and sets the Starter and Pro limits at 500 and 800 exercises per rolling 365 days, and AI form analyses past a plan's allowance cost $0.25 each. There is no permanent free tier."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/exercise-database-apis",
        "label": "Best exercise database APIs"
      },
      {
        "href": "/fitness-apis/exercise-video-apis",
        "label": "Exercise video APIs"
      },
      {
        "href": "/alternatives/exercisedb-alternatives",
        "label": "ExerciseDB alternatives"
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
        "href": "/integrate/exercisedb-api",
        "label": "Integrate ExerciseDB"
      },
      {
        "href": "/integrate/your-move-exercise-api",
        "label": "Integrate the Your Move Exercise API"
      },
      {
        "href": "/apis/your-move",
        "label": "Your Move Exercise API overview"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Exercise API free tiers, watermarks and licenses change quietly - subscribe for plain-English updates when exercise data pricing and terms move."
    },
    "sources": [
      {
        "url": "https://exercisedb.dev/",
        "checked": "2026-10-22",
        "note": "AscendAPI, previously ExerciseDB; free V1 with no sign-up or key (snapshot)"
      },
      {
        "url": "https://docs.ascendapi.com/products/edb-v1/overview",
        "checked": "2026-10-22",
        "note": "V1 free tier, paid media, dataset size (snapshot)"
      },
      {
        "url": "https://oss.exercisedb.dev/api/v1/exercises",
        "checked": "2026-10-22",
        "note": "free V1 endpoint, total 1,500 (snapshot)"
      },
      {
        "url": "https://docs.ascendapi.com/products/edb-v2/overview",
        "checked": "2026-10-22",
        "note": "V2 via RapidAPI, watermarked free media, catalog figures (snapshot)"
      },
      {
        "url": "https://docs.ascendapi.com/quickstart/overview",
        "checked": "2026-10-22",
        "note": "free Basic plan contents (snapshot)"
      },
      {
        "url": "https://docs.ascendapi.com/guides/ratelimiting",
        "checked": "2026-10-22",
        "note": "free and paid rate limits (snapshot)"
      },
      {
        "url": "https://docs.ascendapi.com/llms.txt",
        "checked": "2026-10-22",
        "note": "GitHub and RapidAPI links (snapshot)"
      },
      {
        "url": "https://api-ninjas.com/pricing",
        "checked": "2026-10-22",
        "note": "plans, prices, call quotas, commercial use and storage (snapshot)"
      },
      {
        "url": "https://api-ninjas.com/api/exercises",
        "checked": "2026-10-22",
        "note": "five results per call, premium offset and images, allexercises gating (snapshot)"
      },
      {
        "url": "https://github.com/ExerciseDB/exercisedb-api",
        "checked": "2026-10-22",
        "note": "README and AGPL LICENSE only, no code (git clone)"
      },
      {
        "url": "https://github.com/yuhonas/free-exercise-db",
        "checked": "2026-10-22",
        "note": "Unlicense; 876 exercises and 1,746 JPEGs counted in dist/exercises.json"
      },
      {
        "url": "https://github.com/wger-project/wger",
        "checked": "2026-10-22",
        "note": "AGPL code, per-entry Creative Commons data"
      },
      {
        "url": "https://ymove.app/exercise-api/pricing",
        "checked": "2026-11-30",
        "note": "plans, prices, video minutes, exercise video limit, watermark, brand licenses, form analyses, trial, yearly billing, resale and self-hosting terms"
      },
      {
        "url": "https://ymove.app/exercise-api/signup",
        "checked": "2026-11-11",
        "note": "7-day trial, no charge until it ends, auto-conversion"
      },
      {
        "url": "https://ymove.app/exercise-api/docs",
        "checked": "2026-11-11",
        "note": "usage limits, monthly exercise limits table, 48-hour signed video URLs, watermarking, no trial via POST /upgrade"
      },
      {
        "url": "https://ymove.app/terms-and-conditions",
        "checked": "2026-11-30",
        "note": "API Terms: brand license, commercial use, usage limits, active-subscription rule, trial and billing, acceptable use; general terms dated August 07, 2025"
      },
      {
        "url": "https://ymove.app/exercise-api/license",
        "checked": "2026-11-30",
        "note": "license page, last updated 30 November 2026: the short version of the API Terms"
      },
      {
        "url": "https://ymove.app/exercise-api",
        "checked": "2026-11-30",
        "note": "2,200+ exercises with 2,600+ HD videos over HLS streaming"
      },
      {
        "url": "https://raw.githubusercontent.com/ymove-app/exercise-api/main/free-videos/README.md",
        "checked": "2026-11-30",
        "note": "25 royalty-free HD MP4 clips, free for commercial use, do not resell"
      }
    ]
  },
  {
    "slug": "are-fitness-apis-free",
    "primaryQuery": "are fitness apis free",
    "h1": "Are Fitness APIs Free? An Honest Overview",
    "metaTitle": "Are Fitness APIs Free? Honest 2026 Breakdown",
    "metaDescription": "Many fitness APIs are free to call - Fitbit, Oura, WHOOP - but aggregators are paid and content APIs are mixed. The honest 2026 breakdown by category.",
    "updated": "2026-07-23",
    "answer": "Many fitness APIs are free to call - most first-party wearable APIs (Fitbit, Oura, WHOOP, Garmin, Strava) document no per-request fee, and a few nutrition and exercise datasets are genuinely free and open. But 'free to call' is not 'free to use': aggregators are paid per connected user, Garmin publishes no price for its Starter Access and tailors Enterprise terms, Strava requires a Strava subscription to create an app, and the biggest costs (user memberships, approval time, your own infrastructure) sit outside the API sticker. Pricing changed in 2026 and varies by country, so verify current pricing on each provider's own page.",
    "body": "## The three kinds of \"free\"\n\nBefore the categories, fix the vocabulary, because it settles most arguments:\n\n- **Free to call** — you register a developer app and hit the API with no per-request fee to the provider. Fitbit, Oura, and WHOOP work this way.\n- **User-side cost** — the data only exists if your end user owns the device and, increasingly, pays a membership (Oura Membership, WHOOP subscription). For you the developer this is $0; for your product it caps who can actually connect.\n- **Your-side cost** — servers, storage of high-volume wearable history, OAuth token refresh, webhook handling, monitoring, and the engineering time to survive approval queues and API migrations. This is real money even when the API sticker says free.\n\nA \"free to call\" API can still be expensive to ship. Keep these three columns separate on every vendor you evaluate.\n\n## Are fitness APIs free? By category\n\nFitness APIs are not one market. They split into four buckets that price completely differently.\n\n| Category | Free to call? | The catch (as of 2026, verify) |\n| --- | --- | --- |\n| First-party wearable APIs (Fitbit, Oura, WHOOP) | Generally yes — no per-call fee | Gated by approval and/or the user's device/membership; not open self-serve |\n| First-party with extra conditions (Strava, Garmin) | Yes — no per-call fee | Strava's getting-started guide calls a Strava subscription a prerequisite for creating an app; Garmin publishes no price for Starter Access, says Enterprise commercial terms are tailored, and marks some features Enterprise-only |\n| Aggregators (Terra, Junction, Rook, Spike) | No — paid | Priced per connected user / per monthly active user (MAU), tiered, enterprise contact-sales |\n| Nutrition / exercise content APIs | Mixed | Freemium/tiered (Nutritionix, Edamam, Spoonacular, ExerciseDB) alongside genuinely free/open options (USDA, Open Food Facts, wger, free-exercise-db) |\n\n### First-party wearable APIs: free to call, but gated\n\nFitbit's Web API has historically been free to call, Oura's API FAQ says the Oura API is free to use for both personal and commercial applications, and WHOOP's API Terms of Use, effective October 6, 2026, say access is currently provided at no charge. What gates them is not a usage bill but approval and membership. Oura limits a new API application to 10 users until Oura approves it; WHOOP requires developers to hold a WHOOP membership to build at all, and a new app starts on a Sandbox tier of 10 members, moving up one tier at a time through WHOOP's review; Fitbit is mid-migration to the Google Health API during 2026, and the successor's pricing model is not clearly public yet — verify. Note the Google Health API is a different product from the paid Google Cloud Healthcare API, so don't read the latter's per-request pricing as the former's.\n\n### Strava and Garmin: free to call, with extra conditions\n\nTwo more providers charge nothing for API access but add conditions of their own, so don't blanket-state that all wearable APIs are free to use. Strava's API Agreement, effective June 1, 2026, says access to its API is currently provided at no charge, but its getting-started guide calls a Strava subscription a prerequisite for creating an app, and its API Policy makes Standard Tier apps subject to subscription requirements for the developer or specified end users. Garmin's program FAQ said, until its October 2026 reorganization, that there were no licensing or maintenance fees for access to the Garmin Connect Developer Program. Read on October 22, 2026, Garmin's pages state no price for Starter Access, say Enterprise options and commercial terms are tailored to business and technical requirements, and mark features such as ping/pull delivery and enhanced beat-to-beat interval as Enterprise-only; get terms in writing.\n\n### Aggregators: genuinely paid\n\nIf you want one integration across many devices instead of building each provider yourself, aggregators like Terra, Junction (formerly Vital), Rook, and Spike are where recurring API spend actually accrues. The model is consistent even where the numbers aren't public: you pay per connected user or per MAU, tiered by user count, often with a credit/event layer and an enterprise \"contact sales\" top tier. Specific per-user dollar rates are rarely listed publicly — verify with the vendor. This is the classic build-vs-buy trade: a real recurring fee in exchange for skipping N separate first-party integrations.\n\n### Nutrition and exercise content: mixed, with real free options\n\nContent APIs are the most varied bucket. The commercial ones are freemium or tiered — Nutritionix, Edamam, and Spoonacular for nutrition; ExerciseDB (now sold by AscendAPI) and API Ninjas for exercises — typically a limited free tier that scales into paid plans by volume or features, with metered overages. But genuinely free and open options exist and are worth naming plainly: USDA FoodData Central (public domain, free API key), Open Food Facts (open, no key, ODbL attribution), wger (AGPL, self-host), and free-exercise-db (public domain, static dataset). These cost $0 for the data but shift integration, hosting, and license-compliance work onto you.\n\n## The catch: what to budget for even when it's free\n\nThe provider's price tag is usually the smallest number. What actually adds up:\n\n- **User membership dependency** — if your product relies on Oura or WHOOP data, your addressable market is only users already paying that provider. Free for you, but it shrinks who can connect.\n- **Approval and time-to-market** — Garmin's application review, Oura's approval for apps past 10 users, and WHOOP's reviewed member tiers cost calendar time, which is a real cost for a roadmap even at $0.\n- **Maintenance and migrations** — APIs deprecate and move. Fitbit's 2026 shift to the Google Health API forces a re-integration; Strava's 2024–2026 changes altered display rules and access economics. Budget engineering time for this every year.\n- **Your infrastructure and storage** — wearable data is continuous and high-volume; storing and re-syncing history is an ongoing bill.\n- **License obligations** — the \"free\" open datasets carry terms: public domain has none, ODbL adds attribution/share-alike, AGPL adds copyleft. These can force architecture or legal work, not just payment.\n- **Compliance** — health data carries privacy and security obligations (consent, deletion, sometimes HIPAA-adjacent scope) regardless of API price.\n\n## Free to license, expensive to integrate\n\nThe license price and the engineering bill often run in opposite directions. When we counted this site's [API directory](/apis) on October 18, 2026, 14 of its 24 products carried a developer cost of free, and five of those were also rated high engineering effort, which is our rough judgment rather than a vendor fact: wger, MediaPipe, MoveNet, Apple Vision body pose and Garmin. That is every product in the directory rated high effort. Money buys you someone else's engineering time, and declining to spend it means spending your own.\n\nThree of the five are pose models, where the cost moves from the invoice to the device: frame handling, thermal limits, battery, and an accuracy question that only real users on real hardware can answer. Of the five, only Garmin states an approval gate, a request it has to approve before you get its Developer Portal, so most of the hardest integrations in the free group are ones you can start this afternoon, which is why teams underestimate them. Our [build versus buy guide for motion tracking](/motion/build-vs-buy-ai-motion-tracking) walks that trade.\n\n## Cheaper paths and how it compares\n\nWhich path is cheapest depends on your shape. Few devices, willing to do approvals, engineering to spare → direct first-party APIs (near-zero API fee, high integration and maintenance cost). Many devices, want one integration and a predictable per-MAU budget → an aggregator (real recurring fee, less maintenance). Most teams end up mixing. If you only need workout or food content rather than a specific person's wearable history, the genuinely free and open options often cover it. For the full roundup of no-cost and open choices, see the [free fitness APIs roundup](/fitness-apis/free-fitness-apis) — this page won't reproduce it. To compare the landscape and decide which provider fits, see the [fitness API hub](/fitness-apis), and for a structured breakdown of what a build actually runs, see [how much a fitness API costs](/pricing/how-much-does-a-fitness-api-cost).\n\n## The honest close\n\nSo, are fitness APIs free? Many are free to call — most first-party wearable APIs charge no per-request fee — and a few nutrition and exercise datasets are genuinely free and open. But Strava requires a Strava subscription to create an app, Garmin publishes no price for Starter Access and tailors Enterprise terms, aggregators are paid by design, and the costs that actually bite (user memberships, approval time, maintenance, your own infrastructure) sit outside the API sticker. Pricing and access rules for this category changed noticeably in 2026 and vary by country, so verify every specific against the provider's live docs — or a sales conversation — before you build a budget on it.",
    "faqs": [
      {
        "q": "Are fitness APIs free?",
        "a": "Many are free to call - most first-party wearable APIs, including Fitbit, Oura, WHOOP, Garmin and Strava, document no per-request fee, and some nutrition and exercise datasets are genuinely free and open. But it is not universal: aggregators like Terra and Junction are paid per connected user. 'Free to call' also is not 'free to use', because your users must own the device and often pay a membership, Strava requires a Strava subscription to create an app, and Garmin's program needs Garmin's approval. As of 2026, verify current pricing per provider."
      },
      {
        "q": "Which fitness APIs are genuinely free and open?",
        "a": "For data you can use at $0, the clearest options are USDA FoodData Central (public domain nutrition data, free API key), Open Food Facts (open food database, no key, with ODbL attribution terms), wger (open-source workout and nutrition API, AGPL, self-host), and free-exercise-db (public-domain exercise dataset). These are truly free but shift integration, hosting, and license-compliance work onto you. Our roundup at /fitness-apis/free-fitness-apis covers them in detail."
      },
      {
        "q": "If the API is free to call, what actually costs money?",
        "a": "The provider's price tag is usually the smallest number. The real costs are your users owning the device or paying a membership (Oura Membership, WHOOP subscription), the calendar time to clear approval (Garmin's application review, Oura's approval past 10 users, WHOOP's member tiers), maintenance as APIs migrate (Fitbit's 2026 move to the Google Health API forces a rebuild), and your own infrastructure - servers, storage of high-volume history, token refresh, and monitoring."
      },
      {
        "q": "Which fitness APIs are not free?",
        "a": "Cross-device aggregators (Terra, Junction formerly Vital, Rook, Spike) are paid by design, typically per connected user or per monthly active user, tiered, with enterprise contact-sales; specific rates are rarely public - verify. Among first-party wearable APIs, Strava charges nothing for API access but attaches a cost: its getting-started guide calls a Strava subscription a prerequisite for creating an app. Garmin publishes no price for Starter Access, and says Enterprise options and commercial terms are tailored to business and technical requirements. Commercial nutrition and exercise content APIs (Nutritionix, Edamam, Spoonacular, ExerciseDB) are freemium or tiered."
      },
      {
        "q": "Is a free tier the same as a free and open API?",
        "a": "No. A freemium free tier is a limited slice of a paid product - it can be capped, curtailed, or removed (Nutritionix reportedly narrowed its open free tier), and it exists to lead into paid plans. A free and open dataset like USDA FoodData Central or free-exercise-db is licensed to be free and used freely, though open licenses (public domain, ODbL, AGPL) carry different obligations. Keep the two distinct when you plan for the long term."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/free-fitness-apis",
        "label": "Free & open-source fitness APIs"
      },
      {
        "href": "/fitness-apis",
        "label": "The fitness & health API landscape"
      },
      {
        "href": "/pricing/how-much-does-a-fitness-api-cost",
        "label": "How much does a fitness API cost?"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Fitness API pricing and access rules shifted across 2026 - subscribe for plain-English updates when a provider changes what is free and what is gated."
    }
  },
  {
    "slug": "how-much-does-a-fitness-api-cost",
    "primaryQuery": "how much does a fitness api cost",
    "h1": "How Much Does a Fitness API Cost?",
    "metaTitle": "How Much Does a Fitness API Cost? (2026)",
    "metaDescription": "Fitness API cost depends on the pricing model - free-to-call, per-MAU aggregator, or freemium - plus hidden infra, maintenance and approval costs.",
    "updated": "2026-07-23",
    "answer": "There is no single fitness API price. Cost is driven by which pricing model you land in - free-to-call first-party APIs, per-MAU or per-connection aggregators, tiered freemium content APIs, or free self-host - and by hidden costs that usually dwarf the sticker. The cost that bites most is rarely the API fee itself: it is your own infrastructure, the maintenance time as providers change their terms, and the approval time before you can ship. Every specific figure in this space is volatile, so verify current pricing on the vendor's own page before you budget.",
    "body": "## The four pricing models you will encounter\n\nAlmost every fitness or health-data API fits one of four cost models. Knowing which one you are in tells you far more about your real budget than any single quoted price.\n\n| Pricing model | Typical examples | How the cost works |\n|---|---|---|\n| Free-to-call, approval-gated first-party | Fitbit, Oura, WHOOP (Strava partly) | No per-request API fee. You \"pay\" in approval time, membership gating, and separate per-provider integration work. Each provider is its own build. |\n| First-party with a subscription or licensing wrinkle | Strava (a Strava subscription to create an app), Garmin (no published price; Enterprise terms tailored) | No per-call fee, but conditions attach. Strava's API Agreement, effective June 1, 2026, says access is currently provided at no charge, while its getting-started guide calls a Strava subscription a prerequisite for creating an app. Garmin publishes no price for Starter Access and says Enterprise options and commercial terms are tailored to business and technical requirements; its FAQ's earlier no-licensing-fee sentence was removed in October 2026. Get Garmin's terms in writing. |\n| Per-MAU / per-connected-user aggregators | Cross-device aggregators | Priced on active or connected users, tiered by user count, often with a credit or event layer. Enterprise tiers are \"contact sales.\" Predictable to model; scales with your user base. |\n| Tiered / freemium content APIs | Nutrition and exercise-database APIs | A free tier hooks you, then paid tiers scale by request volume or feature. Watch for metered per-request overages and daily quota caps. |\n\nThere is also a genuine fifth option: **free and open self-host**. Public datasets and open-source projects (for example USDA FoodData Central, Open Food Facts, wger, and free-exercise-db) cost nothing for the data or software itself. The trade is that you self-host, self-integrate, and take on licensing obligations that range from none (public domain) through attribution and share-alike (ODbL) to copyleft (AGPL). \"$0 for the data\" still means you pay for the infrastructure and the labor. For a fuller picture of what is truly free, see [are fitness APIs free?](/pricing/are-fitness-apis-free) and the roundup of [free fitness APIs](/fitness-apis/free-fitness-apis).\n\n## The hidden costs that usually exceed the API fee\n\nThe quoted price — even when it is $0 — is rarely the biggest number in your budget. These are the cost drivers that tend to dominate a real health-data product.\n\n| Cost driver | What it depends on |\n|---|---|\n| Infrastructure and hosting | Servers, bandwidth, uptime, and scaling — you pay these even with a \"free\" self-hosted API. |\n| Storage and data volume | Wearable data (per-minute heart rate, sleep, workouts) accumulates fast. Storage, egress, and database cost grow with every monthly active user. |\n| Maintenance and breakage | APIs deprecate and migrate. A provider changing terms or endpoints forces a re-integration — budget engineering time for this every year. |\n| Approval and time-to-market | Partner review, data-use agreements, and compliance sign-off cost calendar time even when the dollar cost is zero. |\n| Metered-overage surprises | Per-request overages and points-based quotas can spike unexpectedly at scale; freemium tiers get you started cheap, then cost climbs with growth. |\n| Licensing and compliance | Attribution and share-alike (ODbL), copyleft with a network-use trigger (AGPL), and usage restrictions (end-user-driven only, no scraping) can force architecture or legal work — not just payment. |\n| Per-user membership dependency | If your product relies on a device whose data requires the user to hold a paid membership, your addressable market is only those paying users. That is a market-size cost, not a line item. |\n| Health-data compliance overhead | Consent, deletion, encryption, and privacy obligations (GDPR, and sometimes HIPAA-adjacent scope) add engineering and legal cost regardless of the API's price. |\n\nThe pattern to internalize: a \"free\" API shifts cost onto your side of the ledger, and a paid API buys some of that cost back. Neither is automatically cheaper — it depends on how many providers you need and how much engineering time you have.\n\n## Build vs buy: the framing that decides your budget\n\nThe core budgeting decision in this space is build-vs-buy, and it comes down to one trade-off: an aggregator's **recurring per-user fee** versus the **labor of building and maintaining N separate first-party integrations** yourself.\n\n- **Direct first-party (build).** Low or zero API fee, but every provider is a separate integration with its own OAuth, approval, and quirks — and every provider change is your maintenance burden. This makes sense when you need only a few devices, are willing to go through approvals, and have engineering time to spare.\n- **Aggregator (buy).** A real recurring fee, priced per connected user or per monthly active user, in exchange for one integration that covers many devices and far lower maintenance. This makes sense when you need broad device coverage, want a single integration, and can model a predictable per-MAU budget.\n\nMost teams end up **mixing** — an aggregator for breadth, plus one or two direct integrations where the economics or data depth justify the extra work. To work through this decision in depth, see [fitness API vs build your own](/fitness-apis/fitness-api-vs-build-your-own), and to understand how the recurring-fee side is priced, see [health data aggregator APIs](/fitness-apis/health-data-aggregator-apis).\n\n## Honest close\n\nThere is no headline number for \"a fitness API,\" and anyone who quotes you one is skipping the parts that actually move your budget: infrastructure, maintenance, approval time, and compliance. Pricing and access terms in this space change often — first-party providers have added subscription requirements and forced migrations within a single year. Model the cost *structure* for your situation, then re-open each vendor's live pricing and terms before you commit real money against them.",
    "faqs": [
      {
        "q": "How much does a fitness API cost?",
        "a": "It depends entirely on the pricing model. Many first-party wearable APIs are free to call, cross-device aggregators charge a recurring fee per connected user or per monthly active user, and some nutrition and exercise content APIs are freemium or tiered by request volume. Genuinely free open-source and public-dataset options also exist if you self-host. There is no single headline price, and the biggest cost is usually your own infrastructure and maintenance rather than the API fee. As of 2026, verify current pricing directly with each vendor."
      },
      {
        "q": "What actually drives the cost of a fitness API integration?",
        "a": "Four things dominate: the pricing model of the API itself, your own infrastructure and data-storage costs, the ongoing maintenance labor as providers deprecate or migrate their APIs, and the approval or compliance time before you can ship. Health-data licensing and privacy obligations add further engineering and legal cost. In most real products these hidden costs exceed the quoted API fee - even when that fee is zero."
      },
      {
        "q": "Is it cheaper to build direct integrations or buy an aggregator?",
        "a": "It is a trade-off, not a fixed answer. Building direct first-party integrations means low or zero API fees but separate engineering work per provider and ongoing maintenance as each one changes. Buying an aggregator means a real recurring per-user fee in exchange for one integration covering many devices and much lower maintenance. Few devices plus engineering time favors building; broad device coverage plus a predictable per-user budget favors buying. Most teams mix both."
      },
      {
        "q": "What are the hidden costs of a fitness API?",
        "a": "The ones people forget: infrastructure and hosting, storage of high-volume wearable data that grows with your user base, maintenance when a provider changes or migrates its API, approval and time-to-market for partner review, metered-overage surprises on freemium tiers, and licensing or compliance obligations such as attribution, copyleft, or HIPAA and GDPR handling. These recurring costs usually outweigh the API's sticker price."
      },
      {
        "q": "Are any fitness APIs genuinely free?",
        "a": "Yes, some are free to call with no per-request fee, and a few open-source projects and public datasets are genuinely free to use if you self-host. But free to call is not the same as free to use: you still pay for infrastructure, storage, and maintenance, and open datasets carry licensing obligations ranging from none to copyleft. See the dedicated breakdown of which fitness APIs are actually free before assuming zero cost."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/fitness-api-vs-build-your-own",
        "label": "Fitness API vs build your own"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/pricing/are-fitness-apis-free",
        "label": "Are fitness APIs free?"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Fitness API pricing and access terms change often - subscribe for plain-English updates when providers add fees, migrate APIs, or shift their cost models."
    }
  },
  {
    "slug": "fitness-api-free-tiers-compared",
    "primaryQuery": "fitness api free tier comparison",
    "h1": "Fitness API Free Tiers Compared: What Free Actually Includes",
    "metaTitle": "Fitness API Free Tiers Compared (2026): 14 of 25 Free",
    "metaDescription": "Free means four different things across fitness APIs. Compare the 14 free-to-call items and the 4 free tiers, with the catch on each. Structure, no prices.",
    "updated": "2026-08-12",
    "answer": "Across the 25 items in this site's own State of Fitness APIs 2026 dataset, free means four different things: free to call with no per-request fee (14 items), a free tier that runs out (4 items), free open-source code or models where your engineering time is the bill, and free data whose license obligations constrain what you can ship. Those categories behave completely differently over time, so comparing them as one thing is the mistake that wrecks a budget. Of the 14 free-to-call items only six carry no approval gate and no user-side cost, and none of those six is a live personal-data feed: they are food and exercise databases and pose models. This page carries no dollar figures on purpose: prices are volatile, structures are stable, and the structure is what you design against.",
    "faqs": [
      {
        "q": "What are the four different things vendors mean by free?",
        "a": "Free to call: no per-request fee documented, with the constraint arriving as an approval, a user-side dependency, or a scope restriction. A free tier that runs out: a real entry point into a paid product, which the vendor can narrow or withdraw. Free code or open models: nothing to obtain, but everything they do not do becomes your engineering bill. Free data with license obligations: no money changes hands, but attribution, share-alike, or copyleft terms constrain what you can ship. Only the first two look alike on a pricing page."
      },
      {
        "q": "Which free-to-call fitness APIs carry no approval gate and no user-side cost?",
        "a": "Six of the fourteen free-to-call items in the 2026 dataset have both fields null: USDA FoodData Central, Open Food Facts, wger (self-hosted), MediaPipe Pose Landmarker (BlazePose), TensorFlow MoveNet, and Apple Vision body pose. Note what they have in common — each is a database, open-source software or a model rather than an API returning a named person's health history. Open Food Facts and wger carry license obligations instead, which leaves four with no gate, no user-side cost and no copyleft or share-alike terms. Polar Open AccessLink, the one live data feed with no approval gate, records a user-side condition: each user needs a Polar Flow account and must accept all of Polar's mandatory consents. A null field means not documented on our pages, never proof that no catch exists."
      },
      {
        "q": "Where does each fitness API free tier stop?",
        "a": "In four different places, and only two of them are a request quota. Edamam stops on request provenance, with terms reportedly restricting calls to end-user-driven requests. ExerciseDB's video API stops at a 200-exercise library, 2,000 requests a month and watermarked media, and its keyless API at 180p GIFs, as of October 22, 2026. Nutritionix stops at a Syndigo sales conversation. QuickPose stops above a monthly-active-device threshold. Strava is not on the list: the dataset classes it as free to call, and its limits are on permitted use rather than volume. Verify each against the provider's live terms."
      },
      {
        "q": "Which free-tier fitness APIs restrict commercial use or how you use the data?",
        "a": "Edamam does: it requires attribution on lower plans and reportedly restricts calls to end-user-driven requests while prohibiting scraping or bulk saving, which rules out pre-fetching a catalog. ExerciseDB's terms of use could not be read on October 22, 2026, so whether its free tiers allow commercial use is unverified. Among the free-to-call items, Strava lets you charge for functionality it does not provide, but its API Policy lets you show Strava data only to the athlete who provided it and forbids using it in connection with the development, training, evaluation or operation of any AI application; Open Food Facts allows commercial use under ODbL share-alike, and wger's code is AGPL-3.0 copyleft."
      },
      {
        "q": "Why does this comparison list no dollar figures?",
        "a": "Because the dataset behind it has none by design, and its methodology states why: prices are volatile, structures are stable. A vendor can reprice twice a year without changing the fact that its API sits behind a partner review or that its data only exists for people who already bought hardware. There is a practical reason too — serious tiers in this market are contact-sales, and most figures circulating in third-party posts were stale on publication. Structure is what you design against; price is what you negotiate later."
      }
    ],
    "related": [
      {
        "href": "/pricing/are-fitness-apis-free",
        "label": "Are fitness APIs free?"
      },
      {
        "href": "/fitness-apis/free-fitness-apis",
        "label": "Free & open-source fitness APIs"
      },
      {
        "href": "/cost-planner",
        "label": "Fitness API Cost Planner"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Free tiers are the first thing a vendor tightens. Subscribe and we will tell you when one of these gates, caps, or licenses moves."
    },
    "body": "## Four different things vendors call \"free\"\n\nThe word does four jobs in this market, and a comparison that does not separate them is useless. Every item below is one of these:\n\n1. **Free to call.** No per-request fee documented for the developer. The vendor is not billing you; the constraint arrives as an approval, a user-side dependency, or a scope restriction instead.\n2. **A free tier that runs out.** A real entry point into a paid product, sized so a prototype fits and production does not. Access you borrow, and the vendor can narrow or withdraw it.\n3. **Free code, paid service — or paid nothing, if you run it yourself.** Open-source software and open models cost nothing to obtain, and everything they do not do is your engineering bill. wger and the pose models sit here.\n4. **Free data with license obligations.** No money changes hands, but attribution, share-alike, or copyleft terms constrain what you can ship. The invoice arrives as legal review.\n\nWhether fitness APIs are free at all is a separate question — [are fitness APIs free?](/pricing/are-fitness-apis-free) works through it by category. This page assumes the answer is \"some of them, conditionally,\" and compares those conditions side by side across the whole stack.\n\n## The 14 free-to-call items and what each one costs instead\n\nThese figures come from this site's published survey, [The State of Fitness APIs 2026](/state-of-fitness-apis-2026), and the open dataset behind it: 14 of 25 surveyed items (56%) are free to call. The figure was 12 (48%) until the dataset's revision of October 18, 2026 moved Garmin and Strava into this group, which the [corrections log](/corrections) records. The catch column quotes the dataset's `approvalGate` and `userSideCost` fields verbatim, so you can check every cell against [fitness-apis-2026.json](/datasets/fitness-apis-2026.json).\n\n| Item | Layer | What \"free to call\" does not cover (verbatim from the dataset) |\n|---|---|---|\n| Fitbit Web API (Google) | Wearable direct | Approval gate: \"Developer app registration; access to other users' intraday data is case-by-case (verify).\" User-side cost: \"Each user must own a Fitbit device and account.\" |\n| Garmin Health / Activity API | Wearable direct | Approval gate: \"Garmin Connect Developer Program approval, as Starter or Enterprise Access; Garmin's pages state no review time.\" User-side cost: \"Users sync their own Garmin devices; if you want to offer Garmin wearables, Garmin asks you to contact it through its inquiry form when you request the program.\" |\n| Oura Cloud API | Wearable direct | Approval gate: \"A new API application is limited to 10 users until Oura approves it, with no limit once approved.\" User-side cost: \"Each user needs an Oura Ring and an active Oura Membership; the API returns 403 when a user's subscription has expired.\" |\n| WHOOP Developer Platform | Wearable direct | Approval gate: \"New apps start on a Sandbox tier of 10 members and move up through reviewed tiers of 100, 1,000, 5,000 and unlimited; developers need a WHOOP membership to build.\" User-side cost: \"Users authorize your app with their own WHOOP accounts, so they are WHOOP members already.\" |\n| Strava API | Wearable direct | Approval gate: \"A Strava subscription is a prerequisite for creating an app, which starts in single-player mode; a self-service upgrade raises its athlete capacity to 10, and connecting more than 10 needs Strava's review.\" User-side cost: \"A Strava account whose data your app reads, authorized by the athlete; Standard Tier apps may require specified end users to hold an active Strava subscription.\" |\n| Polar Open AccessLink | Wearable direct | No approval gate documented. User-side cost: \"Each user needs a Polar Flow account and must accept all of Polar's mandatory consents; without them, user endpoints return 403.\" |\n| Apple HealthKit | Platform store | Approval gate: \"App Store review checks that your health usage-description strings match what you actually do.\" No user-side cost |\n| Google Health Connect | Platform store | Approval gate: \"Play Console health-data declaration and review before you can publish.\" No user-side cost |\n| USDA FoodData Central | Nutrition | Both fields null; license is public domain (CC0), so no obligation either |\n| Open Food Facts | Nutrition | Both fields null; the catch is the license: ODbL share-alike can require opening a derived database |\n| wger (self-hosted) | Exercise content | Both fields null; the catch is the license: AGPL-3.0 code, Creative Commons data |\n| MediaPipe Pose Landmarker (BlazePose) | Pose model | Both fields null; Apache-2.0, ungated |\n| TensorFlow MoveNet | Pose model | Both fields null; Apache-2.0, ungated |\n| Apple Vision body pose | Pose model | Both fields null; bundled with the Apple SDK, ungated |\n\nFor Polar's cost terms in Polar's own words, see [Polar's free-for-now API terms](/pricing/polar-api-pricing).\n\nRead down that column and the shape is obvious. The free layer and the gated layer overlap heavily but are not the same set: seven of these fourteen put an approval on your critical path, six put a requirement on your end user first — a device, an account, a membership or a set of consents — and two swap money for license obligations. Only four — USDA and the three pose models — are free in the flat, unqualified sense, and every one of those four is a dataset or a model rather than a live personal-data feed. Not a coincidence: every item here that returns a specific person's health data carries an approval gate, a user-side requirement or both.\n\nStrava sat in the free-tier list below until the October 18, 2026 revision. Its API Agreement, effective June 1, 2026, says access is currently provided at no charge, and the subscription its getting-started guide calls a prerequisite for creating an app now sits in the gate column above. The harder limit is architectural: its API Policy lets an app show Strava data only to the athlete who provided it, even when that data is public on Strava, and forbids using Strava data in connection with the development, training, evaluation or operation of any AI application. A free API that forbids your core feature is not a pricing question.\n\n## The four free tiers, and where each one stops\n\nThe dataset classes four items as `free-tier-then-paid`: a genuine free entry point that ends somewhere. Where it ends is the only thing worth comparing, stated only as our own verified pages state it.\n\n- **Nutritionix** — freemium into tiered paid plans with an enterprise contact-sales top tier and annual billing on larger commitments. Higher tiers are gated through a Syndigo sales contact rather than a self-serve checkout. Reports conflict on whether the open free tier still exists at all, so verify before designing around it.\n- **Edamam** — a self-serve free Developer tier for low volume, then paid Enterprise tiers priced per product line. Two catches beyond volume: lower plans carry attribution requirements, and the terms reportedly restrict calls to end-user-driven requests and prohibit scraping or bulk saving. That rules out pre-fetching a catalog — an architecture decision, not a budget line.\n- **ExerciseDB (AscendAPI)** — two free entry points, as AscendAPI's documentation described them on October 22, 2026: ExerciseDB V1 serves 1,500 exercises with 180p GIFs with no API key, and ExerciseDB V2's Basic plan on RapidAPI gives 2,000 requests a month and 200 exercises, with watermarked media. The full catalogs, higher resolutions and clean media are on paid RapidAPI plans whose prices we could not read, and its terms of use were out of reach too, so whether the free tiers allow commercial use is unverified. Our July version of this bullet called the free tier often non-commercial, from the older RapidAPI listing, which we could not re-read.\n- **QuickPose** — the one motion SDK you can start on today without a sales call: a fully-featured self-serve free tier with no watermark, moving to paid above a monthly-active-device threshold. Its public repos publish no tiers, so confirm the threshold directly.\n\nNotice how differently these four run out: Edamam on request provenance and volume, ExerciseDB on library size, a request cap and watermarked media, Nutritionix at a sales conversation, QuickPose on a device count. Only two end mainly at a request quota, so \"what is the limit?\" is the wrong first question to ask a vendor here.\n\n## Why there are no dollar figures anywhere on this page\n\nBecause the dataset behind it has none, by design. Its methodology note puts the reason plainly: prices are volatile; structures are stable. A vendor can reprice twice a year without changing the fact that its API sits behind a partner review, or that its data only exists for users who bought hardware.\n\nThere is a second, less principled reason. Serious tiers here are contact-sales, and many of the figures circulating in posts about fitness APIs are third-party guesses that were stale on publication. Printing one would make this page look more useful and be less true.\n\nSo the comparison is structural: who bills you, who gates you, who has to be paying someone else before your feature works, and what the license makes you do. Those four columns survive a repricing. To turn structure into a number, the [fitness API cost planner](/cost-planner) walks the same dataset item by item.\n\n## The rule that makes this comparison usable\n\nRank the four meanings by how durable they are rather than by what they cost today, because that ordering is stable and prices are not.\n\nFree data under a permissive license is the most durable: public domain and CC0 sources cannot be withdrawn, repriced, or gated, and USDA FoodData Central is the clearest example here. Open models come next — Apache-2.0 weights you have already downloaded do not stop working. Free-to-call APIs are durable in price but not in access, since the approval gate and the user-side membership are outside your control and both have tightened recently. A vendor free tier is the least durable: it is a business decision the vendor can reverse, and Nutritionix reportedly narrowing its open free tier is the worked example.\n\nCopyleft and share-alike sit awkwardly across that ranking. AGPL and ODbL data is as durable as public domain — nobody can take it back — but it constrains what you ship, and that constraint does not soften as you grow. Treat it as a permanent architectural fact, not a cost you can pay off later.\n\nFor the roundup of the open-source options themselves, with license detail on each, see [free and open-source fitness APIs](/fitness-apis/free-fitness-apis). This page does not reproduce it.\n\n## Watch the fine print\n\nEvery gate, threshold, and restriction above is quoted from pages verified during 2026, and vendors change all of them. The dataset records what could be verified and leaves a null where it could not, so a blank cell means \"not documented on our pages,\" never \"no catch exists.\" Re-open each provider's live terms before you commit, and treat the free-tier four as the most volatile rows here — a free tier is the first thing a vendor tightens."
  },
  {
    "slug": "sahha-api-pricing",
    "primaryQuery": "sahha pricing",
    "h1": "Sahha API pricing: plans, per-user costs and what each tier includes",
    "metaTitle": "Sahha API Pricing (2026): Plans, Per-User Costs, BAA",
    "metaDescription": "Sahha's published plans as of October 2026: a 30-day free trial, Starter at $299 a month with 1,000 users, Pro at $1,499 with 10,000, and the BAA tier.",
    "updated": "2026-10-22",
    "answer": "As of October 22, 2026, Sahha's pricing page lists three plans: Starter at $299 a month billed annually with 1,000 users included and $0.40 per extra user, Pro at $1,499 a month billed annually with 10,000 users included and $0.20 per extra user, and custom Enterprise. Every plan starts with a 30-day free trial. Every plan unlocks every product (biomarkers, scores, archetypes, tags and insights), and the BAA for HIPAA starts at Pro. By our arithmetic, Pro is cheaper than Starter above 4,000 users; annual billing is the discounted option, as the page's billing toggle marks Annual at 25% off.",
    "body": "## What it costs\n\nSahha publishes its full price sheet. As we read it on October 22, 2026:\n\n| Plan | List price | Users included | Each extra user | Data retention | Webhook deliveries a day |\n|---|---|---|---|---|---|\n| Starter | $299 a month, billed annually | 1,000 | $0.40 | 30 days | 100K |\n| Pro | $1,499 a month, billed annually | 10,000 | $0.20 | 120 days | 1M |\n| Enterprise | Custom | Custom | Volume pricing | Custom | Custom |\n\nThe prices shown are for annual billing; the page's billing toggle reads \"Monthly Annual −25%\", so monthly billing costs more. Pro also adds custom tags, up to 5 projects or workspaces and an elevated API rate limit; Enterprise adds unlimited projects, SLAs, custom contracting and a dedicated CS engineer.\n\n**The free trial.** There is no free plan in the table any more. The Internet Archive's capture of the page on October 17, 2026 shows a Free plan at $0 for 30 days, to \"Build and test in sandbox\" with 25 development users; by October 22 it had been replaced by a free trial. On October 27, 2026 the page says \"Every plan starts with a 30-day free trial.\" Its FAQ asks \"How does the free trial work?\", but the answer is not in the page's text, so ask Sahha whether a card is required. Sahha's homepage FAQ still says \"Start free with 25 development users and every product unlocked in sandbox\", so ask Sahha which applies to a new account. Its homepage also describes a separate sandbox environment, with its own keys and sample profiles, for building before production.\n\n## What every plan includes\n\nThe pricing page's headline is \"All products included from day one\", and the list under \"Included on every plan\" is the same on Starter as on Enterprise: 100+ biomarkers, 5 scores, 100+ archetypes, 75+ tags and 100+ insights, plus platform integrations, mobile SDKs, the REST API and webhooks, 30 days of historical data on day one, and multi-device deduplication. Its homepage says the 165 integrations cover \"800+ devices\", including Apple Health, Health Connect, Garmin, Fitbit, Oura, WHOOP and Samsung Health.\n\n## Our arithmetic at different user counts\n\nThese are our calculations from the list prices above, at annual billing, not a quote from Sahha:\n\n| Users | Starter | Pro |\n|---|---|---|\n| 1,000 | $299 | $1,499 |\n| 4,000 | $1,499 ($299 plus 3,000 extra users at $0.40) | $1,499 |\n| 10,000 | $3,899 | $1,499 |\n| 20,000 | $7,899 | $3,499 ($1,499 plus 10,000 extra users at $0.20) |\n\nOn price alone the two plans cross at 4,000 users: below that Starter is cheaper, above it Pro is, before counting Pro's BAA and longer retention. Three caveats. We assume the per-user rates are monthly like the base fee; the page says \"then $0.40/user\" without naming a period. Sahha's pricing page lists an FAQ titled \"What counts as a user?\" whose answer did not appear in the page text we fetched, so confirm both points before you model growth. And Enterprise, where volume pricing applies, is a quote.\n\n## What the price buys, and what it does not\n\n**Phone-first data.** Sahha's pitch is that it \"turns the smartphone itself into a passive sensor for sleep, activity, and behavior\", so users without a wearable still produce data. Its integrations page says sources \"arrive on-device through Apple Health or Health Connect\", with \"no per-brand work required\", so for those sources the data path runs through your app with Sahha's SDK on the user's phone.\n\n**Cloud integrations for three providers.** For select providers Sahha \"also connects directly through their cloud API\". As of November 18, 2026, its docs list Garmin, Oura and WHOOP, each marked \"GA\": Garmin's with \"Garmin approval required\", Oura's and WHOOP's with \"self sign-up\". The docs no longer describe them as a public beta limited to the sandbox. Each uses an app you register with the provider (\"Create an app with the provider\"). If server-side Garmin data is the core of your product, Garmin's approval of your app is the line to test first.\n\n**Retention is short on Starter.** Data retention is 30 days on Starter and 120 days on Pro, so plan to keep your own history if you need longer baselines.\n\n**Delivery limits.** Webhook deliveries are capped per day by plan: 100K on Starter, 1M on Pro. Sahha's docs describe the webhook interval you set in the dashboard as \"a deduplication window\": when the same score or biomarker updates several times inside it, \"only the final value is sent when the interval ends\", so a longer interval means fewer deliveries against the cap.\n\n## Compliance\n\nSahha's homepage says it is \"SOC 2 Type II audited, HIPAA and GDPR compliant\", with \"No names, emails, phones, or other identifiers\" required: you pass your own external ID. Its pricing FAQ adds: \"The DPA is included on every plan. A BAA is included from Pro.\" If you are a HIPAA covered entity or business associate, that makes Pro the realistic floor; our [HIPAA compliance guide for fitness apps](/compliance/hipaa-compliance-fitness-app) explains when that applies. This is general information, not legal advice.\n\n## Evaluating Sahha on specific needs\n\nFive needs teams check an aggregator against, answered only from Sahha's own pages, in passages found again on those live pages on November 24, 2026. Where those pages say nothing, we say so.\n\n- **Developer API and docs.** Sahha's pricing page lists \"Mobile SDKs REST API + Webhooks\" among the platform features. The sandbox is \"A separate account and API host with its own keys\", with \"Pre-populated profiles with months of realistic history\". Webhooks are signed: \"Compute an HMAC-SHA256 hash of the raw request body using your secret key, then compare it to the signature in the header\", and \"Failed deliveries are retried up to 5 times with exponential backoff\". You identify users with your own key, \"You provide an External ID for the user\", and send \"No names, emails, phones, or other identifiers\". Whether Sahha publishes an OpenAPI specification, the vendor's pages we read don't say.\n- **Data normalization.** Sahha's integrations page describes its output as \"One SDK and one API, delivered as normalized biomarkers, scores, and archetypes.\" Its homepage says \"When users do have a wearable, its data is reconciled and deduplicated with phone data into one stream\", and its pricing page lists \"Multi-device deduplication\". Webhook intervals act as \"a deduplication window\": \"If multiple updates occur within the window, only the final value is sent when the interval ends.\" Which source wins a conflict, the vendor's pages we read don't say.\n- **EHR/EMR integration.** The vendor's pages we read don't say.\n- **Lab testing data.** The vendor's pages we read don't say: we found neither lab ordering nor lab-report parsing on them.\n- **Medical device data.** Continuous glucose comes from Dexcom's cloud: the integrations page lists \"Dexcom + Cloud API\", and the homepage says you can \"connect a partner cloud like Garmin, Oura, WHOOP, or Dexcom directly, with no mobile app required\". For those cloud integrations you \"Create an app with the provider\". Other devices \"arrive on-device through Apple Health or Health Connect\". Which other medical devices it covers, the vendor's pages we read don't say.\n\n## How it compares\n\nAt $299 a month billed annually, Sahha's Starter sits next to Junction's flat $300-a-month Launch plan at the bottom of the paid entry prices we track, and the per-user model is easy to forecast. Terra bills credits per connected data source instead, and in our [aggregator pricing arithmetic](/pricing/health-data-aggregator-pricing) Sahha comes out cheaper at both user counts we modeled. It is a different product, though: Sahha's data is phone-first and arrives as ready-made scores, and its direct cloud integrations cover Garmin, Oura and WHOOP on apps you register yourself. See [Terra vs Sahha](/compare/terra-vs-sahha) for that trade, and [Sahha alternatives](/alternatives/sahha-alternatives) for the other options if Sahha does not fit.",
    "faqs": [
      {
        "q": "How much does Sahha cost per user?",
        "a": "As of October 22, 2026, Sahha's Starter plan includes 1,000 users for $299 a month billed annually and charges $0.40 per additional user; Pro includes 10,000 users for $1,499 a month billed annually and charges $0.20 per additional user; Enterprise uses volume pricing. By our arithmetic, the two plans cost the same at 4,000 users and Pro is cheaper above that. Confirm Sahha's definition of a user, and that the per-user rate is monthly, before modeling: the pricing page text we read states neither."
      },
      {
        "q": "Does Sahha have a free plan?",
        "a": "Not on its pricing page as of October 22, 2026. On October 27, 2026 the page says \"Every plan starts with a 30-day free trial\"; ask Sahha whether a card is required. Its homepage FAQ still says you can start free with 25 development users in sandbox, so confirm with Sahha. The cheapest paid plan is Starter at $299 a month billed annually."
      },
      {
        "q": "Which Sahha plan includes a HIPAA BAA?",
        "a": "Pro and Enterprise. Sahha's pricing FAQ says the DPA is included on every plan and a BAA is included from Pro, and the Pro plan card lists \"Signed BAA (if required)\". Starter does not include one, as of October 22, 2026. Whether you need a BAA depends on your role under HIPAA."
      },
      {
        "q": "Does Sahha need my own Garmin, Oura or WHOOP developer app?",
        "a": "For its direct cloud integrations, yes. As of October 22, 2026, Sahha's docs say you create an app with the provider and add its OAuth credentials in the Sahha dashboard; Garmin requires Garmin's approval, while Oura and WHOOP are self sign-up. As of November 18, 2026, its docs list all three as GA; outside them, Sahha's sources arrive on-device through Apple Health or Health Connect."
      },
      {
        "q": "How long does Sahha keep user data on each plan?",
        "a": "Per its pricing page on October 22, 2026: 30 days on Starter, 120 days on Pro, and custom retention on Enterprise. Sahha also backfills up to 30 days of history when a user connects. If your product needs longer baselines than your plan keeps, store the data you receive yourself."
      }
    ],
    "related": [
      {
        "href": "/pricing/health-data-aggregator-pricing",
        "label": "Health-data aggregator pricing compared"
      },
      {
        "href": "/compare/terra-vs-sahha",
        "label": "Terra vs Sahha"
      },
      {
        "href": "/alternatives/sahha-alternatives",
        "label": "Sahha alternatives"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Sahha's plans, like every aggregator's, change. Subscribe and we'll tell you when a price, an included-user count or the BAA tier moves."
    },
    "sources": [
      {
        "url": "https://sahha.ai/pricing/",
        "checked": "2026-10-27",
        "note": "Sahha plans"
      },
      {
        "url": "https://sahha.ai/",
        "checked": "2026-10-22",
        "note": "Sahha coverage, pricing FAQ and compliance"
      },
      {
        "url": "https://sahha.ai/integrations/",
        "checked": "2026-10-22",
        "note": "Sahha integrations"
      },
      {
        "url": "https://docs.sahha.ai/docs/connect/integrations",
        "checked": "2026-10-22",
        "note": "Sahha cloud integrations"
      },
      {
        "url": "https://docs.sahha.ai/docs/connect/webhooks",
        "checked": "2026-10-22",
        "note": "Sahha webhooks"
      },
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-10-22",
        "note": "Junction Launch and Enterprise plans"
      },
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-10-27",
        "note": "Terra plans, credits, add-ons and Enterprise terms"
      }
    ]
  },
  {
    "slug": "thryve-api-pricing",
    "primaryQuery": "thryve pricing",
    "h1": "Thryve API pricing: Start Up, Scale Up and what each plan includes",
    "metaTitle": "Thryve API Pricing (2026): Plans, Euro Prices, BAA",
    "metaDescription": "Thryve's plans as of October 2026: a 14-day trial, Start Up from 499 euros a month with 500 users, Scale Up from 1,000 euros, and a BAA on every plan.",
    "updated": "2026-10-17",
    "answer": "As of October 17, 2026, Thryve's pricing page lists a 14-day free trial with 25 end users, Start Up from 499 euros a month with 500 users and 0.50 euros per additional user, Scale Up from 1,000 euros a month for startups under ten years old with up to 5,000 users, and bespoke Enterprise. Data storage is 2 weeks on Start Up and 1 month on Scale Up, and Thryve says BAAs are included on all plans. By our arithmetic, an eligible startup pays less on Scale Up than on Start Up from roughly 1,500 end users.",
    "body": "## What it costs\n\nThryve publishes a free trial and three plans. As we read its pricing page on October 17, 2026:\n\n| Plan | List price | End users included | Extra users | Apps | Data storage | Historical fetch |\n|---|---|---|---|---|---|---|\n| Free trial | Free for 14 days | 25 | n/a | 1 | 1 day | Not stated |\n| Start Up | Starts at 499 euros a month | 500 | 0.50 euros each | 1 | 2 weeks | Not stated |\n| Scale Up | Starts at 1,000 euros a month, for startups under ten years old | Up to 5,000 | 999 euros per 10,000 | 1 | 1 month | Up to 14 days |\n| Enterprise | Bespoke | Flexible | Tailored on request | Multiple | Flexible | Flexible |\n\nThe plan table gives no historical-fetch figure for the trial or Start Up, and lists one Thryve dashboard account on each of those, two on Scale Up and multiple on Enterprise. Prices are in euros, and both paid figures are \"Starts at\" floors; the page does not say whether VAT is included.\n\nScale Up is a \"Special plan for startups with growth-stage needs (less than 10 years of founding)\" that \"Includes custom authentication, extended data storage, concierge support, and more.\" Enterprise is \"For organizations needing high-volume access, multiple app connections, advanced analytics, and dedicated support.\"\n\nThe Start Up card's description says \"Additional users billed at €0.50 each\", and its feature list, as we read it on October 22, 2026, says \"€0.50 per additional user\". Our arithmetic below uses that rate.\n\n## How you buy it\n\nStart Up is self-serve. Thryve's docs say: \"Visit Thryve Health Pricing to choose a suitable plan. You'll be directed to Stripe checkout for payment.\" Scale Up and Enterprise go through a \"Contact Us\" button, and the pricing FAQ says that \"To change your plan at any time, please contact our sales team\".\n\nAfter payment you get a welcome email, set up the account with two-factor authentication, and Thryve automatically creates two app environments, one for staging and one for live. One operational detail to plan for: \"All credentials are displayed only once and expire 24 hours after email delivery.\"\n\n## Our arithmetic: Start Up against Scale Up\n\nThese are our calculations from the list prices above, not a Thryve quote. They assume the per-user charge is monthly like the base fee, which the page does not state.\n\n| End users | Start Up | Scale Up, if you qualify |\n|---|---|---|\n| 500 | 499 euros | 1,000 euros |\n| 1,000 | 749 euros | 1,000 euros |\n| 2,000 | 1,249 euros | 1,000 euros |\n| 5,000 | 2,749 euros | 1,000 euros |\n\nOn these floors, an eligible startup pays less on Scale Up from roughly 1,500 end users. Past 5,000 the page says to \"Scale your user base with additional €999 per 10,000 users\"; we read that as 999 euros for each further block of 10,000, so 15,000 users would come to about 1,999 euros a month. Confirm the reading in writing.\n\n## What the plan does not cover\n\n**Your own OAuth clients for some sources.** Thryve's data-sources table has a \"Shared oAuth-client\" column, and its docs say that \"When no shared oAuth-client is available, you must bring your own oAuth-client\". The table marks WHOOP, Dexcom, Google Health and FreeStyle Libre (LibreView) \"no\"; Garmin and Oura are shared. The plan cards list \"Own data source tenant / Custom Auth credentials\" on Scale Up and Enterprise but not on Start Up, so if you need WHOOP or Dexcom, ask whether Start Up can carry your own client before you choose it.\n\n**Fitbit.** The same table marked Fitbit \"Deprecating on Oct 29 2026\" in October and \"Fitbit (Deprecated)\" on November 2, 2026. As of November 14, 2026 it lists \"Fitbit (Removed Support)\", the page says \"Removed Fitbit from the available sources following the shutdown from Google.\", and Google Health is listed as a separate source with no shared OAuth client. If Fitbit users matter to you, ask Thryve how they move to its Google Health source and whose OAuth credentials that needs; our [Fitbit API shutdown center](/fitbit-api-shutdown) has Google's own timeline.\n\n**History you keep yourself.** Data storage is two weeks on Start Up and a month on Scale Up, so store what you need for longer baselines. The table also shows no historic data for Polar.\n\n**Phone-side sources.** Apple Health, Samsung Health and Health Connect are \"Native\" sources read through Thryve's SDK, so they need your mobile app.\n\n## Compliance and hosting\n\nThryve's certifications page says \"Business Associate Agreements and Data Processing Agreements are standard on every plan\". Its pricing FAQ says \"All data processed and stored by Thryve is hosted in Germany\", and its homepage claims compliance with \"GDPR, HIPAA, ISO 9001, 27001 and other international regulations\". Whether you need a BAA depends on your role under HIPAA; our [HIPAA compliance guide for fitness apps](/compliance/hipaa-compliance-fitness-app) explains when that applies. This is general information, not legal advice.\n\n## Evaluating Thryve on specific needs\n\nFive needs teams check an aggregator against, answered only from Thryve's own pages, in passages found again on those live pages on November 24, 2026. Where those pages say nothing, we say so.\n\n- **Developer API and docs.** Requests carry two sets of credentials: \"Basic Auth for your username:password. Required for all endpoints\" and \"Basic Auth for your authID:authSecret.\" Thryve \"automatically creates two app environments\", and \"All credentials are displayed only once and expire 24 hours after email delivery.\" Users connect sources through a Connection Widget that \"must be embedded in your app using an iframe component\". Webhooks push \"new and updated end user data to your system\", compressed \"using zstd\"; \"Data integrity and authenticity can be ensured by configuring an HMAC secret\", and you must \"Respond to the request with a 200 or 204 within 2 seconds. Failed deliveries will be retried up to 3 times.\" Apple Health and Health Connect come through its native SDKs. Whether Thryve publishes an OpenAPI specification, the vendor's pages we read don't say.\n- **Data normalization.** What Thryve's pages describe is how each source is fetched: its data-sources table gives every source a type and retrieval method (Web Bulk, Web Ping or Native SDK) and says whether historic data and a shared OAuth client are available. The data model the data arrives in, and how Thryve reconciles one user's overlapping devices, the vendor's pages we read don't describe. It also offers \"pre-built algorithms\" on top.\n- **EHR/EMR integration.** The vendor's pages we read don't say. Thryve's homepage says it serves \"insurers and healthcare providers\", and its compliance page says it \"is approved under Germany’s DiGA framework (§ 139e SGB V)\"; neither describes an EHR connection.\n- **Lab testing data.** The vendor's pages we read don't say: we found neither lab ordering nor lab-report parsing on them.\n- **Medical device data.** Continuous glucose is in its data-sources table: Dexcom and FreeStyle Libre (LibreView), both fetched in bulk from the web with historic data and no shared OAuth client, so \"When no shared oAuth-client is available, you must bring your own oAuth-client\". Withings is listed as well. Which other medical devices it covers, the vendor's pages we read don't say.\n\n## How it compares\n\nThe BAA is where Thryve's price sheet differs most: it is on every plan, where Sahha's starts at Pro and Terra's and Junction's sit in Enterprise. Against Terra's credits per connected data source, Thryve charges per end user, and its short storage windows leave long-term history to you. See [Terra vs Thryve](/compare/terra-vs-thryve) for the head-to-head and [health-data aggregator pricing](/pricing/health-data-aggregator-pricing) for every vendor's price sheet side by side.",
    "faqs": [
      {
        "q": "How much does Thryve cost?",
        "a": "As of October 17, 2026, Thryve's Start Up plan starts at 499 euros a month for 500 users, with additional users billed at 0.50 euros each; Scale Up starts at 1,000 euros a month for up to 5,000 users and is limited to startups less than ten years old; Enterprise is bespoke. A 14-day free trial covers 25 end users. Both paid prices are 'starts at' figures in euros."
      },
      {
        "q": "Does Thryve include a BAA on every plan?",
        "a": "Thryve says so. As of October 17, 2026, its certifications page states that BAA agreements are included on all plans with no enterprise upgrade required, and that Business Associate Agreements and Data Processing Agreements are standard on every plan. Whether you need a BAA depends on your role under HIPAA."
      },
      {
        "q": "Who qualifies for Thryve's Scale Up plan?",
        "a": "Startups. Thryve's pricing page describes Scale Up as a special plan for startups with growth-stage needs, less than ten years after founding. As of October 17, 2026, it starts at 1,000 euros a month for up to 5,000 users and adds custom authentication credentials, 14 days of historical fetching and one month of data storage. You request it through Thryve's sales contact rather than self-serve checkout."
      },
      {
        "q": "How long does Thryve store data on each plan?",
        "a": "Per Thryve's plan table on October 17, 2026: 1 day on the free trial, 2 weeks on Start Up, 1 month on Scale Up and flexible on Enterprise. Keep your own copy of anything you need for longer trends."
      },
      {
        "q": "Do I need my own WHOOP or Dexcom credentials with Thryve?",
        "a": "Yes, per Thryve's docs on October 17, 2026. Its data-sources table shows no shared OAuth client for WHOOP, Dexcom, Google Health or FreeStyle Libre, and the docs say that where no shared client exists you must bring your own. Garmin and Oura use Thryve's shared client. The plan cards list custom auth credentials on Scale Up and Enterprise, so confirm Start Up support first."
      }
    ],
    "related": [
      {
        "href": "/pricing/health-data-aggregator-pricing",
        "label": "Health-data aggregator pricing compared"
      },
      {
        "href": "/compare/terra-vs-thryve",
        "label": "Terra vs Thryve"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/pricing/sahha-api-pricing",
        "label": "Sahha API pricing"
      }
    ],
    "cta": {
      "pitch": "Thryve's plans, like every aggregator's, change. Subscribe and we'll tell you when a price, a storage window or a source's status moves."
    },
    "sources": [
      {
        "url": "https://www.thryve.health/pricing",
        "checked": "2026-10-17",
        "note": "Thryve plans, storage and hosting"
      },
      {
        "url": "https://docs.thryve.health/getting-started/get-your-api-keys",
        "checked": "2026-10-17",
        "note": "Thryve sign-up"
      },
      {
        "url": "https://docs.thryve.health/thryve-data-sources/overview",
        "checked": "2026-10-17",
        "note": "Thryve data sources and OAuth clients"
      },
      {
        "url": "https://www.thryve.health/certifications-compliance",
        "checked": "2026-10-27",
        "note": "Thryve certifications and BAA"
      },
      {
        "url": "https://www.thryve.health/",
        "checked": "2026-10-17",
        "note": "Thryve coverage and hosting"
      },
      {
        "url": "https://sahha.ai/",
        "checked": "2026-10-17",
        "note": "Sahha coverage, pricing FAQ and compliance"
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
      }
    ]
  },
  {
    "slug": "mindbody-api-pricing",
    "primaryQuery": "mindbody api pricing",
    "h1": "Mindbody API Pricing: What Each Call Costs",
    "metaTitle": "Mindbody API Pricing: 1,000 Calls a Day, Then Per Call",
    "metaDescription": "Mindbody's developer FAQ prices API calls past 1,000 a day at a third of a cent each. What its API terms add on billing, call limits and fee changes.",
    "updated": "2026-10-17",
    "answer": "As of October 17, 2026, Mindbody's developer FAQ says there is a 1,000-call daily limit on the API and that each call beyond it is charged at one third of a cent, that you are charged only for use with live clients, and that sandbox testing is free but restricted to 1,000 calls a day. Mindbody's API Terms of Use add that fees are billed monthly starting 30 days after you first receive access to a business's data, that Mindbody sets each developer's call limits and may charge for excess calls, and that fee changes take effect 30 days after posting. The FAQ still describes the API as SOAP and XML web services, so treat the per-call price as Mindbody's published statement and confirm the current schedule before you budget.",
    "body": "## What Mindbody publishes\n\nMindbody is the one gym and studio platform we checked that prints a per-call API price. It sits in the developer FAQ rather than on a pricing page: the address `/Resources/Pricing` on Mindbody's developer portal returned an error page on October 17, 2026. Here is everything about API fees that we could read on Mindbody's own pages that day.\n\n| Item | What Mindbody says | Where it says it |\n|---|---|---|\n| Daily allowance | A limit of 1,000 calls per day when using the API | Developer FAQ |\n| Calls beyond it | One third of a cent for every call | Developer FAQ |\n| When you are charged | Only for use with live clients | Developer FAQ |\n| Sandbox | Free, but restricted to 1,000 calls a day | Developer FAQ |\n| Billing cycle | Monthly, starting 30 days after you first receive access to Subscriber data; usage fees invoiced monthly for the previous calendar month | API Terms of Use, section 10 |\n| Your call limits | Set by Mindbody based on how your applications may be used and their anticipated volume | API Terms of Use, section 6 |\n| Going over | Mindbody may charge for excess calls or terminate access | API Terms of Use, section 6 |\n| Unused calls | Never roll over to the next day or month | API Terms of Use, section 6 |\n| Fee changes | Take effect 30 days after Mindbody posts them | API Terms of Use, section 10 |\n| Taxes | You pay any taxes on the fees | API Terms of Use, section 10 |\n\nThe FAQ does not say whether the 1,000-call allowance counts per developer account or per business, and we found no page that does. Ask Mindbody before you model a multi-studio integration.\n\n## What the numbers mean in practice\n\nAt the FAQ's rate, every 1,000 calls above the daily allowance costs about $3.33 (1,000 times one third of a cent). That is arithmetic on Mindbody's published figure, not a quote.\n\nIn our experience the bill is set by sync design more than by user count, because every poll is a call. Two things from Mindbody's own documentation pull in opposite directions:\n\n- **Webhooks cut polling.** Mindbody pitches its Webhooks API as a way to show near real-time updates to a business's data \"without having to long-poll the Public API\". Every event you receive is a poll you did not make.\n- **Daily re-syncs add calls.** The same documentation tells you to re-sync cached data through the Public API every 24 hours, and an event carries only some fields, so follow-up reads cost calls too.\n\nOur recommendation: subscribe to webhooks for anything that changes during the day, keep the daily re-sync to what you actually display, and meter your own call count per business from the first week.\n\n## Why to confirm the price before you budget\n\nThree things make the FAQ figure a starting point rather than a contract:\n\n- **The FAQ looks dated.** It describes the API as built on \"XML web services, SOAP, WSDL\", while Mindbody's documentation says developer accounts created on or after February 19, 2020 can only use V6.0 of the Public API. A page that old may not reflect today's fee schedule.\n- **The terms point elsewhere.** Section 10 of the API Terms of Use says fees are \"more fully described at https://developers.mindbodyonline.com\". That address is a JavaScript application that returned no readable text to our fetch.\n- **Fees can change on notice.** The same section says changes take effect 30 days after they are posted.\n\nSo treat one third of a cent per call as Mindbody's published statement as of October 17, 2026, and confirm the current schedule in your developer account, or with Mindbody, before you put it in a budget.\n\n## Costs that sit with the studio\n\nThe API fee is the developer's bill. A business that uses your integration is a Mindbody subscriber in its own right: Mindbody's webhook reference describes a site as created when \"a new business subscribes to Mindbody's services\", and each business activates your access to its data. If your product takes card payments through the API, Mindbody's FAQ says the studio needs an active Mindbody merchant account with a supported processor. We have not reviewed Mindbody's business software pricing, so this page makes no claim about it.\n\nFor the integration itself (access, keys, webhooks and limits), see the [Mindbody API integration guide](/integrate/mindbody-api). To compare Mindbody with other studio platforms, including those that charge nothing extra for API access, see [gym and studio management software APIs](/fitness-apis/gym-management-software-apis). For the wider picture, [how much a fitness API costs](/pricing/how-much-does-a-fitness-api-cost) breaks down where the money goes across the categories this site covers.",
    "faqs": [
      {
        "q": "Is the Mindbody API free to use?",
        "a": "Partly. As of October 17, 2026, Mindbody's developer FAQ says there is a 1,000-call daily limit and that each call after it costs one third of a cent, charged only for use with live clients. Testing in the sandbox is free but restricted to 1,000 calls a day. The FAQ looks dated, so confirm the current fee schedule with Mindbody before you rely on it."
      },
      {
        "q": "When does Mindbody start billing API fees?",
        "a": "Mindbody's API Terms of Use say fees are calculated and billed monthly, starting 30 days from the date you first receive access to Subscriber data, and that usage fees are invoiced monthly for the previous calendar month's activity. You also pay any taxes on those fees."
      },
      {
        "q": "Can Mindbody change its API fees or call limits?",
        "a": "Yes. The API Terms of Use say fee changes take effect 30 days after Mindbody posts them, and that Mindbody determines each developer's call limits based on how the applications may be used and their anticipated volume. If you exceed your limits, Mindbody may charge for the excess calls or terminate your access."
      },
      {
        "q": "Do unused Mindbody API calls roll over?",
        "a": "No. Mindbody's API Terms of Use say unused API calls never roll over to the next day or month. A quiet day does not buy you headroom for a busy one, so size webhook subscriptions and daily re-syncs to stay under the allowance every day."
      }
    ],
    "related": [
      {
        "href": "/integrate/mindbody-api",
        "label": "Integrate the Mindbody API"
      },
      {
        "href": "/fitness-apis/gym-management-software-apis",
        "label": "Gym and studio management software APIs"
      },
      {
        "href": "/pricing/how-much-does-a-fitness-api-cost",
        "label": "How much does a fitness API cost?"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Mindbody can change its API fees 30 days after posting them. Subscribe and we will tell you when its published pricing, limits or terms change."
    },
    "sources": [
      {
        "url": "https://developers.mindbodyonline.com/resources/faqs",
        "checked": "2026-10-17",
        "note": "The 1,000-call daily limit, one third of a cent per call beyond it, charges only with live clients, free sandbox restricted to 1,000 calls a day, and the SOAP/XML description."
      },
      {
        "url": "https://developers.mindbodyonline.com/Resources/DeveloperAgreement",
        "checked": "2026-10-17",
        "note": "API Terms of Use sections 6 and 10: call limits, excess-call charges, no rollover, monthly billing from 30 days after access to Subscriber data, 30-day notice of fee changes, taxes."
      },
      {
        "url": "https://developers.mindbodyonline.com/Resources/Pricing",
        "checked": "2026-10-17",
        "note": "Returned Mindbody's error page; there is no separate API pricing page at this address."
      },
      {
        "url": "https://developers.mindbodyonline.com/WebhooksDocumentation",
        "checked": "2026-10-17",
        "note": "Webhooks as an alternative to long-polling, the 24-hour re-sync advice, and the site.created event for businesses subscribing to Mindbody."
      },
      {
        "url": "https://developers.mindbodyonline.com/PublicDocumentation/GettingStarted",
        "checked": "2026-10-17",
        "note": "Accounts created on or after February 19, 2020 can only access V6.0 of the Public API."
      }
    ]
  },
  {
    "slug": "quickpose-pricing",
    "primaryQuery": "quickpose pricing",
    "h1": "QuickPose Pricing: SDK Plans by Monthly Active Device",
    "metaTitle": "QuickPose Pricing (2026): SDK Plans by Active Device",
    "metaDescription": "QuickPose's published SDK prices: free for 10 monthly active devices, then $25 to $1,000 a month up to 100,000 devices. What counts and what costs extra.",
    "updated": "2026-10-18",
    "answer": "QuickPose publishes its SDK pricing by monthly active device: the free Personal tier covers 10 devices with no card required, and paid plans run from Builder at $25 a month for up to 100 devices to Agency at $1,000 a month for up to 100,000, with custom pricing above that. Its pricing page says every SDK feature is on every plan, so the tiers differ only in device limits and support. Billing is monthly through Stripe for the previous month's usage, and integration support and code audits cost extra. Prices are as QuickPose's SDK pricing page showed them on October 17, 2026.",
    "body": "**Disclosure: this site is funded by KinesteX, which sells a motion-tracking SDK that competes with QuickPose.** So every figure below is copied from QuickPose's own pages as they stood on October 17, 2026, the comparison section holds KinesteX to the same \"what is actually published\" test as everyone else, and nothing here ranks KinesteX first. Where QuickPose is the cheaper or simpler choice, the page says so.\n\n## What QuickPose charges for\n\nQuickPose prices its pose-estimation SDK by **monthly active device**. Its pricing page defines one as \"any unique device that uses QuickPose features at least once in a calendar month\", counted once per month however many sessions it runs, and devices that do not use QuickPose that month are not counted. There is no per-user, per-session or per-frame fee on top. That unit matters more than the headline number: a device-based bill tracks how many phones open your camera feature, not how many accounts you have.\n\n## The SDK plans\n\nAs published on QuickPose's [SDK pricing page](https://quickpose.ai/sdk-pricing/) on October 17, 2026:\n\n| Plan | Price | Monthly active devices | Support listed |\n| --- | --- | --- | --- |\n| Personal | Free, no card required | Up to 10 | Community and developer docs, 72 hr response |\n| Builder | $25 a month | Up to 100 | Email support, 72 hr response |\n| Starter | $50 a month | Up to 1,000 | Email and ticket, 48 hr response |\n| Launch | $100 a month | Up to 2,000 | Email and ticket, 48 hr response |\n| Scale | $200 a month | Up to 5,000 | Chat, email and ticket, 48 hr response |\n| Growth | $400 a month | Up to 10,000 | Chat, email and ticket, 24 hr response |\n| Agency | $1,000 a month | Up to 100,000 | Phone, chat, email and ticket, 24 hr response |\n| Custom | Quoted | Over 100,000 | Custom SLA and contract, dedicated account manager, NDA available |\n\nThe page states that all SDK capabilities, \"including rep counting, yoga pose detection, range of motion, joint angle tracking, and sports biomechanics\", are on every plan including the free Personal tier, and that \"the plans differ only in device limits and support level\". Its plan comparison table also marks on-device processing on every plan it lists. In other words, you are not buying features by tier; you are buying headroom and response times.\n\n## Billing and what happens at the limit\n\n- **Billing** runs monthly through Stripe. QuickPose says you are charged on the 1st of each month for the previous month's usage, with \"no setup fees or long-term contracts on standard plans\".\n- **Going over** does not switch the SDK off. The page says QuickPose \"will continue working in your app\" and that you receive an invoice at the end of the month with your final device numbers.\n- **Changing or canceling** is allowed at any time from the account dashboard; cancellations take effect at the end of the current billing period.\n- **Charging your own users** is allowed. QuickPose's answer to that question is that you are free to monetize your app however you choose.\n\n## What costs extra\n\nThe plans cover the SDK. Services are priced separately on the same page:\n\n| Service | Price as published |\n| --- | --- |\n| Integration Support (QuickPose's engineers integrate the SDK into your iOS or Android app) | On request, minimum 4 hours |\n| Code Audit of an existing integration | $150 an hour, minimum 2 hours |\n| Custom Exercise Development (a movement not in the standard library) | On request, scoped individually |\n\nAbove that sits an enterprise track with its own commercial models. QuickPose's enterprise page describes a fixed-fee proof of concept \"typically 4–8 weeks\", project-based development, monthly support retainers, NDAs on request, and containerized deployment inside your own Azure tenancy or private cloud. No prices are published for that track.\n\n## Getting a key, and what free really means\n\nThe SDK key is free to register: the iOS SDK README says \"Get your free SDK key on https://dev.quickpose.ai, usage limits may apply\", and that keys are linked to your app's bundle ID. The Android README says the same for the Play Store. In our reading, a 10-device free tier is a development and pilot allowance rather than a launch plan: a soft launch on a few hundred phones lands you on Starter. For a funded team that is small money next to the engineering QuickPose saves, and the device unit keeps the bill predictable.\n\n## Two QuickPose pages that disagree\n\nThe address quickpose.ai/pricing/ redirects to the pricing page of **JointTrack**, a separate QuickPose image-annotation API with its own per-image plans. That page still carries an older SDK FAQ which says you \"move to the Launch tier if your app has more than 100 monthly active devices\", and that education, non-profit, charity and volume pricing is available. The SDK pricing page's own table puts the free tier at 10 devices and Launch at up to 2,000 devices for $100 a month. We go by the SDK pricing page, which is the one QuickPose's navigation labels SDK Pricing, and suggest you ask QuickPose about the discount line before relying on it.\n\n## License and terms\n\nQuickPose's terms say the \"QuickPose AI SDK and JointTrack API are licensed to the User under the Apache 2.0 license, subject to the terms of this agreement\", and in the same section that their use \"may be subject to fees\". The iOS SDK repository carries an Apache-2.0 LICENSE file; the Android SDK repository has none, and the React Native plugin is published on npm as MIT. The terms name Sliced Backhand Ltd as QuickPose's owner and the laws of the United Kingdom as governing. Our reading: permissively licensed code in front of a keyed service that is metered by device, which is how the free key can coexist with paid plans.\n\n## How it compares with other motion SDKs\n\nOf the commercial motion SDKs we cover, only QuickPose and Sency publish prices. As each vendor's own pages stood when we read them:\n\n- **Sency** bills per monthly active user. Its pricing packages page, read on October 18, 2026, lists a free Starter plan for up to 100 monthly active users and a Growth plan from $499 a month for up to 3,800, at $0.79 per active user; its main pricing page describes a free trial and then a paid monthly fee for the first 100 instead. QuickPose's first paid plan, $25 a month, sits far below Sency's Growth plan, while Sency's free plan, if it applies, covers more users than QuickPose's. See [Sency pricing](/pricing/sency-pricing) and [QuickPose vs Sency](/compare/quickpose-vs-sency).\n- **Kemtai** publishes no prices on the pages we fetched; its site routes buyers to a demo request.\n- **KinesteX**, which funds this site, publishes no prices either. Its FAQ describes usage-based plans priced per active user per month that fall as you reach new tiers, says integration fees may apply, and access starts with a contact form. We hold it to the same standard: no number, so no number here.\n- **Free pose models** cost nothing to license: MediaPipe and MoveNet are Apache-2.0 and Apple's Vision body pose ships with the OS. What you pay instead is the engineering QuickPose packages, which [build vs buy for AI motion tracking](/motion/build-vs-buy-ai-motion-tracking) puts a shape on.\n\nIf QuickPose's per-device unit or its iOS and Android scope does not fit, the realistic options are mapped in [QuickPose alternatives](/alternatives/quickpose-alternatives).\n\n## Before you budget\n\nModel your bill on monthly active devices, not users or sessions, and check two things with QuickPose in writing: the current plan table, since the two pages above already disagree once, and whether your expected peak month crosses a tier boundary. Every price here is as published on October 17, 2026; vendors change price lists without notice, so re-open the [SDK pricing page](https://quickpose.ai/sdk-pricing/) before you commit. For what the SDK itself does, see [KinesteX vs QuickPose](/compare/kinestex-vs-quickpose), which also carries this site's disclosure.",
    "faqs": [
      {
        "q": "Is QuickPose free to use?",
        "a": "For development and very small apps, yes. QuickPose's SDK pricing page lists a free Personal tier for up to 10 monthly active devices with no card required, and says every SDK feature is available on it. Beyond 10 devices the paid plans start with Builder at $25 a month for up to 100 devices. The SDK key itself is free to register at dev.quickpose.ai, and the README notes that usage limits may apply."
      },
      {
        "q": "What counts as a monthly active device for QuickPose billing?",
        "a": "Any unique device that uses QuickPose features at least once in a calendar month. QuickPose counts a device once per month regardless of how many sessions or interactions it has, and a device that does not use QuickPose that month is not counted. Plan your tier on how many phones open the camera feature in your busiest month, not on total accounts."
      },
      {
        "q": "What happens if an app goes over its QuickPose device limit?",
        "a": "The SDK keeps working. QuickPose's pricing FAQ says it will continue working in your app, usage is calculated monthly, and you receive an invoice at the end of the month with your final device numbers. Billing runs through Stripe on the 1st of each month for the previous month, with no setup fees or long-term contracts on standard plans."
      },
      {
        "q": "Do QuickPose's higher plans unlock more features?",
        "a": "No, according to QuickPose. Its pricing page says rep counting, yoga pose detection, range of motion, joint angle tracking and sports biomechanics are available on every plan including the free tier, and that the plans differ only in device limits and support level. Higher plans buy device headroom and faster response times; integration help, code audits and custom exercises are priced as separate services."
      },
      {
        "q": "Can I charge my own users for features built on QuickPose?",
        "a": "Yes. QuickPose's pricing FAQ says you are free to monetize your app however you choose, whether through subscriptions, one-time purchases or freemium. Your QuickPose bill still depends only on monthly active devices, so a paid feature used by many devices moves you up the tiers like a free one would."
      }
    ],
    "related": [
      {
        "href": "/compare/quickpose-vs-sency",
        "label": "QuickPose vs Sency"
      },
      {
        "href": "/alternatives/quickpose-alternatives",
        "label": "QuickPose alternatives"
      },
      {
        "href": "/pricing/sency-pricing",
        "label": "Sency pricing"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Motion SDK price lists change without notice and two of QuickPose's own pages already disagree. Subscribe and we will flag it when a published tier, unit or limit moves."
    },
    "sources": [
      {
        "url": "https://quickpose.ai/sdk-pricing/",
        "checked": "2026-10-17",
        "note": "plans, device limits, prices, support levels, billing, overage, cancellation and services (snapshot)"
      },
      {
        "url": "https://quickpose.ai/products/jointtrack/pricing/",
        "checked": "2026-10-17",
        "note": "the redirect target of quickpose.ai/pricing/ and its older SDK FAQ (snapshot)"
      },
      {
        "url": "https://quickpose.ai/services/enterprise/",
        "checked": "2026-10-17",
        "note": "enterprise proof of concept, engagement models and deployment (snapshot)"
      },
      {
        "url": "https://quickpose.ai/terms-and-conditions/",
        "checked": "2026-10-17",
        "note": "Apache 2.0 license clause, fees, owner and governing law (snapshot)"
      },
      {
        "url": "https://github.com/quickpose/quickpose-ios-sdk",
        "checked": "2026-10-17",
        "note": "free SDK key line, bundle ID binding and the Apache-2.0 LICENSE"
      },
      {
        "url": "https://github.com/quickpose/quickpose-android-sdk",
        "checked": "2026-10-17",
        "note": "SDK key line for the Play Store; no LICENSE file"
      },
      {
        "url": "https://www.npmjs.com/package/@quickpose/react-native",
        "checked": "2026-10-17",
        "note": "MIT license on the npm package"
      },
      {
        "url": "https://www.sency.ai/pricing-packages",
        "checked": "2026-10-18",
        "note": "Sency's Starter and Growth plans (read through a text reader; quotes re-checked on the page by CI)"
      },
      {
        "url": "https://www.sency.ai/pricing",
        "checked": "2026-10-17",
        "note": "Sency's trial and paid monthly fee for the first 100 active users (read through a text reader; quotes re-checked on the page by CI)"
      },
      {
        "url": "https://www.kinestex.com/product/faqs",
        "checked": "2026-10-17",
        "note": "KinesteX pricing model answers (snapshot)"
      }
    ],
    "firstParty": true
  },
  {
    "slug": "sency-pricing",
    "primaryQuery": "sency pricing",
    "h1": "Sency Pricing: SencyMotion Plans by Monthly Active User",
    "metaTitle": "Sency Pricing (2026): SencyMotion Plans per Active User",
    "metaDescription": "Sency's SDK plans as published: Starter free for up to 100 monthly active users, Growth from $499 a month for up to 3,800, and where its two pages differ.",
    "updated": "2026-10-18",
    "answer": "Sency prices its SencyMotion SDK by monthly active user, counted once a month with unlimited activities. Its pricing packages page lists a free Starter plan for up to 100 monthly active users, a Growth plan from $499 a month for up to 3,800 at $0.79 per active user with the branded UI included, and a Customized plan priced on request. Its main pricing page describes the start differently, as a free trial followed by a minimal monthly fee that covers up to 100 active users, so confirm which applies before you budget.",
    "body": "**Disclosure: this site is funded by KinesteX, which sells a motion-tracking SDK that competes with Sency.** So every figure below is copied from Sency's own pages and repositories, the comparison section holds KinesteX to the same test as everyone else, and nothing here ranks KinesteX first. Sency's pricing pages were read on October 17 and 18, 2026 through a text reader, because the part of the page our snapshot tool extracts holds only a contact form; every quoted passage is re-checked against Sency's live page by an automated quote check.\n\n## What Sency charges for\n\nSency prices its SencyMotion SDK by **monthly active user**. Its pricing pages define one as \"one of your users who actively uses Sency's SDK\", with an example: a platform with 10,000 users of whom 2,000 use the SDK in a month is charged for 2,000. Each unique user is counted once per month however often they use it, and Sency says it does not charge \"any additional fees for heavy usage per user\". Every plan lists unlimited monthly activities.\n\n## The plans\n\nAs listed on Sency's [pricing packages page](https://www.sency.ai/pricing-packages) on October 18, 2026:\n\n| Plan | Price | Monthly active users | What the plan lists |\n| --- | --- | --- | --- |\n| Starter (\"Build & Launch\") | Free | Up to 100 | $0 per active user, unlimited monthly activities, full access to the SencyMotion SDK, standard customer support |\n| Growth (\"Publish & Monetize\") | From $499 a month | Up to 3,800 | $0.79 per active user, unlimited monthly activities, full SDK access, premium customer support, branded UI |\n| Customized (\"A Solution for All\") | On request (\"Let's Discuss\") | Unlimited | An optimized price per active user, a dedicated support team, a tailored solution |\n\nOne thing the page does not explain is how the Growth figures combine: it shows \"From $499 / month\", \"Up to 3,800 monthly active users\" and \"$0.79 per active user\" side by side without saying whether the per-user rate is charged on top of the base, counts against it, or applies above some number of users. Ask before you model a bill.\n\n## Two Sency pages that describe the start differently\n\nSency's main [pricing page](https://www.sency.ai/pricing), read on October 17, describes the entry path in a different way. It says you can integrate \"at no cost during the free trial\", that \"after that, you'll start paying a minimal monthly fee to continue building and testing, which includes access for up to 100 active users\", and that above 100 unique active users usage is billed \"on a pay-as-you-go basis according to the rates listed on our pricing page\". The packages page calls the first 100 active users free; the main page calls them a paid tier after a trial. Both pages agree on the unit and on unlimited activities. We cannot tell from the pages which one is current, so get the answer in writing before you rely on the free tier for a launch.\n\n## Branded UI, kits and keys\n\n- **Branded UI.** Sency's FAQ says branded UI, the ability to customize, adjust or remove its default interface, \"is available for every Kit except the Exploration Kit\". The Growth plan lists \"Branded UI for your business\"; the Starter plan does not list it. Neither page says which plan the Exploration Kit belongs to.\n- **Getting a key.** The SDK README says to register \"a new client for free\" for demo access and an API client key, and that the key arrives \"automatically in a response email after you subscribe to one of our plans\". The pricing pages' contact form says Sency then invites you to schedule a call.\n- **License.** The LICENSE file in Sency's repositories is its Terms of Use, last updated in September 2022, which says any commercial or production use is governed by a separate paid service agreement. Plan in a contract, not just a checkout.\n- **Integration help.** The main pricing page lists free integration guidance and says integrating the SDK is the partner's responsibility, with Sency sharing best practices; it also cites a record of 54 minutes from installing the SDK to a working assessment in a partner's app, which is a speed claim, not a price.\n\n## How it compares with other motion SDKs\n\nUnits differ, so compare on your own numbers rather than on headline prices:\n\n- **QuickPose** bills per monthly active device: free for 10 devices, then $25 a month for up to 100 devices rising to $1,000 a month for up to 100,000, every SDK feature on every plan. Its paid entry is far cheaper than Sency's Growth plan; Sency's free Starter covers more users than QuickPose's free tier, if the packages page is the one that applies. See [QuickPose pricing](/pricing/quickpose-pricing) and [QuickPose vs Sency](/compare/quickpose-vs-sency).\n- **Kemtai** publishes no prices on the pages we fetched and routes buyers to a demo request.\n- **KinesteX**, which funds this site, publishes no prices either. Its FAQ describes usage-based plans priced per active user per month that fall as you reach new tiers, and says integration fees may apply.\n- **Free pose models** such as MediaPipe and MoveNet cost nothing to license; you pay in the engineering Sency packages. [Build vs buy for AI motion tracking](/motion/build-vs-buy-ai-motion-tracking) sets out that trade.\n\nIf the unit, the two-page ambiguity or the separate service agreement rules Sency out, the realistic options are in [Sency alternatives](/alternatives/sency-alternatives).\n\n## Before you budget\n\nModel the bill on monthly active users of the SDK, not total accounts. Then ask Sency three things in writing: whether the first 100 active users are free or covered by a paid monthly fee, how the Growth plan's $499 base and $0.79 per-user rate combine, and what the separate service agreement adds. Every figure here is as Sency's pages showed it on October 17 and 18, 2026; re-open both pages before you commit. For how Sency's SDK compares with ours, see [KinesteX vs Sency](/compare/kinestex-vs-sency), which carries this site's disclosure.",
    "faqs": [
      {
        "q": "Is Sency free to use?",
        "a": "It depends on which of Sency's pages applies. Its pricing packages page lists a free Starter plan for up to 100 monthly active users with full access to the SencyMotion SDK. Its main pricing page instead describes a free trial, after which a minimal monthly fee covers up to 100 active users and usage above that is pay-as-you-go. Ask Sency which one is current before you plan a launch on the free tier."
      },
      {
        "q": "What counts as an active user in Sency's pricing?",
        "a": "One of your users who actually uses Sency's SDK in the month. Sency's example is a platform with 10,000 users of whom 2,000 use the SDK, which is charged for 2,000. Each unique user is counted once per month regardless of how many times they use it, and Sency says it charges no extra fees for heavy usage per user."
      },
      {
        "q": "How much does Sency's Growth plan cost?",
        "a": "Sency's pricing packages page lists Growth from $499 a month for up to 3,800 monthly active users, with $0.79 per active user, premium customer support and the branded UI. The page shows those figures side by side without saying how the base price and the per-user rate combine, so get a written quote for your expected user count."
      },
      {
        "q": "Does Sency's free plan include the branded UI?",
        "a": "The Starter plan does not list it; the Growth plan lists branded UI for your business. Sency's FAQ says branded UI is available for every kit except the Exploration Kit, but neither pricing page says which plan the Exploration Kit belongs to, so confirm what your plan includes with Sency."
      }
    ],
    "related": [
      {
        "href": "/compare/quickpose-vs-sency",
        "label": "QuickPose vs Sency"
      },
      {
        "href": "/alternatives/sency-alternatives",
        "label": "Sency alternatives"
      },
      {
        "href": "/pricing/quickpose-pricing",
        "label": "QuickPose pricing"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Sency's two pricing pages already disagree about the first 100 users. Subscribe and we will flag it when a motion SDK changes a plan, a unit or a free tier."
    },
    "sources": [
      {
        "url": "https://www.sency.ai/pricing-packages",
        "checked": "2026-10-18",
        "note": "plans, user limits, prices, per-user rate, support levels, active-user and branded UI answers (read through a text reader; quotes re-checked on the page by CI)"
      },
      {
        "url": "https://www.sency.ai/pricing",
        "checked": "2026-10-17",
        "note": "trial, minimal monthly fee for up to 100 active users, pay-as-you-go, integration notes (read through a text reader; quotes re-checked on the page by CI)"
      },
      {
        "url": "https://github.com/sency-ai/smkit-sdk",
        "checked": "2026-10-17",
        "note": "free client registration, API key by email after subscribing, Terms of Use LICENSE"
      },
      {
        "url": "https://quickpose.ai/sdk-pricing/",
        "checked": "2026-10-17",
        "note": "QuickPose plans for comparison (snapshot)"
      },
      {
        "url": "https://www.kinestex.com/product/faqs",
        "checked": "2026-10-17",
        "note": "KinesteX pricing model answers (snapshot)"
      },
      {
        "url": "https://kemtai.com/",
        "checked": "2026-10-17",
        "note": "demo request (snapshot)"
      }
    ],
    "firstParty": true
  },
  {
    "slug": "polar-api-pricing",
    "primaryQuery": "polar api pricing",
    "h1": "Polar API Pricing: Is the AccessLink API Free?",
    "metaTitle": "Polar API Pricing (2026): AccessLink Is Free, For Now",
    "metaDescription": "Polar's API agreement says AccessLink is free of charge at the moment and that Polar may charge fees later. What is free, rate limits, real costs.",
    "updated": "2026-10-22",
    "answer": "Polar's AccessLink API, often searched as the Polar Flow API, costs nothing to use today: Polar's API license agreement, last updated August 22, 2025, says Polar offers the use and activation of its APIs free of charge \"at the moment\" and reserves the right to charge fees at its discretion. Any registered Polar Flow user can create an API client, so there is no approval fee or partner tier to buy. The costs that remain are your users' Polar devices, rate limits that grow with your registered users, and your own servers; none of Polar's pages we read on October 22, 2026 lists a paid plan.",
    "body": "## What it actually costs\n\nPolar answers the price question in one clause of its API license agreement, which a source-snapshot run read on October 22, 2026 (the agreement says it was last updated on 22 August 2025): \"At the moment Polar offers the use and activation of Polar API's free of charge.\" The next sentence keeps the door open: \"However, Polar reserves the right to charge fees from time to time at its discretion.\"\n\nEvery page on this site that covers Polar is collected in the [Polar API overview](/apis/polar).\n\n| Cost | Who pays | What Polar's pages say |\n|---|---|---|\n| Using and activating the API | You (the developer) | Free of charge \"at the moment\"; Polar may charge fees at its discretion |\n| The license | You (the developer) | A \"royalty-free, non-transferable, non-exclusive, worldwide and limited license\" |\n| Getting a client | You (the developer) | \"Any registered Polar Flow user\" can create one at admin.polaraccesslink.com |\n| Updates, new versions, support | You, only if Polar offers them | Polar has no obligation to provide them; if it does, fees \"shall be agreed separately\" |\n| Polar devices | Your users | AccessLink serves data \"recorded by Polar devices\" |\n| Capacity | You (the developer) | Rate limits that grow with your registered users (below) |\n| Your infrastructure | You (the developer) | Servers, storage, token handling, the webhook endpoint |\n\nNone of the Polar pages we read lists a paid plan, a price per user or a price per request, so this page quotes none.\n\n## Polar Flow API, AccessLink and Team Pro: which one is \"the Polar API\"\n\nThe names get mixed up in searches. Polar's agreement says \"Currently Polar has two application programming interfaces, AccessLink and Polar Team Pro API\": AccessLink moves data out of Polar Flow, the consumer service, and the Team Pro API does the same for the Polar Team Pro system. So the \"Polar Flow API\" people search for is AccessLink, and the same agreement, including the fee clause, covers both. Polar's developer page also lists a Polar mobile SDK that \"enables you to read and interpret live data from Polar devices\", which runs in your app rather than against Polar's cloud; none of the pages we read gives it a price.\n\n## Rate limits are the real ceiling\n\nFree does not mean unlimited. AccessLink's documentation describes a dynamic limit that \"scales partners rate limit values based on number of registered users\":\n\n| Window | Formula Polar publishes |\n|---|---|\n| 15 minutes | 500 + number of users x 20 |\n| 24 hours | 5000 + number of users x 100 |\n\nRequests over the limit get 429 Too Many Requests, and short-term violations still count toward the long-term limit. The rate-limit section of Polar's documentation describes no paid tier that raises these numbers. The mechanics, from OAuth to webhooks, are in the [Polar API integration guide](/integrate/polar-api).\n\n## The catch: terms, not invoices\n\nThe costs that can surprise you are in the agreement's conditions rather than a bill.\n\n- **The price can change.** Besides the fee clause, Polar may change the agreement itself, and changes take effect \"upon posting updated agreement terms on this site\". Polar recommends visiting the page regularly.\n- **Access can stop.** Polar may suspend or terminate your access \"for any or no reason, with immediate effect\", and caps its total liability under the agreement at 500 euros.\n- **No competing service.** You may not use the API \"in creating a service similar to or competing with Polar Ecosystem\".\n- **Credit Polar.** You must credit Polar Ecosystem as the source when you display its data.\n- **No load testing.** Load testing without Polar's prior approval counts as interfering with the Polar Ecosystem and \"may result in blacklisting\".\n- **Not for gatekeepers.** Companies designated gatekeepers under the EU Digital Markets Act are not eligible to enter the agreement.\n- **Aggregators sign per customer.** An aggregator serving corporate customers has to accept the agreement for each Corporate Customer separately.\n\n## How it compares and other paths\n\nPolar sits with the wearable APIs that cost nothing to call, where the spending goes on integration work, the user's device and your own servers. For the closest comparisons, see [Oura API pricing](/pricing/oura-api-pricing) and [WHOOP API pricing](/pricing/whoop-api-pricing), and for every wearable side by side, [wearable data APIs](/fitness-apis/wearable-data-apis). Wahoo's API agreement also says access is currently provided at no charge and reserves the right to charge, and Suunto's API Zone says it does not charge for its API at all: see [Wahoo API pricing](/pricing/wahoo-api-pricing) and [Suunto API pricing](/pricing/suunto-api-pricing).\n\nIf you need Polar alongside many other devices, an aggregator is the other route. Polar's developer page names Validic among the organizations using Polar data and says \"Connections to Polar's devices are available via the Validic platform and integration.\" Aggregators charge for that; see [health data aggregator pricing](/pricing/health-data-aggregator-pricing).\n\n## Bottom line\n\nAs of October 22, 2026, Polar's AccessLink API is free to use under an agreement that lets Polar start charging whenever it chooses and change its terms by posting new ones. Budget for your users' Polar devices, design for rate limits that scale with your user count, and re-read the agreement before each launch rather than assuming today's price holds.",
    "faqs": [
      {
        "q": "Is the Polar AccessLink API free?",
        "a": "Yes, for now. Polar's API license agreement, last updated August 22, 2025, says that at the moment Polar offers the use and activation of its APIs free of charge, and it grants a royalty-free license. The same clause says Polar reserves the right to charge fees from time to time at its discretion, so treat free as the current state rather than a promise."
      },
      {
        "q": "Can Polar start charging for its API?",
        "a": "Yes. The fee clause of Polar's agreement reserves the right to charge fees at Polar's discretion, and the agreement lets Polar change its terms, effective when the updated terms are posted on its site. Polar also says fees for any updates, new versions or support it chooses to offer would be agreed separately. Re-read the agreement before you launch and periodically after."
      },
      {
        "q": "What is the difference between the Polar Flow API and AccessLink?",
        "a": "They are the same thing. Polar's agreement names two APIs, AccessLink and the Polar Team Pro API, and says AccessLink enables the transfer of data from Polar Flow to other applications. People searching for a Polar Flow API want AccessLink. The Team Pro API covers data from the Polar Team Pro system, and both fall under the same agreement and fee clause."
      },
      {
        "q": "How many requests does Polar's free API allow?",
        "a": "It depends on your user count. AccessLink allows 500 requests plus 20 per registered user in each 15-minute window, and 5,000 plus 100 per user in each 24 hours, recalculated daily. Requests over the limit return 429. The rate-limit section of Polar's documentation describes no paid tier that raises these limits."
      },
      {
        "q": "Who is not allowed to use the Polar API?",
        "a": "Polar's agreement says companies designated gatekeepers under the EU Digital Markets Act are not eligible to enter it. It also bars using the API to build a service similar to or competing with the Polar Ecosystem, load testing without Polar's approval, and scraping Polar's services by automated means."
      }
    ],
    "related": [
      {
        "href": "/integrate/polar-api",
        "label": "Integrate the Polar API"
      },
      {
        "href": "/alternatives/polar-api-alternatives",
        "label": "Polar API alternatives"
      },
      {
        "href": "/pricing/oura-api-pricing",
        "label": "Oura API pricing"
      },
      {
        "href": "/fitness-apis/wearable-data-apis",
        "label": "Best wearable data APIs"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Polar's API is free under terms that let it start charging at any time. We watch wearable API terms and pricing pages for changes like that and report them weekly."
    },
    "sources": [
      {
        "url": "https://www.polar.com/en/legal/polar-api-agreement",
        "checked": "2026-10-22",
        "note": "free of charge at the moment, right to charge fees, royalty-free license, two APIs, support fees agreed separately, terms changes, suspension, liability cap, competing services, attribution, load testing, gatekeepers, corporate customers"
      },
      {
        "url": "https://www.polar.com/accesslink-api/",
        "checked": "2026-10-22",
        "note": "who can create a client, data recorded by Polar devices, rate limit formula and 429 behavior"
      },
      {
        "url": "https://www.polar.com/en/developers",
        "checked": "2026-10-22",
        "note": "Polar mobile SDK, Validic connection"
      }
    ]
  },
  {
    "slug": "wahoo-api-pricing",
    "primaryQuery": "wahoo api pricing",
    "h1": "Wahoo API Pricing: Is the Wahoo Cloud API Free?",
    "metaTitle": "Wahoo API Pricing (2026): Free Now, Charges Reserved",
    "metaDescription": "Wahoo's API agreement says access is currently free and reserves the right to charge, business pricing included. Rate limits, terms and real costs.",
    "updated": "2026-10-27",
    "answer": "Wahoo's Cloud API costs nothing to use today: Wahoo's Public API Agreement says access to and use of its API materials and platform \"are currently provided at no charge\", and reserves Wahoo's right to charge in future, naming rated pricing and differentiated pricing for business users. Access still needs Wahoo's approval, a sandbox app is limited to 250 requests a day and a production app to 5,000, and the agreement forbids charging your own users for access to Wahoo's API. None of the Wahoo pages we read on October 27, 2026 lists a price.",
    "body": "## What it actually costs\n\nWahoo answers the price question in its Public API Agreement, which a source-snapshot run read on October 27, 2026: \"Access to and use of the Wahoo API Materials and Wahoo Platform are currently provided at no charge.\" The same paragraph keeps the door open. Wahoo reserves the right to charge for the API materials and platform access, \"including, without limitation, rated pricing and/or differentiated pricing for business users.\"\n\n| Cost | Who pays | What Wahoo's pages say |\n|---|---|---|\n| Using the Cloud API | You (the developer) | \"Currently provided at no charge\"; Wahoo may charge in future, business pricing included |\n| Getting in | You (the developer) | Wahoo is \"currently limiting use of the API to those who request it\", and production apps go through a review |\n| Capacity | You (the developer) | Sandbox apps 250 requests a day, production apps 5,000; more on request to support (below) |\n| Support | You, for your own users | Wahoo has no obligation to provide technical or other support; you support and maintain your app |\n| Wahoo devices and apps | Your users | The API does not share workouts recorded in third-party apps |\n| Your infrastructure | You (the developer) | Servers, storage, token handling, the webhook endpoint |\n\nNone of the Wahoo pages we read lists a paid plan, a price per user or a price per request, so this page quotes none. The mechanics of the API itself are in the [Wahoo API integration guide](/integrate/wahoo-api).\n\n## Rate limits are the ceiling you can see\n\nWahoo publishes the limits in its Cloud API documentation:\n\n| Window | Sandbox apps | Production apps |\n|---|---|---|\n| Every 5 minutes | 25 | 200 |\n| Per hour | 100 | 1,000 |\n| Per day | 250 | 5,000 |\n\nRequests to authenticate, refresh tokens and download files do not count against them. A production app gets the higher numbers only after Wahoo's review, and Sandbox and Production are separate applications: Wahoo says a Sandbox app cannot later be converted into a Production app. For more throughput, Wahoo's documentation says to contact support to request an increase; it does not say whether an increase costs anything.\n\n## The catch: terms that cost money\n\nThe costs that can surprise you sit in the agreement's conditions rather than on an invoice.\n\n- **You cannot sell access to Wahoo's data.** The agreement says you may not charge end users in any manner for access to or use of the Wahoo API materials or anything included in them. You can still charge for functionality the Wahoo platform does not provide.\n- **Supporting competitors is restricted.** You may not use the API materials \"in any manner that is competitive to Wahoo or the Wahoo Platform\", including in an app that also supports a third party providing services competitive to Wahoo's products, as Wahoo determines in its sole discretion. In our reading, an app that also connects other brands' trainers or bike computers should raise this with Wahoo (wahooapi@wahoofitness.com is the contact the agreement gives) before launch.\n- **Data cannot be resold.** You may not sell, license or lease Wahoo Data to any third party, including advertisers or data brokers, even if your users consent.\n- **Deletion on demand.** Wahoo may ask you to remove Wahoo Data you hold, and you must do so within 48 hours.\n- **Breach notice.** You must tell Wahoo about a security breach involving your app or Wahoo Data within 24 hours of discovering it.\n- **Attribution.** You attribute Wahoo using the links and logos Wahoo gives you.\n- **Access can end.** Wahoo may stop making the API available to you at any time and may amend the agreement; continuing to use the API after an amendment counts as accepting it.\n- **A small liability cap.** Wahoo's aggregate liability under the agreement is capped at the greater of the fees you paid Wahoo in the last year, if any, or 100 dollars.\n\n## Money that can flow the other way\n\nWahoo's developer page invites API developers to join the Wahoo Fitness Affiliate program \"to get credit for the Wahoo Fitness items your users buy\". It does not state the commission, and we did not read the affiliate terms.\n\n## How it compares\n\nWahoo sits with the wearable APIs that cost nothing to call, where the spending goes on integration work, your users' devices and your own servers; [Polar API pricing](/pricing/polar-api-pricing) is the closest comparison on this site. [Garmin API pricing](/pricing/garmin-api-pricing) and [Strava API pricing](/pricing/strava-api-pricing) cover the other sports platforms. If Wahoo's approval or terms do not fit, [Wahoo API alternatives](/alternatives/wahoo-api-alternatives) lists the other routes to the same users, and aggregators that connect Wahoo charge for it: see [health data aggregator pricing](/pricing/health-data-aggregator-pricing).\n\n## Bottom line\n\nAs of October 27, 2026, the Wahoo Cloud API is free to use under an agreement that lets Wahoo start charging, including business pricing, and change its terms whenever it chooses. Budget for the approval wait, design for the published rate limits, check the competitive-use clause against your product, and re-read the agreement before each launch.",
    "faqs": [
      {
        "q": "Does Wahoo charge for its Cloud API?",
        "a": "Not today. Wahoo's Public API Agreement says access to and use of its API materials and platform are currently provided at no charge. It also reserves the right to charge in future at Wahoo's discretion, naming rated pricing and differentiated pricing for business users, so treat free as the current state rather than a promise."
      },
      {
        "q": "Can I charge my users for features built on Wahoo data?",
        "a": "Only for what Wahoo does not provide. The agreement says you may not charge end users in any manner for access to or use of the Wahoo API materials or anything included in them, but it does not stop you charging for functionality the Wahoo platform does not provide."
      },
      {
        "q": "How do I get a higher Wahoo API rate limit?",
        "a": "First by getting a production app approved: Wahoo's documentation lists 25 requests every 5 minutes, 100 an hour and 250 a day for sandbox apps, and 200, 1,000 and 5,000 for production apps after Wahoo's review. Beyond that, Wahoo says to contact support to request an increase; its pages do not say whether that costs anything."
      },
      {
        "q": "Can a multi-brand app use the Wahoo API?",
        "a": "Check with Wahoo first. The agreement bars using the API materials in any manner competitive to Wahoo, including in an app that also supports a third party providing services competitive to Wahoo's products, as Wahoo determines in its sole discretion. That is our reading of the clause, not Wahoo's guidance; wahooapi@wahoofitness.com is the contact the agreement gives."
      }
    ],
    "related": [
      {
        "href": "/integrate/wahoo-api",
        "label": "Integrate the Wahoo Cloud API"
      },
      {
        "href": "/alternatives/wahoo-api-alternatives",
        "label": "Wahoo API alternatives"
      },
      {
        "href": "/pricing/polar-api-pricing",
        "label": "Polar API pricing"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Wahoo's API is free under an agreement that reserves business pricing. We watch wearable API terms for changes like that and report them weekly."
    },
    "sources": [
      {
        "url": "https://www.wahoofitness.com/wahoo-api-agreement",
        "checked": "2026-10-27",
        "note": "no charge currently, right to charge including business pricing, no charging end users, competitive use, data resale, deletion, breach notice, attribution, termination, amendment, liability cap, support"
      },
      {
        "url": "https://developers.wahooligan.com/cloud",
        "checked": "2026-10-27",
        "note": "access by request, separate sandbox and production apps, affiliate program"
      },
      {
        "url": "https://cloud-api.wahooligan.com/",
        "checked": "2026-10-27",
        "note": "review for production, rate limits, requests that do not count, third-party workouts"
      }
    ]
  },
  {
    "slug": "withings-api-pricing",
    "primaryQuery": "withings api pricing",
    "h1": "Withings API Pricing: Free Access, Paid Plans and Withings+",
    "metaTitle": "Withings API Pricing (2026): Free Access, Enterprise Plans",
    "metaDescription": "Withings gives free Public API access with no prerequisites; Enterprise and Advanced Biomarkers plans cost extra. What is free, what is not, Withings+.",
    "updated": "2026-10-27",
    "answer": "Withings gives free access to its Public API: its setup page says \"There are no prerequisites, and free access is provided.\" Withings also sells API plans. Its documentation says the Enterprise plan unlocks higher limits than the standard 120 requests a minute, plus dedicated support, and its biomarker catalog marks some data as requiring the Advanced Biomarkers plan; the plans page did not render for us on October 27, 2026, so we cannot quote prices. A Withings+ requirement for new users of free-plan apps, announced for October 12, 2026, was no longer on Withings' developer home page that day.",
    "body": "## What it actually costs\n\nWithings has a free entry point and paid plans above it. The free part is stated plainly on its setup page, read through a source-snapshot run on October 27, 2026: \"There are no prerequisites, and free access is provided.\" Withings describes the Public API as \"designed for individuals and partners without a formal contract\", and its integration guide says it also applies if you want to access your own Withings data through the API.\n\n| Cost | Who pays | What Withings' pages say |\n|---|---|---|\n| Public API access | You (the developer) | \"There are no prerequisites, and free access is provided\" |\n| Higher limits and dedicated support | You, on the Enterprise plan | \"the Enterprise plan unlocks higher limits and dedicated support\" |\n| Some biomarkers | You, on the Advanced Biomarkers plan | The catalog marks entries that require the Advanced Biomarkers plan |\n| Withings devices | Your users, or you | Users may already own devices, or you may distribute them \"through your own channels\" |\n| Cellular devices, RPM, logistics | You, under a contract | Separate Withings solutions, including direct-to-patient dropshipping of pre-configured devices and kits |\n| Your infrastructure | You (the developer) | Servers, storage, token refresh, the notification endpoint |\n\nWithings' home page links \"Compare API plans\", but that page did not render in our snapshot, so this page quotes no plan prices and no list of what each plan includes. Ask Withings for the plan sheet before you budget.\n\n## Where the free plan stops\n\nThe standard API enforces a limit of 120 requests a minute across your whole application, and Withings warns that polling for fresh data \"hits this ceiling quickly\", which is why it points integrations to notifications. Withings also says it does not commit to a real-time SLA on the standard plan. If you need a higher request rate or stricter guarantees, its documentation sends you to the Enterprise plan. Withings' catalog lists 96 biomarkers across 9 device families and flags the ones that need the Advanced Biomarkers plan, so check a metric there before you promise it to users. The integration itself is covered in the [Withings API integration guide](/integrate/withings-api).\n\n## Withings+: announced, then gone from the home page\n\nOn October 16, 2026 the Internet Archive captured a notice on Withings' developer home page: \"Withings+ becomes required on the Start for Free API plan from October 12, 2026.\" It said Withings accounts created after that date \"will need a membership to share health data with a free-plan app, including apps that are already live\", that accounts created before it are unaffected, and that Enterprise lifts the requirement for specific use cases. On a free-plan app, that membership would be something your newer users need, not a fee charged to you.\n\nThe notice was not on the home page when we read it on October 27, 2026, and nothing we read replaced it. We could not confirm whether the requirement still applies; ask Withings before you build pricing or onboarding around either answer.\n\n## The catch\n\n- **The plan sheet is the missing piece.** Free access, Enterprise and Advanced Biomarkers are all named in Withings' documentation, but the prices and the exact plan boundaries are on a page we could not read.\n- **Your cloud choice is permanent.** Withings says your cloud is set when your access contract is created and cannot be switched afterwards. The US Medical Cloud is for entities covered by HIPAA that need their data to stay onshore, by request.\n- **The user-side cost may have moved.** Whether new users need Withings+ to share with a free-plan app is the open question above.\n\n## How it compares\n\nWithings names paid plans where many device makers have none: Wahoo, for one, says its API is currently provided at no charge and lists no tiers (see [Wahoo API pricing](/pricing/wahoo-api-pricing)), and [Polar API pricing](/pricing/polar-api-pricing) covers another sports-device maker's terms. If you want Withings data alongside other devices through one integration, aggregators that list Withings charge for it; see [health data aggregator pricing](/pricing/health-data-aggregator-pricing) and [Withings API alternatives](/alternatives/withings-api-alternatives).\n\n## Bottom line\n\nAs of October 27, 2026, you can start on the Withings Public API for free, with no prerequisites, at 120 requests a minute. Higher limits, dedicated support and some biomarkers are on paid plans whose prices Withings' plans page did not show us, and the Withings+ rule for new users is unconfirmed. Get both answers from Withings in writing before you commit.",
    "faqs": [
      {
        "q": "Does Withings charge for API access?",
        "a": "Not to start. Withings' setup page says there are no prerequisites and free access is provided on its EU Medical Cloud. It also sells API plans above that: its documentation names an Enterprise plan with higher limits and dedicated support, and an Advanced Biomarkers plan that some catalog entries require. The plans page did not render for us on October 27, 2026, so we cannot quote prices."
      },
      {
        "q": "What does the Withings Enterprise plan add?",
        "a": "Withings' notification guide says the standard API enforces 120 requests a minute across your application and that the Enterprise plan unlocks higher limits and dedicated support. It also says Withings does not commit to a real-time SLA on the standard plan and points to Enterprise for stricter guarantees. Withings' plans page, which would give the price, did not render for us."
      },
      {
        "q": "What is the Withings Advanced Biomarkers plan?",
        "a": "It is a Withings API plan that some data requires: the biomarker catalog, which lists 96 biomarkers across 9 device families, marks the entries that need the Advanced Biomarkers plan. Check the catalog for each metric you plan to show before you promise it, because the free Public API does not cover those entries."
      },
      {
        "q": "Do Withings users need Withings+ for my app to read their data?",
        "a": "We could not confirm it. A notice captured on Withings' developer home page on October 16, 2026 said Withings accounts created after October 12, 2026 would need a membership to share health data with a free-plan app, with Enterprise lifting that for specific use cases. The notice was gone from the home page on October 27, 2026. Ask Withings before you plan around it."
      }
    ],
    "related": [
      {
        "href": "/integrate/withings-api",
        "label": "Integrate the Withings API"
      },
      {
        "href": "/alternatives/withings-api-alternatives",
        "label": "Withings API alternatives"
      },
      {
        "href": "/pricing/health-data-aggregator-pricing",
        "label": "Health data aggregator pricing"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Withings announced a Withings+ rule for free-plan apps and then took the notice down. We watch device API terms for moves like that and report them weekly."
    },
    "sources": [
      {
        "url": "https://developer.withings.com/developer-guide/v3/integration-guide/public-health-data-api/developer-account/create-your-accesses-no-medical-cloud/",
        "checked": "2026-10-27",
        "note": "free access with no prerequisites, EU Medical Cloud"
      },
      {
        "url": "https://developer.withings.com/",
        "checked": "2026-10-27",
        "note": "Public API for partners without a contract, plan links, other solutions, US cloud, cloud fixed at contract; no Withings+ notice"
      },
      {
        "url": "https://developer.withings.com/developer-guide/v3/integration-guide/public-health-data-api/public-health-data-api-overview/",
        "checked": "2026-10-27",
        "note": "devices distributed through your own channels, access to your own data"
      },
      {
        "url": "https://developer.withings.com/developer-guide/v3/integration-guide/public-health-data-api/data-api/notifications/notification-overview/",
        "checked": "2026-10-27",
        "note": "120 requests a minute, Enterprise plan, no real-time SLA on the standard plan"
      },
      {
        "url": "https://developer.withings.com/developer-guide/v3/data-api/all-available-health-data/",
        "checked": "2026-10-27",
        "note": "96 biomarkers across 9 device families, Advanced Biomarkers plan"
      },
      {
        "url": "https://web.archive.org/web/20261016222934id_/https://developer.withings.com/",
        "checked": "2026-10-27",
        "note": "Internet Archive capture of October 16, 2026: the Withings+ notice"
      }
    ]
  },
  {
    "slug": "suunto-api-pricing",
    "primaryQuery": "suunto api pricing",
    "h1": "Suunto API Pricing: Free, for Accepted Partners",
    "metaTitle": "Suunto API Pricing (2026): Free, Partners Only",
    "metaDescription": "Suunto says it does not charge for its Cloud API. The price is access: a partner application, an API agreement, no personal use. What else you pay for.",
    "updated": "2026-10-27",
    "answer": "Suunto does not charge for its Cloud API: its API Zone says \"We do not charge from the use of the API.\" What you pay instead is access. The API is for companies and organizations that Suunto accepts into its partner program, not for personal use, and you sign an API agreement that Suunto shows only inside the application form. As of October 27, 2026, Suunto's pages list no paid tier; the costs left are test watches, rate limits Suunto does not publish, and your own servers.",
    "body": "## What it actually costs\n\nSuunto's API Zone, read through a source-snapshot run on October 27, 2026, puts the price in one sentence: \"We do not charge from the use of the API.\" Everything else that costs you something is about getting in and building.\n\n| Cost | Who pays | What Suunto's pages say |\n|---|---|---|\n| Using the Cloud API | You (the developer) | \"We do not charge from the use of the API.\" |\n| Getting accepted | Your company or organization | Access is through the Suunto partner program; applications are reviewed weekly, with a maximum two-week wait |\n| The API agreement | Your company | Shown on the application form once you select the Suunto Cloud API; we could not read it |\n| Test watches | You | Suunto does not lend watches to partners but can offer partner companies a deal on them |\n| Capacity | You | The Development API has smaller request limits; Suunto publishes no numbers |\n| Your infrastructure | You (the developer) | Servers, storage, token handling, the workout webhook endpoint |\n\nNone of the Suunto pages we read lists a paid plan or a price per user or request, so this page quotes none.\n\n## The price is access\n\nSuunto provides the API to \"companies, organizations who are providing tools / apps / services for public audience\", for commercial and non-commercial use, and says \"We currently don't offer the API access for personal use.\" Applicants are reviewed on criteria such as the fit to Suunto's brand, interest from Suunto's customers and the innovation mindset they show. If an agency builds the integration, Suunto asks the client company to submit the application so that it can sign the API agreement.\n\nThe agreement is the gap in this page. Suunto says that when you select the Suunto Cloud API on the partner application \"you will be provided the API agreement\", and it is not published on the API Zone. Any fee, liability or termination terms it holds were not visible to us; read them before you sign.\n\n## What you get besides data\n\nSuunto offers accepted partners marketing in return: your application can be \"showcased in Suunto.com and promoted in our media channels\", and Suunto invites partners to mention commercial interests when they apply. Partners can also join Suunto Valuepack, a set of offers that partners provide to new Suunto watch buyers. None of this is priced on Suunto's pages.\n\n## The catch\n\n- **Personal projects are out.** There is no individual tier; a hobby dashboard over your own workouts cannot get a key.\n- **Limits are unpublished.** Suunto says the Development API has every endpoint but smaller request limits, and gives no numbers for either API.\n- **The data has gaps.** Suunto's FAQ says the Cloud API does not yet support sleep data, and the webhook covers workouts only, so a daily-activity sync is polling you pay for in servers.\n- **The terms are unseen until you apply.** Budget legal review time for the agreement.\n\nThe build itself, from the subscription key to FIT files, is in the [Suunto API integration guide](/integrate/suunto-api).\n\n## How it compares\n\nSuunto is one of several sports-watch makers that charge nothing for their API and gate it instead. [Wahoo API pricing](/pricing/wahoo-api-pricing) is free under a published agreement that reserves the right to charge, [Polar API pricing](/pricing/polar-api-pricing) covers Polar's terms, and [Garmin API pricing](/pricing/garmin-api-pricing) covers Garmin's program. If Suunto's partner gate is the problem, [Suunto API alternatives](/alternatives/suunto-api-alternatives) lists the other routes to Suunto users' data.\n\n## Bottom line\n\nAs of October 27, 2026, the Suunto Cloud API is free to use once your company is accepted into Suunto's partner program. Budget for the application wait, a legal read of an agreement you only see on the form, test watches, and the server time that polling for daily activity takes.",
    "faqs": [
      {
        "q": "Does Suunto charge for API access?",
        "a": "No. Suunto's API Zone says \"We do not charge from the use of the API.\" The gate is acceptance instead: your company or organization applies to the Suunto partner program and signs Suunto's API agreement, and Suunto reviews applications weekly, with a maximum two-week wait. None of Suunto's pages we read on October 27, 2026 lists a paid tier."
      },
      {
        "q": "Where are the Suunto API agreement terms?",
        "a": "On the partner application. Suunto says that when you select the Suunto Cloud API on its partner program form you will be provided the API agreement to sign, and it is not published on the API Zone. We could not read it, so check it for fees, liability and termination terms before you sign."
      },
      {
        "q": "Can Suunto partners get watches for testing?",
        "a": "Not on loan. Suunto's FAQ says it is not able to provide Suunto watches to partner companies, but that partner companies who contact it can get a deal on Suunto watches. Suunto adds that development runs against the production system, so testers can use their own real Suunto data."
      }
    ],
    "related": [
      {
        "href": "/integrate/suunto-api",
        "label": "Integrate the Suunto API"
      },
      {
        "href": "/alternatives/suunto-api-alternatives",
        "label": "Suunto API alternatives"
      },
      {
        "href": "/pricing/polar-api-pricing",
        "label": "Polar API pricing"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Suunto's API is free, but only for accepted partners. We track sports-watch API programs and their terms and report changes weekly."
    },
    "sources": [
      {
        "url": "https://apizone.suunto.com/",
        "checked": "2026-10-27",
        "note": "no charge, who it is for, no personal use, review criteria and timing, API agreement on the form, marketing for partners"
      },
      {
        "url": "https://apizone.suunto.com/faq",
        "checked": "2026-10-27",
        "note": "commercial and non-commercial use, agency applications, Development API limits, test watches, Valuepack, sleep data, workout-only webhook"
      }
    ]
  },
  {
    "slug": "terra-api-pricing",
    "primaryQuery": "terra api pricing",
    "h1": "Terra API Pricing: Plans, Credits and What Each User Costs",
    "metaTitle": "Terra API Pricing (2026): Plans, Credits, Per-User Cost",
    "metaDescription": "Terra's Quick Start is $399 a month billed annually or $499 monthly, with 100,000 credits; each connected source costs 200. Add-ons, BAA, our arithmetic.",
    "updated": "2026-11-04",
    "answer": "As of November 4, 2026, Terra's pricing page says subscriptions start from $399 a month billed annually or $499 billed monthly, on a Quick Start plan that includes 100,000 Unified API credits a month; Enterprise is a custom quote. Each connected data source for one end user costs 200 credits a month, so the included credits cover 500 connected sources, and extra credits cost $0.005 each, falling to $0.003 past 1,000,000 a month. Add-ons such as the Lab Reports API, Health Scores, Streaming and Planned Workouts are billed separately, and the signed BAA is listed under Enterprise.",
    "body": "## What Terra charges\n\nTerra publishes two plans. As we read its pricing page and its pricing documentation on November 4, 2026:\n\n| Plan | List price | Included | What Terra lists |\n|---|---|---|---|\n| Quick Start | $399 a month billed annually, or $499 billed monthly | 100,000 Unified API credits a month | Unlimited API integrations and data destinations, the mobile SDK, event deduplication, historic data retrieval, the authentication widget, a 30-day money-back guarantee |\n| Enterprise | Custom, \"Plans tailored to your usage\" | Tailored | Everything in Quick Start plus 24/7 engineering support, guided integration, custom integrations and destinations, tailored MSAs and SLAs, a signed BAA, a dedicated server and data storage |\n\nThe pricing page's toggle shows Quick Start \"From $499 / month\" on its monthly view, and its FAQ gives both figures: \"Subscriptions start from $399 per month billed annually, or $499 per month billed monthly.\" Every page on this site about Terra is collected in the [Terra API overview](/apis/terra); to build against it, see the [Terra API integration guide](/integrate/terra-api).\n\n## How the credits work\n\nTerra's bill is counted in Unified API credits. Its pricing documentation names what uses them:\n\n| What uses credits | Cost |\n|---|---|\n| An active authentication: one data source an end user has connected and not disconnected | 200 credits a month |\n| Events: each payload Terra sends to your backend | The first 400 per active authentication each month free, then 0.5 credits each |\n| A model run: one of Terra's health models applied to one user's data for a date range | 1 model credit, at $0.01 a credit, billed apart from Unified API credits |\n\nThe included credits \"reset to 100,000 each billing period and do not roll over\". Past the allowance, Terra's tier table prices extra credits at $0.005 from 100,001 to 1,000,000 a month and $0.003 from 1,000,001. Its docs add that \"95% of customers are never charged for events\".\n\nThe unit matters more than the price. Terra bills per connected source, not per person: a user who connects a watch and a ring is two active authentications.\n\n## Our arithmetic at different user counts\n\nThese are our calculations from the list prices above, not a quote from Terra. They assume one connected source per user, events inside the free 400, the same credit rates on both billing periods, and that $0.003 applies only to the credits past 1,000,000 (the tier table reads that way but does not say so).\n\n| Connected sources | Credits used a month | Annual billing | Monthly billing |\n|---|---|---|---|\n| 500 | 100,000 | $399 | $499 |\n| 1,000 | 200,000 | $899 ($399 plus 100,000 credits at $0.005) | $999 |\n| 5,000 | 1,000,000 | $4,899 | $4,999 |\n| 10,000 | 2,000,000 | $7,899 ($399, then $4,500 and $3,000 in extra credits) | $7,999 |\n\nPast the first 500 sources, each extra source costs $1 a month (200 credits at $0.005), and $0.60 past 5,000. If your users connect two sources each, halve the user counts in the table.\n\n## Add-ons, priced separately\n\nTerra's docs say \"Each add-on is billed separately from your plan fee\", and an add-on that uses credits has its own balance, so it never draws down your Unified API credits:\n\n| Add-on (on Quick Start) | Price | Includes |\n|---|---|---|\n| Lab Reports API | $499 a month plus usage | 100,000 Lab Reports credits a month |\n| Health Scores | $499 a month | A 14-day free trial |\n| Planned Workouts | $99 a month plus usage | 20,000 Planned Workouts credits a month |\n| Streaming API | $99 a month plus usage | 20,000 Streaming credits a month |\n| Graph API | $50 a month per 2 graphs | Included on Enterprise |\n| Health Rewards | \"Contact us\" in the docs | The pricing page says \"Starting from $499 / month\" |\n\nTerra's product menu also lists Lab Testing and DNA Testing; its homepage says you can \"Order blood and DNA tests for your users through Terra API\". Neither price is on the pricing page.\n\n## What Quick Start does not include\n\n- **A BAA.** The pricing page lists \"Signed BAA (data protection agreement)\" under Enterprise. Whether you need one depends on your role under HIPAA; see [HIPAA for fitness apps](/compliance/hipaa-compliance-fitness-app). This is general information, not legal advice.\n- **Engineering support.** 24/7 expert engineering support, end-to-end guided integration and custom integrations are Enterprise items.\n- **Rollover.** Unused credits do not carry over to the next month.\n\n## Usage spikes and refunds\n\nTerra's docs describe Usage Spike Protection: if \"you receive an unexpectedly large bill in your initial 6 months\" from rapid user growth or a testing error, \"you may be eligible for a one-time refund\", with criteria such as a bill threshold. Both plans list a 30-day money-back guarantee.\n\n## Evaluating Terra on price\n\nIf Terra is the API you are evaluating, check four things against your own product before you sign:\n\n- **Sources per user, not users.** The bill counts active authentications, so estimate how many sources a typical user connects.\n- **Event volume.** 400 free events per source a month, then 0.5 credits an event. A daily summary per data type stays well inside that by our arithmetic; a source that pushes many intraday updates may not, so watch the usage breakdown in the dashboard during your trial.\n- **The add-ons you need.** Streaming, Health Scores, Lab Reports and Planned Workouts each carry their own monthly fee.\n- **Whether you are really an Enterprise buyer.** A BAA, a dedicated server, data storage or custom integrations put you on a custom quote.\n\n## How it compares\n\nRead on November 4, 2026, Terra's $399 annual entry price sits beside ROOK's Core at $399 a month for up to 750 active users, Junction's Launch at a flat $300 a month for up to 500 connected users, and Sahha's Starter at $299 a month billed annually with 1,000 users included. By our arithmetic, at 1,000 users with one source each Terra comes to $899 a month on annual billing, against $999 on ROOK's Core+ and $299 on Sahha's Starter; at 5,000 it is $4,899, against $999 on Core+ and $1,499 on Sahha's Pro. Terra costs more per user at a few thousand users and offers, in return, delivery to your own storage (its plan lists \"Access to 9 destinations\", such as AWS S3, Google Cloud Storage and MongoDB) and lab ordering.\n\n- Per-user price sheets in detail: [ROOK API pricing](/pricing/rook-api-pricing), [Junction API pricing](/pricing/junction-api-pricing), [Sahha API pricing](/pricing/sahha-api-pricing).\n- The same user counts run through every vendor: [health-data aggregator pricing](/pricing/health-data-aggregator-pricing).\n- If Terra does not fit: [Terra alternatives](/alternatives/terra-alternatives).\n\n## What we could not verify\n\n- Whether the $0.003 rate applies only to credits past 1,000,000, as we assume, or to every extra credit once you pass it.\n- Whether monthly billing changes the per-credit rates; the tier table names no billing period.\n- The Health Rewards price: the pricing page says from $499 a month, the docs say contact Terra.\n- Enterprise prices and terms, and the price of lab and DNA tests.\n\n*Prices above are from Terra's pages as read on November 4, 2026. Re-read the live pricing page and pricing docs before you budget.*",
    "faqs": [
      {
        "q": "How do Terra's Unified API credits work?",
        "a": "Terra's Quick Start plan includes 100,000 Unified API credits a month, which reset each billing period and do not roll over. As of November 4, 2026, each active authentication, meaning one data source one user has connected, costs 200 credits a month, the first 400 events per source each month are free, and further events cost 0.5 credits. Extra credits cost $0.005, falling to $0.003 past 1,000,000 a month."
      },
      {
        "q": "Is Terra cheaper on annual billing?",
        "a": "Yes, at the subscription level. Terra's pricing FAQ, read on November 4, 2026, says subscriptions start from $399 a month billed annually or $499 a month billed monthly, each including 100,000 Unified API credits. Its credit tier table names no billing period, so we assume extra credits cost the same either way; confirm that with Terra before you model growth."
      },
      {
        "q": "How much does Terra cost for 1,000 users?",
        "a": "About $899 a month on annual billing, or $999 billed monthly, by our arithmetic from Terra's list prices on November 4, 2026, if each user connects one source and stays inside the free 400 events. 1,000 sources use 200,000 credits; 100,000 are included and the other 100,000 cost $0.005 each. Two sources per user doubles the credits. This is our calculation, not a quote."
      },
      {
        "q": "Does Terra's Quick Start plan include a BAA?",
        "a": "No. As of November 4, 2026, Terra's pricing page lists a signed BAA (data protection agreement) among the Enterprise plan's items, alongside tailored MSAs and SLAs, a dedicated server and data storage, and Enterprise is a custom quote. Whether your product needs a BAA depends on your role under HIPAA."
      }
    ],
    "related": [
      {
        "href": "/integrate/terra-api",
        "label": "Integrate the Terra API"
      },
      {
        "href": "/alternatives/terra-alternatives",
        "label": "Terra alternatives"
      },
      {
        "href": "/pricing/health-data-aggregator-pricing",
        "label": "Health-data aggregator pricing compared"
      },
      {
        "href": "/pricing/rook-api-pricing",
        "label": "ROOK API pricing"
      },
      {
        "href": "/compare/terra-vs-rook",
        "label": "Terra vs ROOK"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Terra's credits, add-ons and plan prices change. Subscribe and we will tell you when a rate, an allowance or the BAA tier moves."
    },
    "sources": [
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-11-04",
        "note": "Quick Start and Enterprise, credits FAQ, add-ons, BAA, destinations (snapshot)"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/pricing",
        "checked": "2026-11-04",
        "note": "credit consumption, tiers, spike protection, add-on table (snapshot)"
      },
      {
        "url": "https://tryterra.co/",
        "checked": "2026-11-04",
        "note": "lab and DNA test ordering (snapshot)"
      },
      {
        "url": "https://tryrook.io/pricing/",
        "checked": "2026-11-04",
        "note": "ROOK plans for comparison (snapshot)"
      },
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-11-04",
        "note": "Junction Launch for comparison (snapshot)"
      },
      {
        "url": "https://sahha.ai/pricing/",
        "checked": "2026-11-04",
        "note": "Sahha plans for comparison (snapshot)"
      }
    ]
  },
  {
    "slug": "rook-api-pricing",
    "primaryQuery": "rook api pricing",
    "h1": "ROOK API Pricing (tryrook.io): Plans, Active Users and Add-ons",
    "metaTitle": "ROOK API Pricing (2026): Core, Core+, Business, Add-ons",
    "metaDescription": "ROOK's plans as of November 2026: Core $399 a month for 750 active users, Core+ $999 for 5,000, Business $1,999 for 15,000, add-ons and a 12-month term.",
    "updated": "2026-11-04",
    "answer": "As of November 4, 2026, ROOK's pricing page lists Core at $399 a month for up to 750 active users, Core+ at $999 for up to 5,000, Business at $1,999 for up to 15,000, and a custom Enterprise plan with unlimited users. On Core, add-ons such as Health Scores or Granular Data cost $79 to $499 a month each; Core+ includes three of your choice and Business includes all of them. ROOK's standard contract term is 12 months with 30 days' notice to cancel, and past a plan's active-user limit billing adjusts by usage at a rate its sales team shares when you contract.",
    "body": "## What ROOK charges\n\nROOK's pricing page says \"ROOK pricing is based on the plan and the number of active users, with usage-based billing and the flexibility to activate only the products and add-ons needed.\" As we read it on November 4, 2026:\n\n| Plan | Price a month | Active users | What the plan adds |\n|---|---|---|---|\n| Core | $399 | Up to 750 | All ROOK Connect Wearable API integrations, multiple data sources per user, the developer and admin portal, sandbox and production, email and Intercom support, basic SLAs |\n| Core+ | $999 | Up to 5,000 | Everything in Core and 3 free add-ons of your choice |\n| Business | $1,999 | Up to 15,000 | Everything in Core+, assisted onboarding with a CS engineer, advanced SLAs, all products and add-ons included |\n| Enterprise | Custom | Unlimited | Enterprise SLAs, a dedicated CS engineer, dedicated servers, custom integrations, an enterprise contracting process |\n\nThe page marks Business \"Most popular\". Past a plan's ceiling, \"billing adjusts based on usage\", and \"The sales team shares the details at the time of contracting.\" Every page on this site about ROOK is collected in the [ROOK API overview](/apis/rook).\n\n## Products and add-ons by plan\n\nThe Wearable API and the Medical Device API are included on every plan; the EHR/EMR API is a waitlist item. The rest is priced per month on Core:\n\n| Product or add-on | Core | Core+ | Business and Enterprise |\n|---|---|---|---|\n| ROOK App | +$499 | One of the 3 free | Included |\n| Health Scores, User Health Profiles, Health Monitor | +$249 each | One of the 3 free | Included |\n| Granular Data, Steps Events in API, Multiple Accounts and Instances | +$249 each | One of the 3 free | Included |\n| Proprietary and Unstructured Data | +$149 | One of the 3 free | Included |\n| Notification Webhook | +$99 | One of the 3 free | Included |\n| Clinical Ready (FHIR R4) | +$79 | One of the 3 free | Included |\n| Basic Auth and Okta Token, Branded Auth | +$249 each | +$249 each | Included |\n\nThe callback URL, pre-existing data and medical-device metadata are included on every plan. Branded Auth is marked \"On hold\". On Core+, \"the listed price applies from the fourth on\".\n\n## Lab Data API, billed by files\n\n\"Lab Data API is billed by the files processed each month, on every plan.\" Starter is $249 a month for up to 300 files and Growth $299 for up to 750; six more tiers run from $349 up to $1,299 for up to 20,000 files a month, and above that the price is custom.\n\n## Our arithmetic\n\nOur calculations from the list prices, not a quote from ROOK:\n\n- **Price per active user at each ceiling.** Core is about $0.53 a user at 750, Core+ about $0.20 at 5,000, and Business about $0.13 at 15,000.\n- **Core+ can be cheaper than Core below 750 users.** Core with three $249 add-ons costs $1,146 a month ($399 plus $747); Core+ costs $999 with three add-ons included. With two $249 add-ons, Core ($897) is still cheaper.\n- **Between ceilings you pay for the next plan.** At 751 to 5,000 active users the list price is Core+, $999, unless ROOK's unpublished usage rate past Core's ceiling comes to less.\n\n## Contract, payment and trial\n\n- **Term.** \"ROOK's standard contract term is 12 months, with the flexibility to cancel with 30 days' prior notice.\"\n- **Trial.** ROOK \"provides Sandbox access to test the portal and integration before enabling Production\". Production \"requires an active plan and execution of the applicable agreements.\"\n- **Payment.** \"ROOK accepts card payments through Stripe\"; bank transfer is confirmed per agreement.\n- **Startups.** \"Entry plans, discounts, and startup programs can change over time\", so ask ROOK's sales team.\n- **BAA.** ROOK signs one \"when the customer is a Covered Entity or Business Associate and a BAA applies to the relationship\", with eligibility reviewed during contracting. Its compliance page says it \"signs BAAs with covered entities\" and processes EU personal data under GDPR as a data processor. This is general information, not legal advice; see [HIPAA for fitness apps](/compliance/hipaa-compliance-fitness-app).\n\n## What the plans connect to\n\nROOK's data-sources page says it covers \"over 400 health data sources and wearable devices\", through direct APIs for cloud providers such as Fitbit, Garmin, Oura, Polar and Withings, and through SDKs for Apple Health and Health Connect. For four providers there is a cost in time rather than money: its docs say clients must create their own developer accounts with Dexcom, Samsung Health, Strava and WHOOP, a process that \"can take several weeks\".\n\n## Evaluating ROOK on price\n\nIf ROOK's plans are the ones you are pricing, check four things against your own product:\n\n- **Your active-user count a year out.** The contract is 12 months, so price the plan you will be on, not the one you start on.\n- **The add-ons you need.** Count them: three or more on Core is where Core+ wins.\n- **Lab report volume.** The Lab Data API is billed by files on every plan, so model your files a month separately.\n- **Your own developer accounts.** Dexcom, Samsung Health, Strava and WHOOP need them; start those applications early.\n\nFor ROOK's data model, delivery and normalization, see the evaluation section of [Terra vs ROOK](/compare/terra-vs-rook).\n\n## How it compares\n\nAt list price on November 4, 2026, ROOK's Core at $399 for 750 active users matches Terra's $399 annual entry price, which includes 100,000 credits, enough for 500 connected sources at 200 credits each. Junction's Launch is a flat $300 a month for up to 500 connected users, and Sahha's Starter $299 a month billed annually with 1,000 users included. By our arithmetic ROOK stays flat longer than Terra: at 5,000 users with one source each, Core+ is $999 against about $4,899 on Terra. See [Terra API pricing](/pricing/terra-api-pricing), [Junction API pricing](/pricing/junction-api-pricing), the side-by-side [aggregator pricing](/pricing/health-data-aggregator-pricing), and [ROOK alternatives](/alternatives/rook-alternatives) if ROOK does not fit.\n\n## What we could not verify\n\n- The usage rate past each plan's active-user limit; ROOK shares it at contracting.\n- How ROOK defines an active user for billing; the pricing page uses the term without defining it.\n- The prices of the six middle Lab Data API tiers, which the page summarizes as \"From $349 USD / month\".\n\n*Prices and add-ons above are from ROOK's pricing page as read on November 4, 2026. Re-read it before you sign.*",
    "faqs": [
      {
        "q": "What happens when I pass my ROOK plan's active-user limit?",
        "a": "ROOK's pricing page, read on November 4, 2026, says each plan includes an active-user limit and that beyond it billing adjusts based on usage; the sales team shares the details at contracting. It does not publish the rate. The next plan's list price is the ceiling to compare against: Core+ is $999 a month for up to 5,000 active users and Business $1,999 for up to 15,000."
      },
      {
        "q": "Is ROOK Core+ cheaper than Core with add-ons?",
        "a": "From three add-ons, by our arithmetic. As of November 4, 2026, most ROOK add-ons cost $249 a month each on Core, so Core with three of them is $1,146, while Core+ costs $999 and includes three add-ons of your choice, plus a higher ceiling of 5,000 active users. With two $249 add-ons, Core at $897 is still cheaper. This is our calculation from list prices, not a quote."
      },
      {
        "q": "How is ROOK's Lab Data API billed?",
        "a": "By files processed each month, on every plan, separately from the active-user price. As of November 4, 2026, ROOK lists Starter at $249 a month for up to 300 files, Growth at $299 for up to 750, six more tiers from $349 to $1,299 for up to 20,000 files, and custom pricing above 20,000 files a month."
      },
      {
        "q": "Can I cancel a ROOK contract early?",
        "a": "ROOK's pricing FAQ, read on November 4, 2026, says its standard contract term is 12 months, with the flexibility to cancel with 30 days' prior notice. Check the notice clause in the agreement you sign, since Enterprise contracts go through a separate contracting process."
      }
    ],
    "related": [
      {
        "href": "/compare/terra-vs-rook",
        "label": "Terra vs ROOK"
      },
      {
        "href": "/alternatives/rook-alternatives",
        "label": "ROOK alternatives"
      },
      {
        "href": "/pricing/terra-api-pricing",
        "label": "Terra API pricing"
      },
      {
        "href": "/pricing/health-data-aggregator-pricing",
        "label": "Health-data aggregator pricing compared"
      },
      {
        "href": "/compare/rook-vs-spike",
        "label": "ROOK vs Spike"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "ROOK reshuffles its add-ons and tiers. Subscribe and we will tell you when a plan price, an active-user ceiling or the contract term changes."
    },
    "sources": [
      {
        "url": "https://tryrook.io/pricing/",
        "checked": "2026-11-04",
        "note": "plans, add-ons by plan, Lab Data API tiers, pricing FAQ (snapshot)"
      },
      {
        "url": "https://tryrook.io/compliance/",
        "checked": "2026-11-04",
        "note": "BAA with covered entities, GDPR processor (snapshot)"
      },
      {
        "url": "https://docs.tryrook.io/data-sources/",
        "checked": "2026-11-04",
        "note": "400+ sources, own developer accounts (snapshot)"
      },
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-11-04",
        "note": "Terra entry price for comparison (snapshot)"
      },
      {
        "url": "https://docs.tryterra.co/unified-api/pricing",
        "checked": "2026-11-04",
        "note": "Terra credits for comparison (snapshot)"
      },
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-11-04",
        "note": "Junction Launch for comparison (snapshot)"
      },
      {
        "url": "https://sahha.ai/pricing/",
        "checked": "2026-11-04",
        "note": "Sahha Starter for comparison (snapshot)"
      }
    ]
  },
  {
    "slug": "junction-api-pricing",
    "primaryQuery": "junction api pricing",
    "h1": "Junction API Pricing (formerly Vital): Launch, Enterprise and Labs",
    "metaTitle": "Junction API Pricing (2026): $300 Launch Plan vs Enterprise",
    "metaDescription": "Junction (ex-Vital) lists Launch at $300 a month for up to 500 connected users, billed monthly; labs, unlimited users and the BAA are on custom Enterprise.",
    "updated": "2026-11-04",
    "answer": "As of November 4, 2026, Junction's pricing page lists two plans: Launch at a flat $300 a month, billed monthly, for 1 to 500 connected users and 300+ devices, and Enterprise at a custom price, billed annually, with unlimited users. Lab testing, the signed HIPAA Business Associate Agreement, custom OAuth credentials, ETL pipelines and uptime SLAs are Enterprise items. Junction offers no startup discount, and its sandbox and developer docs are free, so you can build an integration before you pay.",
    "body": "## What Junction charges\n\nJunction, the aggregator this site used to cover as Vital, publishes two plans. As we read its pricing page on November 4, 2026:\n\n| Plan | Price | Billing | Connected users | What it is for |\n|---|---|---|---|---|\n| Launch | $300 a month | Monthly | 1 to 500 | \"Wearables\": \"For startups and scaleups shipping on health data.\" |\n| Enterprise | Custom | Annually | Unlimited | \"Wearables + Lab testing\": \"For organizations that need scale, SLAs, and white-glove support.\" |\n\nThe page's headline promise is \"Two plans, no per-seat surprises.\" Every page on this site about Junction is collected in the [Junction API overview](/apis/junction); for how it differs from Terra, see [Terra vs Vital (Junction)](/fitness-apis/terra-vs-vital).\n\n## What each plan includes\n\nThe page's per-plan lists, read side by side:\n\n| | Launch | Enterprise adds |\n|---|---|---|\n| Devices | 300+ device integrations, the Link widget, sandbox and developer docs | Premium and Bluetooth integrations, custom OAuth credentials, the Junction iOS app, prioritized integration requests |\n| Data | Usage analytics, normalized device metrics | The Analytics API, ETL pipelines to your warehouse |\n| Labs | None | The lab testing API, a nationwide lab network (NY, NJ and RI included), at-home kits and phlebotomy, custom test panels, operations support six days a week |\n| Compliance | HIPAA compliant, GDPR ready | The signed HIPAA Business Associate Agreement, SOC 2 Type 2 and ISO 27001 reports, customer-managed encryption keys |\n| Support | Community Slack, basic implementation support | White-glove implementation, a dedicated Slack channel, uptime SLAs, volume discounts |\n\nJunction's FAQ puts the dividing line in one sentence: \"Move to Enterprise when you need lab testing, unlimited users, uptime SLAs, or a signed BAA.\"\n\n## Our arithmetic\n\nLaunch is a flat fee, so its price per user falls as you fill it. By our arithmetic from the list price: $3.00 a connected user a month at 100 users, $1.20 at 250 and $0.60 at 500. There is no published price past 500: \"If you expect to grow past that, talk to sales and we will size an Enterprise plan around your volume.\" So Junction's list price answers the budget question only up to 500 connected users.\n\n## No discount, free to build\n\n- **No startup discount.** \"Do you offer startup discounts? No.\" Junction's reason is a marketing claim, that \"Launch is the cheapest plan on the market at $300 a month\"; volume discounts are an Enterprise item.\n- **Free to build.** \"The sandbox and developer docs are free, so your team can build and test a full integration before committing to a plan.\" Its docs also offer Demo Connections, which \"emit synthetic data mimicking selected providers\".\n- **No annual contract on Launch.** \"Launch is billed monthly, so there is no annual contract to get started.\"\n- **Time to live.** \"Device data is typically flowing within days of picking up the API keys.\"\n\n## What lab testing costs you in time and volume\n\nLabs are Enterprise only, and Junction does not publish the plan's price or the tests' prices. What it does publish:\n\n- \"There are no upcharges on the tests themselves.\"\n- Setup takes \"about 4-6 weeks\" depending on customization.\n- \"Our current minimum order quantity is 250 kits\", with smaller quantities on request.\n- It uses \"CLIA and CAP certified labs\", and provides \"the doctor's order for the test\" but no physician consults.\n- Results come \"within 2-3 days\" of the sample reaching the lab, in business days.\n\n## Evaluating Junction on price\n\nIf Junction is the API you are evaluating, check four things first:\n\n- **Your users in a year.** Past 500 connected users you are on a custom Enterprise quote, billed annually.\n- **Whether you need a BAA.** It is an Enterprise item, so a HIPAA covered entity or business associate is pricing Enterprise from day one. See [HIPAA for fitness apps](/compliance/hipaa-compliance-fitness-app); this is general information, not legal advice.\n- **Whose OAuth credentials.** Custom OAuth credentials appear in Enterprise's list, not Launch's; if your users must see your app's name on a provider's consent screen, ask Junction what Launch shows them.\n- **Labs.** A 250-kit minimum and four to six weeks of setup are commitments to plan around.\n\n## How it compares\n\nAt list price on November 4, 2026, Junction's $300 Launch, billed monthly with no annual contract, sits beside the other entry prices we read that day: Terra's Quick Start is $499 billed monthly or $399 billed annually, ROOK's Core $399 a month for up to 750 active users, and Sahha's Starter $299 a month billed annually with 1,000 users. Above 500 users the comparison turns on Junction's Enterprise quote, which we cannot see. See [Terra API pricing](/pricing/terra-api-pricing), [ROOK API pricing](/pricing/rook-api-pricing) and the side-by-side [aggregator pricing](/pricing/health-data-aggregator-pricing); for all the options, the [health-data aggregator comparison](/fitness-apis/health-data-aggregator-apis).\n\n## What we could not verify\n\n- Enterprise prices, and the prices of lab tests.\n- What counts as a connected user for Launch's 500 limit.\n- What \"Basic integrations\" on Launch's card leaves out compared with the \"Premium and Bluetooth integrations\" listed under Enterprise.\n- The Vital name: the Junction pages we read on November 4, 2026 do not mention it, so the rename is as recorded on [Terra vs Vital (Junction)](/fitness-apis/terra-vs-vital).\n\n*Plans above are from Junction's pages as read on November 4, 2026. Re-read the live pricing page before you budget.*",
    "faqs": [
      {
        "q": "What happens when a Junction app passes 500 connected users?",
        "a": "It moves to Enterprise. As of November 4, 2026, Junction's Launch plan covers 1 to 500 connected users for $300 a month, and its FAQ says that if you expect to grow past that, its sales team sizes an Enterprise plan around your volume, with unlimited users, volume discounts and uptime SLAs. Enterprise is billed annually at a custom price Junction does not publish."
      },
      {
        "q": "Does Junction's Launch plan include lab testing?",
        "a": "No. As of November 4, 2026, Junction's pricing page lists the lab testing API, its nationwide lab network, at-home kits and phlebotomy and custom panels under Enterprise only. Junction says there are no upcharges on the tests themselves, that setup takes about four to six weeks, and that the current minimum order is 250 kits."
      },
      {
        "q": "Does Junction offer a startup discount?",
        "a": "No. Junction's pricing FAQ, read on November 4, 2026, answers that question with no, calling its $300-a-month Launch plan the cheapest on the market, which is its own marketing claim. Volume discounts are listed under Enterprise. The sandbox and developer docs are free, and Launch is billed monthly with no annual contract."
      },
      {
        "q": "Which Junction plan includes a BAA?",
        "a": "Enterprise. Junction's pricing FAQ, read on November 4, 2026, says every plan handles data in a HIPAA-compliant way, and that the signed Business Associate Agreement, its SOC 2 Type 2 and ISO 27001 reports and customer-managed encryption keys are part of Enterprise. Whether you need a BAA depends on your role under HIPAA."
      }
    ],
    "related": [
      {
        "href": "/fitness-apis/terra-vs-vital",
        "label": "Terra vs Vital (Junction)"
      },
      {
        "href": "/pricing/terra-api-pricing",
        "label": "Terra API pricing"
      },
      {
        "href": "/pricing/rook-api-pricing",
        "label": "ROOK API pricing"
      },
      {
        "href": "/pricing/health-data-aggregator-pricing",
        "label": "Health-data aggregator pricing compared"
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "label": "Best health-data aggregator APIs"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Junction's plans are short and they change. Subscribe and we will tell you when the Launch price, its user limit or what Enterprise includes moves."
    },
    "sources": [
      {
        "url": "https://www.junction.com/pricing",
        "checked": "2026-11-04",
        "note": "Launch and Enterprise plans, per-plan lists, pricing and lab FAQ (snapshot)"
      },
      {
        "url": "https://www.junction.com/",
        "checked": "2026-11-04",
        "note": "300+ devices, labs in all 50 states (snapshot)"
      },
      {
        "url": "https://docs.junction.com/home/welcome",
        "checked": "2026-11-04",
        "note": "Demo Connections synthetic data (snapshot)"
      },
      {
        "url": "https://tryterra.co/pricing",
        "checked": "2026-11-04",
        "note": "Terra entry price for comparison (snapshot)"
      },
      {
        "url": "https://tryrook.io/pricing/",
        "checked": "2026-11-04",
        "note": "ROOK Core for comparison (snapshot)"
      },
      {
        "url": "https://sahha.ai/pricing/",
        "checked": "2026-11-04",
        "note": "Sahha Starter for comparison (snapshot)"
      }
    ]
  },
  {
    "slug": "nutritionix-api-pricing",
    "primaryQuery": "nutritionix api pricing",
    "h1": "Nutritionix API Pricing: Plans, Active-User Limits and Trials",
    "metaTitle": "Nutritionix API Pricing (2026): Starter, MVP, Unicorn Plans",
    "metaDescription": "Nutritionix lists Starter at $499 a month for 200 active users, MVP at $999 for 1,000 and Unicorn from $1,850, billed annually. No public free tier.",
    "updated": "2026-11-04",
    "answer": "As of November 4, 2026, Nutritionix's API page lists four plans, billed annually: a free Business Trial for up to 2 monthly active users, Starter at $499 a month for up to 200, MVP at $999 for up to 1,000, and Unicorn from $1,850 a month with a customizable user count. Its developer portal says it no longer keeps a public free-access tier and offers limited trial accounts through its sales team, and the API page says it no longer offers non-commercial free trials. Freemium apps, hardware products and apps above 100K monthly active users are sent to a custom plan.",
    "body": "## What Nutritionix charges\n\nNutritionix publishes its plan table on its API page. As we read it on November 4, 2026:\n\n| Plan | List price | Monthly active users | Attribution |\n|---|---|---|---|\n| Business Trial | Free | Up to 2 | Required |\n| Starter | $499 a month | Up to 200 | Required |\n| MVP | $999 a month | Up to 1,000 | Required |\n| Unicorn | From $1,850 a month | Customizable | \"Removable Option\" |\n\n\"API plans are billed annually.\" The page also says: \"If you have a freemium app business model, sell a hardware product, or have more than 100K monthly active users, please contact us to discuss a customized pricing plan to fit your needs.\" Every page on this site about Nutritionix is collected in the [Nutritionix API overview](/apis/nutritionix); to call it, see the [Nutritionix API integration guide](/integrate/nutritionix-api).\n\n## The free trial is no longer public\n\nThe plan table still shows a free Business Trial with a \"Request an API Key\" row, but Nutritionix's developer portal tells a different story: \"due to increased misuse of free trial accounts, we are no longer able to maintain a public free-access tier.\" Instead, for \"a commercial, research, or enterprise application\", its team will \"provide a limited trial account tailored to your use case\" after you contact sales. The API page's FAQ adds: \"we no longer offer non-commercial free trials.\" Plan for a sales conversation before your first API key.\n\n## Our arithmetic\n\nOur calculations from the list prices, not a quote from Nutritionix:\n\n| Plan | A year at list price | Price per active user at the limit |\n|---|---|---|\n| Starter | $5,988 | About $2.50 |\n| MVP | $11,988 | About $1.00 |\n| Unicorn | From $22,200 | Depends on the users you negotiate |\n\nBecause billing is annual, the commitment is the yearly figure, not the monthly one. Your 201st monthly active user moves you from Starter to MVP, doubling the list price.\n\n**Non-profits.** \"For non-profits on annual pricing plans over $6K/year, we offer a 10% discount.\" By our arithmetic Starter, at $5,988 a year, sits just under that line; MVP clears it, so the discount would be about $1,199 a year.\n\n## What the price buys\n\nNutritionix's API page describes natural-language food logging (\"Turn spoken text into precise nutrition analysis\"), autocomplete search, common foods built from the USDA database and curated by its dietitians, and \"over 1M grocery foods with barcodes and 203K restaurant foods\". The table's other rows are Natural Language Engine, Barcode Scanning, Derived Wellness Claims, Caching Allowed, Request Database Additions, Support and an uptime guarantee of 99.9%. Which plan gets which of those is shown with marks that did not come through in the page text we read, so confirm the row you care about, caching above all, with Nutritionix.\n\n**Bulk licensing instead.** If you would rather hold the data, Nutritionix sells \"a monthly export of our entire database in CSV format\" under Bulk Database Licensing, priced by contact.\n\n**The company behind it.** The site's footer reads \"© 2026 Syndigo LLC\", and its homepage says \"Our full website is temporarily offline while we roll out major upgrades\", with the database and API \"still available\" to registered partners.\n\n## Evaluating Nutritionix on price\n\nIf Nutritionix is the API you are evaluating, check four things first:\n\n- **Your monthly active users.** The plan limits are 2, 200 and 1,000, and Nutritionix's pages we read do not define a monthly active user; ask how it counts one.\n- **Caching.** If you plan to store results, confirm that your plan allows caching.\n- **Attribution.** It is required on every plan below Unicorn, which offers a removable option.\n- **Your business model.** Freemium apps and hardware products are sent to a custom plan, so the table may not apply to you at all.\n\n## How it compares\n\nNutritionix's entry price is higher than most nutrition data sources this site covers, several of which are free. [Nutrition API pricing](/pricing/nutrition-api-pricing) compares the field, [Nutritionix vs Edamam](/compare/nutritionix-vs-edamam) the closest commercial pair, and [Nutritionix alternatives](/alternatives/nutritionix-alternatives) the free and paid options if the plans do not fit.\n\n## What we could not verify\n\n- Which features each plan includes; the plan table's marks are images.\n- How Nutritionix counts a monthly active user.\n- Which plans the Support and uptime rows apply to: the page text shows three values each for four plans.\n- Whether a Business Trial key can still be requested self-serve, since the developer portal says trials now go through sales.\n\n*Plans above are from Nutritionix's pages as read on November 4, 2026. Re-read the live API page before you sign.*",
    "faqs": [
      {
        "q": "Can I still sign up for a free Nutritionix API key?",
        "a": "Not publicly. As of November 4, 2026, Nutritionix's developer portal says misuse of free trial accounts means it no longer maintains a public free-access tier, and that its sales team provides limited trial accounts for commercial, research or enterprise projects. Its API page also says it no longer offers non-commercial free trials, although its plan table still lists a free Business Trial for 2 active users."
      },
      {
        "q": "How much does Nutritionix cost per year?",
        "a": "By our arithmetic from its list prices on November 4, 2026: $5,988 for Starter ($499 a month, up to 200 monthly active users), $11,988 for MVP ($999 a month, up to 1,000) and from $22,200 for Unicorn (from $1,850 a month). Nutritionix bills API plans annually, so the yearly figure is the commitment. Freemium and hardware products get a custom plan."
      },
      {
        "q": "Which Nutritionix plan lets me remove attribution?",
        "a": "Only Unicorn. Nutritionix's plan table, read on November 4, 2026, shows attribution as required on the Business Trial, Starter and MVP plans and a removable option on Unicorn, which starts at $1,850 a month billed annually. If your design cannot show a Nutritionix credit, price Unicorn."
      },
      {
        "q": "Does Nutritionix offer a non-profit discount?",
        "a": "Yes, above a threshold. Its API page, read on November 4, 2026, says non-profits on annual pricing plans over $6K a year get a 10% discount. By our arithmetic, Starter at $5,988 a year falls just below that line and MVP at $11,988 clears it, for a discount of about $1,199 a year."
      }
    ],
    "related": [
      {
        "href": "/integrate/nutritionix-api",
        "label": "Integrate the Nutritionix API"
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
        "href": "/pricing/nutrition-api-pricing",
        "label": "Nutrition API pricing"
      },
      {
        "href": "/pricing",
        "label": "All fitness & health API pricing"
      }
    ],
    "cta": {
      "pitch": "Nutritionix changed its trial policy without much notice. Subscribe and we will tell you when its plans, limits or trial terms move again."
    },
    "sources": [
      {
        "url": "https://www.nutritionix.com/api",
        "checked": "2026-11-04",
        "note": "plan table, annual billing, custom plans, FAQ, data coverage (snapshot)"
      },
      {
        "url": "https://developer.nutritionix.com/",
        "checked": "2026-11-04",
        "note": "no public free-access tier, limited trials via sales (snapshot)"
      },
      {
        "url": "https://www.nutritionix.com/",
        "checked": "2026-11-04",
        "note": "site offline notice, bulk licensing, Syndigo (snapshot)"
      }
    ]
  }
];
