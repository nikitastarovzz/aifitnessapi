/**
 * The engine behind /one-heartbeat: one heartbeat followed through six
 * stations (beat → Bluetooth packet → phone health store → cloud API →
 * webhook → database row), and the ledger of which properties of the beat
 * each format keeps.
 *
 * Plain ESM, no DOM, no network. It imports only the two pure engines it
 * reuses (src/lib/hrMeasurement.mjs, src/lib/unifiedConvert.mjs) and holds
 * no fact of its own except SESSION_SOURCES, the sentences read on
 * 2026-11-30 and repeated in ops/sources/evidence/one-heartbeat.json.
 * Everything else comes in through `compileHeartbeatFacts(inputs)`, whose
 * inputs are the raw generated data modules. src/lib/heartbeatFacts.ts wires
 * them on the server; scripts/one-heartbeat.test.mjs loads the same modules
 * by relative path, so the test recomputes exactly what the page renders.
 *
 * The ledger rules (ops/ONE-HEARTBEAT-2026-11-30.md §2):
 *   - `gone` is only derived from a complete field list held in the data, and
 *     the cell's `derived` names the list and its fields.
 *   - Where no such list is held (Oura, Polar and WHOOP API responses), the
 *     state is `unread`, never `gone`.
 *   - A derivation whose evidence is missing throws, so a regenerated dataset
 *     that no longer supports a sentence fails the build instead of shipping it.
 */
import { decodeHrm, encodeHrm, toHex } from "./hrMeasurement.mjs";
import { convert, offsetString } from "./unifiedConvert.mjs";

/* ---------------------------------------------------------------------- *
 * Fixed vocabulary
 * ---------------------------------------------------------------------- */

export const PROPS = [
  { id: "interval", label: "Beat-to-beat interval" },
  { id: "rate", label: "Rate, beats per minute" },
  { id: "time", label: "Time of the reading" },
  { id: "offset", label: "UTC offset or time zone" },
  { id: "contact", label: "Sensor contact" },
  { id: "location", label: "Sensor location" },
];

export const STATES = [
  { id: "kept", label: "kept", meaning: "A required field of the format." },
  { id: "optional", label: "optional", meaning: "A field that may be absent or null." },
  { id: "elsewhere", label: "kept elsewhere", meaning: "Not in this type; the platform has another object for it." },
  { id: "reduced", label: "coarser step", meaning: "Present, at a coarser step than one reading." },
  { id: "gone", label: "not carried", meaning: "The format's full field list has no such field." },
  { id: "unread", label: "not read here", meaning: "This site has not read the format's full field list." },
];

export const STATIONS = [
  { id: "beat", n: 1, title: "The beat", formats: [] },
  { id: "radio", n: 2, title: "Radio: a Bluetooth packet", formats: ["gatt"] },
  { id: "phone", n: 3, title: "Phone: the health store", formats: ["healthkit", "health-connect"] },
  { id: "cloud", n: 4, title: "Cloud: an API response", formats: ["google-health-api", "oura", "polar", "whoop"] },
  { id: "webhook", n: 5, title: "Webhook: a notification", formats: ["polar-webhook"] },
  { id: "database", n: 6, title: "Your database: one row", formats: ["unified"] },
];

export const FORMAT_IDS = [
  "gatt",
  "healthkit",
  "health-connect",
  "google-health-api",
  "oura",
  "polar",
  "whoop",
  "polar-webhook",
  "unified",
];

/** The formats whose full field list this site has not read: the only ones allowed `unread` cells. */
export const UNREAD_FORMATS = ["oura", "polar", "whoop"];

/** Every internal path the page's copy may link to. */
export const SITE_LINKS = {
  heartRateLab: "/tools/heart-rate-lab",
  hrm: "/bluetooth-fitness/heart-rate-measurement",
  healthkitHeartRate: "/healthkit-identifiers/heart-rate",
  hcHeartRate: "/health-connect/heart-rate-record",
  hcHrv: "/health-connect/heart-rate-variability-rmssd-record",
  googleHeartRate: "/google-health-api/heart-rate",
  coverage: "/tools/api-coverage-matrix",
  webhooks: "/webhooks",
  converter: "/tools/schema-converter",
  schema: "/schema",
  hrv: "/learn/what-is-hrv",
  heartRateApi: "/data/heart-rate-api",
  hrvApi: "/data/hrv-api",
  verifier: "/tools/webhook-verifier",
  oura: "/integrate/oura-api",
  polar: "/integrate/polar-api",
  whoop: "/integrate/whoop-api",
};

/** The fixed beat the server renders, so the HTML is deterministic. */
export const SYNTHETIC = { bpm: 72, rrMs: 833, instant: "2026-11-30T09:00:00Z", utcOffset: "+00:00", utcOffsetMin: 0 };

/**
 * Sentences read on 2026-11-30 from developer.apple.com and
 * developer.android.com, each checked against a fresh fetch (tags stripped,
 * whitespace collapsed) and repeated in ops/sources/evidence/one-heartbeat.json,
 * which source-quotes.yml re-reads. The property lists are each page's
 * "Public properties" table, complete.
 */
export const SESSION_SOURCES = {
  readOn: "2026-11-30",
  heartbeatSeries: {
    name: "HKHeartbeatSeriesSample",
    label: "Apple Developer, HKHeartbeatSeriesSample",
    url: "https://developer.apple.com/tutorials/data/documentation/healthkit/hkheartbeatseriessample.json",
    docUrl: "https://developer.apple.com/documentation/healthkit/hkheartbeatseriessample",
    abstract: "A sample that represents a series of heartbeats.",
    /** The plain run of "Use a HKHeartbeatSeriesQuery to access the underlying heartbeat data." (the symbol is a link). */
    query: "to access the underlying heartbeat data.",
    introducedQuote: '"introducedAt":"13.0","name":"iOS"',
    introducedIn: "iOS 13.0",
  },
  /**
   * Apple's docs JSON for the classes a heart-rate sample is made of. Each
   * `properties` list is every `var` symbol in the page's topicSections (the
   * instance properties), read 2026-11-30; `source` is deprecated and listed so.
   */
  hkClasses: [
    {
      /** Since iOS 13 HKQuantitySample is abstract; a discrete type's samples are this concrete subclass. */
      name: "HKDiscreteQuantitySample",
      label: "Apple Developer, HKDiscreteQuantitySample",
      url: "https://developer.apple.com/tutorials/data/documentation/healthkit/hkdiscretequantitysample.json",
      abstract: "A sample that represents a discrete quantity.",
      properties: ["averageQuantity", "maximumQuantity", "minimumQuantity", "mostRecentQuantity", "mostRecentQuantityDateInterval"],
    },
    {
      name: "HKQuantitySample",
      label: "Apple Developer, HKQuantitySample",
      url: "https://developer.apple.com/tutorials/data/documentation/healthkit/hkquantitysample.json",
      abstract: "A sample that represents a quantity, including the value and the units.",
      properties: ["quantity", "count", "quantityType"],
      /** Plain runs (the class names between them are links). */
      oneOrMore: "A quantity sample contains one or more",
      eachQuantity: "Each quantity represents a single piece of data with a single numeric value and the value’s associated units.",
      abstractSince: "In iOS 13 and later and watchOS 6 and later,",
      abstractSuperclass: "is an abstract superclass for the",
    },
    {
      name: "HKSample",
      label: "Apple Developer, HKSample",
      url: "https://developer.apple.com/tutorials/data/documentation/healthkit/hksample.json",
      abstract: "A HealthKit sample represents a piece of data associated with a start and end time.",
      properties: ["startDate", "endDate", "hasUndeterminedDuration", "sampleType"],
      sameTimes: "If the sample represents data at a particular instant, the start and end times can be the same.",
    },
    {
      name: "HKObject",
      label: "Apple Developer, HKObject",
      url: "https://developer.apple.com/tutorials/data/documentation/healthkit/hkobject.json",
      abstract: "A piece of data that can be stored inside the HealthKit store.",
      properties: ["uuid", "metadata", "device", "sourceRevision", "source (deprecated)"],
    },
  ],
  /** HKObject.device is an HKDevice; its instance properties, read the same way. */
  hkDevice: {
    name: "HKDevice",
    label: "Apple Developer, HKDevice",
    url: "https://developer.apple.com/tutorials/data/documentation/healthkit/hkdevice.json",
    abstract: "A device that generates data for HealthKit.",
    properties: ["udiDeviceIdentifier", "firmwareVersion", "hardwareVersion", "localIdentifier", "manufacturer", "model", "name", "softwareVersion"],
  },
  /** The heart-rate type's own docs JSON (its discussion). */
  heartRateType: {
    label: "Apple Developer, HKQuantityTypeIdentifier.heartRate",
    url: "https://developer.apple.com/tutorials/data/documentation/healthkit/hkquantitytypeidentifier/heartrate.json",
    docUrl: "https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/heartrate",
    /** As the decoded JSON reads; the raw JSON escapes the slash ("and\/or"), which is the form the evidence file quotes. */
    condensed: "Sample data may be condensed and/or coalesced by HealthKit.",
    condensedRaw: "Sample data may be condensed and\\/or coalesced by HealthKit.",
  },
  /**
   * Google Health API discovery document v4 (revision 20261120), read
   * 2026-11-30: the envelope a heart-rate value travels in. Each `properties`
   * list is the schema's complete `properties` keys. DataPoint has one
   * property per data type besides these (`dataTypeProperties` of them,
   * heartRate among them).
   */
  google: {
    url: "https://health.googleapis.com/$discovery/rest?version=v4",
    label: "Google Health API discovery document (v4)",
    revision: "20261120",
    dataPoint: { name: "DataPoint", description: "A computed or recorded metric.", properties: ["name", "dataSource", "food", "foodMeasurementUnit"], dataTypeProperties: 40 },
    dataSource: { name: "DataSource", description: "Data Source definition to track the origin of data.", properties: ["device", "recordingMethod", "platform", "application"] },
    device: { name: "Device", description: "Captures metadata about the device that recorded the measurement.", properties: ["manufacturer", "displayName", "formFactor"], formFactor: "Optional. Captures the form factor of the device." },
    application: { name: "Application", description: "Optional metadata for the application that provided this data.", properties: ["googleWebClientId", "packageName", "webClientId"] },
  },
  hcSample: {
    name: "HeartRateRecord.Sample",
    label: "Android Developers, HeartRateRecord.Sample",
    url: "https://developer.android.com/reference/kotlin/androidx/health/connect/client/records/HeartRateRecord.Sample?hl=en",
    properties: ["beatsPerMinute", "time"],
    time: "The point in time when the measurement was taken.",
    beatsPerMinute: "Heart beats per minute. Validation range: 1-300.",
  },
  hcMetadata: {
    name: "Metadata",
    label: "Android Developers, Metadata",
    url: "https://developer.android.com/reference/kotlin/androidx/health/connect/client/records/metadata/Metadata?hl=en",
    properties: ["clientRecordId", "clientRecordVersion", "dataOrigin", "device", "id", "lastModifiedTime", "recordingMethod"],
    summary: "Set of shared metadata fields for Record",
    device: "Optional client supplied device information associated with the data.",
    recordingMethod: "Client supplied data recording method to help to understand how the data was recorded.",
  },
  hcDevice: {
    name: "Device",
    label: "Android Developers, Device",
    url: "https://developer.android.com/reference/kotlin/androidx/health/connect/client/records/metadata/Device?hl=en",
    properties: ["manufacturer", "model", "type"],
    type: "a client supplied type of the device",
  },
};

