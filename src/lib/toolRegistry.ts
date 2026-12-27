/**
 * The one list of this site's interactive tools.
 *
 * It lives here rather than inside `/tools/page.tsx` because two surfaces need
 * it now: the hub, which groups it into lookups and planners, and the
 * sibling-nav block at the foot of each tool page. A second copy of these
 * names and blurbs would drift — one of them would gain a tool and the other
 * would keep describing nine.
 *
 * The blurbs are the sentences the site search index uses for these tools, so
 * a tool reads identically wherever it is mentioned. Changing one here changes
 * it everywhere, which is the point.
 */
export type Tool = { path: string; name: string; blurb: string };

/** The lookups and generators built on the identifier and matrix datasets. */
export const TOOL_LOOKUPS: Tool[] = [
  {
    path: "/tools/error-diagnoser",
    name: "Which error is this?",
    blurb:
      "Paste an error string and get the matching HKError.Code case in Apple's wording, plus the guide that covers it.",
  },
  {
    path: "/tools/aggregation-checker",
    name: "Sum it or average it?",
    blurb:
      "Whether Apple describes a quantity type as cumulative or discrete, with the sentence that says so.",
  },
  {
    path: "/tools/identifier-translator",
    name: "Apple type, Android record",
    blurb:
      "Two-way lookup between HealthKit identifiers and Health Connect records — verified pairs only.",
  },
  {
    path: "/tools/permission-builder",
    name: "HealthKit permission builder",
    blurb:
      "Pick the types your app touches: the Info.plist keys, the toShare/toRead Swift, and the Health Connect record names.",
  },
  {
    path: "/tools/query-generator",
    name: "HealthKit query generator",
    blurb:
      "Pick a quantity type and a window; get the HKStatisticsQuery with the aggregation option Apple's own prose states.",
  },
  {
    path: "/tools/stack-generator",
    name: "Fitness app stack generator",
    blurb:
      "Answer four questions and get the HealthKit types and APIs that survive them, with the exclusions shown.",
  },
  {
    path: "/tools/sample-data",
    name: "Synthetic health data generator",
    blurb:
      "Seeded synthetic HealthKit, Health Connect and Google Health API fixtures as JSON or CSV, with per-record UTC offsets.",
  },
  {
    path: "/tools/webhook-verifier",
    name: "Is this webhook real?",
    blurb:
      "Paste an Oura, WHOOP, Terra, Polar, Strava, Withings, Wahoo or Google Health API webhook: the vendor's documented check, run in your browser.",
  },
  {
    path: "/tools/oauth-playground",
    name: "Wearable OAuth playground",
    blurb:
      "Pick Oura, WHOOP, Strava, Polar, Withings, Wahoo, Dexcom, Suunto or Google Health: documented endpoints and scopes, an authorize URL, a PKCE pair and token curl. Sends nothing.",
  },
  {
    path: "/tools/starter-scaffold",
    name: "Starter scaffold generator",
    blurb:
      "Pick Express, Next.js or FastAPI and Oura, WHOOP, Polar, Strava or Wahoo: a tested project skeleton with OAuth routes, a token store and verified webhooks, as a .zip.",
  },
  {
    path: "/tools/keypoint-playground",
    name: "Pose keypoint playground",
    blurb:
      "Click a joint and see its index in BlazePose, COCO, OpenPose, ML Kit and Apple Vision, or paste keypoints and convert them between schemes, matching names only.",
  },
  {
    path: "/tools/exercise-form-rules",
    name: "Exercise form rules",
    blurb:
      "The joint-angle thresholds open-source exercise trackers use for squats, push-ups, lunges, planks, curls and presses, each quoted from its code; null where none says.",
  },
  {
    path: "/tools/exercise-taxonomy-crosswalk",
    name: "Exercise taxonomy crosswalk",
    blurb:
      "free-exercise-db, wger and ExerciseDB v1 categories, equipment and muscles against HealthKit and Health Connect workout types, matched by name only.",
  },
  {
    path: "/tools/schema-converter",
    name: "Health data schema converter",
    blurb:
      "Paste a HealthKit export row, Health Connect record or Google Health API data point and see it in one unified schema, each field traced to its source.",
  },
  {
    path: "/tools/fitbit-to-google-health",
    name: "Fitbit to Google Health API map",
    blurb:
      "Search every Fitbit Web API endpoint and see its Google Health API data type, method and scopes from Google's migration tables, or that none is listed.",
  },
  {
    path: "/tools/deprecation-scanner",
    name: "Deprecation scanner",
    blurb:
      "Paste code or a manifest and find Fitbit Web API, Google Fit and other retired fitness API calls, each with its replacement. Also a GitHub Action.",
  },
];

