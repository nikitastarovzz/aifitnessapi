/**
 * One defensible number per day from an Apple Health export, for the year
 * poster and the AI-ready summary on /tools/apple-health-explorer.
 *
 * Why this is separate from createAggregator() in appleHealthExport.mjs. That
 * one adds every source, which is right for "what is in this file" and wrong
 * for "how far did I walk": a phone and a watch both record the same walk.
 * An export does not say which source the Health app preferred for which
 * minute, so its merged total cannot be rebuilt from the file. The rule here
 * is therefore simple enough to state in one line and cannot double-count
 * across sources:
 *
 *   totals (steps, distance, energy, exercise, flights): add up each source on
 *     its own, then keep the single source with the highest total that day;
 *   readings (heart rate, HRV, weight…): the mean of the source with the most
 *     readings that day, so a dense source is not blended with a sparse one;
 *   sleep: merge each source's overlapping asleep intervals, then keep the
 *     source with the most time asleep. A night runs noon to noon and is named
 *     for the day it ends;
 *   workouts: per day and activity type, the source with the most minutes.
 *
 * It can be lower than the Health app, when two devices each caught a
 * different part of the day. A source is a sourceName, held only as an
 * integer index: the result carries no source or device name.
 *
 * A day with no usable record is absent from the result, never zero. Days are
 * the first ten characters of startDate, never converted to UTC. Memory grows
 * with days × types × sources (plus one pair of numbers per sleep interval),
 * not with the number of records.
 *
 * Pure: no DOM, no network, no clock.
 */
import { parseExportDate } from "./appleHealthExport.mjs";

/** Accepted unit strings per family, as factors to the family's base unit. */
export const UNIT_FACTORS = {
  count: { count: 1 },
  length: { km: 1, m: 0.001, cm: 0.00001, mi: 1.609344, yd: 0.0009144, ft: 0.0003048, in: 0.0000254 },
  energy: { kcal: 1, Cal: 1, cal: 0.001, kJ: 1 / 4.184, J: 1 / 4184 },
  time: { min: 1, s: 1 / 60, hr: 60, h: 60 },
  rate: { "count/min": 1, "count/s": 60 },
  ms: { ms: 1, s: 1000 },
  mass: { kg: 1, g: 0.001, lb: 0.45359237, oz: 0.028349523125, st: 6.35029318 },
  vo2: { "mL/min·kg": 1, "mL/kg·min": 1, "ml/(kg*min)": 1, "mL/(kg*min)": 1 },
};

/** What a value can be shown in, and how many base units one of it is. */
export const DISPLAY_UNITS = {
  length: { km: 1, mi: 1.609344 },
  energy: { kcal: 1, kJ: 1 / 4.184 },
  mass: { kg: 1, lb: 0.45359237 },
};

const IMPERIAL = new Set(["mi", "yd", "ft", "in", "lb", "oz", "st"]);
const JOULES = new Set(["kJ", "J"]);

/**
 * `how`: total | mean | sleep. `poster` marks the metrics the poster offers;
 * the rest go only into the AI-ready file.
 */
export const DAILY_METRICS = [
  { id: "steps", type: "HKQuantityTypeIdentifierStepCount", how: "total", family: "count", unit: "steps", label: "Steps", decimals: 0, poster: true },
  { id: "distance", type: "HKQuantityTypeIdentifierDistanceWalkingRunning", how: "total", family: "length", unit: "km", label: "Walking and running distance", decimals: 2, poster: true },
  { id: "energy", type: "HKQuantityTypeIdentifierActiveEnergyBurned", how: "total", family: "energy", unit: "kcal", label: "Active energy", decimals: 0, poster: true },
  { id: "exercise", type: "HKQuantityTypeIdentifierAppleExerciseTime", how: "total", family: "time", unit: "min", label: "Exercise minutes", decimals: 0, poster: true },
  { id: "cycling", type: "HKQuantityTypeIdentifierDistanceCycling", how: "total", family: "length", unit: "km", label: "Cycling distance", decimals: 2, poster: true },
  { id: "sleep", type: "HKCategoryTypeIdentifierSleepAnalysis", how: "sleep", family: "sleep", unit: "h", label: "Sleep", decimals: 2, poster: true },
  { id: "heartRate", type: "HKQuantityTypeIdentifierHeartRate", how: "mean", family: "rate", unit: "bpm", label: "Heart rate", decimals: 1, poster: true },
  { id: "restingHeartRate", type: "HKQuantityTypeIdentifierRestingHeartRate", how: "mean", family: "rate", unit: "bpm", label: "Resting heart rate", decimals: 1, poster: true },
  { id: "hrv", type: "HKQuantityTypeIdentifierHeartRateVariabilitySDNN", how: "mean", family: "ms", unit: "ms", label: "Heart rate variability (SDNN)", decimals: 1, poster: false },
  { id: "vo2max", type: "HKQuantityTypeIdentifierVO2Max", how: "mean", family: "vo2", unit: "mL/min·kg", label: "VO2 max", decimals: 1, poster: false },
  { id: "flights", type: "HKQuantityTypeIdentifierFlightsClimbed", how: "total", family: "count", unit: "flights", label: "Flights climbed", decimals: 0, poster: false },
  { id: "bodyMass", type: "HKQuantityTypeIdentifierBodyMass", how: "mean", family: "mass", unit: "kg", label: "Body mass", decimals: 1, poster: false },
];