/* ---------------------------------------------------------------------- *
 * The beat
 * ---------------------------------------------------------------------- */

export const BPM_MIN = 30;
export const BPM_MAX = 240;

/** bpm (any finite number) → { bpm, rrMs }: bpm rounded to an integer and clamped to 30–240, rrMs = round(60000 / bpm). */
export function beatFromBpm(bpm) {
  if (bpm === null || bpm === undefined || (typeof bpm === "string" && bpm.trim() === "")) throw new TypeError(`beatFromBpm: ${JSON.stringify(bpm)} is not a number`);
  const n = Number(bpm);
  if (!Number.isFinite(n)) throw new TypeError(`beatFromBpm: ${bpm} is not a number`);
  const b = Math.min(BPM_MAX, Math.max(BPM_MIN, Math.round(n)));
  return { bpm: b, rrMs: Math.round(60000 / b) };
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * Tap tempo. `timestampsMs` are tap times in order. A gap outside 250–2000 ms
 * is discarded and starts a new run at that tap. Needs 4 taps (3 gaps) in the
 * current run; the rate comes from the median of its last 8 gaps. `steady` is
 * true when (max − min) / median of those gaps is under 0.25.
 */
export function tapTempo(timestampsMs) {
  let run = [];
  let taps = 0;
  for (let i = 0; i < timestampsMs.length; i++) {
    if (i === 0) {
      taps = 1;
      continue;
    }
    const g = timestampsMs[i] - timestampsMs[i - 1];
    if (!(g >= 250 && g <= 2000)) {
      run = [];
      taps = 1;
      continue;
    }
    run.push(g);
    taps++;
  }
  if (run.length < 3) return null;
  const last = run.slice(-8);
  const med = median(last);
  const beat = beatFromBpm(60000 / med);
  const spread = (Math.max(...last) - Math.min(...last)) / med;
  return { bpm: beat.bpm, rrMs: beat.rrMs, taps, steady: spread < 0.25 };
}

/** Centered moving average of `x` over `w` samples (edges use the samples available). */
function movingAverage(x, w) {
  const n = x.length;
  const h = Math.max(0, Math.floor(w / 2));
  const pre = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + x[i];
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - h);
    const b = Math.min(n, i + h + 1);
    out[i] = (pre[b] - pre[a]) / (b - a);
  }
  return out;
}

