# Awesome Fitness APIs

> A list of 25 fitness and health APIs and platforms, 20 open-source libraries, 450 MCP servers, 21 open datasets and 45 free tools for developers building with wearable, health and workout data. Generated from aifitnessapi.com's sourced data by a script, so every line restates a published fact and nothing is ranked.

The same list is served at [aifitnessapi.com/awesome](https://aifitnessapi.com/awesome), with a markdown copy at [/awesome.md](https://aifitnessapi.com/awesome.md).

## Contents

- [APIs and platforms](#apis-and-platforms)
  - [Wearable APIs (direct)](#wearable-apis-direct)
  - [Health-data aggregators](#health-data-aggregators)
  - [Platform health stores](#platform-health-stores)
  - [Nutrition & food data](#nutrition--food-data)
  - [Exercise content](#exercise-content)
  - [AI motion / coaching SDKs](#ai-motion--coaching-sdks)
  - [Pose-estimation models](#pose-estimation-models)
- [Libraries and SDK bridges](#libraries-and-sdk-bridges)
  - [React Native](#react-native)
  - [Capacitor and Cordova](#capacitor-and-cordova)
  - [Flutter](#flutter)
  - [Python](#python)
- [MCP servers for health data](#mcp-servers-for-health-data)
  - [Apple Health (HealthKit)](#apple-health-healthkit)
  - [Health Connect](#health-connect)
  - [Google Health API](#google-health-api)
  - [Fitbit](#fitbit)
  - [Samsung Health](#samsung-health)
  - [Garmin](#garmin)
  - [Oura](#oura)
  - [WHOOP](#whoop)
  - [Polar](#polar)
  - [Withings](#withings)
  - [Suunto](#suunto)
  - [COROS](#coros)
  - [Wahoo](#wahoo)
  - [Dexcom](#dexcom)
  - [Strava](#strava)
  - [MyFitnessPal](#myfitnesspal)
  - [Cronometer](#cronometer)
  - [Junction (formerly Vital)](#junction-formerly-vital)
  - [Several sources](#several-sources)
  - [Wearable, fitness and health data in general](#wearable-fitness-and-health-data-in-general)
- [Open datasets](#open-datasets)
- [Free tools](#free-tools)
- [Built with these APIs](#built-with-these-apis)

## APIs and platforms

Every product in the site's API directory, by category, with how it bills developers (Free, Free tier, Usage-based or Contact sales) and whether its entry names a review, approval or declaration before production. Each link is the product's directory page, which cites the pages that verify it.

### Wearable APIs (direct)

- [Fitbit Web API (Google)](https://aifitnessapi.com/apis/fitbit) - Developer billing: Free. An approval, review or declaration stands before production.
- [Garmin Health / Activity API](https://aifitnessapi.com/apis/garmin) - Developer billing: Free. An approval, review or declaration stands before production.
- [Oura Cloud API](https://aifitnessapi.com/apis/oura) - Developer billing: Free. An approval, review or declaration stands before production.
- [WHOOP Developer Platform](https://aifitnessapi.com/apis/whoop) - Developer billing: Free. An approval, review or declaration stands before production.
- [Strava API](https://aifitnessapi.com/apis/strava) - Developer billing: Free. An approval, review or declaration stands before production.
- [Polar Open AccessLink](https://aifitnessapi.com/apis/polar) - Developer billing: Free.

### Health-data aggregators

- [Terra](https://aifitnessapi.com/apis/terra) - Developer billing: Usage-based. An approval, review or declaration stands before production.
- [Junction (formerly Vital)](https://aifitnessapi.com/apis/junction) - Developer billing: Usage-based.
- [Rook](https://aifitnessapi.com/apis/rook) - Developer billing: Usage-based. An approval, review or declaration stands before production.
- [Spike](https://aifitnessapi.com/apis/spike) - Developer billing: Usage-based. An approval, review or declaration stands before production.

### Platform health stores

- [Apple HealthKit](https://aifitnessapi.com/apis/healthkit) - Developer billing: Free. An approval, review or declaration stands before production.
- [Google Health Connect](https://aifitnessapi.com/apis/health-connect) - Developer billing: Free. An approval, review or declaration stands before production.

### Nutrition & food data

- [Nutritionix](https://aifitnessapi.com/apis/nutritionix) - Developer billing: Free tier. An approval, review or declaration stands before production.
- [Edamam](https://aifitnessapi.com/apis/edamam) - Developer billing: Free tier.
- [USDA FoodData Central](https://aifitnessapi.com/apis/usda-fdc) - Developer billing: Free.
- [Open Food Facts](https://aifitnessapi.com/apis/open-food-facts) - Developer billing: Free.

### Exercise content

- [ExerciseDB (AscendAPI)](https://aifitnessapi.com/apis/exercisedb) - Developer billing: Free tier.
- [wger (self-hosted)](https://aifitnessapi.com/apis/wger) - Developer billing: Free.
- [Your Move Exercise API](https://aifitnessapi.com/apis/your-move) - Developer billing: Usage-based. An approval, review or declaration stands before production.

### AI motion / coaching SDKs

- [KinesteX](https://aifitnessapi.com/apis/kinestex) - Developer billing: Contact sales. An approval, review or declaration stands before production. KinesteX funds aifitnessapi.com; it is listed the same way as every other product.
- [Sency (SMKit)](https://aifitnessapi.com/apis/sency) - Developer billing: Usage-based. An approval, review or declaration stands before production.
- [QuickPose](https://aifitnessapi.com/apis/quickpose) - Developer billing: Free tier.

### Pose-estimation models

- [MediaPipe Pose Landmarker (BlazePose)](https://aifitnessapi.com/apis/mediapipe) - Developer billing: Free.
- [TensorFlow MoveNet](https://aifitnessapi.com/apis/movenet) - Developer billing: Free.
- [Apple Vision body pose](https://aifitnessapi.com/apis/apple-vision) - Developer billing: Free.

## Libraries and SDK bridges

Open-source packages for HealthKit, Health Connect and vendor web APIs, read from their registries on 2026-12-29. Each links its registry page; the license is the one the registry states.

### React Native

- [react-native-health](https://www.npmjs.com/package/react-native-health) - The long-standing React Native bridge to Apple HealthKit, and the one this site's SDK release tracker follows. npm, license MIT.
- [@kingstinct/react-native-healthkit](https://www.npmjs.com/package/@kingstinct/react-native-healthkit) - The other React Native HealthKit binding, typed close to Apple's own identifiers — the usual alternative to react-native-health. npm, license MIT.
- [react-native-health-connect](https://www.npmjs.com/package/react-native-health-connect) - The React Native wrapper for Android Health Connect; since v4 it also carries the Expo config plugin. npm, license MIT.
- [expo-health-connect](https://www.npmjs.com/package/expo-health-connect) - Still in many Expo app.json files. Deprecated in the registry and merged into react-native-health-connect v4 — the page exists to say how to remove it. npm, license MIT. Deprecated on npm: Merged into react-native-health-connect v4 — remove this package, replace the expo-health-connect entry in your app.json plugins array with react-native-health-connect, then re-run expo prebuild --clean. See https://github.com/matinzd/react-native-health-connect. Repository archived on GitHub.
- [react-native-google-fit](https://www.npmjs.com/package/react-native-google-fit) - The React Native bridge to the Google Fit Android API, which Google has deprecated in favour of Health Connect. npm, license MIT. Repository archived on GitHub.

### Capacitor and Cordova

- [capacitor-health](https://www.npmjs.com/package/capacitor-health) - A Capacitor plugin over both Apple Health and Health Connect, derived in part from cordova-plugin-health. npm, license MIT.
- [@capgo/capacitor-health](https://www.npmjs.com/package/@capgo/capacitor-health) - Capgo's Capacitor plugin over HealthKit and Health Connect — the other cross-platform choice for Capacitor apps. npm, license MPL-2.0.
- [@perfood/capacitor-healthkit](https://www.npmjs.com/package/@perfood/capacitor-healthkit) - An iOS-only Capacitor plugin for HealthKit, still found in older Ionic projects. npm, license MIT.
- [cordova-plugin-health](https://www.npmjs.com/package/cordova-plugin-health) - The Cordova plugin over HealthKit and Health Connect, published since 2016 and documented for manual use under Capacitor. npm, license MIT.

### Flutter

- [health](https://pub.dev/packages/health) - The Flutter plugin over HealthKit and Health Connect most Flutter health apps start from. pub.dev, license MIT.
- [health_connector](https://pub.dev/packages/health_connector) - A newer Flutter SDK over HealthKit and Health Connect, first published in November 2025 — the alternative to `health`. pub.dev, license MIT.
- [health_kit_reporter](https://pub.dev/packages/health_kit_reporter) - An iOS-only Flutter wrapper around the HealthKitReporter CocoaPods library. pub.dev, license MIT.
- [flutter_health_connect](https://pub.dev/packages/flutter_health_connect) - A Health Connect-only Flutter plugin that still turns up in search results and older projects. pub.dev, license MIT.

### Python

- [garminconnect](https://pypi.org/project/garminconnect/) - The Python client most people reach for to read their own Garmin Connect data. PyPI, license MIT.
- [garth](https://pypi.org/project/garth/) - The Garmin auth library garminconnect used to depend on; its README now declares it deprecated. PyPI, license MIT.
- [stravalib](https://pypi.org/project/stravalib/) - The Python client for the Strava V3 API. PyPI, license Apache-2.0.
- [oura-ring](https://pypi.org/project/oura-ring/) - A Python client for the Oura API v2 with an OAuth2 helper. PyPI, license MIT.
- [oura](https://pypi.org/project/oura/) - The older Python Oura client (repository python-ouraring), whose maintainer is asking for someone to take it over. PyPI, license MIT License.
- [fitbit](https://pypi.org/project/fitbit/) - The python-fitbit client for the legacy Fitbit Web API, which Google is retiring in favour of the Google Health API. PyPI, license Apache 2.0.
- [withings-api](https://pypi.org/project/withings-api/) - A Python client for the Withings Health API using OAuth 2.0. PyPI, license MIT.

## MCP servers for health data

Model Context Protocol servers whose official MCP Registry entry names a health or fitness source, read from the registry on 2026-12-30. The description is the registry's, verbatim; none of these servers was reviewed or run for this list. Each links its repository, else its website, else its registry record.

### Apple Health (HealthKit)

- [Telo by BlynkAI (app.ferryman.telo/telo)](https://telo.blynkai.app/) - Read synced Apple Health sleep, activity, Telo scores, and health log details with OAuth.
- [Metrics Nest (app.metricsnest/metrics-nest)](https://www.metricsnest.app/apple-health-ai) - Ask Claude, ChatGPT or Cursor about your Apple Health data: workouts, sleep, food. Read-only.
- [Somvia (app.somvia/health)](https://somvia.app/) - Apple Health training load, recovery, HRV and workout detail for Claude, ChatGPT and any MCP client.
- [Health MCP (cc.healthmcp/health)](https://github.com/iddogino/HealthMCP) - Encrypted Apple Health for MCP clients. Your key never leaves your iPhone.
- [Health Access MCP (com.healthaccessmcp/healthaccess-mcp)](https://github.com/leonhardprinz/healthaccess-mcp) - Apple Health and Apple Watch workouts for your AI, from local files. Plans go back to the Watch.
- [Vitals for AI (com.nagakaze.health/vitals-for-ai)](https://github.com/mengchangfeng/vitals-for-ai-server) - Apple Health daily summaries, sleep, workouts and nutrition logging, synced from an iOS app.
- [Health MCP (de.runtimeforge.mcp/health-mcp)](https://mcp.runtimeforge.de/guides) - Let your AI read sleep, workouts and heart trends from Apple Health with your permission.
- [telo (health.telo/telo)](https://telo.health/apple-health-mcp) - Hosted Apple Health MCP for Claude and ChatGPT, works outside the US. iPhone app, no local server.
- [io.github.Fino-wind/vaultbeat](https://github.com/Fino-wind/vaultbeat-mcp) - Your AI agent reads your Apple Health data: sleep, HRV, cycle, workouts. Decrypted on your machine. Marked deprecated in the registry.
- [io.github.Fino-wind/vaultbeat-apple-health](https://github.com/Fino-wind/vaultbeat-apple-health) - Your AI agent reads your Apple Health data: sleep, HRV, cycle, workouts. Decrypted on your machine.
- [A Good Sign: Apple Health MCP (io.github.Good-Feels/a-good-sign)](https://agoodsign.app/setup) - Connect Apple Health to AI via MCP. Requires A Good Sign iPhone app, sync and subscription.
- [MetricBridge Apple Health (io.github.PhilipAD/health-export-mcp)](https://github.com/PhilipAD/health-export-mcp) - Ask your agent about your own Apple Health data: 194 metrics, 21 tools, local, 0 deps.
- [Loopback Running Coach (io.github.aderaaij/loopback-training-server)](https://github.com/aderaaij/loopback-training-server) - Self-hosted running coach: reads Apple Health history, writes plans, sends workouts to Apple Watch.
- [io.github.davidmosiah/apple-health-mcp](https://github.com/davidmosiah/apple-health-mcp) - Unofficial local-first MCP server for Apple Health export data.
- [HealthSQL (io.github.declankra/healthsql)](https://github.com/declankra/healthsql) - Your whole Apple Health record as a local SQLite database. Read-only SQL, on your Mac.
- [Health MCP (io.github.iddogino/health-mcp)](https://github.com/iddogino/HealthMCP) - Encrypted Apple Health for MCP clients. Your key never leaves your iPhone.
- [health4ai (io.github.jefflitt1/health4ai)](https://github.com/jefflitt1/health4ai) - Query your Apple Health data from your own Supabase/Postgres via local MCP.
- [Apple Health MCP Server (io.github.krumjahn/health-analyzer-mcp)](https://github.com/krumjahn/MacHealthAnalyzer) - Apple Health data for Claude, Cursor, and any MCP client — 100% local on your Mac.
- [Apple Health (io.github.neiltron/apple-health-mcp)](https://github.com/neiltron/apple-health-mcp) - Local-first Apple Health MCP server for questions about your sleep, workouts and heart data.
- [Wa Medicaid Rates (io.github.pipeworx-io/wa-medicaid-rates)](https://github.com/pipeworx-io/mcp-wa-medicaid-rates) - Washington Apple Health (Medicaid) FQHC and rural health clinic (RHC) encounter rates and…
- [Apple Health AI Bridge (io.github.roian6/health-bridge)](https://github.com/roian6/apple-health-ai-bridge) - Read-only local MCP access to Apple Health data through Apple Health AI Bridge.
- [P.R.O. Apple Health MCP (io.github.runwithfun/pro)](https://proapp.uk/apple-health-mcp) - Hosted Apple Health MCP: daily brief, records, sleep, HRV in ChatGPT, Claude, Grok. Free, no export.
- [Syncky Health (io.github.syncky/syncky-health)](https://github.com/syncky/syncky-open) - Syncky Health: two-way Apple Health MCP for self-hosted agents, end-to-end encrypted, no account.
- [HealthDock (io.github.zhangxingyi-sudo/healthdock)](https://github.com/zhangxingyi-sudo/healthdock-mcp) - Local Apple Health MCP server built into the HealthDock Mac app. Your data stays on your Mac.
- [SitFit: Apple Health for AI (org.sitfit/apple-health)](https://sitfit.org) - Your Apple Health data (Apple Watch, sleep, workouts, weight) in any AI chat. Needs SitFit iOS app.
- [site.fuelos/fuelos](https://fuelos.site/connect) - Read and log fuelOS meals, supplement stack, daily check-ins, weight, and Apple Health metrics.
- [Marrow Health: self-hosted Apple Health MCP server (tech.skeletonarmy/marrow)](https://github.com/MarrowHealth/marrow-mcp) - Connect AI to Apple Health, meals and workouts from Marrow on iPhone. Free, on your own server.

### Health Connect

- [Health Hub MCP (io.github.naymEvg/health-mcp)](https://github.com/naymEvg/health-conect-mcp) - Self-hosted MCP server for Android Health Connect — 34 metrics, daily rollups, dedup, 5 LLM tools.
- [HC Sync: Health Connect data (io.github.shaharfrish6/hc-sync)](https://hcsync.dev/mcp.html) - Read Android Health Connect users, daily summaries and records synced to your backend.

### Google Health API

- [io.github.davidmosiah/google-health-mcp](https://github.com/davidmosiah/google-health-mcp) - Privacy-first unofficial Google Health API v4 MCP server for health, sleep, activity, HR agents.
- [io.github.partymola/google-health-mcp](https://github.com/partymola/google-health-mcp) - MCP server for the Google Health API, with a local SQLite cache and trend analysis.

### Fitbit

- [Side-by-Side Health MCP (io.github.ankur11235/side-by-side-health-mcp)](https://github.com/ankur11235/side-by-side-health-mcp) - Health tracking in Claude across Fitbit and Apple Watch, labelled by source. Read-only, self-hosted.
- [io.github.davidmosiah/fitbitmcp](https://github.com/davidmosiah/fitbit-mcp) - Privacy-first, unofficial Fitbit MCP server for AI health, sleep, activity and heart-rate agents.
- [io.github.partymola/fitbit-mcp](https://github.com/partymola/fitbit-mcp) - Retired, superseded by google-health-mcp. Fitbit Web API shuts down 30 Sept 2026. Marked deprecated in the registry.
- [Fitbit MCP by usefulapi (io.usefulapi/fitbit)](https://github.com/m190/usefulapi-mcp) - Read Fitbit profile, activity, sleep, heart rate and device data.

### Samsung Health

- [io.github.davidmosiah/samsung-health-mcp](https://github.com/davidmosiah/samsung-health-mcp) - Unofficial local-first MCP server for Samsung Health personal-data CSV/ZIP exports.

### Garmin

- [garmlink (ai.garmlink/garmlink)](https://github.com/garmlink/garmlink.ai) - Garmin watch data for AI assistants: activities, sleep, HRV, recovery. Never writes to Garmin.
- [durely insights MCP for Garmin (app.durely/garmin-insights-mcp)](https://github.com/durely/garmin-insights-mcp) - Your full Garmin history, kept locally, analysed down to the second, via the official Personal API.
- [PaceRunner (app.pacerunner/pacerunner)](https://pacerunner.app/works-with/mcp) - Your whole plan goes in; PaceRunner sends each run to your Garmin and checks what Garmin stored.
- [MCP for Garmin (ch.visin.mcp/garmin)](https://garmin.mcp.visin.ch) - Independent, not by Garmin: read your Garmin workouts, sleep, stress, HRV and more. Read-only.
- [Fit File Forge (com.fitfileforge/mcp)](https://www.fitfileforge.com/ai) - Ask about your Garmin training, build structured workouts, and send them to your watch.
- [Garmin Notes (com.garmin-notes/notes)](https://garmin-notes.com/) - Read your notes and daily reports for a chosen time window with a personal read-only Bearer token.
- [Garmin MCP (com.garminmcp/garmin)](https://garminmcp.com) - Read-only Garmin data for your AI: sleep, Body Battery, activities, laps, and training status.
- [Simma (com.getsimma/simma)](https://getsimma.com/resources/connect-simma-to-claude) - Your swim, run and ride training, explained. For coaches and athletes, computed from Garmin data.
- [지금사 (jigumbuy.com) Life Lab (com.jigumbuy/life-lab)](https://github.com/suhany558-cmd/jigumbuy1) - 60 Korean calculators: Garmin, LG, Mac LLM, recall, warranty, Roborock, Dyson; 84 tools.
- [Garmin — MissingMCP (com.missingmcp/garmin)](https://github.com/VelkyVenik/missingmcp) - Garmin data in Claude: 135 tools — activities, sleep, HRV, training, workouts. Free, open source.
- [Nutrition by Pack4Back (com.pack4back/nutrition)](https://github.com/pack4back/garmin-nutrition) - Log meals, water, and weight to Garmin Connect from Claude or ChatGPT.
- [tri-train (com.tri-train/tri-train)](https://tri-train.com/en/claude) - Your triathlon training in Claude: activities, PMC load, plans pushed to Garmin, races, recovery.
- [Weight Forecast (com.weight-forecast/weight-forecast)](https://github.com/josefwebdeveloper/burn-work-go) - Know your goal-weight date. Log food, sync Garmin, get a daily AI coach in Telegram.
- [Garmin Connect MCP Server and API by Cotlet (dev.cotlet/garmin)](https://github.com/cotlet-connect/garmin-mcp) - Garmin Connect fitness and health tracking MCP server: list activities, download FIT file.
- [Running Workout (fr.runningworkout/running-workout)](https://www.runningworkout.fr/) - AI coach for Garmin: builds training plans and structured workouts, synced straight to your watch.
- [IcuSync for Garmin Connect™ (icu.icusync/garmin)](https://github.com/tobstar6/garmin-connect-mcp) - Garmin Connect™ connector: your activities, health data and workouts to your watch or bike computer.
- [Garmin Connect Personal API (io.github.DynamicsNinja/garmin-connect-personal-api)](https://github.com/DynamicsNinja/connect-personal-api-js) - Read your Garmin sleep, HRV, steps, stress, Body Battery, and activities (unofficial)
- [Garmin Connect (io.github.DynamicsNinja/garminconnect)](https://github.com/DynamicsNinja/garminconnect-js) - Unofficial Garmin Connect access: sleep, HRV, training, activities, workouts and weight.
- [Garmin MCP Lite (io.github.Golden0Voyager/garmin-mcp-lite)](https://github.com/Golden0Voyager/garmin-mcp-lite) - Token-frugal Garmin Connect MCP: 40 dense tools, a read-only mode, account-clock dates.
- [hybridlog (io.github.Imgrund/hybridlog)](https://github.com/Imgrund/hybridlog) - Reads your own Garmin mirror: readiness, training load, muscle freshness, and read-only SQL.
- [Forma: Today's Workout (io.github.Lokhi8/forma)](https://forma.coach) - Builds today's strength or conditioning session from recovery data and sends it to a Garmin watch.
- [Garmin Personal MCP (io.github.Mason-Levyy/garmin-personal-mcp)](https://github.com/Mason-Levyy/garmin-personal-mcp) - Garmin Connect on Garmin's official Personal API: sleep, HRV, body battery, activities.
- [io.github.NasserAlbusaidi/macrofactor-mcp](https://github.com/NasserAlbusaidi/macrofactor-mcp) - Fueling & recovery decision engine combining MacroFactor nutrition with Garmin training data.
- [Paceva for Garmin (io.github.OwenScheuer/paceva-garmin)](https://github.com/OwenScheuer/paceva-garmin-mcp) - Your own Garmin data (sleep, HRV, Body Battery, activities) in Claude, ChatGPT and any MCP app.
- [io.github.Petrit23/garmin-athlete-mcp](https://github.com/Petrit23/garmin-athlete-mcp) - Garmin data via the official Personal API, plus training load, readiness and FIT analysis.
- [io.github.anup-shesh/garmin-local-mcp](https://github.com/anup-shesh/garmin-local-mcp) - Local-first Garmin data warehouse: sync once to SQLite, analyze trends and correlations offline.
- [OwnMetrics (io.github.badisbenhamida/ownmetrics-mcp)](https://github.com/badisbenhamida/ownmetrics-mcp) - Ask AI apps about your own Garmin data via Garmin's official Personal API. Unofficial.
- [Garmin Connect (code mode) (io.github.bidulelabs/garmin-codemode)](https://github.com/bidulelabs/garmin-codemode-mcp) - Garmin Connect in code mode: the model writes a Python script, only its answer reaches the context.
- [garmin-mcp-app (io.github.chenhunghan/garmin-mcp-app)](https://github.com/chenhunghan/garmin-mcp-app) - Garmin data with interactive charts: daily briefing, training trends, workout planning. Unofficial.
- [io.github.colincooperio/garmin-mcp](https://github.com/colincooperio/garmin-mcp) - Ask your AI assistant about your Garmin training, sleep and recovery data.
- [io.github.davidmosiah/garminmcp](https://github.com/davidmosiah/garmin-mcp) - Privacy-first unofficial Garmin Connect MCP for AI health, sleep, activity & recovery agents.
- [ConnectIQ MCP Server (io.github.deugene/connect-iq-mcp)](https://github.com/deugene/connect-iq-mcp.git) - MCP server for Garmin ConnectIQ SDK documentation and resources.
- [Runspector — AI running coach for Garmin (io.github.edxleon/runspector)](https://github.com/edxleon/runspector) - AI running coach for Garmin: HRV, readiness and VO2max explained, workouts on your watch.
- [io.github.endurancetools/garmin-mcp](https://github.com/endurancetools/garmin-mcp) - Unofficial Garmin Connect server: training load, form, HRV readiness and workouts for your watch.
- [Garmin Dynamic MCP (io.github.fabriziodebortoli/garmin-dynamic-mcp)](https://github.com/fabriziodebortoli/garmin-dynamic-mcp) - Read-only access to your Garmin Connect data. Key in the OS keychain, self-updating catalog.
- [Fitness AI Connector (io.github.fmp-projects/fitness-ai-connector)](https://github.com/fmp-projects/fitness-ai-connector) - Garmin data in ChatGPT, Claude & other AI apps via the Garmin Health API. No password sharing.
- [Futureweb Intervals MCP (io.github.futureweb/intervals-mcp-server)](https://github.com/futureweb/intervals-mcp-server) - Self-hosted Intervals.icu MCP server: training analytics, Garmin data, wellness, workout planning.
- [Garmin Connect Personal API (io.github.hannta/garmin-connect-personal-api-mcp)](https://github.com/hannta/garmin-connect-personal-api-mcp) - Read-only Garmin Connect data on Garmin's official Personal API: training, sleep, HRV, recovery.
- [Garmin Connect (io.github.happyc0der/garmin-connect-api)](https://github.com/happyc0der/garmin-connect-api) - Read and write Garmin Connect: activities, strength sets, health data, workouts and weigh-ins.
- [Connect IQ MCP (io.github.idoo/connect-iq-mcp)](https://github.com/idoo/connect-iq-mcp) - MCP server for Garmin Connect IQ developers: store portal, SDK builds, simulator. Read-only default.
- [Coach MCP for Garmin (io.github.ivgenich/coach-mcp-for-garmin)](https://github.com/ivgenich/coach-mcp-for-garmin) - A training coach for Claude on your Garmin data: verdicts by fixed rules, plans, morning check-ins.
- [Garmin Connect MCP (io.github.lokranjanp/garminmcp)](https://github.com/lokranjanp/garminmcp) - Read-only MCP server for Garmin Connect health, sleep, HRV, and activities via the Personal API.
- [io.github.mbrionesalvarez/caddie-mcp](https://github.com/mbrionesalvarez/caddie-mcp) - Your Garmin golf data in Claude: GPS shots, strokes gained, club distances, health context.
- [Garmin Connect (treinos) (io.github.mcp-dir/garmin-mcp)](https://github.com/mcp-dir/garmin-mcp) - List, fetch, create, edit (replace), delete and schedule structured workouts on Garmin Connect (runn.
- [io.github.pablo-albaladejo/kaiord](https://github.com/pablo-albaladejo/kaiord) - Convert, validate, and inspect workout files (FIT, TCX, ZWO, Garmin Connect) for AI agents.
- [Garmin Workouts MCP (io.github.pranciskus/garmin-workouts-mcp)](https://github.com/pranciskus/garmin-workouts-mcp) - Manage Garmin Connect workouts, including strength workouts with mapped exercises.
- [Garmin Connect (unofficial) (io.github.sasha-sup/garmin-mcp)](https://github.com/sasha-sup/garmin-mcp) - Unofficial read-only Garmin Connect data: sleep, HRV, heart rate, stress, recovery analysis.
- [io.github.slaat/garmin-connect-workouts-mcp](https://github.com/slaat/garmin-connect-workouts-mcp) - Turn plain language into real workouts on your Garmin watch: pace, HR, power, intervals, swim sets.
- [io.github.snoozelieb/coach-mcp](https://github.com/snoozelieb/coach-mcp) - Adaptive AI training coach MCP server backed by Garmin Connect.
- [Garmin by geekist.co (io.github.theGeekist/garmin-mcp)](https://garmin.geekist.co/) - Explore Garmin activity and health data with your AI assistant.
- [Garmin Connect (io.github.tomkp/garmin-mcp)](https://github.com/tomkp/garmin-mcp) - Read your own Garmin Connect data (activities, sleep, HRV and more) via the official Personal API.
- [Garmin Lite (io.github.zzhjjd100-dot/garmin-lite)](https://github.com/zzhjjd100-dot/mcp-plugins) - Read-only local health-data MCP server: daily metrics, activities, summaries.
- [Pulsai — Garmin for any AI (me.pulsai/garmin)](https://pulsai.me) - Hosted MCP: your Garmin data (activities, sleep, HRV) in Claude, ChatGPT & Gemini.
- [Pulsai demo — Garmin tools, fictional data (me.pulsai/garmin-demo)](https://pulsai.me) - Try Pulsai's Garmin tools with a fictional athlete. No account needed.
- [Sport Adviser (uk.org.tunnel/personal-sport-mcp)](https://github.com/yurievyuri/garmin-mcp-server) - Garmin MCP server: workouts, sleep and recovery for ChatGPT, Claude, Gemini; workouts to your watch.

### Oura

- [ai.smithery/eliu243-oura-mcp-server](https://github.com/eliu243/oura-mcp-server) - Connect your Oura Ring account and enable access to your wellness data in apps and automations. In…
- [ai.smithery/eliu243-oura-mcp-server-2](https://github.com/eliu243/oura-mcp-server) - Connect your Oura Ring account to enable secure, authenticated access in your workflows. Generate…
- [ai.smithery/eliu243-oura-mcp-server-eliu](https://github.com/eliu243/oura-mcp-server) - Connect your Oura Ring account securely in minutes. Enable authorized access to your sleep, activi…
- [Health OS (app.health-os/health-os)](https://health-os.app/en/ai) - N-of-1 health experiments in your AI assistant: Oura/RescueTime data, protocols, workouts.
- [Oura MCP (com.oura-mcp/mcp)](https://oura-mcp.com) - Hosted Oura Ring MCP server: sleep, readiness, activity, stress and heart rate in Claude, ChatGPT.
- [Oura Ring (io.github.AntVsl/oura-mcp)](https://github.com/AntVsl/oura_mcp) - Sleep, readiness, HRV, resting heart rate, activity and stress from your Oura Ring.
- [Oura Ring MCP (io.github.Jerebearz/oura-mcp-for-claude)](https://github.com/Jerebearz/oura-mcp-for-claude) - Self-hosted, read-only access to Oura Ring data. Deploy your own Cloudflare Worker and link Oura.
- [Oura Ring (io.github.YasuakiOmokawa/oura-mcp)](https://github.com/YasuakiOmokawa/oura-mcp) - MCP server for Oura Ring API v2 (sleep, activity, readiness, heart rate, workouts).
- [io.github.davidmosiah/ouramcp](https://github.com/davidmosiah/oura-mcp) - Privacy-first, unofficial Oura MCP server for AI health, sleep, activity and heart-rate agents.
- [io.github.jordanburke/oura-ring-mcp-server](https://github.com/jordanburke/oura-ring-mcp-server) - Oura Ring MCP server for the Oura API v2: sleep, readiness, activity, heart rate, and more.
- [io.github.mitchhankins01/oura-ring-mcp](https://github.com/mitchhankins01/oura-ring-mcp) - Connect your Oura Ring to Claude AI assistants. Health metrics with smart analysis tools.
- [Oura Ring (io.github.osjayaprakash/oura-ring-python-mcp)](https://github.com/osjayaprakash/oura-ring-python-mcp) - Read-only Oura Ring sleep, readiness, activity, stress and heart rate data (OAuth2)
- [Oura Ring (oura CLI) (io.github.ouracli/oura)](https://github.com/ouracli/oura) - Read Oura Ring data: sleep, readiness, activity, heart rate, stress, SpO2 and workouts.
- [io.github.proscar87/oura-mcp](https://github.com/proscar87/oura-mcp) - The Oura v2 API as an MCP server. Paginates, fixes the date range, warns when data is missing.
- [Oura Ring (read-only) (io.github.royreznik/oura-ring-mcp)](https://github.com/royreznik/oura-ring-mcp) - Read-only access to your Oura Ring readiness, sleep, activity, HRV, heart rate and trends.
- [io.github.sapientsai/oura-ring-mcp-server](https://github.com/sapientsai/mcp-servers) - Oura Ring MCP server for the Oura API v2: sleep, readiness, activity, heart rate, and more.
- [Oura MCP by usefulapi (io.usefulapi/oura)](https://github.com/m190/usefulapi-mcp) - Read sleep, readiness, activity, stress, heart rate and workouts from the Oura Ring.
- [MCP for Oura (link.smirnov/mcp-oura)](https://github.com/Smirnov-Labs/mcpforoura) - Multi-tenant hosted MCP server for Oura Ring — 21 read-only tools, OAuth per user.
- [Passport.Me (me.passport/mcp)](https://passport.me/developers) - Your Gmail, Calendar, Drive, GitHub, Oura, wallet and confirmed profile facts in any MCP client.

### WHOOP

- [WHOOP — MissingMCP (com.missingmcp/whoop)](https://github.com/VelkyVenik/missingmcp) - WHOOP recovery, strain, sleep and workouts in Claude via official WHOOP OAuth. Free, open source.
- [Whoop MCP (com.whoop-mcp/mcp)](https://whoop-mcp.com) - Hosted WHOOP MCP server: recovery, HRV, sleep, strain and workouts in Claude and ChatGPT.
- [WHOOP MCP Server and API by Cotlet (dev.cotlet/whoop)](https://cotlet.dev/integrations/whoop-api-mcp-server) - WHOOP fitness and recovery tracking MCP server: get day summary, list recoveries, list sleeps.
- [io.github.AshwanthramKL/whoop-mcp](https://github.com/AshwanthramKL/whoop-mcp) - Read-only WHOOP v2 data with a local SQLite cache, analytics, Markdown notes sync, and exports.
- [WHOOP Health Signals (io.github.Yadheedhya06/mcp-server-whoop)](https://github.com/Yadheedhya06/mcp-server-whoop) - Local-first, read-only WHOOP MCP server for recovery, sleep, strain, workouts, and body signals.
- [io.github.briangaoo/whoop-mcp](https://github.com/briangaoo/whoop-mcp) - Full read + write access to your Whoop fitness data via the private iOS API. 48 tools.
- [WHOOP MCP (io.github.cunicopia-dev/whoop-postgres-mcp)](https://github.com/cunicopia-dev/whoop-mcp) - Sync WHOOP recovery, sleep, strain, and workouts into Postgres and query them from any MCP client.
- [io.github.davidmosiah/whoop-mcp](https://github.com/davidmosiah/whoop-mcp) - Privacy-first, unofficial WHOOP MCP server for AI health, sleep, recovery, and performance agents.
- [WHOOP MCP (io.github.icefreedomes-tech/whoop-mcp)](https://github.com/icefreedomes-tech/whoop-mcp) - Unofficial self-hosted WHOOP MCP for read-only sleep, recovery, strain, steps and workouts.
- [WHOOP MCP Server (io.github.mcp-dir/whoop-mcp)](https://github.com/mcp-dir/whoop-mcp) - Hosted WHOOP MCP: recovery, HRV, sleep, strain and workouts in Claude and ChatGPT. Read-only.
- [io.github.mselcukozturk/hevy2whoop](https://github.com/mselcukozturk/hevy2whoop) - Copy Hevy strength workouts into WHOOP Strength Trainer sets with reps and weight.
- [WHOOP (read-only) (io.github.oryanomer1/whoop-mcp)](https://github.com/oryanomer1/whoop-mcp) - Read-only access to your WHOOP recovery, HRV, sleep, strain, workouts and trends.
- [io.github.rajdeepmondaldotcom/whoop-mcp](https://github.com/rajdeepmondaldotcom/whoop-mcp-server) - WHOOP recovery, sleep, strain, and workouts for any AI. Analysis tools, demo mode, fast setup.
- [io.github.rajdeepmondaldotcom/whoop-mcp-server](https://github.com/rajdeepmondaldotcom/whoop-mcp-server) - WHOOP recovery, sleep, strain, and workouts for any AI. Analysis tools, demo mode, fast setup.
- [io.github.shashankswe2020-ux/whoop](https://github.com/shashankswe2020-ux/whoop-mcp) - MCP server for WHOOP health data — recovery, sleep, workouts, cycles, and trends.
- [io.github.souravpn/whoop-mcp](https://github.com/souravpn/whoop-mcp) - MCP server for WHOOP — gives Claude access to your recovery, sleep, strain, and workout data.
- [io.github.thebriangao/totem](https://github.com/thebriangao/totem) - Your own WHOOP server for AI apps: recovery, sleep, strain, workouts, journal and more (41 tools).
- [WHOOP (unofficial) (io.github.workblock100/whoop-mcp)](https://github.com/workblock100/whoop-mcp) - Read-only access to your own WHOOP recovery, HRV, sleep, strain and workouts, with 90-day trends.
- [Whoop MCP Server (io.github.yuridivonis/whoop-mcp-server)](https://github.com/yuridivonis/whoop-mcp-server) - Your WHOOP recovery, sleep, strain and workouts in Claude, ChatGPT or other MCP apps. Self-hosted.
- [WHOOP MCP by usefulapi (io.usefulapi/whoop)](https://github.com/m190/usefulapi-mcp) - Read WHOOP recovery, sleep, cycles, workouts and body measurements.

### Polar

- [Polar Flow MCP (com.polar-flow-mcp/mcp)](https://polar-flow-mcp.com) - Hosted Polar Flow MCP server: sleep, Nightly Recharge, activity and workouts in Claude and ChatGPT.
- [Polar Watch MCP (com.polarwatchmcp/polar)](https://polarwatchmcp.com) - Polar Flow data for your AI, read-only: sleep, Nightly Recharge, HRV, Cardio Load, workouts.
- [Polar Health Data (self-hosted) (io.github.StuMason/polar-flow-server)](https://github.com/StuMason/polar-flow-server) - Self-hosted Polar health analytics with a built-in MCP server: sleep, HRV, workouts, baselines.
- [Pola: your Polar watch data (unofficial, read-only) (io.github.chenhunghan/pola-mcp-app)](https://github.com/chenhunghan/pola-mcp-app) - Unofficial: your own Polar watch's sleep, recovery, workouts and steps. Read-only. You run it.
- [io.github.davidmosiah/polarmcp](https://github.com/davidmosiah/polar-mcp) - Privacy-first unofficial Polar AccessLink v4 MCP server for AI health, sleep and training agents.
- [Polar AccessLink (io.github.kayaman/polar-mcp)](https://github.com/kayaman/polar-mcp) - Read your Polar watch data: workouts, sleep, Nightly Recharge, HRV and daily activity.

### Withings

- [Withings Health Data (io.github.akutishevsky/withings)](https://github.com/akutishevsky/withings-mcp) - MCP server for Withings health data — sleep, activity, heart, and body metrics.
- [io.github.davidmosiah/withingsmcp](https://github.com/davidmosiah/withings-mcp) - Privacy-first, unofficial Withings MCP server for AI health, sleep, activity and heart-rate agents.
- [io.github.partymola/withings-mcp](https://github.com/partymola/withings-mcp) - MCP server for the Withings Health API with OAuth, local SQLite cache, and trend analysis.
- [Withings (wcli) (io.github.withingscli/wcli)](https://github.com/withingscli/withings) - Read Withings health data: weight, body composition, blood pressure, sleep, activity and ECG.

### Suunto

- [MCP for Suunto (ch.visin.mcp/suunto)](https://suunto.mcp.visin.ch) - Independent, not by Suunto: read your Suunto workouts, sleep and recovery, and add routes.
- [Suunto MCP (io.github.googlarz/suunto-mcp)](https://github.com/googlarz/suunto-mcp) - Suunto watch data (workouts, sleep, recovery, 24/7 activity) for Claude and other AI assistants.
- [io.github.mrfentmen/suunto-mcp](https://github.com/mrfentmen/awesome-mcps) - Suunto API: workout history, summaries. Needs OAuth token.

### COROS

- [COROS (io.github.coroslab/coros-mcp)](https://github.com/coroslab/COROS-MCP) - Access COROS activity, training and health data, and manage training plans and workouts.

### Wahoo

- [Lean Race Plan (com.leanraceplan/lean-race-plan)](https://github.com/Lean-Race-Plan/lean-race-plan-mcp) - AI cycling coach: plan workouts, read CTL/ATL/TSB, manage calorie targets. Syncs to Zwift & Wahoo.

### Dexcom

- [io.github.davidmosiah/wellness-cgm-mcp](https://github.com/davidmosiah/wellness-cgm-mcp) - Local-first CGM MCP for AI agents: Dexcom Developer API + FreeStyle Libre via LibreLink Up.

### Strava

- [HAPI Strava MCP Server (ai.com.mcp/strava)](https://github.com/la-rebelion/hapimcp) - Strava MCP tools for AI: athletes, activities, segments, clubs, routes. Powered by HAPI MCP server.
- [Wrapped Anything (com.lorchlabs/wrapped-anything)](https://github.com/LorchZachery/wrapped-anything) - Wrapped-style year in review cards from any app's data download: Netflix, YouTube, Strava...
- [Stitch · Activity and GPX merge guide (com.stravastitch/merge-activities-and-gpx)](https://github.com/barclayd/strava-stitch) - Plan a Strava activity merge or a local GPX merge. Check gaps and try a sample ride. Read-only.
- [Stitch · Activity merging (com.stravastitch/stitch)](https://github.com/barclayd/strava-stitch) - Check Strava merge compatibility, calculate gaps, choose GPX or FIT and preview a sample ride. Marked deprecated in the registry.
- [Strava MCP Server and API by Cotlet (dev.cotlet/strava)](https://github.com/cotlet-connect/strava-mcp) - Strava running cycling activity tracking MCP server: list activities, update activity gear.
- [Strava Training MCP (io.github.ArjanLig/strava-mcp)](https://github.com/ArjanLig/strava-mcp) - Connect Strava training data to Claude for training load analysis and activity insights.
- [io.github.davidmosiah/strava-mcp](https://github.com/davidmosiah/strava-mcp) - Privacy-first MCP server for Strava activities, streams, routes and training.
- [io.github.ljcl/strava-mcp](https://github.com/ljcl/strava-mcp) - Remote MCP server for your Strava activities, segments, and routes.
- [Strava MCP Bridge (io.github.millerchou/strava-mcp-bridge)](https://github.com/millerchou/strava-mcp-bridge) - Use Strava's official MCP from Codex and other local stdio clients without a developer app.
- [io.github.musette-cc/musette-mcp](https://github.com/musette-cc/musette-mcp) - AI soigneur for cyclists: Strava ride to an Ien-Vitse-validated nutrition plan + orderable box.

### MyFitnessPal

- [MyFitnessPal MCP Server and API by Cotlet (dev.cotlet/myfitnesspal)](https://cotlet.dev/integrations/myfitnesspal-api-mcp-server) - MyFitnessPal calorie and nutrition tracking MCP server: get diary day, search foods, log food.
- [Auto Nutrition MCP (io.github.Golden0Voyager/auto-nutrition)](https://github.com/Golden0Voyager/auto-nutrition) - MyFitnessPal nutrition MCP server: meal tracking, body metrics, and USDA lookup for athletes.
- [MyFitnessPal MCP (io.github.Mason-Levyy/mfp-mcp)](https://github.com/Mason-Levyy/myfitnesspal-mcp) - Log MyFitnessPal by talking to your AI: search foods with macros, log meals, weight, water and more.

### Cronometer

- [Cronometer MCP Server and API by Cotlet (dev.cotlet/cronometer)](https://cotlet.dev/integrations/cronometer-api-mcp-server) - Cronometer personal nutrition tracker MCP server: get diary day, log food, get nutrition summary.
- [Cronometer MCP (io.github.atticoos/cronometer-mcp)](https://github.com/atticoos/cronometer-mcp) - Review nutrition, log meals, and manage foods and recipes in your Cronometer account.
- [io.github.cphoskins/cronometer](https://github.com/cphoskins/cronometer-mcp) - MCP server for Cronometer — food logs, macros, fasting, biometrics, and recurring foods.
- [Cronometer (io.github.ekelly95/cronometer-mcp)](https://github.com/ekelly95/cronometer-mcp) - Your Cronometer diary, nutrition with honest coverage (missing is never zero), and safe writes.
- [io.github.rwestergren/cronometer-api-mcp](https://github.com/rwestergren/cronometer-api-mcp) - MCP server for Cronometer nutrition tracking — food logs, diary, macros, fasting.

### Junction (formerly Vital)

- [Vital Today news (com.vital-today/news)](https://vital-today.com/) - Free health research and prevention coverage for agents. Search stories and read linked sources.
- [Vital MCP by usefulapi (io.usefulapi/vital)](https://github.com/m190/usefulapi-mcp) - Read wearables and lab health data — sleep, activity, workouts, timeseries, lab tests and orders.

### Several sources

- [HealthAPI (app.healthapi/healthapi)](https://healthapi.app/apple-health-mcp) - Read-only Apple Health (iPhone) or Health Connect (Android) data: sleep, heart, HRV, workouts.
- [AI + Vitals (com.aiplusvitals/vitals)](https://aiplusvitals.com/guides/claude-chatgpt-connector) - Your wearable wellness data (Apple Health, Oura): this week vs your own 4-week baseline. Read-only.
- [Ask My Wearable (com.askmywearable/mcp)](https://askmywearable.com) - Hosted MCP for WHOOP, Oura, Ultrahuman and Polar: sleep, recovery and training in Claude, ChatGPT.
- [Cycling Coach AI (com.cyclingcoachai/cycling-coach-ai)](https://registry.modelcontextprotocol.io/v0.1/servers/com.cyclingcoachai%2Fcycling-coach-ai/versions/1.0.0) - AI cycling coach: training plans, workouts, nutrition, strength training, Strava, Garmin and Wahoo.
- [Fitness Data Exporter (com.lorchlabs/fitness-data-exporter)](https://github.com/LorchZachery/fitness-data-exporter) - Turn Fitbit, Samsung Health, Garmin, Apple Health and other exports into CSV, Excel and GPX.
- [Marrow Health: Apple Health and Garmin for AI (com.marrowhealthapp/apple-health)](https://marrowhealthapp.com/connect) - Connect Apple Health and new Garmin syncs to ChatGPT, Claude or Gemini. Allow access on iPhone. Pro.
- [PulsVy (com.pulsvy/pulsvy)](https://pulsvy.com/) - Your Google Health data (Fitbit, Pixel Watch): sleep, HRV, readiness and biological age.
- [Shape (com.shapecalendar/shape)](https://shapecalendar.com/help/mcp-server) - Training calendar, workouts and health data from Garmin, Wahoo, Polar, Apple Health and more.
- [Stridee (com.stridee/mcp)](https://stridee.com/ai) - Connect your smartwatch or ring (Garmin, Apple Watch, Oura, WHOOP…) to Claude or ChatGPT.
- [clubrides.eu (eu.clubrides/clubrides)](https://clubrides.eu/en/ai-assistant-cycling-club) - Cycling club rides: find rides and weather, sign up, send routes to Garmin or Wahoo, create rides.
- [WorkoutContext (fit.workoutcontext/workoutcontext)](https://github.com/agiantwhale/workoutcontext) - Hosted MCP server for Intervals.icu, Hevy, Withings & Oura training data.
- [athletedata (health.athletedata/mcp)](https://github.com/athletedata-health/mcp) - Your Garmin, Oura, WHOOP, Hevy and 35 more fitness apps, queryable from your own AI.
- [io.github.BerkKilicoglu/google-health-fitbit-mcp](https://github.com/BerkKilicoglu/google-health-fitbit-mcp) - Privacy-first Google Health API MCP server for health, sleep, activity and HR agents.
- [Quantified Self MCP (io.github.Thecimal/quantified-self-mcp)](https://github.com/Thecimal/quantified-self-mcp) - Local-first MCP server for Apple Health, Garmin, Fitbit, Oura, WHOOP and Health Connect exports.
- [Leo Training (io.github.leo-runningcoach/coachleo)](https://github.com/leo-runningcoach/coachleo) - Running, trail and triathlon coach. Reads Strava, Garmin, COROS, Suunto, Polar. Adapts to your feel.
- [Readiday (io.github.sinkers/readiday)](https://readiday.com/ai.html) - Free Garmin, Apple Health and intervals.icu coach for AI: sleep, HRV, workouts and training plans.
- [Google Health MCP (io.github.stasnowaczyk/google-health-mcp)](https://github.com/stasnowaczyk/google-health-mcp) - Fitbit and Pixel Watch data from the Google Health API: sleep, HRV, heart rate, workouts and more.
- [TrainingLoad.ai MCP (io.github.trainingload-ai/trainingloadai)](https://github.com/trainingload-ai/trainingloadai) - Free remote MCP server for Garmin, COROS, Strava & Intervals.icu training load and plans.
- [OpenAthlete (io.github.whz14/openathlete)](https://github.com/whz14/openathlete) - Unified Garmin and COROS training data, analysis, memory, and workout scheduling for AI agents.
- [Toolforest (io.toolforest/toolforest)](https://www.toolforest.io) - Hosted MCP server with managed OAuth for 15+ toolkits: Google Workspace, Fitbit, Oura, Kalshi, etc.
- [Corpus Health (life.mycorpus/health)](https://mycorpus.life/how-it-works/) - Apple Health, Oura, food and workout logs for any AI assistant. EU-hosted, GDPR, never trains AI.
- [ghurt (org.ghurt/ghurt)](https://ghurt.org) - Query Garmin, Oura & Whoop sleep, HRV, recovery & training load from Claude or ChatGPT.
- [OpenAthlete (org.openathlete/mcp)](https://github.com/openathleteorg/openathlete) - Endurance training: activities, load, zones, and workouts sent to Garmin, COROS and Suunto watches.
- [Pacing Tools (tools.pacing/mcp)](https://pacing.tools/docs/mcp) - Ask your AI about your fitness: activities and data from Garmin, COROS, Strava, GPX and more.
- [Garmin & Strava for Claude and ChatGPT (training.stats/garmin)](https://stats.training/garmin-mcp) - Read-only Garmin and Strava data for your AI: activities, sleep, HRV, readiness, training load.

### Wearable, fitness and health data in general

- [Dravia (ai.dravia/dravia)](https://draviafit.com) - Log workouts, meals, water and weight in your Dravia fitness routine through your AI agent.
- [Gainz (ai.gainz/coach)](https://www.gainz.ai/help/connected-apps) - Review training, plan workouts and log meals and gym visits in your connected Gainz account.
- [iAM360 (ai.iam360.app/iam360)](https://app.iam360.ai/docs/mcp) - Access your iAM360 fitness record: wearable data, meals, workouts, challenges and journal.
- [Coach MCP (ai.iamcoach/coach)](https://www.iamcoach.ai/mcp) - Your endurance training data in your AI assistant: activities, recovery, plan, workout edits.
- [Povver — Strength Training (ai.povver/mcp-server)](https://github.com/bvatech/povver-mcp) - Your strength-training data for any AI assistant: workouts, progress, muscle volume, routines.
- [Rippd (ai.rippd/rippd)](https://rippd.ai/connectors) - Your Rippd training and nutrition data in your AI: food, workouts, weigh-ins, targets, coach notes.
- [Sleepgenic (ai.sleepgenic/sleepgenic)](https://sleepgenic.ai) - Sleep tracking in context: compare wearable sleep scores and HRV with your baseline. No diagnosis.
- [ai.smithery/fitaf-ai-fitaf-ai-mcp](https://registry.modelcontextprotocol.io/v0.1/servers/ai.smithery%2Ffitaf-ai-fitaf-ai-mcp/versions/1.0.0) - Manage workouts, nutrition, goals, and progress across the FitAF platform. Connect wearables, sync…
- [ai.smithery/fitaf-ai-fitaf-mcp](https://registry.modelcontextprotocol.io/v0.1/servers/ai.smithery%2Ffitaf-ai-fitaf-mcp/versions/1.0.0) - Track workouts, nutrition, body metrics, habits, and SMART goals with insights and trends. Connect…
- [Wellness Project (ai.wellnessproject/wellness-project)](https://github.com/turnnoblindeye/wellness-project-mcp) - Connect your health, fitness, nutrition, sleep, and wearable data to your AI assistant.
- [WhichAgent Fitness (ai.whichagent/fitness)](https://whichagent.ai/cli/whichagent-fitness) - Five tools for independent Orange County fitness search; book returns an official handoff only.
- [APICK 뷰티·미용·헬스 사업자 검색 (app.apick/biz-search-beauty)](https://github.com/lead788/apick-mcp-servers) - Search Korean beauty, hair, nail, skin care and fitness businesses.
- [Athlete Diary (app.athletediary/athlete-diary)](https://athletediary.app/connect) - Your workout log in chat: history, progress, records, muscle volume, body weight, programs.
- [BeMeshLink (app.bemeshlink/bemeshlink)](https://github.com/0xmagicduck/bemeshlink.app) - Read-only health data of the Belgian MeshCore radio mesh: repeaters, links, outages and coverage.
- [BLTBDY (Builtbody) (app.builtbody/bltbdy)](https://builtbody.app/mcp-server) - Log meals, workouts and weight, and read your plans and history, in your BLTBDY fitness account.
- [Caloroo (app.caloroo/caloroo)](https://caloroo.app/en/mcp) - Search foods, log and plan meals, and review nutrition, weight and workouts in Caloroo.
- [Derny (app.derny/workouts)](https://derny.app/ai-workouts/) - Ask about your Derny activities and profile, and build trainer, treadmill or elliptical workouts.
- [Evertrain (app.evertrain/evertrain)](https://registry.modelcontextprotocol.io/v0.1/servers/app.evertrain%2Fevertrain/versions/1.0.0) - Manage your Evertrain training — programs, workouts, exercises, history, and coaching notes.
- [FitArchive (app.fitarchive/fitarchive)](https://fitarchive.app/connect/) - Read and log your FitArchive workouts, food and body weight from an AI assistant.
- [Framezone (app.framezone/framezone)](https://framezone.app/mcp-for-life-management) - Your life dashboard for AI: tasks, habits, goals, budgets, workouts, nutrition, journal, notes.
- [Franchise Fitness (app.franchisefitness/franchise-fitness)](https://franchisefitness.app/for-partners/api) - Read the franchise leads and readiness scores shared with your partner account. Read only.
- [Gainsbook (app.gainsbook/gainsbook)](https://gainsbook.app/assistants) - Read Gainsbook workouts, routines & body stats from iCloud, and create or edit routines.
- [Gymfile (app.gymfile/mcp)](https://gymfile.app/en/help/ai-assistants/) - Read your Gymfile workout log and suggest routine changes that you approve in the app.
- [Heza (app.heza/heza)](https://heza.app/docs) - Bring-your-own-AI fitness coach: your AI logs and reads your food, lifting, runs, sleep and weather.
- [Hypro (app.hypro/hypro)](https://www.hypro.app/blog/hypro-chatgpt-workout-planning) - Plan, log and review strength workouts in your Hypro account from any AI assistant.
- [KinFit (app.kin-fit/kinfit)](https://kin-fit.app/docs/) - Your AI becomes your fitness coach. It writes your plan; the app tracks progress and health for it.
- [KiTraining (app.kitraining.app/kitraining)](https://kitraining.app/conector-claude/) - Your training plan, workouts and progress from KiTraining: runs, rides, strength and health trends.
- [LiftChat (app.liftchat/liftchat)](https://liftchat.app/features/mcp) - Workout tracker with a chat assistant: routines, live workouts, history and progress stats.
- [Metodix — training log for coaches (app.metodix/metodix)](https://metodix.app) - Training log for coaches: your AI assistant adds clients and programs, logs and plans workouts.
- [Exercise Library by MoveMate (app.movemate/exercise-library)](https://movemate.app/exercise-mcp) - Gym exercises by muscle or equipment, muscle and injury maps, 1RM and warm-up calculators, workouts.
- [MoveMate: Gym Workout Tracker (app.movemate/movemate)](https://movemate.app/ai) - Gym workout tracker and planner: plan, log and analyze training from your own sets and weights.
- [Musku (app.musku/musku)](https://musku.app/workout-app-chatgpt-claude/) - Create workout programs in Musku and ask about your workouts, records and progress.
- [Myron (app.myron/myron)](https://www.myron.app/en/assistenten) - Log meals, weight and workouts and query your nutrition and training data from your assistant.
- [OnlineFitness.app (app.onlinefitness/coach)](https://onlinefitness.app/ai) - Manage fitness coaching clients, workouts, programs, chats and funnels from your assistant.
- [Perform: fitness coaching platform (app.prfrm/perform)](https://prfrm.app/docs/mcp) - For online fitness coaches: ask about clients' check-ins, training and nutrition; import programs.
- [PumpX (app.pumpx/pumpx)](https://pumpx.app/claude/) - Read-only access to your PumpX workout log: sessions, lift history, PRs, routines, measurements.
- [WOD Coach: AI Personal Trainer (app.railway.up.wod-api-production/wod-coach)](https://wod-api-production.up.railway.app/llms.txt) - Fitness MCP: AI personal trainer, workouts, injury exercise swaps, race pacing. Pay-per-call x402.
- [Kilo de Rally (app.rallyfitness/kilo)](https://rallyfitness.app/en/mcp) - Build workouts for clients, review training logs and propose plans for coach approval in Rally.
- [Roarer (app.roarer/roarer)](https://roarer.app/en/mcp) - Clean, simple iPhone workout tracker: read your programs, workouts, records and measurements.
- [SetSlayer (app.setslayer/setslayer)](https://setslayer.app/?utm_source=registry&utm_medium=mcp-registry) - Plan, log and track strength workouts in Claude: sets, rest timer, records and progress charts.
- [tectonic plates (app.tectonicplates/tectonic-plates)](https://github.com/stephaniewilkinson/tectonic) - Write whole barbell programmes, not just workouts: weeks, progressions, ramps, and plate maths.
- [Ten AI (app.tenai/ten-ai)](https://tenai.app/ai/) - Home workouts with an in-chat player, custom workouts, fitness ratings, Body Age and challenges.
- [GetFit (app.thegetfit/getfit)](https://thegetfit.app/for-agents.html) - Build a workout that fits your time, gear and body — free, no sign-in.
- [The Next Race (app.thenextrace/tnr)](https://www.thenextrace.app/mcp) - Plan, track and coach endurance training: races, plans, workouts, activities and recovery.
- [ThresholdLink (app.thresholdlink/thresholdlink)](https://thresholdlink.app) - Connect Intervals.icu to Claude and ChatGPT: read training, plan workouts. Training never stored.
- [TrainRec (app.trainrec/trainrec)](https://trainrec.app/) - Your AI assistant logs your meals and workouts, and plans your week toward your next level.
- [Train Ultra (app.trainultra/coach)](https://github.com/trainultra/coach) - Ask your private endurance coach about your workouts, plan, goals, recovery and nutrition.
- [Overload (app.tryoverload/overload)](https://tryoverload.app/your-ai) - Log food and workouts in Overload from ChatGPT or Claude, then ask about your training and diet.
- [Moveat (app.wemoveat/moveat)](https://wemoveat.app) - Coaching app for fitness coaches: read client check-ins and diets, write drafts the coach sends.
- [Your Move Exercise Video API (app.ymove/exercise-api)](https://github.com/ymove-app/exercise-api-mcp) - 1,413+ HD exercise videos with muscles and instructions, plus workout and program generation.
- [ZeroPhase (app.zerophase/zerophase)](https://zerophase.app/mcp-server) - BUD/S prep training: read today's workout, log tasks and PST results from your agent.
- [Trainer Connect (br.com.trainerconnect/personal-trainer)](https://trainerconnect.com.br/assistentes-ia) - Manage students, workouts, appointments and payments through your personal trainer account.
- [Hyperhuman (cc.hyperhuman/hyperhuman)](https://mcp.hyperhuman.cc/) - Create, personalize and deliver branded workouts and programs from any AI assistant.
- [Rufit (alunos de academia) (cloud.rufit/aluno)](https://rufit.cloud/) - Rufit gym members (Brazil): plan, class schedule, bookings and today's workout; book or cancel.
- [tailwind.club (club.tailwind/workouts)](https://tailwind.club/mcp) - Find free indoor cycling workouts by duration or intensity and view interval power targets.
- [Workouter (co.workouter/workouter)](https://workouter.co/docs/mcp) - Build structured workouts and training plans with AI and send them to Apple Watch.
- [Moku Coach (coach.moku/moku-coach)](https://moku.coach/) - Your AI triathlon coach: see today's workout, move sessions, log food and plan for race day.
- [Seto Coach (coach.seto/seto-coach)](https://seto.coach) - Personal trainers: read clients' logged workouts and progress, draft messages and plan changes.
- [aXis (com.adelyons/axis)](https://mcp.adelyons.com/axis) - Ask about your training and physique: workouts, lifts over time, body-fat and measurement…
- [Body Recomposition Tracker (com.adelyons/strivly)](https://mcp.adelyons.com/strivly) - Your weight and body trackers, custom metrics, food diary, workouts, meal plans and logging streaks.
- [AIm Workout Journal (com.aim-journal/aim)](https://github.com/persistmcp/aim) - Workout journal Claude and ChatGPT write to, with free workout plans. Log workouts, see progress.
- [ClassesBook AI Connector (com.classesbook/ai-studio-assistant)](https://classesbook.com/ai-connector/) - Manage a ClassesBook fitness studio's classes, bookings, waitlists and settings from your AI agent.
- [Coachfed (com.coachfed/coach)](https://coachfed.com) - Run your Coachfed coaching account from chat: clients, recipes, meal plans and workouts.
- [CrossFitOS Exercises (com.crossfitos/exercises)](https://crossfitos.com/developers#ai-app) - 624 gym and home exercises in 3D in the chat: how to do each one, and workouts as cards.
- [DeekFit Gym (com.deekfit/gym)](https://www.deekfit.com/mcp.html) - Read DeekFit Gym workouts and training notes, and validate or import routines.
- [Ekklo (com.ekklo/ekklo)](https://www.ekklo.com/fr/mcp) - Coaching software for fitness coaches: clients, programs, nutrition, bookings and messages.
- [ELDINN (com.eldinn/eldinn)](https://eldinn.com) - Find exercises, build training plans and routines, log workouts, and review your progress.
- [Endorphins Running (com.endorphinsrunning/endorphins)](https://endorphinsrunning.com/) - Read your running plan, workouts, paces and recovery, and propose plan changes.
- [EVESTRI (com.evestri/mcp)](https://evestri.com/en) - Read and log your EVESTRI workouts, training plan and goals from your AI assistant. Needs Premium.
- [Exercise Images (com.exerciseimages/exercise-images)](https://exerciseimages.com/developers) - 1 000+ exercise line drawings: find an exercise, list by body part or equipment, show a workout.
- [Fitai (com.fitailabs/fitai)](https://www.fitailabs.com/es/mcp) - Fitai MCP: read and manage clients, messages and appointments for fitness and nutrition pros.
- [Fit Cut Pro (com.fitcutpro/fit-cut-pro)](https://fitcutpro.com/claude/) - Plan workouts from your own exercise clips and render branded workout videos from the chat.
- [Fitonist: Gym Workout Planner (com.fitonist/fitonist)](https://fitonist.com/ai-assistants.html) - Plan gym workouts and weekly plans, save them to the Fitonist app, and review your training history.
- [Fitzap (com.fitzapapps/fitzap)](https://github.com/LinusWestling/FitzapMCP) - Read your Fitzap workout and nutrition data and create workout drafts and recipes for review.
- [Forma (com.formatrainer/forma)](https://formatrainer.com/) - Saudi food calories, Ramadan workout times, and Forma packages and prices.
- [Gymie (com.getgymie/gymie)](https://getgymie.com) - Read your Gymie meals, workouts and weight; log meals and weigh-ins from your AI assistant.
- [com.getliftcompass/liftcompass](https://registry.modelcontextprotocol.io/v0.1/servers/com.getliftcompass%2Fliftcompass/versions/0.1.0) - Compare protein, creatine and pre-workout by price per serving, third-party testing and dose.
- [goblingains (com.goblingains/workouts)](https://goblingains.com/ai) - Conditioning workouts from a coached library: suggest, vary or invent one for your kit and time.
- [Nextset (com.gonextset/nextset)](https://www.gonextset.com) - Workout tracker your AI can edit: build programs, plan today's session, swap exercises, read logs.
- [Gym Navigator Coach (com.gymnavigator/coach)](https://gymnavigator.com/coach/) - Plan workouts, find exercises and gyms, log sessions and track progress with Gym Navigator.
- [Gyms NJ directory (com.gymsnj/directory)](https://gymsnj.com/) - Gyms and fitness studios across New Jersey: hours, prices, free trials, and booking.
- [Gymmy (com.hellogymmy/gymmy)](https://github.com/zdeadex/gymmy-mcp) - Find gyms and fitness classes in France and Europe: schedules, prices, trial links, class booking.
- [Is Bookable (com.isbookable/isbookable)](https://isbookable.com/developers/) - Live bookable slots at saunas, escape rooms, massage and fitness, read from venues' booking systems.
- [JustGains (com.justgains/mcp-server)](https://github.com/JustGains/justgains-connector) - Save workouts, read training history and progress, search exercises, and log food in JustGains.
- [Joti (com.kompetic/joti)](https://registry.modelcontextprotocol.io/v0.1/servers/com.kompetic%2Fjoti/versions/1.0.0) - Read your workouts, history, and stats; create and schedule new workouts. Writes are additive only.
- [Kove Journal (com.kovejournal/kove)](https://github.com/kovejournal/kove-skills) - Private health journal for your AI assistant: food looked up, calories added up, workouts, sleep.
- [Kracey (com.kracey/mcp)](https://kracey.com) - Your training, fitness and race predictions, HYROX pacing, a race finder and training plans.
- [Nexus (com.kushalsm.nexus/nexus)](https://nexus.kushalsm.com/) - Calorie, workout and body-weight log inside ChatGPT and Claude. Log meals by text, photo or voice.
- [Lanternfit (com.lanternfit/lanternfit)](https://lanternfit.com/?ref=mcpreg) - Your AI agent as fitness coach: log food, weight, workouts; weekly review. Not a medical service.
- [LiftTrack (com.lifttrackapp/lifttrack)](https://lifttrackapp.com) - Manage strength workouts and track exercise progress. Requires a LiftTrack account.
- [mis mini apps (com.misminiapps/mis-mini-apps)](https://misminiapps.com/en/connectors) - Habits, tasks, recipes, workouts, flashcards and more from mis mini apps; edits only if you allow.
- [MyoAmigo (com.myoamigo/myoamigo)](https://www.myoamigo.com) - Agent-first strength-training platform across iOS, Web & MCP: read & write workouts, PRs & plans.
- [NutriCal (com.nutricloudpro/nutrical)](https://landing.nutricloudpro.com/features/mcp) - NutriCal for fitness coaches and nutritionists: clients, meal plans, workouts, progress, calendar.
- [CDC PLACES Health Data (com.olyport/cdc-places)](https://olyport.com) - County and tract-level health outcomes, behaviors, and preventive services from CDC PLACES.
- [Onyx Coach (com.onyxcoach/mcp)](https://onyxcoach.com/en/connect-claude/) - Manage personal training clients, workouts, programs and progress in Onyx Coach with OAuth.
- [OpenValens (com.openvalens/openvalens)](https://github.com/nip10/openvalens) - Labs, sleep, workouts, food and your watch, in one private health record.
- [Pacelab Intervals (com.pacelabintervals/workouts)](https://pacelabintervals.com/claude) - Create and schedule interval workouts (Tabata, AMRAP, EMOM) from your real training history.
- [Parameter (com.parameterfit/parameter)](https://parameterfit.com) - Your AI writes training plans that arrive as structured workouts on iPhone and Apple Watch.
- [Play This Life (com.playthislife/play-this-life)](https://www.playthislife.com/facts) - Your whole life in one planner: projects, tasks, habits, routines, workouts and chores.
- [Primus Fitness (com.primuscreative/fitness)](https://api.primuscreative.com/developers) - Calories, pace, steps and heart-rate zones, from the makers of Pacescape.
- [Hearth (com.protoductai/hearth)](https://legal.hearth.protoductai.com) - Log meals, weight and workouts in Hearth and review your progress. Subscription required.
- [Reps: Gym Workout Log (com.repsworkout/reps)](https://repsworkout.com/connect?utm_source=mcp-registry) - Gym workout log for iPhone and Android: ask Claude or ChatGPT about your lifts, PRs and plans.
- [Rhylthyme (com.rhylthyme/rhylthyme)](https://github.com/rhylthyme/rhylthyme-mcp) - Real-time multi-track schedules for cooking, lab protocols, events and workouts. Validate and share.
- [RIRLift (com.rirlift/rirlift)](https://www.rirlift.com/ai/) - Your RIRLift strength training log: workouts, progress, volume, recovery and program drafts.
- [Scoreathlon (com.scoreathlon/scoreathlon)](https://scoreathlon.com) - Fitness assessment and progress: your test results, personal bests, workouts and body measures.
- [com.sellbehavioralhealthdatatoai/site](https://sellbehavioralhealthdatatoai.com) - Sell Behavioral Health Data to AI: the site's own MCP server — enquiry (enquiry = a human...
- [com.sellhomehealthdatatoai/site](https://sellhomehealthdatatoai.com) - Sell Home Health Data to AI: the site's own MCP server — enquiry (enquiry = a human handoff, not...
- [Setmere Guides (com.setmere/guides)](https://setmere.com/mcp) - Setmere is an iPhone strength training app that adapts workouts to your schedule and equipment.
- [Shakey (com.shakeyapp/shakey)](https://shakeyapp.com) - Log meals, macros and habits in Claude, see your lifts, and save workouts to the Shakey app.
- [Sport MCP (com.sport-mcp/sport-mcp)](https://sport-mcp.com) - Strength-training log for iPhone: read workouts, records and progress; plan and log training.
- [Strengthara (com.strengthara/strengthara)](https://www.strengthara.com/connect-your-ai/) - Review your strength training, explore workouts and prepare changes for approval in Strengthara.
- [Styrki Training (com.styrki/training)](https://styrki.com/help/mcp) - Your Styrki workouts, records, programs and exercise library for AI assistants.
- [Superset Fitness Coaching (com.supersetapp/training)](https://www.supersetapp.com/mcp) - Fitness MCP for coaches and gyms: build workouts and read clients' training from live Superset data.
- [Trace (com.trace-training/trace)](https://trace-training.com/connect?utm_source=mcp-registry) - Gym workout log. Your assistant analyses every set: progress, records, stalls and muscle balance.
- [TrailGenic (com.trailgenic/trailgenic)](https://www.trailgenic.com) - Zone 2, VO2 max, HRV and fasted training, biological age calculator, rucking and hiking trail data.
- [Apollo (com.trainwithapollo/apollo)](https://trainwithapollo.com/mcp) - Training and nutrition from one goal: log workouts and meals, plan sessions, read progress.
- [Tredict (com.tredict/mcp-server)](https://github.com/tredict-com/mcp-server) - Analyse activities, build training plans and sync structured workouts to your sports watch.
- [Trellis Training (com.trellistraining/trellis-training)](https://trellistraining.com) - Beginner strength training MCP server for workout plans, exercises, goals, and history.
- [Unpharma'd (com.unpharmad/unpharmad)](https://unpharmad.com) - Log food, workouts, doses and fasts to your Unpharma'd account and get daily and weekly summaries.
- [Wellnizz (com.wellnizz/health)](https://wellnizz.com/) - Your lab results, DNA files and wearable data explained in your agent, with action plans. EU-hosted.
- [Wodcat Fitness & CrossFit (com.wodcat/mcp)](https://wodcat.com/software/mcp) - Search CrossFit WODs, exercises, plans, gyms, events, articles & log workout results on Wodcat.
- [WorkoutLog Pro (com.workoutlogpro/workoutlog)](https://workoutlogpro.com) - Workout log your AI fills in: sets from text or notebook photos, daily plans, history and records.
- [Zelvus (com.zelvus/zelvus)](https://zelvus.com) - Personal health and nutrition tracking: meals, recipes, workouts, weight, and an AI coach.
- [CoachAIze (de.innov-ai-tive.coachaize/coachaize)](https://coachaize.innov-ai-tive.de/connect) - Booking and course platform for yoga, fitness and sports studios: schedule, bookings, members.
- [dev.anatome/anatome](https://anatome.dev) - Log workouts and meals by telling your AI. 873 exercises, muscle diagrams, food lookup.
- [ClassPass MCP Server and API by Cotlet (dev.cotlet/classpass)](https://cotlet.dev/integrations/classpass-api-mcp-server) - ClassPass fitness class booking marketplace MCP server: search classes, list reservations.
- [CoachingPortal by Cotlet (dev.cotlet/coachingportal)](https://cotlet.dev/integrations/coachingportal-api-mcp-server) - Manage clients, workout and meal plans, check-ins, habits.
- [FitBudd MCP Server and API by Cotlet (dev.cotlet/fitbudd)](https://cotlet.dev/integrations/fitbudd-api-mcp-server) - FitBudd fitness coach client management MCP server: add client, schedule workout, review check-ins.
- [FitSW MCP Server and API by Cotlet (dev.cotlet/fitsw)](https://cotlet.dev/integrations/fitsw-api-mcp-server) - FitSW personal trainer management MCP server: add client, assign program, create workout.
- [Kahunas MCP Server and API by Cotlet (dev.cotlet/kahunas)](https://cotlet.dev/integrations/kahunas-api-mcp-server) - Kahunas fitness coaching platform MCP server: list check-ins, assign workout plan, add client.
- [Mariana Tek MCP Server and API by Cotlet (dev.cotlet/mariana-tek)](https://cotlet.dev/integrations/mariana-tek-api-mcp-server) - Mariana Tek boutique fitness studio management MCP server: list classes, book reservation.
- [Mindbody MCP Server and API by Cotlet (dev.cotlet/mindbody)](https://cotlet.dev/integrations/mindbody-api-mcp-server) - Mindbody fitness wellness studio management MCP server: list classes, get class roster.
- [Momence MCP Server and API by Cotlet (dev.cotlet/momence)](https://cotlet.dev/integrations/momence-api-mcp-server) - Momence fitness wellness studio booking MCP server: list sessions, book customer into class.
- [TrainingPeaks MCP Server and API by Cotlet (dev.cotlet/trainingpeaks)](https://cotlet.dev/integrations/trainingpeaks-api-mcp-server) - TrainingPeaks endurance training platform MCP server: list calendar workouts, get workout details.
- [WellnessLiving MCP Server and API by Cotlet (dev.cotlet/wellnessliving)](https://cotlet.dev/integrations/wellnessliving-api-mcp-server) - WellnessLiving fitness and wellness management MCP server: book client into class, book appointment.
- [StudioMath — Boutique Fitness & Pilates Profit (dev.mayleaf/studiomath)](https://github.com/mayleaf/studiomath) - Model Pilates/yoga fill-rate break-even, ClassPass drag, software TCO & draft studio policies.
- [Exercise Database and Workout Generator API (dev.pages.sourcelab-apis/exercise-db)](https://sourcelab-apis.pages.dev/exercise-db/) - 880+ exercises by muscle and equipment, workouts. 880+健身动作库与训练计划生成.
- [benchsane (dev.ryanjhamby/benchsane)](https://github.com/RyanJHamby/benchsane) - Read-only benchmark checks for agents: machine fitness, env capture, sound A/B, 119 cards.
- [Tallyalong (dev.stumason.tallyalong/tallyalong)](https://tallyalong.stumason.dev/assistants) - Dated 30-day fitness, habit and savings challenge plans, tick charts and shared group boards.
- [MTFIT Programming (dev.workers.mtfit-mcp.mtfit-mcp/programming)](https://mtfit.ca) - Workout plans, meal plans and macros from a real personal trainer's rules. Pay per call with x402.
- [Fitness en Casa (es.fitnessencasa/catalogo)](https://fitnessencasa.es/agentes) - Home fitness equipment catalog for Spain: sourced specs, prices, where to buy and buying guides.
- [Hardly (fit.hardly/hardly)](https://github.com/sysarttech/hardly-mcp) - Strength training log: read workouts and progress, log a workout, build training plans.
- [Hornbeam (fit.hornbeam/hornbeam)](https://hornbeam.fit) - Strength-training log: plan workouts from muscle readiness, log sets, track progress.
- [MakoFit (fit.mako/makofit)](https://mako.fit/help/connect-an-ai-assistant/) - Gym diary for iPhone and Apple Watch: read workouts, manage routines, schedule and live workout.
- [OutPace (fit.outpace/outpace)](https://www.outpace.fit/developers/mcp) - Free step and fitness challenges on OutPace for friends, run clubs, teams and military units.
- [re:tone (fit.retone/tonal)](https://www.retone.fit/?utm_source=mcp_registry&utm_medium=directory&utm_campaign=listing) - Ask your AI about your Tonal strength training, and have it build and schedule Tonal workouts.
- [seto (fit.seto/seto)](https://seto.fit) - Gym workout tracker: read your workouts, records, progress and body weight, plan a workout.
- [Splyt (fit.splyt/splyt)](https://splyt.fit/ai) - Read-only access to your Splyt workouts, records, training plan, habits and sleep.
- [Swole.fit (fit.swole/swole)](https://www.swole.fit) - Swole.fit: your training plan, workout history and food log for your AI assistant (read-only).
- [Tensora (fit.tensora/tensora)](https://tensora.fit) - Ask about your strength training in Tensora, and create workout routines and programs.
- [depot.fitness (fitness.depot/strength-programs)](https://depot.fitness) - Search 101 structured strength-training programs, exercises and guides from depot.fitness.
- [Embark (fitness.embark/embark)](https://www.embark.fitness/features/ai-assistants) - Ask about your training, log sessions and query your history in Embark.
- [Pair Fitness (fitness.pair.www/pair-fitness)](https://www.pair.fitness/agents) - Workout and food log for couples and friends. Read your week, log meals, sets and cardio.
- [Crimson Health (healthcare.crimson.mcp/crimson-health-mcp)](https://www.crimson.healthcare/mcp) - Connect your AI assistant to your Crimson Health record: medications, wearables, labs, goals.
- [IcuSync for Intervals.icu (icu.icusync/intervals-icu)](https://github.com/tobstar6/intervals-icu-mcp) - Intervals.icu connector: history, fitness, power curves and workouts to your watch or bike computer.
- [FTB Studios (il.co.ftb/studios)](https://ftb.co.il/ai) - Rent a fitness studio by the hour in the Krayot (Haifa Bay), Israel; studios manage bookings.
- [Bodywise Fitness and Nutrition (io.bodywise/mcp)](https://bodywise.io) - Public fitness and nutrition calculators, exercise information, and evidence-based guides.
- [Joy2Move Home Exercise Library (io.github.AG-ITAcademy/home-fitness-exercise-library)](https://github.com/AG-ITAcademy/home-fitness-exercise-library) - Find home exercises, equipment variations and reviewed 15-second video demonstrations.
- [Aidlab MCP (io.github.Aidlab/aidlab-mcp)](https://github.com/Aidlab/aidlab-mcp) - Read your Aidlab sleep, heart rate, HRV, steps and workouts through OAuth. Read-only access.
- [Dofek (io.github.Asherlc/dofek)](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Asherlc%2Fdofek/versions/0.1.0) - Private health and fitness analytics through a secure remote MCP connection.
- [io.github.CSOAI-ORG/fitness-ai-mcp](https://github.com/CSOAI-ORG/fitness-ai-mcp) - Fitness Ai MCP Server by MEOK AI Labs. Marked deprecated in the registry.
- [io.github.CSOAI-ORG/sleep-tracker-ai-mcp](https://github.com/CSOAI-ORG/sleep-tracker-ai-mcp) - Sleep Tracker Ai MCP Server by MEOK AI Labs.
- [io.github.CSOAI-ORG/workout-planner-ai-mcp](https://github.com/CSOAI-ORG/workout-planner-ai-mcp) - MCP server for workout planner ai. Features create workout, track progress, suggest exercises. From.
- [Eclipse Zenith MCP (io.github.CYAN-ECLIPSE-TECHNOLOGIES-LLC/zenith)](https://eclipsebazaar.com) - The fitness module of Eclipse Procure — reads the machine, turns the dial under a safety ladder.
- [io.github.CloudCorpRecords/exercisedb](https://github.com/CloudCorpRecords/exercisedb) - YMove exercise video API: search exercises, generate workouts and multi-week programs.
- [io.github.CloudCorpRecords/healthfolder](https://github.com/CloudCorpRecords/healthfolder) - Read a Health Access folder of Apple Watch workouts and vitals; write training plans back as files.
- [io.github.CloudCorpRecords/supprecord](https://github.com/CloudCorpRecords/supprecord) - Dated formula history, confirmed changes, and evidence for U.S. pre-workout supplements.
- [BodyMaxxing — PhenoAge, Body Composition & Cost Estimates (io.github.FlicLabs/bodymaxxing)](https://github.com/FlicLabs/bodymaxxing-mcp) - Estimate PhenoAge and body composition or compare example prices for tests and wearables.
- [Pump Gym AI Fitness & Plans MCP (io.github.FlicLabs/pumpgym)](https://github.com/FlicLabs/persist-portfolio-mcp) - Find Pump Gym workout guides and compare the 14-day starter pass with training plans.
- [Plan My Workout (io.github.GoodTurnStudio/planmyworkout)](https://github.com/GoodTurnStudio/goodturn-mcp) - A workout plan for your goal, level, days and equipment, and how to do any exercise.
- [Sync My Cycle (io.github.GoodTurnStudio/syncmycycle)](https://github.com/GoodTurnStudio/goodturn-mcp) - Your likely menstrual cycle phase today and this week, with food and workout ideas.
- [GymDay - Free Strength Workout Log & AI Tracker (io.github.GymDayFit/gymday-mcp)](https://github.com/GymDayFit/gymday-mcp) - Free strength workout log MCP server for Claude & ChatGPT: read progress, log sets & weight.
- [mifit (io.github.Jenwein/mifit)](https://github.com/Jenwein/mifit) - Read-only access to your own Mi Fitness (Xiaomi) data: sleep, heart rate, steps, workouts.
- [Fitatu (io.github.Jezue/fitatu-api)](https://github.com/Jezue/fitatu_library) - Unofficial Fitatu calorie counter: read and log food, weight, water and workouts.
- [STRUGGL Hybrid Coach (io.github.Kubyer/struggl)](https://github.com/Kubyer/struggl-mcp) - Zero-LLM-Math sports science calculators (Hyrox, 1RM/RPE, Zone 2, MEV/MRV) & workout ledger.
- [Hybriqx Workout Adaptation (io.github.LKennedyShare/hybriqx-workout-adaptation)](https://github.com/LKennedyShare/hybriqx-workout-assistant) - Advisory workout adaptation via hosted MCP and x402. Python buyer with operator-approved tools.
- [Calibrate Circadian Operating System (io.github.SalmaanRauf/circadian-math)](https://github.com/SalmaanRauf/circadian-math) - Free calibrate.day Circadian OS: 31 tools, 10 prompts, 3 refs; wearables, calendar, smart home, N=1.
- [Simple Muscle (io.github.SimpleMuscle/simple-muscle)](https://github.com/SimpleMuscle/simplemuscle-claude-plugin) - Save strength workout plans and review logged iPhone training with an authorized AI assistant.
- [30-Minute Coach (30MC) by Train & Able (io.github.TrainAndAble/30-minute-coach)](https://www.trainandable.net/workout-plan-generator) - Free workout plan generator: short 20 to 45 minute strength plans for home or gym, with demo videos.
- [Eden Cora (io.github.WIHY-AI/eden-cora)](https://github.com/WIHY-AI/wihy-mcp-plugins) - Eden Cora meals, pantry, shopping, hydration, and workout programs.
- [TrainBud (io.github.Zsadigzade/trainbud)](https://github.com/Zsadigzade/trainbud) - Talk to your own fitness data. Findings computed in code against your own 28-day baselines.
- [bodylog (io.github.abhaymettu/bodylog)](https://github.com/abhaymettu/bodylog) - Agent-first workout and food log: sets and meals from chat, USDA and Open Food Facts macros, cards.
- [Lithe (io.github.alexdissi/lithe)](https://lithe.health/en/) - Your sleep, recovery, HRV, resting heart rate, activity and workouts from your watch, for any AI.
- [Fitness Tools (io.github.almostjacked/fitness-tools)](https://github.com/almostjacked/fitness-tools) - Deterministic fitness calculators — TDEE, adaptive TDEE, body fat, 1RM, macros — with consensus.
- [Health Data (your own Supabase) (io.github.almostjacked/health-mcp)](https://github.com/almostjacked/health-mcp) - Your health data (weight, macros, weigh-ins) as MCP tools — in your own Supabase, zero custody.
- [health-os (io.github.andronaft/health-os)](https://github.com/andronaft/health-os) - Local-first personal health record: labs, meds, wearables, food log, deterministic safety checks.
- [io.github.anthesiallc/meddata](https://github.com/anthesiallc/meddata-mcp) - Drug & supplement lookup and interaction checks from free U.S. government health data.
- [HouseExhale (io.github.attachmentnerd/houseexhale)](https://houseexhale.com/ai) - Explain bedroom CO2 readings, check certified HRV/ERV airflow, and find US installers and rebates.
- [SolvingHealth federal health data (io.github.blainomd/solvinghealth-data-tools)](https://github.com/blainomd/solvinghealth-data-tools) - Read-only US federal health data with sources: NPI, FDA 510(k), recalls, trials, hospitals.
- [SisRUN Training Plan (io.github.cdutr/sisrun-mcp)](https://github.com/cdutr/sisrun-mcp) - Read your SisRUN (appsisrun.com.br) training plan: prescribed workouts, pace/HR windows, structure.
- [Hevy MCP Server (io.github.chrisdoc/hevy-mcp)](https://github.com/chrisdoc/hevy-mcp) - MCP server for managing workouts, routines, and exercise data through the Hevy API.
- [Coachero calculators (io.github.coacheroapp/calculators)](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.coacheroapp%2Fcalculators/versions/1.2.0) - Fitness and nutrition calculators: maintenance from a food log, TDEE, macros, one-rep max.
- [API Tool Calls (io.github.cowerxdev/apitoolcalls)](https://apitoolcalls.com/agent.html) - 94 tools, one small door: home costs, fitness, QR, barcodes, Markdown, SEO, recalls.
- [MusclesWorked (io.github.csjoblom/musclesworked)](https://github.com/csjoblom/musclesworked-mcp) - Exercise-to-muscle mapping: 856 exercises, 65 muscles, workout analysis & alternatives.
- [io.github.cyanheads/cdc-health-mcp-server](https://github.com/cyanheads/cdc-health-mcp-server) - Search and query CDC public health data — mortality, vaccinations, surveillance, behavioral risk.
- [io.github.degenbmp-25/executive-performance](https://github.com/degenbmp-25/bmphumanengineering) - Free executive fitness diagnostic. Finds the primary performance lever.
- [io.github.dengxuhui/igpsport-mcp](https://github.com/dengxuhui/igpsport-mcp) - iGPSport cycling data with training metrics (NP/IF/TSS/CTL/ATL/TSB) and workout generation.
- [Hevy MCP (io.github.diecoscai/hevy-mcp)](https://github.com/diecoscai/hevy-mcp) - MCP server for the Hevy fitness API — spec-generated schemas, dry-run-safe writes, easy setup.
- [Endurance Hunters (io.github.dream77r/endurance-hunters)](https://github.com/dream77r/endurance-hunters) - Read endurance workouts, wellness and plans with consent. Propose plan changes for approval.
- [io.github.dropflyai/fitfly-engine](https://workout-engine-production-5dd7.up.railway.app/connect) - Deterministic fitness coaching engine: adaptive programs, progression math, readiness autoregulation.
- [Renda Fixa BR (io.github.eric-pitta/renda-fixa-br)](https://rendafixabr.up.railway.app/) - Brazilian fixed income: XP/BTG CDB/LCI/LCA offers, bonds, US Treasury, BCB/CVM issuer health data.
- [WorkoutX Exercise API (io.github.furkanuruk/workoutx)](https://github.com/furkanuruk/workoutx-mcp) - Exercise API MCP: 1,900+ exercises with video, workout generator, supplements, dev tools.
- [io.github.gabrielmahia/kenya-health-mcp](https://github.com/gabrielmahia/kenya-health-mcp) - MCP server for Kenya health data: SHIF contributions (NHIF's successor), a small facility sample, ma.
- [WIMSTA body calculators (io.github.getwimsta/wimsta)](https://github.com/getwimsta/wimsta-mcp) - 17 body & fitness calculators (BMI, body fat, TDEE, protein, VO2max…) as ranges across formulas.
- [筋トレ管理 (io.github.ikuoikuo/muscle-training)](https://muscle-training-lp-20261213.tengchuanyuye.workers.dev/) - Read and write workout records with AI, review training history, and plan your next session.
- [GymLog (io.github.jarm-dev/gymlog)](https://github.com/jarm-dev/gymlog-mcp) - Strength training log: read your workouts, stats and gyms, and plan, log or edit sessions.
- [dotworkout (io.github.javierferrersb/dotworkout)](https://github.com/javierferrersb/dotworkout) - Build custom Apple Watch workouts: intervals, repeats, and heart rate, pace and power targets.
- [io.github.jmbremer/rawwatts](https://rawwatts.com/ai/) - Smart trainer rides from the RawWatts iPhone app: power, heart rate, laps. Writes ERG workouts.
- [PRzilla (io.github.kangax/przilla)](https://github.com/kangax/przilla-mcp) - OAuth-protected CrossFit and HYROX catalog: workouts, benchmarks, and movement guides.
- [io.github.kerecsenszabo/lifemem](https://github.com/kerecsenszabo/lifemem) - Your life, remembered by any AI. Local-first personal memory, notes, documents and health data.
- [io.github.kondratjev/zepp-mcp-go](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.kondratjev%2Fzepp-mcp-go/versions/0.2.0) - Read-only Zepp MCP server: activity, sleep, HRV, readiness, stress, GPS and body composition.
- [io.github.lgda-technologies/lgda-autonomic-node](https://github.com/lgda-technologies/lgda-autonomic-node) - Calm music, focus music, music to calm down, HRV measured session: 27 tracks, RMSSD music.
- [Nudge (io.github.lipsumhq/nudge)](https://github.com/lipsumhq/nudge-plugins) - Interactive phone plans for workouts, routines, and checklists with two-way progress sync.
- [Fitness Starter – hand-picked gift ideas (io.github.maggat/fitness-gifts)](https://fitness-starter.vercel.app) - Hand-picked gift ideas for new runners and yogis, turned into shareable wishlists fast.
- [MFIT Personal (io.github.mcp-dir/mfit-mcp)](https://github.com/mcp-dir/mfit-mcp) - MFIT Personal for trainers: students, workouts, assessments, app notifications, groups, feedback.
- [Sculpt Studio (io.github.miopea/sculpt-studio)](https://sculptstudio.live) - Connects an AI coach to your Sculpt Studio training plan, workouts, measurements and progress.
- [La Fitness Class Planner (io.github.mrfentmen/la-fitness-class-guide-mcp)](https://github.com/mrfentmen/awesome-servers) - Real local JSON analysis of la fitness class in the La Fitness lane. 25 MCP tools, no paywall.
- [io.github.mrfentmen/wger-mcp](https://github.com/mrfentmen/wger-mcp) - Exercises, muscles, and workout data from the open wger database. No key required.
- [io.github.nftechie/transition-mcp](https://github.com/nftechie/transition-mcp) - AI-powered multisport coaching — workouts, training plans, and performance analytics.
- [FitSpace (io.github.novolgit/fitspace)](https://www.fitspace.app/docs/fitspace/ai-workout-programs) - Build and edit weekly workout plans and save a private draft in FitSpace by Novol LLC.
- [Wger (Unofficial) (io.github.pipeworx-io/wger)](https://github.com/pipeworx-io/mcp-wger) - Unofficial Wger MCP — wraps wger Workout Manager REST API (free, no auth for read)
- [StudioDesk — Fitness & Salon Member Retention MCP (io.github.qordjr2037-ctrl/fitness-studio-retention-mcp)](https://github.com/qordjr2037-ctrl/industry-ops-desk) - Offline Mindbody/Square/Vagaro fitness & salon member churn scorer, win-back & trial leakage MCP.
- [TrainingPeaks MCP (io.github.robinvdvleuten/trainingpeaks-mcp)](https://github.com/robinvdvleuten/trainingpeaks-mcp) - Read your workouts, fitness and race calendar from TrainingPeaks, and make common changes.
- [SnapMyGym (io.github.rodeldoria/snapmygym)](https://snapmygym.com) - AI workout logging, programs and fitness insights from SnapMyGym. Pro/Elite account required.
- [Hevy MCP (Remote) (io.github.rwestergren/hevy-mcp-remote)](https://github.com/rwestergren/hevy-mcp) - Hosted/gateway-ready Hevy fitness MCP: workouts, routines, templates.
- [ATENA Decision Intelligence (io.github.shrek9999/atena)](https://github.com/shrek9999/atena-mvp) - Decision support for AI fitness agents: next-action choices under uncertainty and trade-offs.
- [io.github.shrynshjn/health-partner](https://github.com/shrynshjn/health_partner) - Manage your Health Partner account, log food, water, workouts, body using agent.
- [Open Health Sync (io.github.soma-intelligence/open-health-sync)](https://github.com/soma-intelligence/open-health-sync) - Read-only access to self-hosted health data: samples, sleep, workouts, nutrition, daily summaries.
- [POWR Health (io.github.vitality-wellness/powr)](https://powrhealth.com) - Read-only health data: sleep, HRV recovery, macros, micros, workouts, lift trends, and plans.
- [Watchletic (io.github.watchletic/watchletic)](https://github.com/watchletic/api) - Analyze training history and plan and schedule structured workouts with Watchletic Club.
- [Tally Workout (io.github.westvegh/tally-workout)](https://github.com/westvegh/tally-workout-mcp) - Strength log for iPhone and Android. MCP agents read your logged sets and plan workouts in the app.
- [Arketa Studio Reporting (io.github.withinfocus/arketa)](https://github.com/withinfocus/arketa-mcp-server) - Self-hosted reporting MCP server for an Arketa fitness studio.
- [io.github.wmarceau/fitness-influencer](https://github.com/MarceauSolutions/dev-sandbox) - AI-powered fitness content creator tools: video editing, image generation, workout plans, analytics.
- [Ollynk (io.ollynk/ollynk)](https://ollynk.io/en/developers) - Run a fitness, pilates or yoga studio: bookings, clients, packs, memberships, sales and metrics.
- [StudioDesk — Fitness & Salon Member Retention MCP (io.sslip.224.106.8.185.4eok/fitness-studio-retention-mcp)](https://4eok.185.8.106.224.sslip.io/tools/git/fitness-studio-retention-mcp/?src=mcpreg) - Flags gym and salon members likely to lapse, writes win-back offers, finds missed trial follow-ups.
- [SugarWOD MCP by usefulapi (io.usefulapi/sugarwod)](https://github.com/m190/usefulapi-mcp) - Read athletes, workouts, scores and movements; change an athlete's name or email in SugarWOD.
- [K01 Synthetic Health Data (is.k01/synthetic-health-data)](https://github.com/K01labs/k01-mcp-server) - Privacy-preserving synthetic health data generation. FHIR R4/R5 compliant.
- [Mouve (it.mouve/mcp)](https://github.com/mouve-it/mouve-mcp) - Free fitness and nutrition app: log meals and calories, build workouts. Health data needs consent.
- [Kalori: Chat Nutrition Tracker (jp.kalori/mcp)](https://kalori.jp/en/mcp/) - Track calories and nutrition by chat: log meals, weight and workouts. Covers Japanese food chains.
- [Rutin (life.rutin/rutin)](https://rutin.life/agentes) - Your Rutin training, diet, weight and races (OAuth, read-only), plus fitness calculators.
- [twyn (life.twyn/twyn)](https://twyn.life/for-ai-agents) - Your labs, wearables, DNA and notes as one health record your AI agent can read (OAuth 2.1).
- [Heart (me.heart-of/heart)](https://github.com/kit-g/heart-api) - Your Heart workout log: workouts, records, templates, programs. Holds no health data.
- [PaceGrid (me.pacegrid/mcp)](https://pacegrid.me/en/mcp) - Amazfit and Zepp workouts, sleep, HRV, records and training plans for ChatGPT, Claude and more.
- [Upfit Plan Builder (mobile.upfit/upfit)](https://www.upfit.mobile) - Read-only bodyweight workout builder and exercise form cues from the Upfit iPhone app.
- [Treny (no.treny/treny)](https://treny.no/?utm_source=mcp-registry) - Read and log your training in Treny: today's workout, results, PRs, benchmarks and heart rate.
- [LiftBrain (online.liftbrain/liftbrain)](https://github.com/anetesa/liftbrain-mcp) - AI strength coach: writes your program, reads your logged sets, food and health data, adjusts loads.
- [Your Health Platform (online.yourhealthplatform/health)](https://yourhealthplatform.online) - Your own lab results, wearables and health history, for your AI assistant to read and add to.
- [Health Data (org.memoryapi/health)](https://registry.modelcontextprotocol.io/v0.1/servers/org.memoryapi%2Fhealth/versions/1.0.0) - Health data: NIH grants, WHO statistics, and genetic variants.
- [plus.gym/gym-plus](https://gym.plus) - Connect ChatGPT or Claude to your Gym Plus account to log and review workouts with AI coaching.
- [UK Fitness Pro (pro.ukfitness/personal-trainers)](https://mcp.ukfitness.pro/) - Find UK personal trainers by location, speciality, gender and price, and read their public profiles.
- [IronLog — Дневник тренировок и 8 калькуляторов (ru.ironlog/fitness-tools)](https://ironlog.ru/) - Дневник IronLog: 8 калькуляторов (1ПМ, КБЖУ, блины, жир US Navy, DOTS, СКФ), гайды и ИИ-агент.
- [Моё всё · Moyovsyo (ru.moyovsyo/diary)](https://moyovsyo.ru) - Log sleep, meals, weight, habits, workouts and mood in a personal diary and explore trends. OAuth.
- [STAS Training Assistant for ChatGPT, Claude and Gemini (run.stas/stas)](https://stas.run) - Connect ChatGPT, Claude or Gemini to your workouts via Intervals.icu: review, plan, log strength.
- [Kit (software.jointeffort.kit/kit)](https://kit.jointeffort.software/assistant) - Read-only access to your Kit gym app workouts, exercise history, progress and current routine.
- [Max Fitness Store (store.maxfitness/shop)](https://maxfitness.store) - Greek sports supplement store: live product search, prices, stock and store info.
- [Intervals (studio.perfectdimension/intervals)](https://perfectdimension.studio/intervals) - Run history, fitness trends, training schedule and coached workouts from the Intervals running app.
- [Trackside Training (training.trackside/trackside)](https://trackside.training/ai) - Read and plan your running training in Trackside: calendar, workouts, plans, race predictions.
- [uk.slate-hq/slate](https://slate-hq.uk/mcp-connector/) - Your own SLATE health data in your AI assistant: read, trend, plan and log. Never suggests a dose.
- [BearTrail (xyz.perpvue/mcp)](https://gitlab.com/xihay/beartrail-mcp) - Query workouts, browse exercises, and explore fitness data from BearTrail.

## Open datasets

Datasets aifitnessapi.com publishes, each as JSON and CSV under the license it states, versioned rather than overwritten.

- [Bluetooth Fitness GATT Characteristics 2026](https://aifitnessapi.com/datasets#bluetooth-fitness-gatt-2026) - JSON at https://aifitnessapi.com/datasets/bluetooth-fitness-gatt-2026.json, CSV beside it; CC BY 4.0.
- [Exercise Form Rules 2026 (joint-angle thresholds from open-source trackers)](https://aifitnessapi.com/datasets#exercise-form-rules-2026) - JSON at https://aifitnessapi.com/datasets/exercise-form-rules-2026.json, CSV beside it; CC BY 4.0.
- [Exercise Taxonomy Crosswalk 2026 (free-exercise-db, wger, ExerciseDB v1 to HealthKit and Health Connect)](https://aifitnessapi.com/datasets#exercise-taxonomy-crosswalk-2026) - JSON at https://aifitnessapi.com/datasets/exercise-taxonomy-crosswalk-2026.json, CSV beside it; CC BY 4.0.
- [Fitness API Changes & Deadlines 2026](https://aifitnessapi.com/datasets#fitness-api-changes-2026) - JSON at https://aifitnessapi.com/datasets/fitness-api-changes-2026.json, CSV beside it; CC BY 4.0.
- [Fitness API Docs Drift 2026 (how often the sources behind this site's quotes changed)](https://aifitnessapi.com/datasets#fitness-api-docs-drift-2026) - JSON at https://aifitnessapi.com/datasets/fitness-api-docs-drift-2026.json, CSV beside it; CC BY 4.0.
- [Fitness & Health API Glossary 2026](https://aifitnessapi.com/datasets#fitness-api-glossary-2026) - JSON at https://aifitnessapi.com/datasets/fitness-api-glossary-2026.json, CSV beside it; CC BY 4.0.
- [Fitness API Pricing Transparency 2026 (who publishes a price, per vendor)](https://aifitnessapi.com/datasets#fitness-api-pricing-transparency-2026) - JSON at https://aifitnessapi.com/datasets/fitness-api-pricing-transparency-2026.json, CSV beside it; CC BY 4.0.
- [Fitness API Shutdown Notice 2026 (announcement to end date, per graveyard entry)](https://aifitnessapi.com/datasets#fitness-api-shutdown-notice-2026) - JSON at https://aifitnessapi.com/datasets/fitness-api-shutdown-notice-2026.json, CSV beside it; CC BY 4.0.
- [State of Fitness APIs 2026](https://aifitnessapi.com/datasets#fitness-apis-2026) - JSON at https://aifitnessapi.com/datasets/fitness-apis-2026.json, CSV beside it; CC BY 4.0.
- [Google Health API Data Types 2026](https://aifitnessapi.com/datasets#google-health-api-data-types-2026) - JSON at https://aifitnessapi.com/datasets/google-health-api-data-types-2026.json, CSV beside it; CC BY 4.0.
- [Health Connect Permission Strings 2026](https://aifitnessapi.com/datasets#health-connect-permissions-2026) - JSON at https://aifitnessapi.com/datasets/health-connect-permissions-2026.json, CSV beside it; CC BY 4.0.
- [Health Connect Record Types 2026](https://aifitnessapi.com/datasets#health-connect-records-2026) - JSON at https://aifitnessapi.com/datasets/health-connect-records-2026.json, CSV beside it; CC BY 4.0.
- [Health Data Type Matrix 2026 (HealthKit ↔ Health Connect)](https://aifitnessapi.com/datasets#health-data-type-matrix-2026) - JSON at https://aifitnessapi.com/datasets/health-data-type-matrix-2026.json, CSV beside it; CC BY 4.0.
- [Health Library Support 2026 (HealthKit and Health Connect types each wrapper library maps)](https://aifitnessapi.com/datasets#health-library-support-2026) - JSON at https://aifitnessapi.com/datasets/health-library-support-2026.json, CSV beside it; CC BY 4.0.
- [Health and Fitness MCP Servers 2026](https://aifitnessapi.com/datasets#health-mcp-servers-2026) - JSON at https://aifitnessapi.com/datasets/health-mcp-servers-2026.json, CSV beside it; CC BY 4.0.
- [HealthKit Metadata Keys 2026](https://aifitnessapi.com/datasets#healthkit-metadata-keys-2026) - JSON at https://aifitnessapi.com/datasets/healthkit-metadata-keys-2026.json, CSV beside it; CC BY 4.0.
- [HealthKit Type Identifiers 2026](https://aifitnessapi.com/datasets#healthkit-type-identifiers-2026) - JSON at https://aifitnessapi.com/datasets/healthkit-type-identifiers-2026.json, CSV beside it; CC BY 4.0.
- [Open Exercises 2026 (free-exercise-db, public domain, with HealthKit and Health Connect types)](https://aifitnessapi.com/datasets#open-exercises-2026) - JSON at https://aifitnessapi.com/datasets/open-exercises-2026.json, CSV beside it; CC BY 4.0.
- [Pose Keypoint Maps 2026](https://aifitnessapi.com/datasets#pose-keypoint-maps-2026) - JSON at https://aifitnessapi.com/datasets/pose-keypoint-maps-2026.json, CSV beside it; CC BY 4.0.
- [Wear OS Health Services Data Types 2026](https://aifitnessapi.com/datasets#wear-os-health-services-data-types-2026) - JSON at https://aifitnessapi.com/datasets/wear-os-health-services-data-types-2026.json, CSV beside it; CC BY 4.0.
- [Workout Types Crosswalk 2026 (HealthKit, Health Connect, Wear OS, Google Health API)](https://aifitnessapi.com/datasets#workout-types-crosswalk-2026) - JSON at https://aifitnessapi.com/datasets/workout-types-crosswalk-2026.json, CSV beside it; CC BY 4.0.

## Free tools

Browser tools on aifitnessapi.com built on the same data. They run on your device and need no account.

- [Which error is this?](https://aifitnessapi.com/tools/error-diagnoser) - Paste an error string and get the matching HKError.Code case in Apple's wording, plus the guide that covers it.
- [Sum it or average it?](https://aifitnessapi.com/tools/aggregation-checker) - Whether Apple describes a quantity type as cumulative or discrete, with the sentence that says so.
- [Apple type, Android record](https://aifitnessapi.com/tools/identifier-translator) - Two-way lookup between HealthKit identifiers and Health Connect records — verified pairs only.
- [HealthKit permission builder](https://aifitnessapi.com/tools/permission-builder) - Pick the types your app touches: the Info.plist keys, the toShare/toRead Swift, and the Health Connect record names.
- [HealthKit query generator](https://aifitnessapi.com/tools/query-generator) - Pick a quantity type and a window; get the HKStatisticsQuery with the aggregation option Apple's own prose states.
- [Fitness app stack generator](https://aifitnessapi.com/tools/stack-generator) - Answer four questions and get the HealthKit types and APIs that survive them, with the exclusions shown.
- [Synthetic health data generator](https://aifitnessapi.com/tools/sample-data) - Seeded synthetic HealthKit, Health Connect and Google Health API fixtures as JSON or CSV, with per-record UTC offsets.
- [Is this webhook real?](https://aifitnessapi.com/tools/webhook-verifier) - Paste an Oura, WHOOP, Terra, Polar, Strava, Withings, Wahoo or Google Health API webhook: the vendor's documented check, run in your browser.
- [Wearable OAuth playground](https://aifitnessapi.com/tools/oauth-playground) - Pick Oura, WHOOP, Strava, Polar, Withings, Wahoo, Dexcom, Suunto or Google Health: documented endpoints and scopes, an authorize URL, a PKCE pair and token curl. Sends nothing.
- [Starter scaffold generator](https://aifitnessapi.com/tools/starter-scaffold) - Pick Express, Next.js or FastAPI and Oura, WHOOP, Polar, Strava or Wahoo: a tested project skeleton with OAuth routes, a token store and verified webhooks, as a .zip.
- [Pose keypoint playground](https://aifitnessapi.com/tools/keypoint-playground) - Click a joint and see its index in BlazePose, COCO, OpenPose, ML Kit and Apple Vision, or paste keypoints and convert them between schemes, matching names only.
- [Exercise form rules](https://aifitnessapi.com/tools/exercise-form-rules) - The joint-angle thresholds open-source exercise trackers use for squats, push-ups, lunges, planks, curls and presses, each quoted from its code; null where none says.
- [Exercise taxonomy crosswalk](https://aifitnessapi.com/tools/exercise-taxonomy-crosswalk) - free-exercise-db, wger and ExerciseDB v1 categories, equipment and muscles against HealthKit and Health Connect workout types, matched by name only.
- [Health data schema converter](https://aifitnessapi.com/tools/schema-converter) - Paste a HealthKit export row, Health Connect record or Google Health API data point and see it in one unified schema, each field traced to its source.
- [Fitbit to Google Health API map](https://aifitnessapi.com/tools/fitbit-to-google-health) - Search every Fitbit Web API endpoint and see its Google Health API data type, method and scopes from Google's migration tables, or that none is listed.
- [Deprecation scanner](https://aifitnessapi.com/tools/deprecation-scanner) - Paste code or a manifest and find Fitbit Web API, Google Fit and other retired fitness API calls, each with its replacement. Also a GitHub Action.
- [Fitness app build plan and PRD generator](https://aifitnessapi.com/tools/build-plan) - Pick an app type, platforms, data sources and features: a shareable build plan and a PRD template with the APIs, compliance items, store rules and cost shape.
- [App Store and Google Play submission checklist](https://aifitnessapi.com/tools/store-submission-checklist) - Apple's App Review Guidelines and Google Play's health policies, quoted item by item and narrowed to what your app does, with progress kept in your browser.
- [Health app compliance wizard](https://aifitnessapi.com/tools/compliance-wizard) - Nine questions route your app to the rules that likely apply (HIPAA, the FTC breach rule, GDPR, Washington, FDA, app stores), each quoted from its source.
- [Which fitness API should I use?](https://aifitnessapi.com/picker) - Three questions, a tailored recommendation.
- [Fitness API cost planner](https://aifitnessapi.com/cost-planner) - The cost structure of your stack: billing models, user-side costs, approval gates, eng effort.
- [Fitness & health API market map](https://aifitnessapi.com/market-map) - Every product in the directory as one map, grouped by category, filterable by billing model, approval gate and tracked library.
- [Fitness API index](https://aifitnessapi.com/fitness-api-index) - Sortable raw signals per product: SDK and library releases, dated changes in the last 12 months, approval gates, verification age. No score.
- [Fitness API openness index](https://aifitnessapi.com/openness-index) - Which developer basics each wearable and health-data API documents: self-serve start, sandbox, pricing, rate limits, signed webhooks, PKCE, refresh, deletion.
- [Compare two fitness APIs side by side](https://aifitnessapi.com/compare-apis) - Access structure, user-side cost and approval gates for any two products in the directory.
- [Wearable API coverage matrix](https://aifitnessapi.com/tools/api-coverage-matrix) - Which wearable and fitness APIs document which metrics, at what resolution, how far back, and by webhook or pull. Every mark sourced; unknown where no page says.
- [Rate-limit and quota calculator](https://aifitnessapi.com/tools/rate-limit-calculator) - Users × syncs × endpoints against each fitness API's documented rate limits: which binds first, the most users it supports, and the vendor's own mitigations.
- [Why “today’s steps” is a bug](https://aifitnessapi.com/day-boundaries) - Interactive: DST days aren't 24 hours, so a fixed UTC window drops or double-counts an hour.
- [Ship It: a fitness-app survival game](https://aifitnessapi.com/play/ship-it) - Pick a product and a data stack, then live through the real, dated API events that hit it: Fitbit turn-off, Google Fit's withdrawn end date, Garmin approval, Strava rules.
- [One heartbeat: how a beat becomes JSON](https://aifitnessapi.com/one-heartbeat) - Follow one heartbeat, yours if you tap it or pair a strap, from Bluetooth bytes through HealthKit, Health Connect, a cloud API and a webhook to a database row, and see which of six properties each format keeps.
- [Pose model benchmark](https://aifitnessapi.com/tools/pose-benchmark) - Time MediaPipe Pose Landmarker lite, full and heavy, and MoveNet Lightning and Thunder, on your own device, copy the latency table as markdown and submit it to the leaderboard.
- [Rep counter playground](https://aifitnessapi.com/tools/rep-counter-playground) - Load a workout video, see joint angles over time, tune a hysteresis rep counter's thresholds and export the config as JSON. The video stays in your browser.
- [Bluetooth heart-rate lab](https://aifitnessapi.com/tools/heart-rate-lab) - Connect a BLE heart-rate strap in the browser: every 0x2A37 byte decoded, and whether it sends the RR intervals HRV needs.
- [FTMS lab](https://aifitnessapi.com/tools/ftms-lab) - Connect a treadmill, indoor bike, rower or cross trainer over Web Bluetooth, or paste hex: every FTMS flag bit and field decoded against the SIG structure.
- [Cycling power and cadence lab](https://aifitnessapi.com/tools/cycling-power-lab) - Cycling Power (0x2A63) and CSC (0x2A5B) decoded, with cadence and speed computed from cumulative revolutions and event times, live or pasted.
- [BLE GATT explorer](https://aifitnessapi.com/tools/ble-gatt-explorer) - Connect any Bluetooth LE device: services and characteristics by SIG name, read or notify, values decoded where the SIG defines a structure.
- [Which wearable API quiz](https://aifitnessapi.com/quiz/which-wearable-api) - Eight questions on platform, devices, data depth, webhooks, budget and team decide how your app should get wearable data, with a shareable result.
- [My stack](https://aifitnessapi.com/my-stack) - Pick the APIs your product depends on: their tracked changes and deadlines, every page here about them with its date, and a calendar to save. Stays in your browser.
- [Answer search](https://aifitnessapi.com/answers-search) - Search the full text of every answer capsule, FAQ answer and tracked change, ranked in your browser, with links to the exact answer.
- [Daily health-API developer puzzle](https://aifitnessapi.com/daily) - Five questions a day from the site's datasets: which platform throws this error, HealthKit to Health Connect, sum or average, name the keypoint.
- [Step lab](https://aifitnessapi.com/tools/step-lab) - Walk with your phone and watch a visible step detector count; move its threshold and interval to see why two apps disagree.
- [Apple Health export explorer](https://aifitnessapi.com/tools/apple-health-explorer) - Open your iPhone Health export.zip in the browser: a printable poster of your year, a summary file for an AI assistant, charts and a CSV per type. No upload.
- [Gym software API matrix](https://aifitnessapi.com/tools/gym-software-api-matrix) - Mindbody, Glofox, TeamUp, Mariana Tek, Wodify and more: auth, access, pricing, webhooks and coverage, filterable, each cell quoting its vendor source.
- [Research platform chooser](https://aifitnessapi.com/tools/research-platform-chooser) - Fitabase, Labfront, Empatica, Ametris and WeGuide: tick what your study needs and see which platforms document it, each answer quoting the vendor's page.
- [Health data aggregator chooser](https://aifitnessapi.com/tools/aggregator-chooser) - Terra, ROOK, Junction, Spike, Thryve, Sahha, Open Wearables and Validic: tick sources, price, webhooks, BAA, data region or self-hosting; every cell quotes its source.

## Built with these APIs

Projects their makers submitted as public GitHub issues, listed once a maintainer accepted the issue. Each line is the maker's own description and the APIs they named, not a review or a ranking; each links the project and the issue it came from.

No project is listed yet. Built something with one of these APIs? Submit it.

[Submit your project](https://github.com/nikitastarovzz/aifitnessapi/issues/new?template=built-with.md)

## About this list

- Generated by `scripts/build-awesome.mjs` from the data modules behind aifitnessapi.com. Do not edit this file by hand: change the data and run `node scripts/build-awesome.mjs`; the site's qa gate fails when this file is stale.
- Inclusion is mechanical: every product in the site's directory, every library on its libraries hub, every server its MCP Registry scan matched, every dataset and tool it publishes. A mistake is a mistake in the data, so report it on the source page: https://aifitnessapi.com/corrections.
- The one exception is "Built with these APIs": projects their makers submitted as GitHub issues, listed once a maintainer accepted the issue, in the maker's own words.
- KinesteX funds aifitnessapi.com. Its entry is drawn from the same directory as every other, and the list ranks nothing.

## License

This list is published under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit AIFitnessAPI and link https://aifitnessapi.com/awesome. The libraries, servers and services it links keep their own licenses and terms.