/** The planners and demos already published on the site. Blurbs match the
 *  descriptions used in the site search index. */
export const TOOL_PLANNERS: Tool[] = [
  {
    path: "/tools/build-plan",
    name: "Fitness app build plan and PRD generator",
    blurb:
      "Pick an app type, platforms, data sources and features: a shareable build plan and a PRD template with the APIs, compliance items, store rules and cost shape.",
  },
  {
    path: "/tools/store-submission-checklist",
    name: "App Store and Google Play submission checklist",
    blurb:
      "Apple's App Review Guidelines and Google Play's health policies, quoted item by item and narrowed to what your app does, with progress kept in your browser.",
  },
  {
    path: "/tools/compliance-wizard",
    name: "Health app compliance wizard",
    blurb:
      "Nine questions route your app to the rules that likely apply (HIPAA, the FTC breach rule, GDPR, Washington, FDA, app stores), each quoted from its source.",
  },
  {
    path: "/picker",
    name: "Which fitness API should I use?",
    blurb: "Three questions, a tailored recommendation.",
  },
  {
    path: "/cost-planner",
    name: "Fitness API cost planner",
    blurb:
      "The cost structure of your stack: billing models, user-side costs, approval gates, eng effort.",
  },
  {
    path: "/market-map",
    name: "Fitness & health API market map",
    blurb:
      "Every product in the directory as one map, grouped by category, filterable by billing model, approval gate and tracked library.",
  },
  {
    path: "/fitness-api-index",
    name: "Fitness API index",
    blurb:
      "Sortable raw signals per product: SDK and library releases, dated changes in the last 12 months, approval gates, verification age. No score.",
  },
  {
    path: "/openness-index",
    name: "Fitness API openness index",
    blurb:
      "Which developer basics each wearable and health-data API documents: self-serve start, sandbox, pricing, rate limits, signed webhooks, PKCE, refresh, deletion.",
  },
  {
    path: "/compare-apis",
    name: "Compare two fitness APIs side by side",
    blurb:
      "Access structure, user-side cost and approval gates for any two products in the directory.",
  },
  {
    path: "/tools/api-coverage-matrix",
    name: "Wearable API coverage matrix",
    blurb:
      "Which wearable and fitness APIs document which metrics, at what resolution, how far back, and by webhook or pull. Every mark sourced; unknown where no page says.",
  },
  {
    path: "/tools/rate-limit-calculator",
    name: "Rate-limit and quota calculator",
    blurb:
      "Users × syncs × endpoints against each fitness API's documented rate limits: which binds first, the most users it supports, and the vendor's own mitigations.",
  },
  {
    path: "/day-boundaries",
    name: "Why “today’s steps” is a bug",
    blurb:
      "Interactive: DST days aren't 24 hours, so a fixed UTC window drops or double-counts an hour.",
  },
  {
    path: "/play/ship-it",
    name: "Ship It: a fitness-app survival game",
    blurb:
      "Pick a product and a data stack, then live through the real, dated API events that hit it: Fitbit turn-off, Google Fit's withdrawn end date, Garmin approval, Strava rules.",
  },
  {
    path: "/one-heartbeat",
    name: "One heartbeat: how a beat becomes JSON",
    blurb:
      "Follow one heartbeat, yours if you tap it or pair a strap, from Bluetooth bytes through HealthKit, Health Connect, a cloud API and a webhook to a database row, and see which of six properties each format keeps.",
  },
  {
    path: "/tools/pose-benchmark",
    name: "Pose model benchmark",
    blurb:
      "Time MediaPipe Pose Landmarker lite, full and heavy, and MoveNet Lightning and Thunder, on your own device, copy the latency table as markdown and submit it to the leaderboard.",
  },
  {
    path: "/tools/rep-counter-playground",
    name: "Rep counter playground",
    blurb:
      "Load a workout video, see joint angles over time, tune a hysteresis rep counter's thresholds and export the config as JSON. The video stays in your browser.",
  },
  {
    path: "/tools/heart-rate-lab",
    name: "Bluetooth heart-rate lab",
    blurb:
      "Connect a BLE heart-rate strap in the browser: every 0x2A37 byte decoded, and whether it sends the RR intervals HRV needs.",
  },
  {
    path: "/tools/ftms-lab",
    name: "FTMS lab",
    blurb:
      "Connect a treadmill, indoor bike, rower or cross trainer over Web Bluetooth, or paste hex: every FTMS flag bit and field decoded against the SIG structure.",
  },
  {
    path: "/tools/cycling-power-lab",
    name: "Cycling power and cadence lab",
    blurb:
      "Cycling Power (0x2A63) and CSC (0x2A5B) decoded, with cadence and speed computed from cumulative revolutions and event times, live or pasted.",
  },
  {
    path: "/tools/ble-gatt-explorer",
    name: "BLE GATT explorer",
    blurb:
      "Connect any Bluetooth LE device: services and characteristics by SIG name, read or notify, values decoded where the SIG defines a structure.",
  },
  {
    path: "/quiz/which-wearable-api",
    name: "Which wearable API quiz",
    blurb:
      "Eight questions on platform, devices, data depth, webhooks, budget and team decide how your app should get wearable data, with a shareable result.",
  },
  {
    path: "/my-stack",
    name: "My stack",
    blurb:
      "Pick the APIs your product depends on: their tracked changes and deadlines, every page here about them with its date, and a calendar to save. Stays in your browser.",
  },
  {
    path: "/answers-search",
    name: "Answer search",
    blurb:
      "Search the full text of every answer capsule, FAQ answer and tracked change, ranked in your browser, with links to the exact answer.",
  },
  {
    path: "/daily",
    name: "Daily health-API developer puzzle",
    blurb:
      "Five questions a day from the site's datasets: which platform throws this error, HealthKit to Health Connect, sum or average, name the keypoint.",
  },
  {
    path: "/tools/step-lab",
    name: "Step lab",
    blurb:
      "Walk with your phone and watch a visible step detector count; move its threshold and interval to see why two apps disagree.",
  },
  {
    path: "/tools/apple-health-explorer",
    name: "Apple Health export explorer",
    blurb:
      "Open your iPhone Health export.zip in the browser: a printable poster of your year, a summary file for an AI assistant, charts and a CSV per type. No upload.",
  },
  {
    path: "/tools/gym-software-api-matrix",
    name: "Gym software API matrix",
    blurb:
      "Mindbody, Glofox, TeamUp, Mariana Tek, Wodify and more: auth, access, pricing, webhooks and coverage, filterable, each cell quoting its vendor source.",
  },
  {
    path: "/tools/research-platform-chooser",
    name: "Research platform chooser",
    blurb:
      "Fitabase, Labfront, Empatica, Ametris and WeGuide: tick what your study needs and see which platforms document it, each answer quoting the vendor's page.",
  },
  {
    path: "/tools/aggregator-chooser",
    name: "Health data aggregator chooser",
    blurb:
      "Terra, ROOK, Junction, Spike, Thryve, Sahha, Open Wearables and Validic: tick sources, price, webhooks, BAA, data region or self-hosting; every cell quotes its source.",
  },
];