/** A second-order Butterworth-style biquad (RBJ cookbook), run forward then backward (zero phase). */
function biquad(x, fs, f0, kind) {
  const w = (2 * Math.PI * f0) / fs;
  const cw = Math.cos(w);
  const alpha = Math.sin(w) / (2 * Math.SQRT1_2);
  let b0, b1, b2;
  if (kind === "low") {
    b0 = (1 - cw) / 2;
    b1 = 1 - cw;
    b2 = (1 - cw) / 2;
  } else {
    b0 = (1 + cw) / 2;
    b1 = -(1 + cw);
    b2 = (1 + cw) / 2;
  }
  const a0 = 1 + alpha;
  const a1 = -2 * cw;
  const a2 = 1 - alpha;
  const pass = (inp) => {
    const out = new Float64Array(inp.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < inp.length; i++) {
      const y = (b0 * inp[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
      x2 = x1;
      x1 = inp[i];
      y2 = y1;
      y1 = y;
      out[i] = y;
    }
    return out;
  };
  return pass(pass(x).reverse()).reverse();
}

/**
 * Camera pulse estimate (experimental; never a measurement). `samples` are
 * mean-brightness numbers, one per frame, at `sampleRateHz`. Detrends with a
 * 1 s moving average, band-limits to 0.7–3.5 Hz (42–210 bpm), and finds the
 * dominant period by normalized autocorrelation, refined by parabolic
 * interpolation of the peak. `confidence` (0..1) is the geometric mean of that
 * normalized autocorrelation peak and the correlations at two, three and four
 * periods (those that leave 2 s of overlap), so a single chance peak in
 * band-limited noise does not read as a pulse.
 * Null with under 6 s of samples, a flat signal, or no peak in the band.
 */
export function estimatePulse(samples, sampleRateHz) {
  const fs = Number(sampleRateHz);
  if (!(fs > 0) || !samples || samples.length < 6 * fs) return null;
  const raw = Float64Array.from(samples, Number);
  if (raw.some((v) => !Number.isFinite(v))) return null;
  let mean = 0;
  for (const v of raw) mean += v;
  mean /= raw.length;
  let varSum = 0;
  for (const v of raw) varSum += (v - mean) ** 2;
  if (varSum === 0) return null;

  const trend = movingAverage(raw, Math.round(fs));
  let x = raw.map((v, i) => v - trend[i]);
  x = biquad(x, fs, 0.7, "high");
  if (3.5 < fs / 2) x = biquad(x, fs, 3.5, "low");
  // Drop the edges, where the moving average and the filters have not settled.
  const edge = Math.min(Math.round(fs / 2), Math.floor(x.length / 8));
  x = x.slice(edge, x.length - edge);
  const n = x.length;
  let m = 0;
  for (const v of x) m += v;
  m /= n;
  for (let i = 0; i < n; i++) x[i] -= m;
  let energy = 0;
  for (const v of x) energy += v * v;
  if (!(energy > 0)) return null;

  const minLag = Math.max(1, Math.floor(fs / 3.5));
  const maxLag = Math.min(n - 2, Math.ceil(fs / 0.7));
  if (maxLag <= minLag + 1) return null;
  // Normalized by the whole signal's energy (the biased estimate), so a short
  // overlap at a long lag cannot look like a strong period.
  const r = new Float64Array(maxLag + 2);
  for (let k = minLag - 1; k <= maxLag + 1; k++) {
    let s = 0;
    for (let i = 0; i + k < n; i++) s += x[i] * x[i + k];
    r[k] = s / energy;
  }
  // The first strong peak, not the global maximum: at low frame rates the
  // autocorrelation at twice the period can edge out the true one, which would
  // read a half rate. Take the smallest in-band lag whose peak is at least 0.85
  // of the highest in-band peak.
  const peaks = [];
  for (let k = minLag; k <= maxLag; k++) if (r[k] > r[k - 1] && r[k] >= r[k + 1] && r[k] > 0) peaks.push(k);
  if (!peaks.length) return null;
  const top = Math.max(...peaks.map((k) => r[k]));
  const best = peaks.find((k) => r[k] >= 0.85 * top);
  const y0 = r[best - 1];
  const y1 = r[best];
  const y2 = r[best + 1];
  const den = y0 - 2 * y1 + y2;
  const shift = den === 0 ? 0 : Math.max(-0.5, Math.min(0.5, (0.5 * (y0 - y2)) / den));
  const lag = best + shift;
  const bpm = (60 * fs) / lag;
  if (bpm < 42 || bpm > 210) return null;
  // A pulse repeats: confirm the peak at each later period that leaves at
  // least 2 s of overlap (Pearson correlation at 2, 3 and 4 times the lag).
  // Band-limited noise almost always has one local peak in the band, but not a
  // run of them where the first predicts.
  const pearson = (k) => {
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i + k < n; i++) {
      sxy += x[i] * x[i + k];
      sxx += x[i] * x[i];
      syy += x[i + k] * x[i + k];
    }
    return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
  };
  const terms = [Math.max(0, y1)];
  for (let m = 2; m <= 4; m++) {
    const k = Math.round(m * lag);
    if (k >= n - 2 * Math.round(fs)) break;
    terms.push(Math.max(0, pearson(k)));
  }
  const confidence = Math.pow(terms.reduce((a, b) => a * b, 1), 1 / terms.length);
  return { bpm: Math.round(bpm * 10) / 10, confidence: Math.max(0, Math.min(1, confidence)) };
}

/* ---------------------------------------------------------------------- *
 * Station 2: the Bluetooth packet
 * ---------------------------------------------------------------------- */

/**
 * True when a camera delivers frames fast enough for estimatePulse: the median
 * interval between frame timestamps is at most 70 ms (about 14 fps). False with
 * fewer than two frames.
 */
export function frameRateOk(timestampsMs) {
  if (!timestampsMs || timestampsMs.length < 2) return false;
  const gaps = [];
  for (let i = 1; i < timestampsMs.length; i++) gaps.push(timestampsMs[i] - timestampsMs[i - 1]);
  return median(gaps) <= 70;
}

/** RR-interval units of 1/1024 s → whole ms, rounded as the page's legend shows it. */
export function rrMsFromUnits(units) {
  return Math.round((units * 1000) / 1024);
}

/** ms → RR-interval units of 1/1024 s (rounded). */
export function rrTo1024(rrMs) {
  return Math.round((rrMs * 1024) / 1000);
}

/** RR-interval units of 1/1024 s → ms (exact). */
export function rrFrom1024(units) {
  return (units * 1000) / 1024;
}

/** decodeHrm's byte spans, named and with their bytes as hex, for coloring any 0x2A37 value. */
export function spansForBytes(layout, bytes) {
  const d = decodeHrm(bytes, layout);
  const arr = Array.from(d.length ? (bytes instanceof Uint8Array ? bytes : Uint8Array.from(bytes)) : []);
  return d.spans.map((s) => ({ name: s.label, kind: s.kind, start: s.start, end: s.end, text: toHex(arr.slice(s.start, s.end)) }));
}

/**
 * The 0x2A37 value for `beat`: heart rate (uint16 above 255), sensor contact
 * detected and one RR-interval, built by encodeHrm from the SIG's structure
 * and decoded again by decodeHrm. Throws if the round trip disagrees.
 */
export function renderGatt(layout, beat) {
  const rr = layout.fields.find((f) => f.kind === "rr");
  if (!rr?.scale || rr.scale.divisor !== 1024) throw new Error("renderGatt: the RR-interval scale is no longer 1/1024 s");
  const rrUnits = rrTo1024(beat.rrMs);
  const hr16 = beat.bpm > 255;
  const u8 = encodeHrm(layout, { heartRate: beat.bpm, hr16, contact: "detected", rr: [rrUnits] });
  const decoded = decodeHrm(u8, layout);
  if (decoded.errors.length) throw new Error(`renderGatt: ${decoded.errors.join(" ")}`);
  if (decoded.heartRate !== beat.bpm) throw new Error(`renderGatt: decoded ${decoded.heartRate}, encoded ${beat.bpm}`);
  if (decoded.rr.length !== 1 || decoded.rr[0] !== rrUnits) throw new Error("renderGatt: the RR-interval did not round-trip");
  if (decoded.sensorContact !== "detected") throw new Error("renderGatt: sensor contact did not round-trip");
  return {
    bytes: Array.from(u8),
    hex: toHex(u8),
    spans: spansForBytes(layout, u8),
    decoded,
    rrUnits,
    rrBackMs: rrFrom1024(rrUnits),
  };
}

/* ---------------------------------------------------------------------- *
 * Stations 3, 4 and 6: the JSON renderings
 * ---------------------------------------------------------------------- */

const isoMs = (ms) => new Date(ms).toISOString().replace(".000Z", "Z");

/**
 * HealthKit has no wire format: this is /tools/sample-data's encoding of a
 * heart-rate sample ({ type, startDate, endDate, value, unitFamily, valueUnit }),
 * startDate equal to endDate for a reading at one instant.
 */
export function renderHealthKit(beat, facts) {
  const hk = facts.healthkit;
  const at = isoMs(beat.instantMs);
  const obj = { type: hk.objc, startDate: at, endDate: at, value: beat.bpm, unitFamily: hk.unitFamily, valueUnit: hk.valueUnit };
  return { text: JSON.stringify(obj, null, 2), json: obj };
}

/**
 * Health Connect has no wire format: this is the JSON encoding of the Kotlin
 * classes that /tools/sample-data and /tools/schema-converter read, keyed by
 * class name. One record holding one Sample; the record spans the beat
 * (startTime at the reading, endTime one interval later). Metadata is left
 * out, as sample-data leaves it out.
 */
export function renderHealthConnect(beat, facts) {
  const hc = facts.healthConnect;
  const off = offsetString(beat.utcOffsetMin);
  const rec = {
    startTime: isoMs(beat.instantMs),
    startZoneOffset: off,
    endTime: isoMs(beat.instantMs + beat.rrMs),
    endZoneOffset: off,
    samples: [{ time: isoMs(beat.instantMs), beatsPerMinute: beat.bpm }],
  };
  const obj = { [hc.className]: [rec] };
  return { text: JSON.stringify(obj, null, 2), json: obj };
}

/**
 * A Google Health API heart-rate data point, shaped as /tools/sample-data's
 * encodeGoogle writes one: sampleTime { physicalTime, utcOffset as a
 * google-duration in seconds }, beatsPerMinute as an int64 string.
 */
export function renderGoogleHealth(beat, facts) {
  const g = facts.googleHealth;
  const obj = {
    [g.dataPointProperty]: {
      sampleTime: { physicalTime: isoMs(beat.instantMs), utcOffset: `${Math.round(beat.utcOffsetMin) * 60}s` },
      beatsPerMinute: String(Math.round(beat.bpm)),
    },
  };
  return { text: JSON.stringify(obj, null, 2), json: obj };
}

/** The unified-schema row, produced by running the schema converter on the Google data point text. */
export function renderUnified(googleText, spec) {
  const out = convert(googleText, spec, { format: "google-health-api" });
  if (out.errors.length) throw new Error(`renderUnified: ${out.errors.join("; ")}`);
  if (out.results.length !== 1) throw new Error(`renderUnified: expected one record, got ${out.results.length}`);
  const record = out.results[0].record;
  return { text: JSON.stringify(record, null, 2), record, steps: out.results[0].steps };
}

/* ---------------------------------------------------------------------- *
 * Small helpers the page shows
 * ---------------------------------------------------------------------- */

/** How many beats one value stands for: round(bpm × seconds ÷ 60). */
export function beatsPerValue(bpm, seconds) {
  return Math.round((bpm * seconds) / 60);
}

/** Count a format's ledger cells by state. */
export function survival(cells) {
  const out = { kept: 0, optional: 0, elsewhere: 0, reduced: 0, gone: 0, unread: 0 };
  for (const c of cells) {
    if (!(c.state in out)) throw new Error(`survival: unknown state ${c.state}`);
    out[c.state]++;
  }
  return out;
}

/** A short plain string for the clipboard. `source` is the kind of source (synthetic, tap, strap, camera), never a device name. */
export function shareText({ bpm, hex, source, kept, optional, total, url }) {
  const more = optional ? `, and ${optional} more ${optional === 1 ? "is" : "are"} optional` : "";
  return `One heartbeat at ${bpm} bpm (${source}) went on the air as ${hex}. By the time it was a database row, ${kept} of its ${total} properties were kept${more}. ${url}`;
}

/* ---------------------------------------------------------------------- *
 * Compiling the facts
 * ---------------------------------------------------------------------- */

function need(v, what) {
  if (v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0)) throw new Error(`one-heartbeat facts: missing ${what}`);
  return v;
}

