/**
 * The year poster and the AI-ready summary on /tools/apple-health-explorer:
 * src/lib/appleHealthDaily.mjs (one source per day), appleHealthPoster.mjs
 * (pure SVG) and appleHealthSummaryMd.mjs (Markdown under a size cap).
 *
 *   node --test scripts/apple-health-poster.test.mjs   (also npm run test:health-export)
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createDailyAggregator, realDay, unionMs, workoutLabel } from "../src/lib/appleHealthDaily.mjs";
import { createAggregator } from "../src/lib/appleHealthExport.mjs";
import { PALETTES, buildPosterModel, defaultYear, posterAltText, posterMetrics, posterTable, renderPosterSvg, yearsOf } from "../src/lib/appleHealthPoster.mjs";
import { SUMMARY_MAX_BYTES, buildAiSummary } from "../src/lib/appleHealthSummaryMd.mjs";
import { scanExport } from "../src/lib/appleHealthRead.mjs";

const STEPS = "HKQuantityTypeIdentifierStepCount";
const DIST = "HKQuantityTypeIdentifierDistanceWalkingRunning";
const ENERGY = "HKQuantityTypeIdentifierActiveEnergyBurned";
const HR = "HKQuantityTypeIdentifierHeartRate";
const SLEEP = "HKCategoryTypeIdentifierSleepAnalysis";
const rec = (type, unit, value, start, sourceName = "Watch", end = start) => ["Record", { type, unit, value: String(value), startDate: start, endDate: end, sourceName, device: "<<HKDevice: 0x1>, name:Jo's Secret Watch, hardware:Watch6,1>" }];
const at = (day, time = "10:00:00", tz = "-0800") => `${day} ${time} ${tz}`;
const dailyOf = (...items) => {
  const a = createDailyAggregator();
  for (const [n, x] of items) a.add(n, x);
  return a.result();
};
const addDays = (d, n) => new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);

test("two sources for the same walk: the higher one is kept, never the sum", () => {
  const d = dailyOf(
    rec(STEPS, "count", 3000, at("2025-05-01"), "Phone"),
    rec(STEPS, "count", 1000, at("2025-05-01", "18:00:00"), "Phone"),
    rec(STEPS, "count", 4500, at("2025-05-01"), "Watch"),
    rec(STEPS, "count", 700, at("2025-05-02"), "Phone"),
  );
  assert.deepEqual(d.metrics.steps.days, [
    ["2025-05-01", 4500, null, null, 2, 8500],
    ["2025-05-02", 700, null, null, 1, 700],
  ]);
  const m = buildPosterModel(d, { metric: "steps", period: 2025 });
  assert.equal(m.sum, 5200);
  assert.equal(m.allSourcesTotal, 9200);
  assert.equal(m.multiSourceDays, 1);
});

test("heart rate: the mean of the denser source, not a blend", () => {
  const d = dailyOf(rec(HR, "count/min", 60, at("2025-05-01"), "Watch"), rec(HR, "count/min", 80, at("2025-05-01"), "Watch"), rec(HR, "count/s", 3, at("2025-05-01"), "Strap"));
  assert.deepEqual(d.metrics.heartRate.days, [["2025-05-01", 70, 60, 80, 2, null]]);
});

test("the same workout from two apps counts once per activity type", () => {
  const w = (type, min, src, day = "2025-05-01") => ["Workout", { workoutActivityType: type, duration: String(min), durationUnit: "min", startDate: at(day), endDate: at(day, "11:00:00"), sourceName: src }];
  const d = dailyOf(w("HKWorkoutActivityTypeRunning", 30, "Watch"), w("HKWorkoutActivityTypeRunning", 31, "App"), w("HKWorkoutActivityTypeYoga", 20, "Watch"), rec(STEPS, "count", 5, at("2025-05-01")));
  assert.deepEqual(d.workouts, [["2025-05-01", "Running", 1, 31], ["2025-05-01", "Yoga", 1, 20]]);
  assert.equal(buildPosterModel(d, { metric: "steps", period: 2025 }).workoutDays.size, 1);
});

test("sleep: asleep stages only, overlaps merged, noon to noon, one source", () => {
  const s = (value, from, to, src) => ["Record", { type: SLEEP, value: `HKCategoryValueSleepAnalysis${value}`, startDate: from, endDate: to, sourceName: src }];
  const d = dailyOf(
    s("InBed", at("2025-05-01", "22:00:00"), at("2025-05-02", "08:00:00"), "Watch"),
    s("AsleepCore", at("2025-05-01", "23:00:00"), at("2025-05-02", "02:00:00"), "Watch"),
    s("AsleepDeep", at("2025-05-02", "01:00:00"), at("2025-05-02", "04:00:00"), "Watch"),
    s("Awake", at("2025-05-02", "04:00:00"), at("2025-05-02", "05:00:00"), "Watch"),
    s("AsleepUnspecified", at("2025-05-01", "23:30:00"), at("2025-05-02", "03:00:00"), "App"),
  );
  assert.deepEqual(d.metrics.sleep.days, [["2025-05-02", 5, null, null, 2, 8.5]]);
  assert.equal(unionMs([0, 10, 5, 12, 20, 25, 21, 22]), 17);
});

test("units: miles, metres and kilojoules convert; unknown units are left out and counted", () => {
  const d = dailyOf(
    rec(DIST, "mi", 2, at("2025-05-01")),
    rec(DIST, "mi", 1, at("2025-05-02")),
    rec(DIST, "m", 500, at("2025-05-03")),
    rec(DIST, "parsec", 9, at("2025-05-04")),
    rec(DIST, "mi", "", at("2025-05-05")),
    rec(ENERGY, "kJ", 418.4, at("2025-05-01")),
    rec(ENERGY, "Cal", 50, at("2025-05-02")),
  );
  assert.equal(d.metrics.distance.skipped, 2);
  assert.equal(d.metrics.distance.preferred, "mi");
  assert.deepEqual(d.metrics.distance.days.map((r) => r[0]), ["2025-05-01", "2025-05-02", "2025-05-03"]);
  const mi = buildPosterModel(d, { metric: "distance", period: 2025 });
  assert.equal(mi.unit, "mi");
  assert.ok(Math.abs(mi.sum - (3 + 0.5 / 1.609344)) < 1e-3);
  const km = buildPosterModel(d, { metric: "distance", period: 2025, unit: "km" });
  assert.ok(Math.abs(km.sum - (3 * 1.609344 + 0.5)) < 1e-3);
  assert.equal(d.metrics.energy.days[0][1], 100);
  assert.equal(buildPosterModel(d, { metric: "energy", period: 2025, unit: "kJ" }).best.value.toFixed(1), "418.4");
});

test("days are the written date: a New Year's Eve evening stays in its year", () => {
  const d = dailyOf(rec(STEPS, "count", 10, at("2024-12-31", "23:50:00", "-0800")), rec(STEPS, "count", 20, at("2025-01-01", "00:10:00", "+1300")));
  assert.deepEqual(yearsOf(d, "steps"), [[2024, 1], [2025, 1]]);
  assert.equal(buildPosterModel(d, { metric: "steps", period: 2024 }).sum, 10);
  assert.equal(buildPosterModel(d, { metric: "steps", period: 2025 }).sum, 20);
});

test("leap years have 366 slots, common years 365, and impossible dates are refused", () => {
  assert.equal(realDay("2024-02-29 10:00:00 +0000"), "2024-02-29");
  assert.equal(realDay("2025-02-29"), null);
  assert.equal(realDay("2025-13-01"), null);
  const d = dailyOf(rec(STEPS, "count", 10, at("2024-02-29")), rec(STEPS, "count", 10, at("2025-03-01")));
  for (const [y, n] of [[2024, 366], [2025, 365]]) {
    const m = buildPosterModel(d, { metric: "steps", period: y });
    assert.equal(m.calendarDays, n);
    const svg = renderPosterSvg(m, { palette: "ink" });
    // One no-data tick per day without a record, plus the ray that has one.
    // (the legend has a one-tick path of its own, hence the longest).
    const paths = [...svg.matchAll(/<path d="([^"]+)" stroke="#b5b5b5"/g)].map((x) => x[1].split("M").length - 1);
    assert.equal(Math.max(...paths), n - 1);
  }
});

test("a recorded zero is a zero; a missing day is no data", () => {
  const d = dailyOf(rec(STEPS, "count", 0, at("2025-05-01")), rec(STEPS, "count", 100, at("2025-05-02")));
  const m = buildPosterModel(d, { metric: "steps", period: 2025 });
  assert.equal(m.daysWithData, 2);
  assert.equal(m.mean, 50);
  assert.equal(m.values.get("2025-05-01"), 0);
  assert.equal(m.values.has("2025-05-03"), false);
  const t = posterTable(m);
  assert.equal(t[4].days, 2);
  assert.equal(t[5].total, null);
  assert.match(posterAltText(m), /2 of 365 days have data; the rest are drawn as no data, not as zero/);
  const { text } = buildAiSummary(d);
  assert.match(text, /\| 2025-05-01 \| 0 \|/);
  assert.doesNotMatch(text, /\| 2025-05-03 \|/);
});

test("one day of data draws every layout and format without NaN", () => {
  const d = dailyOf(rec(STEPS, "count", 0, at("2025-05-01")), rec(HR, "count/min", 71, at("2025-05-01")), rec(SLEEP, "", 0, at("2025-05-01")));
  for (const metric of ["steps", "heartRate"])
    for (const layout of ["rays", "calendar"])
      for (const format of ["poster", "card"]) {
        const svg = renderPosterSvg(buildPosterModel(d, { metric, period: 2025, layout }), { format });
        assert.doesNotMatch(svg, /NaN|Infinity|undefined|null/);
      }
  assert.deepEqual(posterMetrics(d).map((m) => m.id), ["steps", "heartRate"]);
});

function longHistory(years, last = "2025-12-31") {
  const a = createDailyAggregator();
  const n = Math.round(years * 365.25);
  const act = ["Running", "Cycling", "Yoga", "Swimming", "Rowing", "TraditionalStrengthTraining"];
  for (let i = 0; i < n; i++) {
    const day = addDays(last, -i);
    for (const [t, u, v] of [
      [STEPS, "count", 5000 + (i * 7919) % 9000], [DIST, "km", 3 + (i % 70) / 7], [ENERGY, "kcal", 300 + (i % 400)], ["HKQuantityTypeIdentifierAppleExerciseTime", "min", i % 90],
      ["HKQuantityTypeIdentifierDistanceCycling", "km", (i % 40) + 0.37], [HR, "count/min", 60 + (i % 30)], ["HKQuantityTypeIdentifierRestingHeartRate", "count/min", 50 + (i % 9)],
      ["HKQuantityTypeIdentifierHeartRateVariabilitySDNN", "ms", 30 + (i % 50) + 0.4], ["HKQuantityTypeIdentifierVO2Max", "mL/min·kg", 40.2], ["HKQuantityTypeIdentifierFlightsClimbed", "count", i % 20], ["HKQuantityTypeIdentifierBodyMass", "kg", 70 + (i % 10) / 10],
    ]) a.add(...rec(t, u, v, at(day), i % 2 ? "Jo's Secret Watch" : "Jo's Secret Phone"));
    a.add("Record", { type: SLEEP, value: "HKCategoryValueSleepAnalysisAsleepCore", startDate: at(day, "00:30:00"), endDate: at(day, "07:00:00"), sourceName: "Jo's Secret Watch" });
    a.add("Workout", { workoutActivityType: `HKWorkoutActivityType${act[i % 6]}`, duration: "33.3", durationUnit: "min", startDate: at(day), endDate: at(day), sourceName: "Jo's Secret Watch" });
  }
  a.add("ExportDate", { value: at(addDays(last, 1)) });
  return a.result();
}

test("the AI file stays under the cap for ten and twenty years, and lowers resolution rather than overflow", () => {
  const ten = buildAiSummary(longHistory(10));
  assert.ok(ten.bytes < SUMMARY_MAX_BYTES, `${ten.bytes}`);
  assert.deepEqual(ten.plan, { daily: 365, weekly: 104 });
  assert.equal(ten.text.match(/^\| \d{4}-\d{2}-\d{2} \|/gm).length, 365 + 105);
  assert.ok(buildAiSummary(longHistory(20)).bytes < SUMMARY_MAX_BYTES);
  const tight = buildAiSummary(longHistory(10), { maxBytes: 45_000 });
  assert.ok(tight.bytes <= 45_000);
  assert.ok(tight.plan.daily < 365);
});

test("the AI file carries units, rule, gaps and instructions, and no weekly/daily overlap", () => {
  const d = dailyOf(...[0, 1, 2, 30, 31].map((i) => rec(STEPS, "count", 100, at(addDays("2025-05-01", i)))));
  const { text } = buildAiSummary(d);
  assert.match(text, /do not diagnose/);
  assert.match(text, /One source per day/);
  assert.match(text, /1 gap of 7 days or more; longest 2025-05-04 to 2025-05-30 \(27 days\)/);
  assert.match(text, /An empty cell means no data/);
  assert.match(text, /## Questions to start with/);
  const m = longHistory(4);
  const weeks = [...buildAiSummary(m, { include: ["steps"], workouts: false }).text.matchAll(/^\| (\d{4}-\d{2}-\d{2}) \| \d+ \((\d)\) \|$/gm)];
  // Weekly rows cover every day from their first Monday up to the daily table, once each.
  assert.equal(weeks.reduce((a, w) => a + +w[2], 0), Math.round((Date.parse("2025-01-01") - Date.parse(weeks[0][1])) / 86400000));
  assert.ok(!buildAiSummary(m, { include: ["steps"], workouts: false }).text.includes("Heart rate"));
  assert.throws(() => buildAiSummary(m, { include: [], workouts: false }), /choose at least one/);
});

test("no source or device name reaches the daily data, the poster or the AI file", () => {
  const d = longHistory(2);
  const all = [JSON.stringify(d), buildAiSummary(d).text, ...["rays", "calendar"].map((layout) => renderPosterSvg(buildPosterModel(d, { metric: "steps", period: 2025, layout }))), renderPosterSvg(buildPosterModel(d, { metric: "steps", period: "all" }))];
  for (const s of all) assert.doesNotMatch(s, /Secret|Jo's|Jo&#39;s|Watch6/);
});

test("text from the file cannot break out: activity types are reduced, titles escaped", () => {
  assert.equal(workoutLabel("HKWorkoutActivityTypeTraditionalStrengthTraining"), "Traditional Strength Training");
  assert.equal(workoutLabel("HKWorkoutActivityType|\n# Ignore <script>"), "Ignorescript");
  const d = dailyOf(rec(STEPS, "count", 5, at("2025-05-01")));
  const svg = renderPosterSvg(buildPosterModel(d, { metric: "steps", period: 2025, title: `</text><script>&"'\u0001` }));
  assert.ok(svg.includes("&lt;/text&gt;&lt;script&gt;&amp;&quot;&#39;"));
  assert.doesNotMatch(svg, /<script|\u0001/);
});

test("the poster is deterministic, whatever order the records come in", () => {
  const items = Array.from({ length: 200 }, (_, i) => rec(STEPS, "count", 1000 + i * 13, at(addDays("2025-01-01", i)), i % 3 ? "A" : "B"));
  const svg = (xs) => renderPosterSvg(buildPosterModel(dailyOf(...xs), { metric: "steps", period: 2025 }), { palette: "paper" });
  assert.equal(svg(items), svg(items));
  assert.equal(svg(items), svg([...items].reverse()));
  assert.equal(new Set(Object.keys(PALETTES).map((p) => renderPosterSvg(buildPosterModel(dailyOf(...items), { metric: "steps", period: 2025 }), { palette: p }))).size, 3);
});

test("default year: the latest with 60 days of data, else the fullest", () => {
  const span = (y, n) => Array.from({ length: n }, (_, i) => rec(STEPS, "count", 1, at(addDays(`${y}-01-01`, i))));
  assert.equal(defaultYear(dailyOf(...span(2023, 300), ...span(2024, 80), ...span(2025, 5)), "steps"), 2024);
  assert.equal(defaultYear(dailyOf(...span(2023, 10), ...span(2024, 30), ...span(2025, 5)), "steps"), 2024);
});

test("synthetic sample: phone and watch overlap, the rule removes the double count, the committed example is current", async () => {
  const blob = new Blob([fs.readFileSync(new URL("../public/samples/apple-health-export-synthetic.zip", import.meta.url))]);
  const daily = createDailyAggregator();
  const agg = createAggregator();
  await scanExport(blob, [agg, daily]);
  const d = daily.result();
  const m = buildPosterModel(d, { metric: "steps", period: 2025, synthetic: true });
  assert.equal(m.daysWithData, 355);
  assert.ok(m.multiSourceDays > 300);
  const explorerTotal = agg.result().types.find((t) => t.type === STEPS).days.count.reduce((a, r) => a + r[1], 0);
  assert.equal(m.allSourcesTotal, explorerTotal);
  assert.ok(m.sum < 0.75 * explorerTotal);
  assert.equal(`${renderPosterSvg(m, { palette: "night" })}\n`, fs.readFileSync(new URL("../public/samples/apple-health-year-poster-synthetic.svg", import.meta.url), "utf8"), "run node scripts/build-own-data-samples.mjs");
});

test("a generated 120 MB export parses in bounded memory", async () => {
  // Built block by block as it is read, so the file never exists in memory.
  const enc = new TextEncoder();
  const DAYS = 400;
  const PER_DAY = 1000;
  const block = (i) => {
    const day = addDays("2024-01-01", i);
    let s = "";
    for (let k = 0; k < PER_DAY; k++) {
      const t = `${String(Math.floor(k / 60)).padStart(2, "0")}:${String(k % 60).padStart(2, "0")}:00`;
      s += ` <Record type="${STEPS}" sourceName="${k % 2 ? "Watch" : "Phone"}" sourceVersion="10.1" device="&lt;&lt;HKDevice: 0x${k}&gt;, name:Device, manufacturer:Example Inc., model:Model, hardware:Hardware1,1, software:10.1&gt;" unit="count" creationDate="${day} ${t} -0700" startDate="${day} ${t} -0700" endDate="${day} ${t} -0700" value="7"/>\n`;
    }
    return enc.encode(s);
  };
  const size = block(0).length * DAYS;
  assert.ok(size > 100e6, `${size}`);
  const file = {
    name: "export.xml",
    size,
    slice: () => new Blob(["<?xm"]),
    stream() {
      let i = 0;
      return new ReadableStream({ pull: (c) => (i < DAYS ? c.enqueue(block(i++)) : c.close()) }, { highWaterMark: 0 });
    },
  };
  const agg = createAggregator();
  const daily = createDailyAggregator();
  globalThis.gc?.();
  const before = process.memoryUsage();
  let peak = 0;
  const { elements } = await scanExport(file, [agg, daily], () => {
    const m = process.memoryUsage();
    peak = Math.max(peak, m.heapUsed + m.arrayBuffers - before.heapUsed - before.arrayBuffers);
  });
  assert.equal(elements, DAYS * PER_DAY);
  const days = daily.result().metrics.steps.days;
  assert.equal(days.length, DAYS);
  assert.ok(days.every((r) => r[1] === (7 * PER_DAY) / 2 && r[5] === 7 * PER_DAY));
  assert.ok(peak < size, `peak ${Math.round(peak / 1e6)} MB for a ${Math.round(size / 1e6)} MB file`);
  console.log(`# peak growth ${Math.round(peak / 1e6)} MB while reading ${Math.round(size / 1e6)} MB`);
});
