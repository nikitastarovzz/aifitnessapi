/**
 * The year poster on /tools/apple-health-explorer: a pure function from the
 * daily values in appleHealthDaily.mjs to an SVG string. Same input, same
 * bytes: no clock, no random, no DOM, no locale lookups.
 *
 * buildPosterModel() does the arithmetic (which days, totals, best day, scale)
 * and is what the tests and the text alternative read; renderPosterSvg() only
 * draws it. Three charts: "rays" (one year, one ray per day around a circle),
 * "calendar" (one year, twelve month grids, circle area = value) and "rows"
 * (all years, one strip of daily bars per year). Two formats: a 3:4 poster and
 * a 1200 × 630 social card.
 *
 * Nothing from the file reaches the drawing except numbers and dates; the only
 * free text is the reader's own optional title, which is XML-escaped. A day
 * with no record is drawn as a small hollow mark, never as a zero.
 */
import { DAILY_METRICS, addDays, daysInYear, displayFactor, isLeap, resolveUnit } from "./appleHealthDaily.mjs";

export const POSTER_SIZE = { poster: [1800, 2400], card: [1200, 630] };
export const POSTER_LAYOUTS = ["rays", "calendar"];
/** A year counts as substantial, for the default choice, from this many days with data. */
export const SUBSTANTIAL_DAYS = 60;
/** Most year rows the all-years poster draws; older years beyond it are named in the text. */
export const MAX_YEAR_ROWS = 15;

export const PALETTES = {
  night: { name: "Night", bg: "#0f1220", ink: "#f6efe4", soft: "#a9a8bd", line: "#2b2f45", none: "#4a4f6b", ramp: ["#4b3f8f", "#a4438f", "#ee6a6a", "#ffb56b", "#ffe9b0"], workout: "#7ce0c3" },
  paper: { name: "Paper", bg: "#f7f1e5", ink: "#2b211c", soft: "#74655a", line: "#dfd3bf", none: "#b9aa94", ramp: ["#e9bd8c", "#dd8a53", "#c4542f", "#8f2d25", "#521a22"], workout: "#17695f" },
  ink: { name: "Ink", bg: "#ffffff", ink: "#111111", soft: "#666666", line: "#e4e4e4", none: "#b5b5b5", ramp: ["#c3c7cf", "#969ca8", "#666d7b", "#3a404d", "#0e1118"], workout: "#d6331f" },
};

const FONT = `'Avenir Next','Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif`;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const CREDIT = "aifitnessapi.com";