const firstSentence = (s) => String(s).split(/(?<=\.)\s+/)[0];
const list = (xs) => (xs.length <= 1 ? xs.join("") : xs.length === 2 ? `${xs[0]} and ${xs[1]}` : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/** "5-minute increments" → 300; "1 second" → 1; anything without a stated step → null. */
export function resolutionSeconds(text) {
  const m = /(\d+)[\s-]*(second|minute|hour)s?\b/i.exec(String(text ?? ""));
  if (!m) return null;
  return Number(m[1]) * { second: 1, minute: 60, hour: 3600 }[m[2].toLowerCase()];
}

const ev = (quote, url, label, readOn) => ({ quote: need(quote, `quote for ${label}`), url: need(url, `url for ${label}`), label, readOn: need(readOn, `read date for ${label}`) });

function cell(prop, state, note, evidence, derived) {
  const c = { prop, state, note, evidence };
  if (derived) c.derived = derived;
  return c;
}

const NAME = {
  time: /time|date|timestamp|instant|clock/i,
  offset: /offset|zone|\btz\b/i,
  rate: /heart|bpm|beats|rate/i,
  interval: /interval|^rr|\brr\b|ibi|beat(?!sPerMinute)/i,
  contact: /contact/i,
  location: /location|placement/i,
};
const hits = (names, re) => names.filter((n) => re.test(n));

function compileGatt({ hrm, bsl, source, fetchedOn, compileLayout, compileBsl }) {
  need(hrm, "Bluetooth 0x2A37 characteristic");
  need(bsl, "Bluetooth 0x2A38 characteristic");
  const layout = compileLayout(hrm);
  const bslLayout = compileBsl(bsl);
  const fileUrl = `${need(source?.repository, "SIG repository")}/src/${need(source.commit, "SIG commit")}/${layout.file}`;
  const bslFileUrl = `${source.repository}/src/${source.commit}/${bsl.gss.file}`;
  const short = (file) => file.split("/").pop().replace(/^org\.bluetooth\.characteristic\./, "");
  const label = `Bluetooth SIG, ${short(layout.file)}`;
  const readOn = need(fetchedOn, "BT_GATT_FETCHED_ON");
  const fieldNames = hrm.gss.structure.map((f) => f.name);
  const rr = need(layout.fields.find((f) => f.kind === "rr"), "RR-interval field");
  if (!rr.scale || rr.scale.divisor !== 1024 || !/1\/1024 second/.test(rr.scale.evidence)) throw new Error("one-heartbeat facts: the SIG's RR-interval unit is no longer 1/1024 second");
  const rrDef = hrm.gss.definitions.find((d) => d.name.toLowerCase() === rr.name.toLowerCase());
  const rrMeaning = need(rrDef?.description?.split(/(?<=\.)\s+/).find((s) => /time between two R-Wave detections/.test(s)), "RR-Interval meaning sentence");
  const hr = layout.fields.filter((f) => f.kind === "hr");
  if (hr.length !== 2 || hr[0].presence.bit !== hr[1].presence.bit || hr[0].presence.value === hr[1].presence.value) {
    throw new Error("one-heartbeat facts: expected the two heart-rate fields to be selected by one Flags bit, so one is always present");
  }
  const sup = layout.contactSupportedBit;
  const det = layout.contactDetectedBit;
  if (sup == null || det == null) throw new Error("one-heartbeat facts: the sensor contact bits are gone from the Flags definition");
  const bitText = (b) => layout.bits.find((x) => x.bits.length === 1 && x.bits[0] === b).description;
  const bslSentence = need(firstSentence(bsl.gss.description), "Body Sensor Location description");
  if (hits(fieldNames, NAME.time).length || hits(fieldNames, NAME.offset).length) throw new Error("one-heartbeat facts: 0x2A37 now has a time-like field; review the ledger");
  if (hits(fieldNames, NAME.location).length) throw new Error("one-heartbeat facts: 0x2A37 now has a location field; review the ledger");
  const listText = `The structure's fields are ${list(fieldNames)}`;
  const e = (q) => ev(q, fileUrl, label, readOn);
  const what = need(firstSentence(hrm.gss.description), "Heart Rate Measurement description");
  const ledger = [
    cell("interval", "optional", `The RR-interval field is present only when bit ${rr.presence.bit} of Flags is set, in units of ${rr.scale.label}.`, [e(rr.presence.evidence), e(rr.scale.evidence)]),
    cell("rate", "kept", `Bit ${hr[0].presence.bit} of Flags picks a uint8 or a uint16 heart-rate field, so one of them is always there.`, [e(hr[0].presence.evidence), e(hr[0].unit.evidence)]),
    cell("time", "gone", "No field in the packet holds a time; the receiver adds one.", [e(what)], `${listText}; none is a time.`),
    cell("offset", "gone", "No field in the packet holds a time, a UTC offset or a time zone.", [e(what)], `${listText}; none is a time, a UTC offset or a time zone.`),
    cell("contact", "optional", `Flags bit ${sup} says whether contact is supported and bit ${det} whether it is detected.`, [e(bitText(sup)), e(bitText(det))]),
    cell("location", "elsewhere", `Where the sensor sits is a separate characteristic, ${bslLayout.name} (${bslLayout.uuid}).`, [ev(bslSentence, bslFileUrl, `Bluetooth SIG, ${short(bsl.gss.file)}`, readOn)], `${listText}; none is a location.`),
  ];
  return {
    format: {
      id: "gatt",
      station: "radio",
      name: `Heart Rate Measurement (${layout.uuid})`,
      vendor: "Bluetooth SIG",
      href: SITE_LINKS.hrm,
      source: { label, url: fileUrl, readOn },
      ledger,
    },
    gatt: {
      layout,
      uuid: layout.uuid,
      name: layout.name,
      /** The SIG's first sentence for the characteristic. */
      description: what,
      bsl: { uuid: bslLayout.uuid, name: bslLayout.name, sentence: bslSentence, url: bslFileUrl },
      fieldNames,
      rrBit: rr.presence.bit,
      rrPresenceEvidence: rr.presence.evidence,
      rrScale: { divisor: rr.scale.divisor, label: rr.scale.label, evidence: rr.scale.evidence },
      rrMeaning,
      contactSupportedBit: sup,
      contactDetectedBit: det,
      file: layout.file,
      fileUrl,
      commit: source.commit,
      readOn,
    },
  };
}

function compileHealthKit({ identifiers, fetchedOn, metadataKeys, metadataFetchedOn, unifiedHr, unifiedReadOn, rateUnits }) {
  const id = need(identifiers?.find((x) => x.objc === "HKQuantityTypeIdentifierHeartRate"), "HKQuantityTypeIdentifierHeartRate");
  const readOn = need(fetchedOn, "HK_FETCHED_ON");
  const mdOn = need(metadataFetchedOn, "HK_METADATA_KEYS_FETCHED_ON");
  if (!id.aggregation || !id.unitFamily) throw new Error("one-heartbeat facts: Apple's heart-rate aggregation or unit family is no longer stated");
  if (id.aggregation !== "discrete" || id.unitFamily !== "count/time") throw new Error("one-heartbeat facts: heart rate is no longer a discrete count/time quantity");
  const loc = need(metadataKeys?.find((k) => k.objcName === "HKMetadataKeyHeartRateSensorLocation"), "HKMetadataKeyHeartRateSensorLocation");
  const tz = need(metadataKeys.find((k) => k.objcName === "HKMetadataKeyTimeZone"), "HKMetadataKeyTimeZone");
  if (tz.valueType !== "NSString") throw new Error("one-heartbeat facts: HKMetadataKeyTimeZone is no longer a string key");
  const hkUnified = need(unifiedHr?.platforms?.healthkit?.fields, "unified healthkit fields");
  const t = hkUnified.time;
  if (t?.status !== "mapped" || !t.evidence) throw new Error("one-heartbeat facts: the unified schema no longer maps HealthKit's time");
  const o = hkUnified.utcOffset;
  if (o?.status !== "not-mapped" || !/no UTC offset field/.test(o.reason ?? "") || !/zone name/.test(o.reason ?? "")) throw new Error("one-heartbeat facts: the unified schema's HealthKit utcOffset reason changed; review the ledger");
  const contactKeys = metadataKeys.filter((k) => NAME.contact.test(`${k.objcName} ${k.swiftName} ${k.abstract ?? ""} ${k.discussion ?? ""}`));
  if (contactKeys.length) throw new Error(`one-heartbeat facts: a HealthKit metadata key now mentions contact (${contactKeys.map((k) => k.objcName).join(", ")}); review the ledger`);
  if (!Object.prototype.hasOwnProperty.call(rateUnits ?? {}, "count/min")) throw new Error("one-heartbeat facts: the converter no longer reads count/min");
  const S = SESSION_SOURCES.heartbeatSeries;
  const typeLabel = "Apple Developer, HKQuantityTypeIdentifier.heartRate";
  const sOn = SESSION_SOURCES.readOn;
  const classes = SESSION_SOURCES.hkClasses;
  const D = SESSION_SOURCES.hkDevice;
  const classProps = [...classes.flatMap((c) => c.properties), ...D.properties];
  if (hits(classProps, NAME.contact).length || hits(classProps, NAME.offset).length) throw new Error("one-heartbeat facts: a HealthKit class property now names contact or an offset; review the ledger");
  const QS = need(classes.find((c) => c.name === "HKQuantitySample"), "HKQuantitySample session source");
  const SM = need(classes.find((c) => c.name === "HKSample"), "HKSample session source");
  const HR = SESSION_SOURCES.heartRateType;
  // Quote a clean literal run of Apple's aggregation sentence: its "(described in …)" links are dropped in the data.
  const unitRun = "These samples use count/time units";
  if (!String(id.aggregationEvidence).includes(unitRun)) throw new Error("one-heartbeat facts: Apple's heart-rate sentence no longer says \"These samples use count/time units\"");
  const classText = `${list(classes.map((c) => c.name))} define ${classes.map((c) => `${c.name}: ${list(c.properties)}`).join("; ")} (since iOS 13 a discrete type's samples are HKDiscreteQuantitySample, a subclass of the abstract HKQuantitySample); HKObject.device is an HKDevice with ${list(D.properties)}`;
  const classEv = classes.map((c) => ev(c.abstract, c.url, c.label, sOn));
  const ledger = [
    cell("interval", "elsewhere", `The gap between beats is not part of this type; Apple keeps beats in ${S.name}.`, [
      ev(S.abstract, S.url, S.label, SESSION_SOURCES.readOn),
      ev(S.query, S.url, S.label, SESSION_SOURCES.readOn),
    ]),
    cell("rate", "kept", "A quantity sample contains one or more quantities in a count/time unit, and Apple says HealthKit may condense or coalesce heart-rate sample data.", [
      ev(id.abstract, id.docUrl, typeLabel, readOn),
      ev(unitRun, id.docUrl, typeLabel, readOn),
      ev(QS.oneOrMore, QS.url, QS.label, sOn),
      ev(HR.condensed, HR.url, HR.label, sOn),
    ]),
    cell("time", "kept", "A sample has a start date and an end date, which Apple says can be the same for data at one instant.", [
      ev(t.evidence.quote, t.evidence.url, "Apple Developer, HKSample.startDate", unifiedReadOn),
      ev(SM.sameTimes, SM.url, SM.label, sOn),
    ]),
    cell(
      "offset",
      "optional",
      "No property is a UTC offset; the optional HKMetadataKeyTimeZone metadata can hold a time-zone name.",
      [ev(tz.abstract, tz.docUrl, "Apple Developer, HKMetadataKeyTimeZone", mdOn), ev(tz.valueTypeEvidence, tz.docUrl, "Apple Developer, HKMetadataKeyTimeZone", mdOn), ...classEv],
      `${classText}; none is a UTC offset. The one time-zone item is the metadata key ${tz.objcName}, which holds a zone name.`,
    ),
    cell(
      "contact",
      "gone",
      "No property of the sample and none of Apple's metadata keys records sensor contact.",
      [...classEv, ev(QS.abstractSuperclass, QS.url, QS.label, sOn), ev(D.abstract, D.url, D.label, sOn)],
      `${classText}; none is a sensor contact, and none of the ${metadataKeys.length} metadata keys (${list(metadataKeys.map((k) => k.objcName))}) names one in its name, abstract or discussion.`,
    ),
    cell("location", "optional", "Sensor location is optional metadata, HKMetadataKeyHeartRateSensorLocation.", [
      ev(loc.abstract, loc.docUrl, "Apple Developer, HKMetadataKeyHeartRateSensorLocation", mdOn),
      ev(loc.discussion, loc.docUrl, "Apple Developer, HKMetadataKeyHeartRateSensorLocation", mdOn),
    ]),
  ];
  return {
    format: {
      id: "healthkit",
      station: "phone",
      name: "HealthKit heart-rate sample",
      vendor: "Apple",
      href: SITE_LINKS.healthkitHeartRate,
      source: { label: typeLabel, url: id.docUrl, readOn },
      ledger,
    },
    healthkit: {
      objc: id.objc,
      case: id.case,
      abstract: id.abstract,
      aggregation: id.aggregation,
      aggregationEvidence: id.aggregationEvidence,
      unitFamily: id.unitFamily,
      valueUnit: "count/min",
      docUrl: id.docUrl,
      readOn,
      metadataKeyCount: metadataKeys.length,
      metadataReadOn: mdOn,
      sensorLocationKey: { name: loc.objcName, abstract: loc.abstract, discussion: loc.discussion, url: loc.docUrl },
      timeZoneKey: { name: tz.objcName, abstract: tz.abstract, valueTypeEvidence: tz.valueTypeEvidence, url: tz.docUrl },
      startDate: { quote: t.evidence.quote, url: t.evidence.url },
      utcOffsetReason: o.reason,
      classes: classes.map((c) => ({ name: c.name, properties: c.properties, url: c.url })),
      /** Clean literal run of aggregationEvidence, the form the ledger quotes. */
      unitQuote: unitRun,
      condensed: { quote: HR.condensed, url: HR.url, docUrl: HR.docUrl },
      sameTimes: { quote: SM.sameTimes, url: SM.url },
      quantities: { quote: QS.oneOrMore, url: QS.url },
      device: { name: D.name, properties: D.properties, url: D.url },
      heartbeatSeries: { name: S.name, abstract: S.abstract, query: S.query, introducedIn: S.introducedIn, url: S.url, docUrl: S.docUrl, readOn: SESSION_SOURCES.readOn },
    },
  };
}

function compileHealthConnect({ records, fetchedOn }) {
  const r = need(records?.find((x) => x.className === "HeartRateRecord"), "HeartRateRecord");
  const hrv = need(records.find((x) => x.className === "HeartRateVariabilityRmssdRecord"), "HeartRateVariabilityRmssdRecord");
  const readOn = need(fetchedOn, "HC_FETCHED_ON");
  const label = "Android Developers, HeartRateRecord";
  const props = r.properties.map((p) => p.name);
  if (props.length !== 6) throw new Error(`one-heartbeat facts: HeartRateRecord has ${props.length} properties, expected 6`);
  const sz = need(r.properties.find((p) => p.name === "startZoneOffset"), "HeartRateRecord.startZoneOffset");
  if (!/\?$/.test(sz.type) || !/or null if unknown/.test(sz.description ?? "")) throw new Error("one-heartbeat facts: startZoneOffset is no longer nullable");
  const samples = need(r.properties.find((p) => p.name === "samples"), "HeartRateRecord.samples");
  if (!/HeartRateRecord\.Sample/.test(samples.type)) throw new Error("one-heartbeat facts: samples is no longer a list of HeartRateRecord.Sample");
  const description = need(r.description?.join(" "), "HeartRateRecord description");
  const hrvDescription = need(hrv.description?.join(" "), "HeartRateVariabilityRmssdRecord description");
  const S = SESSION_SOURCES.hcSample;
  const M = SESSION_SOURCES.hcMetadata;
  const D = SESSION_SOURCES.hcDevice;
  const sOn = SESSION_SOURCES.readOn;
  const all = [...props, ...S.properties, ...M.properties, ...D.properties];
  if (hits([...props, ...S.properties], NAME.interval).length) throw new Error("one-heartbeat facts: a HeartRateRecord or Sample property now looks like an interval; review the ledger");
  if (hits(all, NAME.contact).length || hits(all, NAME.location).length) throw new Error("one-heartbeat facts: a Health Connect property now names contact or location; review the ledger");
  const lists = `HeartRateRecord: ${list(props)}. Sample: ${list(S.properties)}. Metadata: ${list(M.properties)}. Device (Metadata.device): ${list(D.properties)}, where type is the kind of device, not where its sensor sits`;
  const sev = (q) => ev(q, S.url, S.label, sOn);
  const ledger = [
    cell("interval", "gone", `A Sample holds a time and beats per minute. Heart rate variability is a separate record, ${hrv.className}, which holds a statistic.`, [sev(S.time), sev(S.beatsPerMinute), ev(hrvDescription, hrv.sourceUrl, "Android Developers, HeartRateVariabilityRmssdRecord", readOn)], `HeartRateRecord: ${list(props)}. Sample: ${list(S.properties)}. None is a beat-to-beat interval.`),
    cell("rate", "kept", "Each Sample has beatsPerMinute, from 1 to 300.", [ev(description, r.sourceUrl, label, readOn), sev(S.beatsPerMinute)]),
    cell("time", "kept", "Each Sample has the instant it was taken.", [sev(S.time)]),
    cell("offset", "optional", `The record, not the sample, carries a zone offset (${sz.type}), and it can be null.`, [ev(firstSentence(sz.description), r.sourceUrl, label, readOn)]),
    cell("contact", "gone", "No property of the record, its samples or its metadata records sensor contact.", [ev(M.summary, M.url, M.label, sOn), ev(M.device, M.url, M.label, sOn)], `${lists}. None is sensor contact.`),
    cell("location", "gone", "No property of the record, its samples or its metadata records where the sensor sits.", [ev(M.device, M.url, M.label, sOn), ev(D.type, D.url, D.label, sOn)], `${lists}. None is a sensor location.`),
  ];
  return {
    format: {
      id: "health-connect",
      station: "phone",
      name: "Health Connect HeartRateRecord",
      vendor: "Google (Android Jetpack)",
      href: SITE_LINKS.hcHeartRate,
      source: { label, url: r.sourceUrl, readOn },
      ledger,
    },
    healthConnect: {
      className: r.className,
      description,
      sourceUrl: r.sourceUrl,
      readOn,
      properties: props,
      startZoneOffset: { type: sz.type, description: sz.description, firstSentence: firstSentence(sz.description) },
      sample: { name: S.name, properties: S.properties, time: S.time, beatsPerMinute: S.beatsPerMinute, url: S.url, readOn: sOn },
      metadata: { properties: M.properties, summary: M.summary, device: M.device, recordingMethod: M.recordingMethod, url: M.url, readOn: sOn },
      device: { properties: D.properties, type: D.type, url: D.url, readOn: sOn },
      hrv: { className: hrv.className, description: hrvDescription, url: hrv.sourceUrl, href: SITE_LINKS.hcHrv },
    },
  };
}

function compileGoogle({ dataTypes, schemas, tableKey, sources, fetchedOn }) {
  const G = SESSION_SOURCES.google;
  const discoveryUrl = need(sources?.find((x) => x.key === "discoveryV4")?.url, "Google discovery v4 url");
  if (discoveryUrl !== G.url) throw new Error(`one-heartbeat facts: the discovery document read this session (${G.url}) is not the one the dataset names (${discoveryUrl})`);
  const dt = need(dataTypes?.find((d) => d.dataType === "heart-rate"), "Google Health API heart-rate data type");
  const hr = need(schemas?.HeartRate, "HeartRate schema");
  const st = need(schemas.ObservationSampleTime, "ObservationSampleTime schema");
  const md = need(schemas.HeartRateMetadata, "HeartRateMetadata schema");
  const readOn = need(fetchedOn, "GHAPI_FETCHED_ON");
  const url = need(dt.referenceUrl, "heart-rate referenceUrl");
  const label = "Google Health API, users.dataTypes.dataPoints";
  const f = (s, n) => need(s.fields.find((x) => x.name === n), `${s.id}.${n}`);
  const bpm = f(hr, "beatsPerMinute");
  const sampleTime = f(hr, "sampleTime");
  const physical = f(st, "physicalTime");
  const utc = f(st, "utcOffset");
  const loc = f(md, "sensorLocation");
  if (!bpm.required || bpm.type !== "string/int64") throw new Error("one-heartbeat facts: beatsPerMinute is no longer a required int64");
  if (!sampleTime.required || !physical.required) throw new Error("one-heartbeat facts: sampleTime.physicalTime is no longer required");
  if (!utc.required) throw new Error("one-heartbeat facts: sampleTime.utcOffset is no longer required");
  if (loc.required) throw new Error("one-heartbeat facts: sensorLocation is now required; review the ledger");
  const range = /\[(\d+),\s*(\d+)\]/.exec(bpm.description ?? "");
  if (!range) throw new Error("one-heartbeat facts: beatsPerMinute no longer states its range");
  // Quote a clean literal run: the full description carries backticks around the range.
  const bpmQuote = "The heart rate value in beats per minute.";
  if (!bpm.description.includes(bpmQuote)) throw new Error("one-heartbeat facts: beatsPerMinute's description no longer says \"The heart rate value in beats per minute.\"");
  const bpmEvidence = /`/.test(bpm.description) ? bpmQuote : bpm.description;
  const defFull = need(tableKey?.find((k) => k.field === "Storage resolution")?.description, "Google's storage resolution definition");
  // The first sentence's parenthetical holds `steps` in backticks: quote the clean run before it.
  const def = need(/^[^(`]*?(?=\s*\(|\.|$)/.exec(defFull)?.[0]?.trim(), "storage resolution definition run");
  const res = need(dt.storageResolution, "heart-rate storage resolution");
  const names = { HeartRate: hr.fields.map((x) => x.name), ObservationSampleTime: st.fields.map((x) => x.name), HeartRateMetadata: md.fields.map((x) => x.name) };
  const allNames = [...names.HeartRate, ...names.ObservationSampleTime, ...names.HeartRateMetadata];
  if (hits(allNames, NAME.interval).length) throw new Error("one-heartbeat facts: a Google heart-rate field now looks like an interval; review the ledger");
  if (hits(allNames, NAME.contact).length) throw new Error("one-heartbeat facts: a Google heart-rate field now names contact; review the ledger");
  const env = [G.dataPoint, G.dataSource, G.device, G.application];
  const envNames = env.flatMap((x) => x.properties);
  if (hits(envNames, NAME.interval).length || hits(envNames, NAME.contact).length || hits(envNames, NAME.location).length) throw new Error("one-heartbeat facts: a Google DataPoint or DataSource field now names an interval, contact or location; review the ledger");
  const envText = `the envelope DataPoint has ${list(G.dataPoint.properties)} besides one property per data type (${G.dataPoint.dataTypeProperties}, heartRate among them); DataSource has ${list(G.dataSource.properties)}; its Device has ${list(G.device.properties)}, where formFactor is the kind of device, not where its sensor sits; Application has ${list(G.application.properties)}`;
  const listText = `HeartRate's fields are ${list(names.HeartRate)}; ObservationSampleTime's are ${list(names.ObservationSampleTime)}; HeartRateMetadata's are ${list(names.HeartRateMetadata)}; ${envText}`;
  const e = (q) => ev(q, url, label, readOn);
  const de = (x) => ev(x.description, G.url, G.label, SESSION_SOURCES.readOn);
  const ledger = [
    cell("interval", "gone", "A data point holds one rate at one time; no field holds the gap between beats.", [e(hr.description), e(bpmEvidence), de(G.dataPoint)], `${listText}; none is a beat-to-beat interval.`),
    cell("rate", "kept", `beatsPerMinute is required, from ${range[1]} to ${range[2]}, as an int64 string.`, [e(bpmEvidence)]),
    cell("time", "kept", "sampleTime.physicalTime is required.", [e(physical.description)]),
    cell("offset", "kept", "sampleTime.utcOffset is required.", [e(utc.description)]),
    cell("contact", "gone", "No field of the data point or its source records sensor contact.", [e(md.description), de(G.dataSource), de(G.device)], `${listText}; none is sensor contact.`),
    cell("location", "optional", "metadata.sensorLocation is optional.", [e(loc.description)]),
  ];
  return {
    format: {
      id: "google-health-api",
      station: "cloud",
      name: "Google Health API heart-rate data point",
      vendor: "Google",
      href: SITE_LINKS.googleHeartRate,
      source: { label, url, readOn },
      ledger,
      resolution: { text: res, seconds: resolutionSeconds(res), quote: def, url: need(sources?.find((x) => x.key === "dataTypes")?.url, "Google data-types page url"), label: "Google Health API, data types table" },
    },
    googleHealth: {
      dataType: dt.dataType,
      dataPointProperty: need(dt.dataPointProperty, "heart-rate dataPointProperty"),
      referenceUrl: url,
      readOn,
      storageResolution: res,
      storageResolutionDefinition: def,
      bpmRange: { min: Number(range[1]), max: Number(range[2]) },
      bpmQuote,
      fields: names,
      descriptions: { heartRate: hr.description, beatsPerMinute: bpmEvidence, physicalTime: physical.description, utcOffset: utc.description, sensorLocation: loc.description, metadata: md.description },
      sensorLocations: (loc.enum ?? []).map((x) => x.value),
      envelope: { url: G.url, revision: G.revision, readOn: SESSION_SOURCES.readOn, ...Object.fromEntries(env.map((x) => [x.name, x.properties])) },
    },
  };
}