const BY_TYPE = new Map(DAILY_METRICS.map((m) => [m.type, m]));
const DAY_MS = 86400000;

/** "2024-02-29" for a real calendar date between 1970 and 2099, else null. */
export function realDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s ?? "");
  if (!m) return null;
  const y = +m[1];
  if (y < 1970 || y > 2099) return null;
  const d = new Date(Date.UTC(y, +m[2] - 1, +m[3]));
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? s.slice(0, 10) : null;
}

export const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const daysInYear = (y) => (isLeap(y) ? 366 : 365);
export const addDays = (day, n) => new Date(Date.parse(day) + n * DAY_MS).toISOString().slice(0, 10);

/** Noon to noon: a stretch that starts at or after 12:00 belongs to the next day's night. */
function nightOf(startDate) {
  const day = realDay(startDate);
  if (!day) return null;
  const hour = Number(startDate.slice(11, 13));
  return Number.isFinite(hour) && hour >= 12 ? realDay(addDays(day, 1)) : day;
}

/** "HKWorkoutActivityTypeTraditionalStrengthTraining" → "Traditional Strength Training"; letters and digits only. */
export function workoutLabel(type) {
  const s = String(type ?? "").replace(/^HKWorkoutActivityType/, "").replace(/[^A-Za-z0-9]/g, "").slice(0, 48);
  return s ? s.replace(/([a-z0-9])([A-Z])/g, "$1 $2") : "Other";
}

/** Total length in ms of a list [s0, e0, s1, e1, …], overlaps counted once. */
export function unionMs(flat) {
  const iv = [];
  for (let i = 0; i < flat.length; i += 2) iv.push([flat[i], flat[i + 1]]);
  iv.sort((a, b) => a[0] - b[0]);
  let total = 0;
  let end = -Infinity;
  for (const [s, e] of iv) {
    if (e <= end) continue;
    total += e - Math.max(s, end);
    end = e;
  }
  return total;
}

const round = (x, d = 4) => Math.round(x * 10 ** d) / 10 ** d;

/**
 * Same add(name, attrs) contract as createAggregator(), so both run in one
 * pass over the file. result() is plain, structured-cloneable data:
 *
 *   exportDay,
 *   metrics: { [id]: { base, preferred, sources, skipped, days: [[day, value, lo, hi, nSources, allSources]] } }
 *   workouts: [[day, label, count, minutes]]
 *
 * value/lo/hi/allSources are in the family's base unit (sleep: hours).
 * lo and hi are the kept source's lowest and highest single reading for `mean`
 * metrics, null otherwise. allSources is what adding every source would have
 * given, kept so the page can show what the rule removed.
 */
