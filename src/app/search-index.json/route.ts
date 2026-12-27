import { getAllPosts } from "@/lib/posts";
import { releasedEntries, PILLAR_PATH } from "@/data/fitnessApis";
import { releasedGuides, GUIDES_PATH } from "@/data/guides";
import { releasedBuilds, BUILD_PATH } from "@/data/build";
import { releasedIntegrations, INTEGRATE_PATH } from "@/data/integrate";
import { releasedFixes, FIX_PATH } from "@/data/fix";
import { releasedLearn, LEARN_PATH } from "@/data/learn";
import { releasedAlternatives, ALTERNATIVES_PATH } from "@/data/alternatives";
import { releasedCompliance, COMPLIANCE_PATH } from "@/data/compliance";
import { releasedMigrate, MIGRATE_PATH } from "@/data/migrate";
import { releasedPricing, PRICING_PATH } from "@/data/pricing";
import { releasedCompare, COMPARE_PATH } from "@/data/compare";
import { releasedData, DATA_PATH } from "@/data/healthData";
import { releasedMotion, MOTION_PATH } from "@/data/motion";
import { releasedAi, AI_PATH } from "@/data/ai";
import { releasedArchitecture, ARCHITECTURE_PATH } from "@/data/architecture";
import { releasedTesting, TEST_PATH } from "@/data/testing";
import { releasedCookbook, COOKBOOK_PATH } from "@/data/cookbook";
import { releasedDevices, DEVICES_PATH } from "@/data/devices";
import { releasedEngagement, ENGAGEMENT_PATH } from "@/data/engagement";
import { releasedWatchApps, WATCH_PATH } from "@/data/watchApps";
import { releasedAccessibility, A11Y_PATH } from "@/data/accessibility";
import { API_ENTRIES, APIS_PATH, CATEGORY_LABELS, DEV_COST_LABELS } from "@/data/apis";
import { vendorChangesPath, vendorTimelines } from "@/lib/vendorChanges";
import { releasedHkGroups, HK_BASE } from "@/data/hkGroupPages";
import { HK_IDENTIFIERS } from "@/data/healthkitIdentifiers";
import { releasedAudioCoaching, AUDIO_PATH } from "@/data/audioCoaching";
import { releasedHealthkitQueries, HKQ_PATH } from "@/data/healthkitQueries";
import { releasedPhoneSensors, SENSORS_PATH } from "@/data/phoneSensors";
import { releasedHealthConnectApi, HCAPI_PATH } from "@/data/healthConnectApi";
import { releasedOwnYourData, OWN_DATA_PATH } from "@/data/ownYourData";
import { HK_METADATA_KEYS } from "@/data/healthkitMetadataKeys";
import { HS_DATA_TYPES } from "@/data/healthServicesDataTypes";
import { POSE_SCHEMES } from "@/data/poseKeypoints";
import { POSE_BASE, schemeDescription, schemeTitle, schemePath } from "@/data/poseKeypointPages";
import { MCP_HEALTH_SERVERS } from "@/data/mcpHealthServers";
import { BT_ALL, BT_BASE, BT_PAGES, BT_HUB_TITLE, btDescription, btHubDescription, btPath, btTitle } from "@/data/btPages";
import {
  HUB_TITLE as WT_HUB_TITLE,
  PLATFORM_ORDER as WT_PLATFORM_ORDER,
  WT_BASE,
  activityDescription as wtActivityDescription,
  activityPath as wtActivityPath,
  activityRows as wtActivityRows,
  activityTitle as wtActivityTitle,
  constantsOf as wtConstantsOf,
  hubDescription as wtHubDescription,
  platform as wtPlatform,
  platformDescription as wtPlatformDescription,
  platformPath as wtPlatformPath,
  platformTitle as wtPlatformTitle,
} from "@/data/workoutTypePages";
import {
  orderedRecords,
  recordPath,
  recordTitle,
  recordDescription,
  shortPermission,
  hcTotals,
  HC_BASE,
  HC_PERMISSIONS_PATH,
  HC_AGGREGATES_PATH,
} from "@/data/hcPages";
import { LIBRARIES_BASE, LIBRARY_COMPARISONS, libraryPages } from "@/data/librariesEditorial";
import { LIBRARY_LANDINGS, landingDescription, landingPackages, landingPath, landingTitle } from "@/data/librariesLandings";
import { hkVersionPages, versionTitle, versionDescription, versionPrimaryQuery } from "@/lib/hkVersions";
import { HC_ERROR_CONSTANTS } from "@/data/errorCodes";
import { HC_RELEASES } from "@/data/hcReleases";
import { hkPageIdentifiers, hkIdentifierPath, hkPageTitle, hkPageDescription } from "@/data/hkIdentifierPages";
import { hsPageTypes, hsDataTypePath, hsPageTitle, hsPageDescription } from "@/data/hsDataTypePages";
import {
  GHAPI_PATHS,
  GHAPI_TOPICS,
  allTypes as ghapiTypes,
  ghapiTotals,
  opNames as ghapiOpNames,
  typeDescription as ghapiTypeDescription,
  typePath as ghapiTypePath,
  typeTitle as ghapiTypeTitle,
} from "@/data/ghapiPages";
import { MACHINE_CACHE_CONTROL } from "@/lib/machineHeaders";

/**
 * Site search index — generated from the same data modules as the pages
 * (identical pattern to llms.txt), so it can never drift from what's
 * actually published. The client fetches it once on first search
 * interaction.
 *
 * Record: [path, title, description, extra-match-text, kind?]
 *
 * Every FAQ on every spoke is its own record, addressed at its `#faq-N`
 * anchor. People search in questions — "why is my fitbit token 401" is a
 * question we have answered on a page whose title says none of those words,
 * and title-only matching could never find it. The answer text is truncated
 * because this file is downloaded before anyone has typed anything.
 */
export const dynamic = "force-static";

type Rec = [string, string, string, string] | [string, string, string, string, string];

/** FAQ answers are indexed as a preview, not in full — this file is a
 *  download, and the page itself is one click away. */
function preview(s: string, max = 180): string {
  const t = s.trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return `${(sp > max * 0.6 ? cut.slice(0, sp) : cut).trimEnd()}…`;
}