const VENDOR_NAMES = { oura: "Oura", polar: "Polar AccessLink", whoop: "WHOOP" };

function compileVendor(id, vendors, checked) {
  const v = need(vendors?.find((x) => x.id === id), `coverage vendor ${id}`);
  const c = need(v.cells?.["heart-rate"], `${id} heart-rate cell`);
  const readOn = need(checked?.[id], `${id} checked date`);
  const label = `${v.name}, API documentation`;
  const seconds = resolutionSeconds(c.res);
  const res = { text: c.res, seconds, quote: need(c.src?.quote, `${id} quote`), url: need(c.src?.url, `${id} url`) };
  const unread = (prop) => cell(prop, "unread", `This site has not read ${v.name}'s heart-rate response schema, so this is not known here.`, []);
  const step = seconds && !(seconds % 60) ? `${seconds / 60}-minute` : null;
  const evs = [ev(res.quote, res.url, label, readOn)];
  let note;
  // Each note says what its quote says, and throws if the quote no longer says it.
  if (id === "oura") {
    if (!step || !/provided at \d+-minute increments/.test(res.quote)) throw new Error("one-heartbeat facts: Oura's heart-rate sentence changed");
    note = `Oura provides heart rate at ${step} increments.`;
  } else if (id === "polar") {
    if (!step || !/recording in \d+ minute intervals/.test(res.quote) || !/training sessions are not available/.test(res.quote)) throw new Error("one-heartbeat facts: Polar's heart-rate sentence changed");
    note = `Polar records continuous heart-rate samples in ${step} intervals, and samples from training sessions are not included.`;
  } else if (id === "whoop") {
    if (!/average heart rate during a physiological cycle/.test(res.quote)) throw new Error("one-heartbeat facts: WHOOP's cycle sentence changed");
    const w = v.cells?.workouts?.src;
    if (w?.quote && /average heart rate/.test(w.quote)) {
      evs.push(ev(w.quote, w.url, label, readOn));
      note = "WHOOP gives an average heart rate per physiological cycle, and an average per workout.";
    } else note = "WHOOP gives an average heart rate per physiological cycle.";
  } else note = `Heart rate comes at a coarser step: ${c.res}.`;
  const ledger = [unread("interval"), cell("rate", "reduced", note, evs), unread("time"), unread("offset"), unread("contact"), unread("location")];
  return {
    id,
    station: "cloud",
    name: `${VENDOR_NAMES[id] ?? v.name} API`,
    vendor: v.name,
    href: need(v.guide, `${id} guide`),
    source: { label, url: res.url, readOn },
    ledger,
    resolution: res,
  };
}