export function createDailyAggregator() {
  const sourceIndex = new Map();
  const state = new Map(); // metric id → { days: Map<day, Map<src, acc>>, units, skipped, sources }
  const workoutDays = new Map(); // day → Map<label, Map<src, [count, minutes]>>
  let exportDay = null;

  const srcOf = (a) => {
    const name = a.sourceName ?? "";
    let i = sourceIndex.get(name);
    if (i === undefined) sourceIndex.set(name, (i = sourceIndex.size));
    return i;
  };
  const metricState = (id) => {
    let s = state.get(id);
    if (!s) state.set(id, (s = { days: new Map(), units: new Map(), skipped: 0, sources: new Set() }));
    return s;
  };
  const slot = (map, key, make) => {
    let v = map.get(key);
    if (v === undefined) map.set(key, (v = make()));
    return v;
  };

  function addRecord(a) {
    const m = BY_TYPE.get(a.type);
    if (!m) return;
    const s = metricState(m.id);
    if (m.how === "sleep") {
      // In Bed and Awake are not sleep; only the Asleep* values count.
      if (!/^HKCategoryValueSleepAnalysisAsleep/.test(a.value ?? "")) return;
      const from = parseExportDate(a.startDate);
      const to = parseExportDate(a.endDate);
      const night = nightOf(a.startDate);
      if (!night || !(to > from) || to - from > DAY_MS) return void s.skipped++;
      const src = srcOf(a);
      s.sources.add(src);
      slot(slot(s.days, night, () => new Map()), src, () => []).push(from, to);
      return;
    }
    const factor = UNIT_FACTORS[m.family][a.unit ?? ""];
    const raw = a.value !== undefined && a.value.trim() !== "" ? Number(a.value) : NaN;
    const day = realDay(a.startDate);
    if (!factor || !Number.isFinite(raw) || raw < 0 || !day) return void s.skipped++;
    const v = raw * factor;
    const src = srcOf(a);
    s.sources.add(src);
    s.units.set(a.unit, (s.units.get(a.unit) ?? 0) + 1);
    const acc = slot(slot(s.days, day, () => new Map()), src, () => [0, 0, Infinity, -Infinity]);
    acc[0] += v;
    acc[1] += 1;
    if (v < acc[2]) acc[2] = v;
    if (v > acc[3]) acc[3] = v;
  }

  function addWorkout(a) {
    const day = realDay(a.startDate);
    if (!day) return;
    const f = UNIT_FACTORS.time[a.durationUnit === "sec" ? "s" : (a.durationUnit ?? "")];
    const dur = a.duration !== undefined && a.duration !== "" ? Number(a.duration) : NaN;
    let min = f && Number.isFinite(dur) ? dur * f : (parseExportDate(a.endDate) - parseExportDate(a.startDate)) / 60000;
    if (!Number.isFinite(min) || min < 0) min = 0;
    const acc = slot(slot(slot(workoutDays, day, () => new Map()), workoutLabel(a.workoutActivityType), () => new Map()), srcOf(a), () => [0, 0]);
    acc[0] += 1;
    acc[1] += min;
  }

  return {
    add(name, a) {
      if (name === "Record") addRecord(a);
      else if (name === "Workout") addWorkout(a);
      else if (name === "ExportDate") exportDay = realDay(a.value);
    },
    result() {
      const metrics = {};
      for (const m of DAILY_METRICS) {
        const s = state.get(m.id);
        if (!s || s.days.size === 0) continue;
        const days = [];
        for (const day of [...s.days.keys()].sort()) {
          const bySrc = s.days.get(day);
          let row = null;
          if (m.how === "mean") {
            let best = null;
            for (const acc of bySrc.values()) if (!best || acc[1] > best[1]) best = acc;
            row = [day, round(best[0] / best[1]), round(best[2]), round(best[3]), bySrc.size, null];
          } else {
            let best = 0;
            let all = 0;
            for (const acc of bySrc.values()) {
              const v = m.how === "sleep" ? unionMs(acc) / 3600000 : acc[0];
              all += v;
              if (v > best) best = v;
            }
            row = [day, round(best), null, null, bySrc.size, round(all)];
          }
          days.push(row);
        }
        const units = [...s.units.entries()].sort((x, y) => y[1] - x[1]);
        const top = units[0]?.[0];
        const preferred =
          m.family === "length" ? (IMPERIAL.has(top) ? "mi" : "km")
          : m.family === "energy" ? (JOULES.has(top) ? "kJ" : "kcal")
          : m.family === "mass" ? (IMPERIAL.has(top) ? "lb" : "kg")
          : m.unit;
        metrics[m.id] = { preferred, sources: s.sources.size, skipped: s.skipped, days };
      }
      const workouts = [];
      for (const day of [...workoutDays.keys()].sort()) {
        for (const [label, bySrc] of [...workoutDays.get(day).entries()].sort((x, y) => (x[0] < y[0] ? -1 : 1))) {
          let best = null;
          for (const acc of bySrc.values()) if (!best || acc[1] > best[1] || (acc[1] === best[1] && acc[0] > best[0])) best = acc;
          workouts.push([day, label, best[0], round(best[1], 1)]);
        }
      }
      return { exportDay, metrics, workouts };
    },
  };
}

/** Base units per one of `unit`, 1 when the family has only one display unit. */
export function displayFactor(metric, unit) {
  return DISPLAY_UNITS[metric.family]?.[unit] ?? 1;
}

/** The unit to show a metric in: the reader's choice if it fits, else the one the file mostly uses. */
export function resolveUnit(metric, data, unit) {
  return DISPLAY_UNITS[metric.family]?.[unit] ? unit : (data?.preferred ?? metric.unit);
}