export function GET() {
  const recs: Rec[] = [];
  const add = (path: string, title: string, desc: string, extra = "") =>
    recs.push([path, title, desc, extra]);

  const clusters: [
    string,
    string,
    {
      slug: string;
      h1: string;
      metaDescription: string;
      primaryQuery: string;
      faqs: { q: string; a: string }[];
    }[],
  ][] = [
    [PILLAR_PATH, "Fitness APIs", releasedEntries()],
    [GUIDES_PATH, "Guides", releasedGuides()],
    [BUILD_PATH, "Build", releasedBuilds()],
    [INTEGRATE_PATH, "Integrate", releasedIntegrations()],
    [FIX_PATH, "Fix", releasedFixes()],
    [LEARN_PATH, "Learn", releasedLearn()],
    [ALTERNATIVES_PATH, "Alternatives", releasedAlternatives()],
    [COMPLIANCE_PATH, "Compliance", releasedCompliance()],
    [MIGRATE_PATH, "Migrate", releasedMigrate()],
    [PRICING_PATH, "Pricing", releasedPricing()],
    [COMPARE_PATH, "Compare", releasedCompare()],
    [DATA_PATH, "Health Data", releasedData()],
    [MOTION_PATH, "AI Motion", releasedMotion()],
    [AI_PATH, "AI Features", releasedAi()],
    [ARCHITECTURE_PATH, "Architecture", releasedArchitecture()],
    [TEST_PATH, "Testing", releasedTesting()],
    [COOKBOOK_PATH, "Cookbook", releasedCookbook()],
    [DEVICES_PATH, "Connected Devices", releasedDevices()],
    [ENGAGEMENT_PATH, "Engagement & Retention", releasedEngagement()],
    [WATCH_PATH, "Watch Apps", releasedWatchApps()],
    [A11Y_PATH, "Accessibility", releasedAccessibility()],
    [AUDIO_PATH, "Audio Coaching", releasedAudioCoaching()],
    [HKQ_PATH, "HealthKit Queries", releasedHealthkitQueries()],
    [SENSORS_PATH, "Phone Sensors", releasedPhoneSensors()],
    [HCAPI_PATH, "Health Connect API", releasedHealthConnectApi()],
    [OWN_DATA_PATH, "Own Your Data", releasedOwnYourData()],
  ];

  const hubBlurbs: Record<string, string> = {
    [PILLAR_PATH]: "Choose a fitness API by job — content, wearables, aggregators, nutrition, AI motion.",
    [GUIDES_PATH]: "Add AI workout tracking: camera pose, rep counting, form feedback, per platform.",
    [BUILD_PATH]: "Build playbooks by app type — coaching, strength, running, rehab, nutrition.",
    [INTEGRATE_PATH]: "Per-provider integration walkthroughs, from HealthKit to Terra.",
    [FIX_PATH]: "Symptom-to-fix for fitness API errors: 401s, 429s, empty reads, dead webhooks.",
    [LEARN_PATH]: "Plain-English explainers for the health-tech vocabulary.",
    [ALTERNATIVES_PATH]: "Why teams switch each API and the realistic options.",
    [COMPLIANCE_PATH]: "HIPAA, GDPR, FDA and store policy for health apps.",
    [MIGRATE_PATH]: "Step-by-step migration playbooks between fitness APIs.",
    [PRICING_PATH]: "What fitness and health APIs actually cost.",
    [COMPARE_PATH]: "Developer-lens head-to-heads: Oura vs WHOOP, Terra vs Rook, and more.",
    [DATA_PATH]: "Which API gives you each health metric, measured vs estimated.",
    [MOTION_PATH]: "Pose estimation tech: models, 2D vs 3D, rep counting, form scoring.",
    [AI_PATH]: "LLM features in fitness apps: plans, food logging, guardrails, cost.",
    [ARCHITECTURE_PATH]: "Pipelines, storage and data quality for multi-source health data.",
    [TEST_PATH]: "Testing HealthKit, Health Connect, wearable and camera integrations.",
    [COOKBOOK_PATH]: "Runnable, CI-tested reference code: token rotation, webhooks, rollups, rep counting.",
    [DEVICES_PATH]: "Pair straps, machines, and watches: BLE heart rate, FTMS, live watch data, testing.",
    [A11Y_PATH]:
      "Making a fitness app usable when someone cannot see the screen, cannot hear the cue, or cannot reach the button mid-set.",
    [WATCH_PATH]: "Building the app that runs on the watch: sessions, background, tiles, pairing, battery, testing.",
    [AUDIO_PATH]: "Workout cues over the user's music: ducking, interruptions, background audio, Android audio focus, TextToSpeech, watch speakers.",
    [HKQ_PATH]: "How each HealthKit query class works and where it bites: sample, statistics, anchored, observer, descriptors, routes, rings.",
    [SENSORS_PATH]: "Fitness features from the phone's own motion sensors: steps, activity, altitude, head motion, and the Android permission rules around them.",
    [OWN_DATA_PATH]: "Export your own data: Apple Health, Health Connect, Samsung Health, Garmin, Fitbit, Oura, Polar, Strava, Suunto, COROS, with personal-use APIs and notebooks.",
    [HCAPI_PATH]: "How each Health Connect Jetpack call works and where it bites: readRecords paging, aggregates, getChanges, upserts, deletes, permissions, background and history reads, routes, training plans.",
    [ENGAGEMENT_PATH]: "Getting people back: notifications, Live Activities, widgets, streaks, leaderboards \u2014 and how to measure lift honestly.",
  };

  // Synonym boosts for tokens people type that page titles don't contain.
  const EXTRA: Record<string, string> = {
    "/architecture/deduplicate-health-data": "dedupe duplicate steps double counting",
    "/architecture/timezones-and-day-boundaries": "dst midnight timezone",
    "/fix/fitness-api-401-unauthorized": "fitbit 401 unauthorized token",
    "/test/health-connect-test-data": "fake mock health connect",
  };

  for (const [base, label, entries] of clusters) {
    add(base, `${label} — all topics`, hubBlurbs[base] ?? "", label.toLowerCase());
    for (const e of entries) {
      const path = `${base}/${e.slug}`;
      add(path, e.h1, e.metaDescription, [e.primaryQuery, EXTRA[path]].filter(Boolean).join(" "));
      e.faqs.forEach((f, i) => {
        recs.push([`${path}#faq-${i + 1}`, f.q, preview(f.a), e.h1, "faq"]);
      });
    }
  }

  // The question indexes. Every individual question is already a record
  // above, addressed at its own anchor; these are the pages that list them,
  // for the reader who wants to browse a topic rather than search a phrase.
  const questionsIn = (entries: { faqs: unknown[] }[]) =>
    entries.reduce((n, e) => n + e.faqs.length, 0);
  const questionTotal = clusters.reduce((n, [, , entries]) => n + questionsIn(entries), 0);
  add(
    "/questions",
    "Every question this site answers",
    `${questionTotal} named questions grouped by topic, each one a link straight to the paragraph that answers it.`,
    "questions index faq answers list all every question",
  );
  for (const [base, label, entries] of clusters) {
    if (entries.length === 0) continue;
    add(
      `/questions${base}`,
      `${label}: every question answered`,
      `All ${questionsIn(entries)} questions the ${label.toLowerCase()} pages answer, each linking straight to its answer.`,
      `questions faq index answers ${label.toLowerCase()}`,
    );
  }

  // The HealthKit reference set. The group pages are derived, so the index
  // gains them the day they ship and lists none while the set is empty.
  add(
    HK_BASE,
    "HealthKit data types by group",
    "Apple's HealthKit identifiers organized the way Apple groups them: activity, nutrition, vital signs, body measurements, lab results and the rest.",
    "healthkit groups data types activity nutrition vital signs reference",
  );
  for (const g of releasedHkGroups()) {
    add(`${HK_BASE}/${g.slug}`, g.title, g.metaDescription, `healthkit identifiers group ${g.primaryQuery}`);
  }
  add(
    "/healthkit-versions",
    "HealthKit Types by iOS Version",
    "Which HealthKit identifiers arrived in which iOS release, so a deployment target tells you what you can read.",
    "healthkit ios versions timeline availability deployment target ios 18 ios 17",
  );
  add(
    "/healthkit-status",
    "Deprecated and Beta HealthKit Types",
    "The HealthKit identifiers Apple marks deprecated, beta or undocumented, and what each status means for shipping code.",
    "healthkit deprecated beta undocumented status unavailable renamed",
  );
  add(
    "/healthkit-category-values",
    "Every HKCategoryValue Enum",
    "The value enums that decode a HealthKit category sample, per identifier — a category sample is meaningless without the right one.",
    "hkcategoryvalue enum sleep analysis category sample values decode",
  );
  add(
    "/healthkit-units",
    "Every HKUnit HealthKit Uses",
    "The units and unit families HealthKit quantity samples are expressed in, and which identifiers use each.",
    "hkunit units count kcal meters bpm unit family quantity",
  );
  for (const g of hkVersionPages()) {
    add(g.path, versionTitle(g), versionDescription(g), `${versionPrimaryQuery(g)} healthkit identifiers ios ${g.major}`);
  }

  // The Health Connect record reference (generated from Google's pages).
  const hcT = hcTotals();
  add(
    HC_BASE,
    "Health Connect record types",
    `Every Health Connect record class (${hcT.records}) with fields, permission strings and aggregate metrics, from Google's Jetpack reference.`,
    "health connect records android record types jetpack androidx health reference",
  );
  add(
    HC_PERMISSIONS_PATH,
    "Health Connect permissions: every android.permission.health string",
    `All ${hcT.frameworkPermissions} android.permission.health strings, grouped, with API level and the record each unlocks.`,
    "health connect permissions android.permission.health read write manifest healthpermissions",
  );
  add(
    HC_AGGREGATES_PATH,
    "Health Connect aggregate metrics",
    `All ${hcT.aggregates} AggregateMetric constants with Google's description and value type.`,
    "health connect aggregate metrics aggregatemetric count_total bpm_avg aggregate request",
  );
  for (const r of orderedRecords()) {
    const perms = [...new Set([...r.readPermissions, ...r.writePermissions].map(shortPermission))];
    const metrics = r.aggregateMetrics.map((m) => m.name);
    add(recordPath(r), recordTitle(r), recordDescription(r), [r.className, ...perms, ...metrics, "health connect record"].join(" "));
  }

  // Per-type reference pages (generated): one per HealthKit identifier and
  // per Wear OS data type that clears its thin-page rule.
  for (const id of hkPageIdentifiers()) {
    add(
      hkIdentifierPath(id),
      hkPageTitle(id),
      hkPageDescription(id),
      [id.case, id.objc, id.familyType, id.group, id.aggregation, id.unitFamily, id.valueEnum, "healthkit identifier"]
        .filter(Boolean)
        .join(" "),
    );
  }
  for (const t of hsPageTypes()) {
    add(
      hsDataTypePath(t),
      hsPageTitle(t),
      hsPageDescription(t),
      [t.name, `DataType.${t.name}`, t.dataTypeClass, t.valueType, t.dataPointClass, t.permission, "wear os health services datatype"]
        .filter(Boolean)
        .join(" "),
    );
  }

  // The Google Health API reference (generated from Google's pages).
  const ghT = ghapiTotals();
  add(
    GHAPI_PATHS.hub,
    "Google Health API reference",
    `All ${ghT.types} Google Health API data types with operations, scopes, fields and rollups, the methods, rate limits and release history, from Google's docs.`,
    "google health api fitbit web api successor data types reference discovery document googlehealth",
  );
  for (const p of GHAPI_TOPICS) {
    add(p.path, `Google Health API ${p.label.toLowerCase()}`, p.blurb, `google health api ${p.label.toLowerCase()} fitbit`);
  }
  for (const t of ghapiTypes()) {
    add(
      ghapiTypePath(t),
      ghapiTypeTitle(t),
      ghapiTypeDescription(t),
      [t.dataType, t.filterParam, t.name, ...ghapiOpNames(t), ...t.scopes.map((s) => s.shorthand), "google health api data type"].join(" "),
    );
  }

  // Open-source libraries (registry facts generated weekly).
  add(
    LIBRARIES_BASE,
    "Open-source health & fitness libraries",
    "Open-source packages for HealthKit, Health Connect and fitness APIs: latest versions, release dates, licenses and README caveats.",
    "libraries packages sdk open source npm pub.dev pypi react native flutter capacitor python wrapper",
  );
  for (const l of LIBRARY_LANDINGS) {
    add(
      landingPath(l),
      landingTitle(l),
      landingDescription(l),
      [l.primaryQuery, l.label, "libraries packages", ...landingPackages(l).map((p) => p.lib.name)].join(" "),
    );
  }
  for (const { lib, ed } of libraryPages()) {
    add(`${LIBRARIES_BASE}/${ed.slug}`, ed.title, ed.metaDescription, [lib.name, ed.primaryQuery, lib.wraps?.join(" ") ?? ""].filter(Boolean).join(" "));
  }
  for (const c of LIBRARY_COMPARISONS) {
    add(`${LIBRARIES_BASE}/compare/${c.slug}`, c.title, c.metaDescription, `${c.primaryQuery} vs compare`);
  }

  // Generated platform references.
  add(
    "/error-codes",
    "HealthKit & Health Connect error codes",
    "The platform error-code reference: HKError.Code and Health Connect's error codes, each linked to its fix guide where one exists.",
    "error codes hkerror healthconnectexception reference",
  );
  add(
    "/error-codes/health-connect",
    "Health Connect error codes",
    `All ${HC_ERROR_CONSTANTS.length} HealthConnectException ERROR_* constants with value, description and API level, plus the Jetpack client's exception types.`,
    ["healthconnectexception error code", ...HC_ERROR_CONSTANTS.map((c) => c.name)].join(" "),
  );
  add(
    "/health-connect-releases",
    "Health Connect SDK releases",
    `All ${HC_RELEASES.length} androidx.health.connect:connect-client releases: version, date, stage and what changed.`,
    "health connect sdk releases connect-client androidx version changelog alpha beta stable",
  );
  add(
    "/healthkit-metadata-keys",
    "HealthKit metadata keys",
    `All ${HK_METADATA_KEYS.length} HKMetadataKey constants in Apple's topic groups, with Apple's wording, OS versions and the value type where Apple states it.`,
    ["healthkit metadata keys hkmetadatakey metadata dictionary", ...HK_METADATA_KEYS.map((k) => k.swiftName)].join(" "),
  );
  add(
    "/wear-os-data-types",
    "Wear OS Health Services data types",
    `All ${HS_DATA_TYPES.length} Health Services DataType constants with Google's description, declared Kotlin type and the permission Google's table lists.`,
    ["wear os health services datatype data types exerciseclient passivemonitoringclient", ...HS_DATA_TYPES.map((t) => t.name)].join(" "),
  );
  add(
    POSE_BASE,
    "Pose estimation keypoint maps",
    `Every index of ${POSE_SCHEMES.length} pose keypoint schemes read from the models' own sources, with the models that use each and a name-only crosswalk.`,
    ["pose keypoints landmarks index order crosswalk mapping", ...POSE_SCHEMES.map((s) => s.shortName)].join(" "),
  );
  for (const s of POSE_SCHEMES) {
    add(
      schemePath(s),
      schemeTitle(s),
      schemeDescription(s),
      [s.shortName, "keypoints landmarks index", ...s.usedBy.map((u) => u.model), ...s.points.map((p) => p.name)].join(" "),
    );
  }
  add(
    "/health-mcp-servers",
    "MCP servers for health and fitness data",
    `The ${MCP_HEALTH_SERVERS.length} servers in the official MCP Registry that name a health or fitness data source, grouped by source, with package facts and publisher.`,
    [
      "mcp model context protocol server registry health data wearable garmin oura whoop strava apple health ai assistant",
      ...new Set(MCP_HEALTH_SERVERS.map((s) => s.name.split("/")[1] ?? s.name)),
    ].join(" "),
  );

  // Bluetooth GATT reference (generated from the Bluetooth SIG's YAML).
  add(
    BT_BASE,
    BT_HUB_TITLE,
    btHubDescription(),
    ["bluetooth ble gatt characteristic uuid service byte layout flags ftms heart rate cycling power", ...BT_ALL.flatMap((c) => [c.name, c.uuid])].join(" "),
  );
  for (const c of BT_PAGES) {
    add(btPath(c), btTitle(c), btDescription(c), [c.name, c.uuid, c.id, "bluetooth gatt characteristic byte layout", ...(c.gss?.structure.map((f) => f.name) ?? [])].join(" "));
  }

  // Workout-type reference (generated): the hub, the four platform lists and
  // the activity pages. A list page's match text carries every constant, so a
  // search for EXERCISE_TYPE_ROWING or swimBikeRun lands on its list.
  add(
    WT_BASE,
    WT_HUB_TITLE,
    wtHubDescription(),
    "workout types exercise types activity types mapping crosswalk healthkit health connect wear os google health api hkworkoutactivitytype exercisesessionrecord exercisetype",
  );
  for (const p of WT_PLATFORM_ORDER) {
    add(
      wtPlatformPath(p),
      wtPlatformTitle(p),
      wtPlatformDescription(p),
      [wtPlatform(p).enumeration, wtPlatform(p).name, "workout exercise types", ...wtConstantsOf(p).map((c) => c.name)].join(" "),
    );
  }
  for (const r of wtActivityRows()) {
    add(wtActivityPath(r), wtActivityTitle(r), wtActivityDescription(r), ["workout type", r.label, ...r.cells.map((c) => c.name)].join(" "));
  }

  add(
    APIS_PATH,
    "Fitness & Health API Directory",
    "Every API this site covers, with how it bills you, what your users must own, and what gates launch.",
    "directory apis list vendors providers index",
  );
  for (const a of API_ENTRIES) {
    add(
      `${APIS_PATH}/${a.id}`,
      a.label,
      `${DEV_COST_LABELS[a.devCost]}${a.approvalGate ? " · approval gate" : ""}${a.userSideCost ? " · user-side cost" : ""}`,
      [a.aliases.join(" "), CATEGORY_LABELS[a.category], "directory pricing access"].join(" "),
    );
  }

  add("/market-map", "Fitness & Health API Market Map", "Every product in the directory as one map, grouped by category, filterable by billing model, approval gate and tracked library.", "market map landscape ecosystem vendors categories overview embed");
  add("/fitness-api-index", "Fitness API Index: Ecosystem Signals", "Sortable raw signals per product: SDK and library releases, dated changes in the last 12 months, approval gates, verification age. No score.", "index scorecard signals release cadence deprecations changes freshness data");
  add("/daily", "Daily Health-API Developer Puzzle", "Five questions a day from the site's datasets: which platform throws this error, HealthKit to Health Connect, sum or average, name the keypoint.", "daily puzzle game quiz wordle trivia streak share healthkit health connect error keypoint");
  add("/graveyard", "The Fitness API Graveyard", "Shut-down, dying and deprecated fitness and health APIs, SDKs and endpoints, with end dates, replacements and each vendor's own words.", "graveyard killed shut down shutdown sunset retired deprecated discontinued dead apis end of life removed endpoints fitbit google fit oura strava whoop samsung");
  add("/picker", "Which Fitness API Should I Use? (interactive)", "Three questions, a tailored recommendation.", "picker tool quiz choose");
  add("/cost-planner", "Fitness API Cost Planner (interactive)", "The cost structure of your stack: billing models, user-side costs, approval gates, eng effort.", "cost calculator pricing budget planner tool");
  for (const t of vendorTimelines()) {
    add(
      vendorChangesPath(t.api.id),
      `${t.api.short} API Changes & Deadlines Timeline`,
      `${t.events.length} dated ${t.api.short} changes from the tracker, graded confirmed vs reported, with an RSS feed.`,
      [t.api.aliases.join(" "), "changes deadlines deprecations timeline history rss feed", ...t.events.map((e) => e.title)].join(" "),
    );
  }
  add("/press", "Press Kit: Citable Fitness API Numbers", "Counts of the APIs, changes, deprecations, datasets and fresh pages this site tracks, each with its source file and date.", "press media journalist statistics numbers stats cite citation facts figures kit");
  add("/research", "Fitness API Research", "Original studies computed from this site's repository: docs drift, shutdown notice periods and pricing transparency, each with an open dataset.", "research study studies original data analysis statistics findings");
  add("/research/docs-drift", "How often fitness API documentation changes", "From the commit history of this site's quoted evidence: how often vendor pages changed under the quotes, per host, fact or wording.", "documentation drift docs change changelog vendor pages quotes evidence study churn api docs stability");
  add("/research/shutdown-notice", "How much notice fitness API shutdowns gave", "Days from a vendor's dated announcement to the end date, for graveyard entries where both are sourced; exclusions listed.", "shutdown notice period deprecation announcement days warning sunset end of life study graveyard");
  add("/research/pricing-transparency", "Which fitness API vendors publish their prices", "Per vendor: published price, no published price or free, each with the vendor's own quoted line; counts by category.", "pricing transparency published prices contact sales free tier vendors study aggregators wearables");
  add("/changes", "Fitness API Changes & Deadlines Tracker", "The dated, graded record of ecosystem changes: deprecations, deadlines, term changes \u2014 confirmed vs reported.", "changes changelog deadlines deprecations tracker news updates");
  add("/2026", "Fitness APIs in 2026: the year in numbers", "One computed stat per slide: tracked changes by month, pricing changes, the Google Health API launch, the Fitbit turn-off, releases, freshness.", "2026 year in review recap so far statistics numbers timeline share changes releases");
  add("/state-of-fitness-apis-2026", "The State of Fitness APIs 2026", "Original research: 25 APIs surveyed on access structure \u2014 free vs gated vs contact-sales \u2014 with an open CC BY dataset.", "state of fitness apis report research dataset statistics survey 2026");
  add("/ai-fitness-app", "How to Build an AI Fitness App", "The six layers and the five decisions that pick your stack \u2014 the decision map into every cluster.", "build ai fitness app gym workout development guide map");
  add("/no-code-fitness-app", "Fitness App Builder: Build an AI Fitness App From APIs", "A worked example assembled from APIs: embedded AI coaching, hosted wearable auth, one-sentence food logging \u2014 and where no-code honestly bends.", "fitness app builder maker no code nocode fitness app apis without coding builder visual flutterflow bubble worked example");
  add("/matrix", "HealthKit ↔ Health Connect Type Reference", "Matching type identifiers for ten metrics, verified against Apple's and Google's docs.", "matrix types sdnn rmssd");
  add("/healthkit-identifiers", "Every HealthKit Type Identifier", `All ${HK_IDENTIFIERS.length} HealthKit identifiers across four families with units, value enums, availability, and the cumulative-vs-discrete split.`, "healthkit hkquantitytypeidentifier hkcategorytypeidentifier hkworkoutactivitytype cumulative discrete hkstatisticsquery sleepanalysis units identifiers");
  add("/healthkit-errors", "Every HealthKit Error Code", "All 17 HKError.Code cases, what each means, and why a denied HealthKit read raises no error at all.", "healthkit error hkerror errorauthorizationdenied code 5 no data permission denied");
  add("/play/ship-it", "Ship It: A Fitness-App Survival Game", "Pick a product and a data stack, then live through the real, dated API events that hit it: Fitbit turn-off, Google Fit's withdrawn end date, Garmin approval, Strava rules.", "game play ship it survival deprecation fitbit turn off google fit shutdown garmin strava oura terra quiz share");
  add("/one-heartbeat", "One Heartbeat: How a Beat Becomes JSON", "Follow one heartbeat, yours if you tap it or pair a strap, from Bluetooth bytes through HealthKit, Health Connect, a cloud API and a webhook to a database row, and see which of six properties each format keeps.", "heartbeat heart rate bpm bluetooth ble 0x2a37 heart rate measurement healthkit health connect google health api webhook polar oura whoop resolution rr interval json database unified schema tap tempo strap");
  add("/day-boundaries", "Why \u201cToday\u2019s Steps\u201d Is a Bug (live demo)", "Interactive: DST days aren't 24 hours, so a fixed UTC window drops or double-counts an hour.", "timezone dst day boundary demo interactive");
  add("/google-fit-shutdown", "Google Fit Is Shutting Down", "The verified timeline and the migration path for each kind of integration.", "google fit deprecated sunset end date");
  add("/fitbit-api-shutdown", "Fitbit Web API Retirement: Deadlines and Migration", "Google's published timeline (end of support September 30, turn-off November 2, 2026), what else is confirmed vs reported, and the migration path by integration shape.", "fitbit api shutdown deprecated retirement google health september october 30 2026 turn off end of support");
  add("/datasets", "Open datasets (CC BY 4.0)", "Every dataset this site publishes: API access structures, the HealthKit/Health Connect type matrix, the changes log, the glossary.", "datasets open data csv json cc by download research");
  add("/developers", "Developer API & MCP server", "The verified datasets as a free, read-only JSON API with an OpenAPI 3.1 document, and as MCP tools for AI assistants. No key.", "api json rest openapi swagger mcp server model context protocol developers endpoint claude assistant");
  add("/badges", "Embeds & badges", "Put the type reference, the deadlines tracker or the API market map on your own page, or link back with a badge.", "embed iframe widget badge link back");
  add("/compare-apis", "Compare two fitness APIs side by side", "Access structure, user-side cost and approval gates for any two products in the directory.", "compare versus vs side by side tool");
  add("/quiz/which-wearable-api", "Which Wearable API Should You Use? Quiz", "Eight questions on platform, devices, data depth, webhooks, budget and team decide how your app should get wearable data. Shareable result.", "quiz which wearable api should i use healthkit health connect aggregator direct api bluetooth camera result share");
  add("/my-stack", "My Stack: Deadlines and Changes for Your APIs", "Pick the APIs your product depends on: their tracked changes, deadlines, pages and page dates, with a calendar and feed list to save. Stays in your browser.", "my stack dashboard watch list my apis deadlines calendar ics opml rss feed vendors subscribe countdown");
  add("/openness-index", "Fitness API Openness Index", "Which developer basics each wearable and health-data API documents: self-serve start, sandbox, pricing, rate limits, signed webhooks, PKCE, refresh, deletion.", "openness index developer experience pkce signed webhooks hmac sandbox rate limits pricing self serve approval revoke deauthorize wearable api comparison");
  add("/answers-search", "Full-Text Answer Search", "Search the full text of every answer capsule, FAQ answer and tracked change, ranked in your browser, with links to the exact answer.", "full text search answers faq bm25 deep search find answer");
  add("/alerts", "API change alerts", "Watch the fitness APIs you depend on and get an email when a dated deprecation or terms change lands.", "alerts watch notify subscribe deprecation deadline");
  add("/digest", "Monthly digest archive", "What changed in the fitness and health API ecosystem each month, and which pages were verified.", "digest newsletter archive monthly issues");
  add("/search", "Search every page and answer", "Search the whole site, including the individual questions answered inside each page.", "search find query");
  add("/signup", "Sign up for the newsletter", "API breakdowns matched to what you're building.", "subscribe newsletter email");
  add("/about", "About AIFitnessAPI", "Who writes this site and why.", "about");
  add("/glossary", "Fitness & Health API Glossary", "Every term in one or two honest sentences, linked to the page that treats it properly.", "glossary terms definitions dictionary");
  add("/methodology", "How We Verify", "Primary sources, adversarial review, and who funds the site.", "methodology how we verify sources");
  add("/paths", "Reading paths", "Curated page sequences for a goal: ship HealthKit in a week, escape Google Fit, wearables without tears.", "reading path learning sequence curriculum guide");
  add("/tools", "Free tools for health-app builders", "Diagnose an error, verify a webhook, generate test data, map pose keypoints, benchmark a pose model, decode a heart-rate strap, watch a step counter.", "tools free interactive utilities");
  add("/tools/error-diagnoser", "Diagnose a HealthKit or OAuth error", "Paste an error, get the matching diagnosis from the error dataset and the fix guides.", "error diagnoser paste debug hkerror oauth 401 429 tool");
  add("/tools/aggregation-checker", "Sum or average? Check any HealthKit type", "Type an identifier, get the cumulative-vs-discrete verdict with Apple's own sentence as evidence.", "aggregation cumulative discrete sum average statistics tool");
  add("/tools/identifier-translator", "HealthKit to Health Connect translator", "Two-way lookup over the verified cross-platform matrix, honest about everything it has not verified.", "translate healthkit health connect identifier record mapping tool");
  add("/tools/permission-builder", "HealthKit permission set builder", "Pick your types, get the Info.plist keys and authorization code, with read-only types flagged from Apple's own wording.", "permissions info.plist authorization nshealthshareusagedescription tool");
  add("/tools/query-generator", "HealthKit statistics query generator", "Pick a type and a window, get the correct HKStatisticsQuery with the right options, or an honest refusal.", "hkstatisticsquery swift code generator cumulativesum discreteaverage tool");
  add("/tools/sample-data", "Synthetic health data generator", "Seeded synthetic HealthKit, Health Connect and Google Health API fixtures as JSON or CSV, with per-record UTC offsets.", "synthetic test data fixtures mock sample generator json csv seed dst timezone offset tool");
  add("/tools/webhook-verifier", "Verify a wearable webhook signature", "Paste an Oura, WHOOP, Terra, Polar, Strava, Withings, Wahoo or Google Health API webhook: the vendor's documented check, run in your browser.", "webhook signature verify hmac sha256 x-oura-signature x-whoop-signature x-terra-signature polar-webhook-signature hub.challenge strava withings wahoo google health api debugger tool");
  add("/tools/oauth-playground", "Wearable OAuth playground", "Documented authorization and token URLs, scopes, PKCE and refresh rules for nine wearable APIs; builds the authorize URL, a PKCE pair and token curl. Sends nothing.", "oauth oauth2 playground authorize url authorization code token endpoint refresh token pkce code_verifier code_challenge s256 scopes client_id redirect_uri curl oura whoop strava polar withings wahoo dexcom suunto google health api");
  add("/webhooks", "Wearable webhook payload examples and schemas", "Documented webhook payloads from Oura, WHOOP, Strava, Polar, Withings, Wahoo, Terra and Google Health, with a JSON Schema each, retries, signatures and a local mock sender.", "webhook payload example sample json schema notification body retries retry backoff signature mock sender test locally oura whoop strava polar withings wahoo terra google health api suunto");
  add("/tools/starter-scaffold", "Fitness API starter scaffold generator", "Pick Express, Next.js or FastAPI and Oura, WHOOP, Polar, Strava or Wahoo: a tested project skeleton with OAuth routes, a token store and verified webhooks, as a .zip.", "starter project scaffold boilerplate template skeleton generator oauth callback pkce webhook endpoint signature express nextjs route handlers fastapi python oura whoop polar strava wahoo zip download tool");
  add("/tools/stack-generator", "Fitness app stack generator", "Four questions in, a concrete recommended stack out, composed from the directory and type data with reasons stated.", "stack generator wizard recommend apis tool");
  add("/tools/keypoint-playground", "Pose keypoint playground", "Click a joint and see its index in BlazePose, COCO, OpenPose, ML Kit and Apple Vision, or paste keypoints and convert them between schemes, matching names only.", "pose keypoint data converter reorder halpe26 python javascript function index mapping convert coco 17 blazepose 33 mediapipe openpose body_25 ml kit apple vision joint landmark crosswalk converter python typescript dict tool");
  add("/challenge", "30-Second Webcam Rep Challenge", "Squats or jumping jacks for 30 seconds, counted live in your browser by a pose model and angle rules; get a share card. Camera frames stay on your device.", "challenge game webcam rep counter squat jumping jack 30 seconds pose estimation mediapipe share score card demo");
  add("/tools/pose-benchmark", "Pose model benchmark on your device", "Run MediaPipe Pose Landmarker lite, full and heavy, and MoveNet Lightning and Thunder, in the browser; get load time, median and p95 latency and FPS as one markdown table, and submit it to the leaderboard.", "pose benchmark latency fps mediapipe pose landmarker lite full heavy movenet webgl wasm gpu delegate speed test leaderboard crowdsourced results tool");
  add("/tools/rep-counter-playground", "Rep counter playground", "Load a workout video, see joint angles over time, tune a hysteresis rep counter's thresholds and export the config as JSON. The video stays in your browser.", "rep counter repetition counting video pose estimation mediapipe pose landmarker joint angle knee hip elbow shoulder threshold hysteresis squat push-up curl config json tool");
  add("/tools/exercise-form-rules", "Exercise form rules: joint-angle thresholds", "The joint-angle thresholds open-source exercise trackers use for squats, push-ups, lunges, planks, curls and presses, each quoted from its code; null where none says.", "exercise form rules joint angle thresholds squat knee angle push-up elbow angle lunge plank hip bicep curl shoulder press deadlift dataset open source pose estimation json csv");
  add("/tools/exercise-taxonomy-crosswalk", "Exercise taxonomy crosswalk: exercise databases to HealthKit and Health Connect", "free-exercise-db, wger and ExerciseDB v1 categories, equipment and muscles against HealthKit and Health Connect workout types, matched by name only.", "exercisedb body parts equipment muscles wger exercise categories free-exercise-db exercise database taxonomy mapping hkworkoutactivitytype health connect exercise type segment crosswalk dataset json csv tool");
  add("/tools/gym-software-api-matrix", "Gym software API matrix", "Mindbody, Glofox, TeamUp, Mariana Tek, Wodify and more: auth, access, pricing, webhooks and coverage, filterable, each cell quoting its vendor source.", "gym management software api comparison mindbody api glofox api teamup mariana tek wodify clubready abc fitness trainerize zen planner pushpress webhooks bookings members payments check-ins studio software matrix tool");
  add("/tools/research-platform-chooser", "Research platform chooser: Fitabase, Labfront, Empatica, Ametris, WeGuide", "Tick what your study needs and see which research wearable platforms document it, each answer quoting the vendor's page.", "research wearable data platform fitabase labfront empatica ametris actigraph weguide study participants fitbit garmin ecg eda cgm raw accelerometer fda cleared research api chooser comparison tool");
  add("/tools/aggregator-chooser", "Health data aggregator chooser: Terra, ROOK, Junction and more", "Filter Terra, ROOK, Junction, Spike, Thryve, Sahha, Open Wearables and Validic by sources, price, webhooks, BAA, data region and self-hosting, each cell quoting its source.", "health data aggregator wearable api aggregator chooser comparison terra alternatives rook junction vital spike thryve sahha open wearables validic best wearable health data api developers baa hipaa webhooks data residency eu self-hosted pricing apple health health connect sdk garmin dexcom tool");
  add("/history", "A visual history of fitness and health APIs", "Every dated API launch, change and shutdown on one timeline, filterable by vendor and kind, with a downloadable poster.", "history timeline fitness api shutdowns launches deprecations graveyard changes poster png svg vendor");
  add("/weekly", "The weekly fitness API roundup", "Each week's tracked changes, shutdowns, SDK and library releases and new pages, generated from the record. RSS.", "weekly roundup newsletter this week news releases changes rss feed");
  add("/atlas", "The Fitness API Atlas: a printable poster", "Every API in the directory by category with how it bills developers, plus every graveyard entry, on one A2 poster. SVG and PDF.", "fitness api atlas poster printable pdf svg landscape map directory categories shutdowns deadlines graveyard download");
  add("/awesome", "Awesome Fitness APIs: the list, generated from sourced data", "Fitness and health APIs, SDK bridges, MCP servers, open datasets and free tools in awesome-list format, generated from the site's data. Also AWESOME.md on GitHub.", "awesome fitness apis awesome list health api list wearable api list github awesome.md sdk libraries mcp servers datasets tools curated list");
  add("/collections", "Postman and Bruno collections for wearable APIs", "Import-ready Postman v2.1 and Bruno collections: each vendor's OAuth authorize, token and refresh requests and documented webhook samples. No secrets.", "postman collection bruno collection oura whoop strava polar withings wahoo dexcom suunto google health terra oauth token refresh webhook sample import download");
  add("/cheat-sheets", "Printable cheat sheets: HealthKit, Health Connect, pose keypoints", "One-page PDF and PNG cheat sheets: HealthKit identifiers, units and permission errors; Health Connect records and the 30-day window; COCO-17 and BlazePose-33.", "cheat sheet printable pdf png healthkit identifiers units permissions health connect record types permissions 30 days history pose keypoints coco 17 blazepose 33 index map");
  add("/tools/schema-converter", "Health data schema converter", "Paste a HealthKit export row, Health Connect record or Google Health API data point and see it in one unified schema, each field traced to its source.", "schema converter unified health data normalize healthkit health connect google health api json schema typescript sleep stages hrv spo2 tool");
  add("/tools/fitbit-to-google-health", "Fitbit to Google Health API mapping", "Search every Fitbit Web API endpoint and see its Google Health API data type, method and scopes from Google's migration tables, or that none is listed.", "fitbit web api google health api migration mapping endpoints scopes data types rollup dailyrollup tool");
  add("/tools/deprecation-scanner", "Fitness API deprecation scanner", "Paste code or a manifest and find Fitbit Web API, Google Fit and other retired fitness API calls, each with its replacement. Also a GitHub Action.", "deprecation scanner deprecated api finder fitbit web api shutdown google fit deprecated play-services-fitness googleapis fitness v1 terra generatewidgetsession whoop v1 oura v1 strava clubs mediapipe pose posenet github action ci lint check migrate tool");
  add("/schema", "Unified health-data schema (JSON Schema + TypeScript)", "A vendor-neutral schema for heart rate, steps, sleep, workouts, weight, body fat, height, HRV and SpO2, each field mapped to HealthKit, Health Connect, Google Health API and Wear OS.", "unified schema json schema typescript types health data model normalize healthkit health connect google health api wear os mapping cc by");
  add("/tools/heart-rate-lab", "Bluetooth heart-rate lab", "Connect a BLE heart-rate strap in the browser: every 0x2A37 byte decoded, and whether it sends the RR intervals HRV needs.", "web bluetooth heart rate monitor strap chest ble 0x2a37 0x180d rr interval hrv rmssd decoder flags body sensor location battery tool");
  add("/tools/api-coverage-matrix", "Wearable API coverage matrix by metric", "Which wearable and fitness APIs document which metrics, at what resolution, how far back, and by webhook or pull. Every mark sourced; unknown where no page says.", "wearable api coverage matrix which api has heart rate hrv sleep spo2 glucose vo2 max steps workouts gps route data resolution 5-minute history backfill depth webhook push pull oura whoop garmin polar withings strava suunto coros wahoo dexcom concept2 terra samsung google health api compare metrics");
  add("/tools/rate-limit-calculator", "Rate-limit and quota calculator for fitness APIs", "Users × syncs × endpoints against each fitness API's documented rate limits: which binds first, the most users it supports, and the vendor's own mitigations.", "rate limit calculator quota requests per minute per day 429 too many requests whoop 100 per minute 10000 per day strava 15 minute limit oura 5000 polar dynamic withings 120 wahoo dexcom coros teamup wodify terra google health api sync frequency users endpoints backoff webhooks");
  add("/tools/ftms-lab", "FTMS lab: treadmill, bike and rower data decoded", "Connect a treadmill, indoor bike, rower or cross trainer over Web Bluetooth, or paste hex: every FTMS flag bit and field decoded against the SIG structure.", "ftms fitness machine service 0x1826 treadmill data 0x2acd indoor bike data 0x2ad2 rower data 0x2ad1 cross trainer 0x2ace protocol data format flags more data decoder web bluetooth hex tool");
  add("/tools/cycling-power-lab", "Cycling power and cadence lab", "Cycling Power (0x2A63) and CSC (0x2A5B) decoded, with cadence and speed computed from cumulative revolutions and event times, live or pasted.", "cycling power measurement 0x2a63 csc measurement 0x2a5b speed cadence sensor crank wheel revolutions event time 1/1024 1/2048 rollover wrap power meter web bluetooth decoder tool");
  add("/tools/ble-gatt-explorer", "BLE GATT explorer", "Connect any Bluetooth LE device: services and characteristics by SIG name, read or notify, values decoded where the SIG defines a structure.", "ble gatt explorer bluetooth low energy services characteristics uuid read notify web bluetooth acceptalldevices optionalservices decoder sig gss hex tool");
  add("/tools/step-lab", "Step lab: watch a step counter think", "Walk with your phone and watch a visible step detector count; move its threshold and interval to see why two apps disagree.", "step counter pedometer accelerometer devicemotion step detection threshold peak why step counts differ apps disagree phone sensor tool");
  add("/tools/apple-health-explorer", "Apple Health export explorer", "Open your iPhone Health export.zip in the browser: record types with counts and dates, sources, a daily chart and a CSV per type. Nothing is uploaded.", "apple health export xml zip export.xml parse viewer explorer csv convert healthkit records steps heart rate sleep own data personal download browser no upload tool");
  add("/tools/build-plan", "Fitness app build plan and PRD generator", "Pick an app type, platforms, data sources and features: a shareable build plan and a PRD template with the APIs, compliance items, store rules and cost shape.", "fitness app builder build plan prd template product requirements document workout app development sleep tracking app development ai coach app architecture spec generator markdown");
  add("/tools/store-submission-checklist", "App Store and Google Play submission checklist", "Apple's App Review Guidelines and Google Play's health policies, quoted item by item and narrowed to what your app does, with progress kept in your browser.", "app store review guidelines health app 5.1.3 5.1.1 1.4.1 google play health apps declaration health connect policy data safety submission checklist rejection");
  add("/tools/compliance-wizard", "Health app compliance wizard", "Nine questions route your app to the rules that likely apply (HIPAA, the FTC breach rule, GDPR, Washington, FDA, app stores), each quoted from its source.", "hipaa covered entity business associate ftc health breach notification rule gdpr article 9 my health my data act fda general wellness compliance wizard does hipaa apply");
  add("/newsletter", "The AIFitnessAPI newsletter", "What changed in fitness and health APIs, verified before it is sent. The archive is the sample.", "newsletter subscribe email digest updates");
  add("/changelog", "Site changelog", "Every content change, rendered from the operational log it is generated from.", "changelog history what changed updates");
  add("/corrections", "Corrections log", "Published corrections, and the errors the build gates caught before publish.", "corrections errata errors fixed accuracy");
  add("/contributors", "Contributors", "Readers credited for correction reports that changed a page, and how to report a stale fact.", "contributors credit corrections report stale fact error issue github thanks");
  add("/gates", "What This Site Refuses to Ship", "Every automated refusal the build runs before a change can deploy, and what each one refuses to publish.", "gates qa checks build refusals quality automated verification");

  for (const p of getAllPosts()) add(`/blog/${p.slug}`, p.title, p.description, "blog post");

  return Response.json(recs, {
    headers: { "cache-control": MACHINE_CACHE_CONTROL },
  });
}