/**
 * The one webhook at the heartbeat's station: Polar's CONTINUOUS_HEART_RATE,
 * the documented notification that announces new heart-rate data. Other
 * documented payloads in src/data/webhookPayloads.ts carry heart rate
 * themselves (Wahoo's workout_summary has an average); compileCounterExample
 * finds that one for the copy. Oura's and WHOOP's documented examples are
 * sleep events and are not shown.
 */
const WEBHOOKS = [{ id: "polar-webhook", vendor: "polar", payload: "CONTINUOUS_HEART_RATE" }];

function compileWebhook({ id, vendor, payload }, { vendors, sources, fetchedOn }) {
  const v = need(vendors?.find((x) => x.id === vendor), `webhook vendor ${vendor}`);
  const p = need(v.payloads.find((x) => x.id === payload), `${vendor} payload ${payload}`);
  const src = need(sources?.[p.evidence.source], `webhook source ${p.evidence.source}`);
  const readOn = need(fetchedOn, "WEBHOOKS_FETCHED_ON");
  const names = need(p.fields.map((f) => f.name), `${vendor} payload fields`);
  const fromExample = p.fields.filter((f) => f.typeFrom === "example").map((f) => f.name);
  if (hits(names, NAME.rate).length) throw new Error(`one-heartbeat facts: ${v.name}'s ${payload} payload now has a rate-like field; review the ledger`);
  if (hits(names, NAME.interval).length || hits(names, NAME.contact).length || hits(names, NAME.location).length) throw new Error(`one-heartbeat facts: ${v.name}'s ${payload} payload has a new field to review`);
  const timeFields = p.fields.filter((f) => f.format === "date-time" || f.format === "date" || NAME.time.test(f.name));
  const offsetFields = p.fields.filter((f) => NAME.offset.test(f.name));
  if (offsetFields.length) throw new Error(`one-heartbeat facts: ${v.name}'s ${payload} payload now has an offset field; review the ledger`);
  const describe = (f) => (f.description ? `${f.name} is described as "${f.description}"` : `${f.name} is in the example with no description`);
  const listText = `Documented fields: ${list(names)}`;
  const e = [ev(p.evidence.quote, src.url, src.label, readOn)];
  const noReading = `${listText}; none is a heart-rate reading`;
  const timeNote = timeFields.length
    ? `The payload holds no reading, so no field times one; ${list(timeFields.map(describe))}${/[.!?]"?$/.test(describe(timeFields.at(-1))) ? "" : "."}`
    : "The payload holds no reading and no field holds a time.";
  const ledger = [
    cell("interval", "gone", "The notification carries no heart-rate data at all.", e, `${noReading} or an interval.`),
    cell("rate", "gone", "The notification says something changed; the rate is behind a further request.", e, `${noReading}.`),
    cell("time", "gone", timeNote, e, `${noReading}, so none can hold a reading's time.${fromExample.length ? ` ${list(fromExample)} ${fromExample.length === 1 ? "is" : "are"} typed from the example itself.` : ""}`),
    cell("offset", "gone", "No field holds a UTC offset or time zone of a reading.", e, `${noReading} and none is a UTC offset or time zone${timeFields.some((f) => /[+-]\d{2}:\d{2}"?$/.test(String(p.sample?.[f.name] ?? ""))) ? " of a reading (an event time in the example carries its own offset)" : ""}.`),
    cell("contact", "gone", "No field records sensor contact.", e, `${noReading} or sensor contact.`),
    cell("location", "gone", "No field records where a sensor sits.", e, `${noReading} or a sensor location.`),
  ];
  return {
    id,
    station: "webhook",
    name: `${v.name} webhook: ${p.title}`,
    vendor: v.name,
    href: SITE_LINKS.webhooks,
    source: { label: src.label, url: src.url, readOn },
    ledger,
    example: { payload: p.id, text: need(p.example, `${vendor} example`), fields: names, fieldsFromExample: fromExample, timeFields: timeFields.map((f) => ({ name: f.name, description: f.description ?? null })), trigger: p.trigger, guide: v.guide, verifier: v.verifier },
  };
}