export const ALL_TOOLS: Tool[] = [...TOOL_LOOKUPS, ...TOOL_PLANNERS];

/**
 * The other lookups, for the sibling nav on a tool page.
 *
 * Lookups only. A tool page listing all nine siblings would be a longer block
 * than the tool itself, and the planners are reached from the hub line below
 * it — a reader who landed on the error diagnoser from a search is looking for
 * another lookup, not a cost model.
 */
export function otherLookups(path: string): Tool[] {
  return TOOL_LOOKUPS.filter((t) => t.path !== path);
}

/**
 * The hub's groups (Miller's law, 2026-11-12).
 *
 * Miller (1956) put the span of immediate memory at about seven items, and
 * the practical reading is chunking: a list is easier to scan as a few
 * labelled groups than as one run. The hub showed 44 tools as two lists, one
 * of them 28 long, so a reader looking for "the Bluetooth one" had to read
 * every card. Seven groups of four to eight, each named for the job.
 *
 * Every tool sits in exactly one group. toolGroups() throws at build time on
 * a tool with no group or a path listed twice, so a tool added to the
 * registry cannot silently drop off the hub.
 */
const GROUPS: { id: string; title: string; blurb: string; paths: string[] }[] = [
  {
    id: "health-stores",
    title: "HealthKit and Health Connect lookups",
    blurb:
      "Identifiers, permissions, queries, error codes, sample data and schema mapping for Apple's and Google's health stores.",
    paths: [
      "/tools/error-diagnoser",
      "/tools/aggregation-checker",
      "/tools/identifier-translator",
      "/tools/permission-builder",
      "/tools/query-generator",
      "/tools/stack-generator",
      "/tools/sample-data",
      "/tools/schema-converter",
    ],
  },
  {
    id: "wearable-apis",
    title: "Wearable API auth, webhooks and migrations",
    blurb:
      "OAuth flows, webhook signatures, rate limits, metric coverage and the Fitbit and Google Fit migrations, from each vendor's own documentation.",
    paths: [
      "/tools/oauth-playground",
      "/tools/webhook-verifier",
      "/tools/starter-scaffold",
      "/tools/rate-limit-calculator",
      "/tools/api-coverage-matrix",
      "/tools/fitbit-to-google-health",
      "/tools/deprecation-scanner",
    ],
  },
  {
    id: "choose",
    title: "Choose and price an API",
    blurb: "Narrow the directory to your use case, compare products side by side and see how each one bills.",
    paths: [
      "/picker",
      "/quiz/which-wearable-api",
      "/compare-apis",
      "/cost-planner",
      "/tools/aggregator-chooser",
      "/market-map",
      "/fitness-api-index",
      "/openness-index",
    ],
  },
  {
    id: "ship",
    title: "Plan and ship an app",
    blurb:
      "Build plans, store submission rules, compliance routing, your own stack's deadlines, and the vendor matrices for gym software and research platforms.",
    paths: [
      "/tools/build-plan",
      "/tools/store-submission-checklist",
      "/tools/compliance-wizard",
      "/my-stack",
      "/tools/gym-software-api-matrix",
      "/tools/research-platform-chooser",
    ],
  },
  {
    id: "motion",
    title: "Motion and pose",
    blurb: "Keypoint maps, form-rule thresholds, exercise taxonomies, a pose model benchmark and a rep counter you can tune.",
    paths: [
      "/tools/keypoint-playground",
      "/tools/exercise-form-rules",
      "/tools/exercise-taxonomy-crosswalk",
      "/tools/pose-benchmark",
      "/tools/rep-counter-playground",
    ],
  },
  {
    id: "devices",
    title: "Bluetooth and on-device data",
    blurb:
      "Decode your own straps, machines and sensors in the browser, and open your Apple Health export without uploading it.",
    paths: [
      "/tools/heart-rate-lab",
      "/tools/ftms-lab",
      "/tools/cycling-power-lab",
      "/tools/ble-gatt-explorer",
      "/tools/step-lab",
      "/tools/apple-health-explorer",
    ],
  },
  {
    id: "search-and-play",
    title: "Search, puzzles and demos",
    blurb:
      "Full-text answer search, the daily puzzle, the day-boundary bug demo, a survival game built on dated API events and one heartbeat followed from Bluetooth bytes to a database row.",
    paths: ["/answers-search", "/daily", "/day-boundaries", "/play/ship-it", "/one-heartbeat"],
  },
];

export type ToolGroup = { id: string; title: string; blurb: string; tools: Tool[] };

export function toolGroups(): ToolGroup[] {
  const byPath = new Map(ALL_TOOLS.map((t) => [t.path, t]));
  const seen = new Set<string>();
  const groups = GROUPS.map((g) => ({
    id: g.id,
    title: g.title,
    blurb: g.blurb,
    tools: g.paths.map((p) => {
      const t = byPath.get(p);
      if (!t) throw new Error(`toolRegistry: group "${g.id}" lists ${p}, which is not a registered tool`);
      if (seen.has(p)) throw new Error(`toolRegistry: ${p} is listed in two hub groups`);
      seen.add(p);
      return t;
    }),
  }));
  const missing = ALL_TOOLS.filter((t) => !seen.has(t.path)).map((t) => t.path);
  if (missing.length) throw new Error(`toolRegistry: no hub group for ${missing.join(", ")}`);
  return groups;
}