/** Text for an SVG text node or attribute; characters XML 1.0 forbids are dropped. */
export function escapeXml(s) {
  return String(s)
    .replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const metricById = (id) => DAILY_METRICS.find((m) => m.id === id);
const group = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
export function formatNumber(v, decimals = 0) {
  const [i, f] = Math.abs(v).toFixed(decimals).split(".");
  return (v < 0 ? "-" : "") + group(i) + (f ? `.${f}` : "");
}
/** 7.42 hours → "7 h 25 min". */
export function formatHours(h) {
  const min = Math.round(h * 60);
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")} min`;
}
const niceDate = (day, withYear) => `${MONTHS[+day.slice(5, 7) - 1]} ${+day.slice(8)}${withYear ? `, ${day.slice(0, 4)}` : ""}`;

/** Metrics this export can draw, in the order the picker offers them. */
export function posterMetrics(daily) {
  return DAILY_METRICS.filter((m) => m.poster && daily.metrics[m.id]?.days.length);
}
/** [[year, days with data]] oldest first. */
export function yearsOf(daily, metricId) {
  const n = new Map();
  for (const [day] of daily.metrics[metricId]?.days ?? []) n.set(+day.slice(0, 4), (n.get(+day.slice(0, 4)) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => a[0] - b[0]);
}
/** The most recent year with substantial data, else the year with the most days. */
export function defaultYear(daily, metricId) {
  const ys = yearsOf(daily, metricId);
  if (!ys.length) return null;
  const good = ys.filter(([, n]) => n >= SUBSTANTIAL_DAYS);
  if (good.length) return good[good.length - 1][0];
  return ys.reduce((a, b) => (b[1] >= a[1] ? b : a))[0];
}

function niceStep(span, want) {
  const raw = span / want;
  const p = 10 ** Math.floor(Math.log10(raw));
  for (const k of [1, 2, 2.5, 5, 10]) if (k * p >= raw - 1e-9) return k * p;
  return 10 * p;
}
const quantile = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];

/**
 * Everything the poster says, before any drawing.
 * opts: { metric, period: number | "all", unit?, layout?, title?, synthetic? }
 */
export function buildPosterModel(daily, opts) {
  const metric = metricById(opts.metric);
  const data = daily.metrics[opts.metric];
  if (!metric || !data) throw new Error("This export has no records for that metric.");
  const all = opts.period === "all";
  const every = yearsOf(daily, metric.id).map(([y]) => y);
  const years = all ? every.slice(-MAX_YEAR_ROWS) : [opts.period];
  const inPeriod = new Set(years);
  const f = displayFactor(metric, resolveUnit(metric, data, opts.unit));
  const unit = resolveUnit(metric, data, opts.unit);
  const rows = data.days.filter(([d]) => inPeriod.has(+d.slice(0, 4)));
  if (!rows.length) throw new Error("No days with data in that year.");

  const values = new Map(rows.map((r) => [r[0], r[1] / f]));
  const sum = rows.reduce((a, r) => a + r[1] / f, 0);
  const mean = sum / rows.length;
  let hi = rows[0];
  let lo = rows[0];
  for (const r of rows) {
    if (r[1] > hi[1]) hi = r;
    if (r[1] < lo[1]) lo = r;
  }
  const workoutDays = new Set(daily.workouts.filter((w) => inPeriod.has(+w[0].slice(0, 4))).map((w) => w[0]));
  const calendarDays = years.reduce((a, y) => a + daysInYear(y), 0);

  // Scale. Totals start at zero. Rates start below the lowest day, because a
  // ray from zero would make every heart rate look the same; the inner ring is
  // labelled with where it starts.
  const sorted = [...values.values()].sort((a, b) => a - b);
  const p95 = quantile(sorted, 0.95);
  const top = sorted[sorted.length - 1];
  let base = 0;
  if (metric.how === "mean") base = Math.max(0, Math.floor((sorted[0] - 0.35 * Math.max(4, top - sorted[0])) / 5) * 5);
  // A few extreme days must not flatten the rest: cut the scale at 1.5 × the
  // 95th percentile, mark what was cut, and say so in the small print.
  const cap = metric.how !== "mean" && p95 > 0 && top > 1.5 * p95 ? 1.5 * p95 : top;
  const span = cap - base || 1;
  const step = niceStep(span, 3);
  const ticks = [];
  for (let k = Math.floor(base / step) + 1; k * step <= cap * 1.0001; k++) if (k * step - base > span * 0.12) ticks.push(k * step);

  const show = (v) => (metric.how === "sleep" ? formatHours(v) : `${formatNumber(v, valueDecimals(metric, v))} ${unit}`);
  const bare = (v) => (metric.how === "sleep" ? formatHours(v) : formatNumber(v, valueDecimals(metric, v)));
  const title = (opts.title ?? "").trim().slice(0, 40);
  const span0 = years.length > 1 ? `${years[0]}–${years[years.length - 1]}` : String(years[0]);
  const phrase = { steps: "in steps", distance: "on foot", energy: "in active energy", exercise: "in exercise minutes", cycling: "by bike", sleep: "in sleep", heartRate: "in heart rate", restingHeartRate: "in resting heart rate" }[metric.id];
  const noun = { steps: "steps", distance: "distance on foot", energy: "active energy", exercise: "exercise minutes", cycling: "cycling distance", sleep: "sleep", heartRate: "heart rate", restingHeartRate: "resting heart rate" }[metric.id];
  const unitWord = unit === "steps" ? "steps" : unit;
  const dayWord = metric.how === "sleep" ? "night" : "day";

  const best = { day: hi[0], value: hi[1] / f };
  const least = { day: lo[0], value: lo[1] / f };
  const dated = (d) => niceDate(d, years.length > 1);
  const stats = [];
  if (metric.how === "total") stats.push([`Average ${dayWord}`, bare(mean), unitWord, "days with data only"]);
  else stats.push([metric.how === "sleep" ? "Shortest night" : "Lowest day", bare(least.value), metric.how === "sleep" ? "" : unitWord, dated(least.day)]);
  stats.push([metric.how === "total" ? "Biggest day" : metric.how === "sleep" ? "Longest night" : "Highest day", bare(best.value), metric.how === "sleep" ? "" : unitWord, dated(best.day)]);
  if (workoutDays.size) stats.push(["Workout days", formatNumber(workoutDays.size), "", "days with a workout logged"]);
  stats.push([metric.how === "sleep" ? "Nights with data" : "Days with data", formatNumber(rows.length), "", `of ${formatNumber(calendarDays)}`]);

  return {
    metric: metric.id, how: metric.how, label: metric.label, noun, unit, period: opts.period, years, omittedYears: all ? every.length - years.length : 0,
    layout: all && years.length > 1 ? "rows" : (opts.layout ?? "rays"),
    heading: title || `${span0} ${phrase}`,
    customTitle: Boolean(title), spanText: span0,
    values, workoutDays, daysWithData: rows.length, calendarDays,
    multiSourceDays: rows.filter((r) => r[4] > 1).length,
    allSourcesTotal: metric.how === "total" ? rows.reduce((a, r) => a + r[5] / f, 0) : null,
    sum, mean, best, least,
    hero: metric.how === "total"
      ? { value: formatNumber(sum, 0), unit: unitWord, note: years.length > 1 ? `, ${span0}` : ` in ${span0}` }
      : metric.how === "sleep"
        ? { value: formatHours(mean), unit: "", note: `average night, ${span0}` }
        : { value: formatNumber(mean, 0), unit: unitWord, note: `, average day, ${span0}` },
    stats, base, cap, p95, clipped: top > cap * 1.0001, ticks, step,
    synthetic: Boolean(opts.synthetic), show, dayWord,
  };
}

function valueDecimals(metric, v) {
  if (metric.family === "length") return v < 100 ? 1 : 0;
  return 0;
}

/** One paragraph a screen reader can use instead of the picture. */
export function posterAltText(m) {
  const parts = [`${m.customTitle ? `${m.heading}: ` : ""}${m.spanText}, ${m.noun}, one mark per ${m.dayWord}.`];
  parts.push(m.how === "total" ? `Total ${m.show(m.sum)}, average ${m.show(m.mean)} per day with data.` : `Average ${m.show(m.mean)} per ${m.dayWord} with data.`);
  parts.push(`Highest ${m.show(m.best.value)} on ${niceDate(m.best.day, true)}.`);
  if (m.how !== "total") parts.push(`Lowest ${m.show(m.least.value)} on ${niceDate(m.least.day, true)}.`);
  parts.push(`${formatNumber(m.daysWithData)} of ${formatNumber(m.calendarDays)} ${m.dayWord}s have data; the rest are drawn as no data, not as zero.`);
  if (m.workoutDays.size) parts.push(`${formatNumber(m.workoutDays.size)} days have a workout.`);
  if (m.omittedYears) parts.push(`${m.omittedYears} earlier year${m.omittedYears === 1 ? " is" : "s are"} not drawn.`);
  if (m.synthetic) parts.push("Synthetic sample data, not a real person.");
  return parts.join(" ");
}

/** The same data as a small table: per month for one year, per year for several. Empty periods have null values. */
export function posterTable(m) {
  const byYear = m.years.length > 1;
  const keys = byYear ? m.years.map((y) => String(y)) : MONTHS.map((_, i) => `${m.years[0]}-${String(i + 1).padStart(2, "0")}`);
  const acc = new Map(keys.map((k) => [k, { n: 0, sum: 0, max: null, workouts: 0 }]));
  for (const [day, v] of m.values) {
    const a = acc.get(day.slice(0, byYear ? 4 : 7));
    a.n++;
    a.sum += v;
    if (a.max === null || v > a.max) a.max = v;
  }
  for (const day of m.workoutDays) acc.get(day.slice(0, byYear ? 4 : 7)).workouts++;
  return keys.map((k, i) => {
    const a = acc.get(k);
    return {
      label: byYear ? k : MONTHS[i],
      days: a.n,
      total: a.n && m.how === "total" ? m.show(a.sum) : null,
      mean: a.n ? m.show(a.sum / a.n) : null,
      max: a.n ? m.show(a.max) : null,
      workoutDays: a.workouts,
    };
  });
}

// ---------------------------------------------------------------------------
// Drawing

const n1 = (x) => String(Math.round(x * 10) / 10);
const n2 = (x) => String(Math.round(x * 100) / 100);

function mix(ramp, t) {
  const x = Math.max(0, Math.min(1, t)) * (ramp.length - 1);
  const i = Math.min(ramp.length - 2, Math.floor(x));
  const u = x - i;
  const a = parseInt(ramp[i].slice(1), 16);
  const b = parseInt(ramp[i + 1].slice(1), 16);
  let out = "#";
  for (const sh of [16, 8, 0]) out += Math.round(((a >> sh) & 255) * (1 - u) + ((b >> sh) & 255) * u).toString(16).padStart(2, "0");
  return out;
}
/** Colour steps in 24ths, so a poster reuses a small set of fills. */
function colourOf(m, pal, v) {
  const lo = m.how === "total" ? 0 : m.least.value;
  const hi = Math.min(m.cap, m.p95) - lo || 1;
  return mix(pal.ramp, Math.round(((v - lo) / hi) * 24) / 24);
}

function txt(x, y, s, size, fill, { anchor = "start", weight = 400, spacing = 0, extra = "" } = {}) {
  return `<text x="${n1(x)}" y="${n1(y)}" font-size="${n1(size)}" fill="${fill}"${anchor === "start" ? "" : ` text-anchor="${anchor}"`}${weight === 400 ? "" : ` font-weight="${weight}"`}${spacing ? ` letter-spacing="${n1(spacing)}"` : ""}${extra}>${escapeXml(s)}</text>`;
}
/** A size that keeps `s` within `width`, on a generous per-glyph estimate so a wider fallback font still fits. */
function fit(s, size, width) {
  let em = 0;
  for (const c of s) em += /[,.:;'|ilIjt1 ]/.test(c) ? (c === "1" || c === " " ? 0.5 : 0.36) : /[MWmw@%]/.test(c) ? 0.95 : /[A-Z]/.test(c) ? 0.74 : c.charCodeAt(0) > 0x2000 ? 1.05 : 0.61;
  return Math.min(size, width / Math.max(em, 0.01));
}

const tickLabel = (m, v) => (m.how === "sleep" ? `${formatNumber(v, v % 1 ? 1 : 0)} h` : v >= 1000 && v % 100 === 0 ? `${formatNumber(v / 1000, v % 1000 ? 1 : 0)}k` : formatNumber(v, v % 1 ? 1 : 0));

/** One year around a circle. `k` scales the type for the small card. */
function drawRays(m, pal, cx, cy, r0, r1, k) {
  const year = m.years[0];
  const n = daysInYear(year);
  const gap = 9; // degrees kept clear at the top for the scale labels
  const sweep = 360 - gap;
  const at = (deg, r) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${n1(cx + r * Math.cos(a))} ${n1(cy + r * Math.sin(a))}`;
  };
  const startDeg = gap / 2;
  const per = sweep / n;
  const rOf = (v) => r0 + ((Math.min(v, m.cap) - m.base) / (m.cap - m.base || 1)) * (r1 - r0);
  const out = [];
  const arc = (r) => `M${at(startDeg, r)}A${n1(r)} ${n1(r)} 0 1 1 ${at(startDeg + sweep, r)}`;
  const rings = m.ticks.map((t) => arc(rOf(t))).join("");
  out.push(`<path d="${rings}" fill="none" stroke="${pal.line}" stroke-width="${n1(2 * Math.max(k, 0.6))}"/>`);

  const rays = [];
  const none = [];
  const dots = [];
  const dotR = Math.min(4.4 * k, ((per * Math.PI) / 180) * (r0 - 17 * k) * 0.8);
  const jan1 = `${year}-01-01`;
  for (let i = 0; i < n; i++) {
    const day = addDays(jan1, i);
    const mid = startDeg + (i + 0.5) * per;
    const v = m.values.get(day);
    if (v === undefined) none.push(`M${at(mid, r0 + 5 * k)}L${at(mid, r0 + 13 * k)}`);
    else {
      const r = Math.max(r0 + 3 * k, rOf(v));
      const w = per * 0.36;
      rays.push(`<path fill="${colourOf(m, pal, v)}" d="M${at(mid - w, r0)}L${at(mid - w, r)}L${at(mid + w, r)}L${at(mid + w, r0)}Z"/>`);
      if (v > m.cap * 1.0001) rays.push(`<path stroke="${pal.bg}" stroke-width="${n1(5 * k)}" d="M${at(mid - per * 0.7, r - 26 * k)}L${at(mid + per * 0.7, r - 18 * k)}"/>`);
    }
    if (m.workoutDays.has(day)) {
      const [x, y] = at(mid, r0 - 17 * k).split(" ");
      dots.push(`<circle cx="${x}" cy="${y}" r="${n1(dotR)}"/>`);
    }
  }
  out.push(...rays);
  if (none.length) out.push(`<path d="${none.join("")}" stroke="${pal.none}" stroke-width="${n1(2.4 * k)}" stroke-linecap="round" fill="none"/>`);
  if (dots.length) out.push(`<g fill="${pal.workout}">${dots.join("")}</g>`);

  // Scale labels sit in the gap at the top, over the rings.
  const small = 21 * k;
  if (k > 0.6) {
    for (const t of m.ticks) out.push(txt(cx, cy - rOf(t) + small * 0.36, tickLabel(m, t) + (t === m.ticks[m.ticks.length - 1] && m.how !== "sleep" && m.unit !== "steps" ? ` ${m.unit}` : ""), small, pal.soft, { anchor: "middle" }));
    if (m.base > 0) out.push(txt(cx, cy - r0 + small * 0.36, tickLabel(m, m.base), small, pal.soft, { anchor: "middle" }));
  }

  // Month names outside, tangent to the circle and upright on the lower half.
  let start = 0;
  const ms = 27 * k;
  for (let i = 0; i < 12; i++) {
    const len = i === 1 && !isLeap(year) ? 28 : MONTH_DAYS[i];
    const deg = startDeg + (start + len / 2) * per;
    const low = deg > 90 && deg < 270;
    const [x, y] = at(deg, r1 + (low ? 46 : 26) * k).split(" ").map(Number);
    out.push(txt(x, y, MONTHS[i].toUpperCase(), ms, pal.soft, { anchor: "middle", weight: 500, spacing: 4 * k, extra: ` transform="rotate(${n1(low ? deg - 180 : deg)} ${n1(x)} ${n1(y)})"` }));
    if (i) out.push(`<path d="M${at(startDeg + start * per, r1 + 14 * k)}L${at(startDeg + start * per, r1 + 40 * k)}" stroke="${pal.line}" stroke-width="${n1(2.5 * k)}"/>`);
    start += len;
  }
  return out.join("");
}

/** Twelve month grids, weeks starting Sunday; circle area is proportional to the value. */
function drawCalendar(m, pal, x0, y0, w, h, cols, k) {
  const year = m.years[0];
  const rowsN = 12 / cols;
  const gx = 64 * k;
  const gy = 34 * k;
  const mw = (w - gx * (cols - 1)) / cols;
  const mh = (h - gy * (rowsN - 1)) / rowsN;
  const head = 48 * k;
  const cell = Math.min(mw / 7, (mh - head) / 6);
  const rMax = cell * 0.47;
  const out = [];
  const none = [];
  const rings = [];
  for (let i = 0; i < 12; i++) {
    const ox = x0 + ((i % cols) * (w - cell * 7)) / (cols - 1); // first column on the left margin, last on the right
    const oy = y0 + Math.floor(i / cols) * (mh + gy);
    out.push(txt(ox + cell * 0.08, oy + 28 * k, MONTHS[i], 30 * k, pal.ink, { weight: 600 }));
    const first = new Date(Date.UTC(year, i, 1)).getUTCDay();
    const len = i === 1 && !isLeap(year) ? 28 : MONTH_DAYS[i];
    for (let d = 1; d <= len; d++) {
      const p = first + d - 1;
      const cx = ox + ((p % 7) + 0.5) * cell;
      const cy = oy + head + (Math.floor(p / 7) + 0.5) * cell;
      const day = `${year}-${String(i + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const v = m.values.get(day);
      if (v === undefined) none.push(`<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(cell * 0.07)}"/>`);
      else {
        const t = Math.max(0, Math.min(1, (v - m.base) / (m.cap - m.base || 1)));
        out.push(`<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n2(Math.max(cell * 0.08, rMax * Math.sqrt(t)))}" fill="${colourOf(m, pal, v)}"/>`);
      }
      if (m.workoutDays.has(day)) rings.push(`<circle cx="${n1(cx + cell * 0.38)}" cy="${n1(cy - cell * 0.38)}" r="${n1(Math.max(cell * 0.075, 1.4))}"/>`);
    }
  }
  if (none.length) out.push(`<g fill="none" stroke="${pal.none}" stroke-width="${n1(Math.max(2 * k, 1))}">${none.join("")}</g>`);
  if (rings.length) out.push(`<g fill="${pal.workout}">${rings.join("")}</g>`);
  return out.join("");
}

/** One strip of daily bars per year, every strip on the same scale. Feb 29 is a blank slot in common years. */
function drawRows(m, pal, x0, y0, w, h, k) {
  const N = m.years.length;
  const left = 104 * k;
  const right = 176 * k;
  const pitch = h / N;
  const barMax = Math.min(pitch * 0.8, 340 * k);
  const slot = (w - left - right) / 366;
  const out = [];
  const byYear = new Map(m.years.map((y) => [y, { n: 0, sum: 0 }]));
  for (const [day, v] of m.values) {
    const a = byYear.get(+day.slice(0, 4));
    a.n++;
    a.sum += v;
  }
  const ts = Math.min(34 * k, pitch * 0.34);
  m.years.forEach((year, i) => {
    const y = y0 + (i + 1) * pitch - (pitch - barMax) / 2;
    const bars = [];
    const none = [];
    const dots = [];
    let s = 0;
    for (let mo = 0; mo < 12; mo++) {
      for (let d = 1; d <= MONTH_DAYS[mo]; d++, s++) {
        if (mo === 1 && d === 29 && !isLeap(year)) continue;
        const day = `${year}-${String(mo + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const v = m.values.get(day);
        const x = x0 + left + s * slot;
        if (v === undefined) none.push(`M${n1(x + slot * 0.1)} ${n1(y - 1)}h${n1(slot * 0.55)}`);
        else {
          const bh = Math.max(1.5, ((Math.min(v, m.cap) - m.base) / (m.cap - m.base || 1)) * barMax);
          bars.push(`<path fill="${colourOf(m, pal, v)}" d="M${n1(x)} ${n1(y)}h${n1(slot * 0.76)}v${n1(-bh)}h${n1(-slot * 0.76)}z"/>`);
        }
        if (m.workoutDays.has(day)) dots.push(`<circle cx="${n1(x + slot * 0.38)}" cy="${n1(y + Math.min(9 * k, pitch * 0.07) + 1)}" r="${n1(Math.max(slot * 0.38, 0.8))}"/>`);
      }
    }
    out.push(...bars);
    if (none.length) out.push(`<path d="${none.join("")}" stroke="${pal.none}" stroke-width="${n1(Math.max(1.6 * k, 0.8))}"/>`);
    if (dots.length) out.push(`<g fill="${pal.workout}">${dots.join("")}</g>`);
    const a = byYear.get(year);
    out.push(txt(x0, y - 2, String(year), ts, pal.ink, { weight: 600 }));
    const val = m.how === "total" ? formatNumber(a.sum) : m.how === "sleep" ? formatHours(a.sum / a.n) : formatNumber(a.sum / a.n);
    const tx = x0 + left + 366 * slot + 18 * k;
    const room = right - 18 * k;
    out.push(txt(tx, y - 2, val, fit(val, ts * 0.86, room), pal.ink, { weight: 500 }));
    if (i === 0) out.push(txt(tx, y - 2 - ts * 1.05, m.how === "total" ? `${m.unit}` : "average", ts * 0.6, pal.soft));
  });
  // Month initials once, under the last strip.
  let s = 0;
  for (let mo = 0; mo < 12; mo++) {
    out.push(txt(x0 + left + (s + MONTH_DAYS[mo] / 2) * slot, y0 + h + 34 * k, MONTHS[mo].toUpperCase(), 21 * k, pal.soft, { anchor: "middle", spacing: 2 * k }));
    s += MONTH_DAYS[mo];
  }
  return out.join("");
}

/** What a mark means, as [kind, words] pairs; doubles as the legend. */
function legendOf(m) {
  const mark = m.layout === "rays" ? `one ray per ${m.dayWord}` : m.layout === "rows" ? `one bar per ${m.dayWord}` : `one circle per ${m.dayWord}, larger means more`;
  const items = [["value", mark + (m.base > 0 ? ` (scale starts at ${formatNumber(m.base)} ${m.unit})` : "")]];
  if (m.workoutDays.size) items.push(["workout", "workout"]);
  if (m.daysWithData < m.calendarDays) items.push(["none", "no data"]);
  return items;
}
function drawLegend(m, pal, x, y, size, width) {
  const items = legendOf(m);
  const est = items.reduce((a, [, s]) => a + s.length * 0.5 + 2.6, 0);
  const fs = Math.min(size, width / est);
  const out = [];
  let cx = x;
  for (const [kind, s] of items) {
    const my = y - fs * 0.33;
    if (kind === "value") {
      for (let i = 0; i < 5; i++) out.push(`<rect x="${n1(cx + i * fs * 0.24)}" y="${n1(y - fs * (0.3 + i * 0.13))}" width="${n1(fs * 0.17)}" height="${n1(fs * (0.3 + i * 0.13))}" fill="${pal.ramp[i]}"/>`);
      cx += fs * 1.5;
    } else {
      out.push(kind === "workout" ? `<circle cx="${n1(cx + fs * 0.25)}" cy="${n1(my)}" r="${n1(fs * 0.2)}" fill="${pal.workout}"/>` : m.layout === "calendar" ? `<circle cx="${n1(cx + fs * 0.25)}" cy="${n1(my)}" r="${n1(fs * 0.17)}" fill="none" stroke="${pal.none}" stroke-width="${n1(fs * 0.09)}"/>` : `<path d="M${n1(cx + fs * 0.25)} ${n1(my - fs * 0.17)}v${n1(fs * 0.34)}" stroke="${pal.none}" stroke-width="${n1(fs * 0.1)}" stroke-linecap="round"/>`);
      cx += fs * 0.75;
    }
    out.push(txt(cx, y, s, fs, pal.soft));
    cx += s.length * 0.5 * fs + fs * 0.9;
  }
  return out.join("");
}

const RULE = { total: "One source per day (the highest), so a phone and a watch are not added together.", sleep: "One source per night, overlaps merged; noon to noon, dated by the morning.", mean: "Daily mean of the source with the most readings that day." };

function drawHero(m, pal, cx, cy, size, width) {
  const s = fit(m.hero.value, size, width);
  return (
    txt(cx, cy + s * 0.18, m.hero.value, s, pal.ink, { anchor: "middle", weight: 600, spacing: -s * 0.015 }) +
    txt(cx, cy + s * 0.18 + size * 0.5, `${m.hero.unit}${m.hero.note}`, size * 0.31, pal.soft, { anchor: "middle" })
  );
}

function posterBody(m, pal) {
  const M = 120;
  const W = 1800 - 2 * M;
  const out = [];
  const hs = fit(m.heading, 112, W);
  out.push(txt(M - 4, 218, m.heading, hs, pal.ink, { weight: 600, spacing: -hs * 0.02 }));
  out.push(drawLegend(m, pal, M, 292, 32, W));
  if (m.layout === "rays") {
    const cy = 1156;
    out.push(drawRays(m, pal, 900, cy, 268, 740, 1));
    out.push(drawHero(m, pal, 900, cy, 104, 400));
  } else if (m.layout === "calendar") {
    out.push(drawCalendar(m, pal, M, 380, W, 1600, 3, 1));
  } else {
    out.push(drawRows(m, pal, M, 370, W, 1530, 1));
  }
  // Headline numbers. The rays poster has its total in the middle; the others lead with it here.
  const stats = m.layout === "rays" ? m.stats : [[`${m.how === "total" ? "Total" : m.how === "sleep" ? "Average night" : "Average day"}, ${m.spanText}`, m.hero.value, m.hero.unit, `on ${formatNumber(m.daysWithData)} of ${formatNumber(m.calendarDays)} ${m.dayWord}s`], ...m.stats].slice(0, 4);
  const top = 2060;
  out.push(`<path d="M${M} ${top}H${M + W}" stroke="${pal.line}" stroke-width="2"/>`);
  const cw = W / stats.length;
  stats.forEach(([label, value, unit, sub], i) => {
    const x = M + i * cw;
    out.push(txt(x, top + 52, label, 27, pal.soft));
    const room = cw - 30 - (unit ? unit.length * 16 + 12 : 0);
    const vs = fit(value, 64, room);
    out.push(`<text x="${n1(x)}" y="${top + 122}" font-size="${n1(vs)}" font-weight="600" fill="${pal.ink}">${escapeXml(value)}${unit ? `<tspan font-size="28" font-weight="400" dx="10" fill="${pal.soft}">${escapeXml(unit)}</tspan>` : ""}</text>`);
    out.push(txt(x, top + 162, sub, 25, pal.soft));
  });
  out.push(txt(M, 2304, `${RULE[m.how]}${m.clipped ? (m.layout === "calendar" ? " Largest circles capped." : " Longest marks shortened to fit.") : ""}`, 22, pal.soft));
  out.push(txt(1800 - M, 2304, CREDIT, 26, pal.ink, { anchor: "end", weight: 600 }));
  if (m.synthetic) out.push(txt(M, 2336, "Synthetic sample data, not a real person.", 22, pal.workout, { weight: 600 }));
  return out.join("");
}

function cardBody(m, pal) {
  const out = [];
  const L = 56;
  const wide = m.layout === "rows" ? 420 : 470;
  const hs = fit(m.heading, 52, wide);
  out.push(txt(L - 2, 104, m.heading, hs, pal.ink, { weight: 600, spacing: -hs * 0.02 }));
  const vs = fit(m.hero.value, 104, wide);
  out.push(txt(L - 3, 250, m.hero.value, vs, pal.ink, { weight: 600, spacing: -vs * 0.02 }));
  out.push(txt(L, 290, `${m.hero.unit}${m.hero.note}`, 25, pal.soft));
  const stats = m.stats.slice(0, 4);
  stats.forEach(([label, value, unit], i) => {
    const x = L + (i % 2) * (wide / 2);
    const y = 366 + Math.floor(i / 2) * 88;
    out.push(txt(x, y, label, 19, pal.soft));
    out.push(txt(x, y + 38, `${value}${unit ? ` ${unit}` : ""}`, fit(`${value}${unit ? ` ${unit}` : ""}`, 32, wide / 2 - 16), pal.ink, { weight: 600 }));
  });
  out.push(txt(L, 578, CREDIT, 20, pal.ink, { weight: 600 }));
  if (m.synthetic) out.push(txt(L + 180, 578, "Synthetic sample data", 18, pal.workout, { weight: 600 }));
  if (m.layout === "rays") out.push(drawRays(m, pal, 868, 315, 96, 262, 0.55));
  else if (m.layout === "calendar") out.push(drawCalendar(m, pal, 572, 50, 580, 536, 4, 0.55));
  else out.push(drawRows(m, pal, 512, 46, 636, 506, 0.6));
  return out.join("");
}

/**
 * The SVG document. opts: { palette?: keyof PALETTES, format?: "poster" | "card", pixelWidth?: number }
 * pixelWidth only sets the root's width and height, so a browser rasterizes it at that size.
 */
export function renderPosterSvg(model, opts = {}) {
  const pal = PALETTES[opts.palette] ?? PALETTES.night;
  const format = opts.format === "card" ? "card" : "poster";
  const [w, h] = POSTER_SIZE[format];
  const pw = opts.pixelWidth ?? w;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${pw}" height="${Math.round((pw * h) / w)}" role="img" aria-labelledby="t d" font-family="${FONT}" style="font-variant-numeric:tabular-nums">` +
    `<title id="t">${escapeXml(model.heading)}</title><desc id="d">${escapeXml(posterAltText(model))}</desc>` +
    `<rect width="${w}" height="${h}" fill="${pal.bg}"/>` +
    (format === "card" ? cardBody(model, pal) : posterBody(model, pal)) +
    `</svg>`
  );
}