/** A documented webhook payload whose example carries heart rate itself (Wahoo's workout_summary). */
function compileCounterExample({ vendors, sources, fetchedOn }) {
  const v = need(vendors?.find((x) => x.id === "wahoo"), "webhook vendor wahoo");
  const p = need(v.payloads.find((x) => x.id === "workout_summary"), "wahoo workout_summary payload");
  const walk = (fs, path) => fs.flatMap((f) => [{ f, path: [...path, f.name] }, ...(f.properties ? walk(f.properties, [...path, f.name]) : [])]);
  const hit = walk(p.fields, []).find(({ f }) => /heart_rate/i.test(f.name));
  if (!hit || !p.example.includes(`"${hit.f.name}"`)) throw new Error("one-heartbeat facts: Wahoo's documented workout_summary example no longer carries a heart-rate field");
  const src = need(sources?.[p.evidence.source], `webhook source ${p.evidence.source}`);
  return {
    vendor: v.name,
    payload: p.id,
    field: hit.f.name,
    path: hit.path.join("."),
    guide: v.guide,
    source: { label: src.label, url: src.url, readOn: need(fetchedOn, "WEBHOOKS_FETCHED_ON"), quote: p.evidence.quote },
  };
}

function compileUnified({ records, timeFields, converter, readOn, schemaId, schema }) {
  const r = need(records?.find((x) => x.id === "heartRate"), "unified heartRate record");
  const tf = need(timeFields?.[r.shape], `unified ${r.shape} time fields`);
  const on = need(readOn, "UNIFIED_READ_ON");
  const url = need(schemaId, "UNIFIED_SCHEMA_ID");
  const label = "aifitnessapi.com unified health-data schema v1";
  // The record's complete field list is the published JSON Schema's, not the mapping's.
  if (need(schema, "unified JSON Schema").$id !== url) throw new Error("one-heartbeat facts: the unified JSON Schema's $id is not UNIFIED_SCHEMA_ID");
  const def = need(schema.$defs?.HeartRate, "unified schema $defs.HeartRate");
  const srcDef = need(schema.$defs?.Source, "unified schema $defs.Source");
  const names = Object.keys(def.properties);
  const sourceFields = Object.keys(srcDef.properties);
  const mapped = [...tf, ...r.valueFields].map((x) => x.name);
  const expected = ["type", "source", ...mapped];
  if (names.slice().sort().join() !== expected.slice().sort().join()) throw new Error(`one-heartbeat facts: the schema's heartRate fields (${names.join(", ")}) are not type, source and the mapping's ${mapped.join(", ")}`);
  const required = new Set(def.required ?? []);
  const fields = names.map((n) => ({ name: n, description: def.properties[n].description ?? null, required: required.has(n), type: def.properties[n].type }));
  const f = (n) => need(fields.find((x) => x.name === n), `unified ${n}`);
  const t = f("time");
  const o = f("utcOffset");
  const b = f("beatsPerMinute");
  if (!t.required || !b.required) throw new Error("one-heartbeat facts: unified time or beatsPerMinute is no longer required");
  if (o.required || !(Array.isArray(o.type) && o.type.includes("null"))) throw new Error("one-heartbeat facts: unified utcOffset is no longer nullable");
  const allNames = [...names, ...sourceFields];
  if (hits(allNames, NAME.contact).length || hits(allNames, NAME.location).length || hits(allNames, NAME.interval).length) throw new Error("one-heartbeat facts: the unified heartRate record has a new field to review");
  const listText = `The heartRate record's fields are ${list(names)}, and source has ${list(sourceFields)}`;
  const e = (q) => ev(q, url, label, on);
  const ledger = [
    cell("interval", "gone", "The row holds one rate at one time.", [e(r.description)], `${listText}; none is a beat-to-beat interval.`),
    cell("rate", "kept", "beatsPerMinute is required.", [e(b.description)]),
    cell("time", "kept", "time is required, in UTC.", [e(t.description)]),
    cell("offset", "optional", "utcOffset is nullable: null when the source carries none.", [e(o.description)]),
    cell("contact", "gone", "No field records sensor contact.", [e(r.description)], `${listText}; none is sensor contact.`),
    cell("location", "gone", "No field records where the sensor sat.", [e(r.description)], `${listText}; none is a sensor location.`),
  ];
  const plat = (p) => need(r.platforms?.[p], `unified heartRate ${p} mapping`);
  const spec = {
    records: [{ id: r.id, title: r.title, shape: r.shape, platforms: { "google-health-api": plat("google-health-api") } }],
    converter: { googleProperties: { heartRate: need(converter?.googleProperties?.heartRate === "heartRate" ? "heartRate" : null, "googleProperties.heartRate") } },
  };
  return {
    format: {
      id: "unified",
      station: "database",
      name: "Unified schema heartRate row",
      vendor: "aifitnessapi.com",
      href: SITE_LINKS.schema,
      source: { label, url, readOn: on },
      ledger,
    },
    unified: { spec, fields: names, sourceFields, descriptions: Object.fromEntries(fields.filter((x) => x.description).map((x) => [x.name, x.description])), readOn: on, schemaId: url },
  };
}

/**
 * Build the page's facts from the raw generated data. Pure; the result is
 * plain JSON. Throws on anything missing, short or no longer supported.
 *
 * inputs: see HeartbeatInputs in heartbeatJourney.d.mts.
 */
export function compileHeartbeatFacts(inputs) {
  const g = compileGatt({ ...need(inputs?.bluetooth, "bluetooth inputs"), compileLayout: need(inputs.compileHrmLayout, "compileHrmLayout"), compileBsl: need(inputs.compileBodySensorLocation, "compileBodySensorLocation") });
  const u = compileUnified(need(inputs.unified, "unified inputs"));
  const hrUnified = inputs.unified.records.find((x) => x.id === "heartRate");
  const hk = compileHealthKit({ ...need(inputs.healthkit, "healthkit inputs"), unifiedHr: hrUnified, unifiedReadOn: inputs.unified.readOn, rateUnits: inputs.unified.converter?.units?.rate });
  const hc = compileHealthConnect(need(inputs.healthConnect, "healthConnect inputs"));
  const gh = compileGoogle(need(inputs.google, "google inputs"));
  const vendors = need(inputs.coverage?.vendors, "coverage vendors");
  const checked = need(inputs.coverage?.checked, "coverage checked dates");
  const wh = need(inputs.webhooks, "webhook inputs");

  const formats = {
    gatt: g.format,
    healthkit: hk.format,
    "health-connect": hc.format,
    "google-health-api": gh.format,
    oura: compileVendor("oura", vendors, checked),
    polar: compileVendor("polar", vendors, checked),
    whoop: compileVendor("whoop", vendors, checked),
  };
  for (const w of WEBHOOKS) formats[w.id] = compileWebhook(w, wh);
  formats.unified = u.format;
  const counter = compileCounterExample(wh);

  // The capsule and station 4 say "five-minute" and "1/1024 second": hold the data to it.
  for (const id of ["oura", "polar"]) {
    if (formats[id].resolution.seconds !== 300) throw new Error(`one-heartbeat facts: ${id}'s documented heart-rate step is no longer five minutes ("${formats[id].resolution.text}")`);
  }
  const pw = formats["polar-webhook"].example.fields;
  if (!pw.includes("date") || !pw.includes("url")) throw new Error("one-heartbeat facts: Polar's heart-rate webhook no longer carries a date and a URL");

  // Shape checks: 6 props × 9 formats, every cell present with evidence.
  const propIds = PROPS.map((p) => p.id);
  const stateIds = STATES.map((s) => s.id);
  if (propIds.length !== 6) throw new Error("one-heartbeat facts: expected 6 properties");
  if (STATIONS.length !== 6) throw new Error("one-heartbeat facts: expected 6 stations");
  const fids = Object.keys(formats);
  if (fids.length !== 9 || FORMAT_IDS.length !== 9 || FORMAT_IDS.some((f) => !formats[f])) throw new Error(`one-heartbeat facts: expected 9 formats, got ${fids.join(", ")}`);
  for (const f of FORMAT_IDS) {
    const L = formats[f].ledger;
    if (L.length !== 6 || L.map((c) => c.prop).join() !== propIds.join()) throw new Error(`one-heartbeat facts: ${f} ledger is not the six properties in order`);
    for (const c of L) {
      if (!stateIds.includes(c.state)) throw new Error(`one-heartbeat facts: ${f}.${c.prop} has unknown state ${c.state}`);
      if (!c.note) throw new Error(`one-heartbeat facts: ${f}.${c.prop} has no note`);
      if (c.state === "gone" && !c.derived) throw new Error(`one-heartbeat facts: ${f}.${c.prop} is gone with no derivation`);
      if (c.state === "unread" && !UNREAD_FORMATS.includes(f)) throw new Error(`one-heartbeat facts: ${f}.${c.prop} is unread, but ${f}'s field list is held`);
      if (c.state !== "unread" && !c.evidence.length) throw new Error(`one-heartbeat facts: ${f}.${c.prop} has no evidence`);
      for (const e of c.evidence) {
        if (!e.quote || !/^https:\/\//.test(e.url) || !e.label || !/^\d{4}-\d{2}-\d{2}$/.test(e.readOn)) throw new Error(`one-heartbeat facts: ${f}.${c.prop} has an incomplete evidence item`);
      }
    }
  }

  const dates = [...FORMAT_IDS.flatMap((f) => [formats[f].source.readOn, ...formats[f].ledger.flatMap((c) => c.evidence.map((e) => e.readOn))]), counter.source.readOn].sort();
  return {
    props: PROPS,
    states: STATES,
    stations: STATIONS,
    formatIds: FORMAT_IDS,
    formats,
    links: SITE_LINKS,
    gatt: g.gatt,
    healthkit: hk.healthkit,
    healthConnect: hc.healthConnect,
    googleHealth: gh.googleHealth,
    unified: u.unified,
    webhookCounterExample: counter,
    readRange: { oldest: dates[0], newest: dates.at(-1) },
    synthetic: SYNTHETIC,
  };
}

/** The synthetic beat as the renderers take it. */
export function syntheticBeat() {
  return { bpm: SYNTHETIC.bpm, rrMs: SYNTHETIC.rrMs, instantMs: Date.parse(SYNTHETIC.instant), utcOffsetMin: SYNTHETIC.utcOffsetMin };
}
