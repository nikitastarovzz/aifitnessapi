/**
 * Tests for /one-heartbeat: the pure engine (src/lib/heartbeatJourney.mjs),
 * the facts it compiles from the generated data modules, and the page copy
 * (src/lib/oneHeartbeatPage.ts).
 *
 *   node --test scripts/one-heartbeat.test.mjs
 *
 * The facts are recomputed here from the raw modules with the same
 * `compileHeartbeatFacts` src/lib/heartbeatFacts.ts calls, and the whole
 * 6 × 9 ledger is compared with a table written out below, so a regenerated
 * dataset that flips a state fails loudly instead of changing the page.
 * Signals for the camera estimator come from a seeded PRNG.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = new URL("../src/", import.meta.url);
const load = (p) => import(new URL(p, src).href);

const [hj, hm, conv, bt, hk, hkm, hc, gh, us, vc, wp, ie, page, titles] = await Promise.all([
  load("lib/heartbeatJourney.mjs"),
  load("lib/hrMeasurement.mjs"),
  load("lib/unifiedConvert.mjs"),
  load("data/bluetoothGatt.ts"),
  load("data/healthkitIdentifiers.ts"),
  load("data/healthkitMetadataKeys.ts"),
  load("data/healthConnectRecords.ts"),
  load("data/googleHealthApi.ts"),
  load("data/unifiedSchema.ts"),
  load("lib/vendorCoverage.mjs"),
  load("data/webhookPayloads.ts"),
  load("data/integrate.entries.ts"),
  load("lib/oneHeartbeatPage.ts"),
  load("data/pageTitles.ts"),
]);
const mappings = JSON.parse(readFileSync(new URL("../public/schema/v1/mappings.json", import.meta.url), "utf8"));
const unifiedJsonSchema = JSON.parse(readFileSync(new URL("../public/schema/v1/unified-health-data.schema.json", import.meta.url), "utf8"));
const evidenceFile = JSON.parse(readFileSync(new URL("../ops/sources/evidence/one-heartbeat.json", import.meta.url), "utf8"));

// The vendors' checked dates as src/lib/coverageView.ts computes them: each integration guide's `updated`.
const guideUpdated = (slug) => ie.integrateEntries.find((e) => e.slug === slug)?.updated;

function inputs() {
  return {
    compileHrmLayout: hm.compileHrmLayout,
    compileBodySensorLocation: hm.compileBodySensorLocation,
    bluetooth: {
      hrm: bt.BT_CHARACTERISTICS.find((c) => c.id === "org.bluetooth.characteristic.heart_rate_measurement"),
      bsl: bt.BT_CHARACTERISTICS.find((c) => c.id === "org.bluetooth.characteristic.body_sensor_location"),
      source: bt.BT_GATT_SOURCE,
      fetchedOn: bt.BT_GATT_FETCHED_ON,
    },
    healthkit: { identifiers: hk.HK_IDENTIFIERS, fetchedOn: hk.HK_FETCHED_ON, metadataKeys: hkm.HK_METADATA_KEYS, metadataFetchedOn: hkm.HK_METADATA_KEYS_FETCHED_ON },
    healthConnect: { records: hc.HC_RECORDS, fetchedOn: hc.HC_FETCHED_ON },
    google: { dataTypes: gh.GHAPI_DATA_TYPES, schemas: gh.GHAPI_SCHEMAS, tableKey: gh.GHAPI_TABLE_KEY, sources: gh.GHAPI_SOURCES, fetchedOn: gh.GHAPI_FETCHED_ON },
    unified: { records: us.UNIFIED_RECORDS, timeFields: us.UNIFIED_TIME_FIELDS, converter: us.UNIFIED_CONVERTER, readOn: us.UNIFIED_READ_ON, schemaId: us.UNIFIED_SCHEMA_ID, schema: unifiedJsonSchema },
    coverage: { vendors: vc.COVERAGE_VENDORS, checked: { oura: guideUpdated("oura-api"), polar: guideUpdated("polar-api"), whoop: guideUpdated("whoop-api") } },
    webhooks: { vendors: wp.WEBHOOK_VENDORS, sources: wp.WEBHOOK_SOURCES, fetchedOn: wp.WEBHOOKS_FETCHED_ON },
  };
}
const facts = hj.compileHeartbeatFacts(inputs());
const beat = hj.syntheticBeat();

/* ── seeded signals ── */

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gauss(rand) {
  const u = Math.max(rand(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}
const signal = ({ hz = 1.2, fs = 30, seconds = 10, amp = 1, noise = 0, drift = 0, seed = 7 }) => {
  const rand = mulberry32(seed);
  return Array.from({ length: Math.round(fs * seconds) }, (_, i) => {
    const t = i / fs;
    return 100 + amp * Math.sin(2 * Math.PI * hz * t) + noise * gauss(rand) + drift * Math.sin(2 * Math.PI * 0.05 * t) + drift * 0.2 * t;
  });
};

/* ── the beat ── */

test("beatFromBpm: rr = round(60000 / bpm), clamped to 30–240 and rounded", () => {
  assert.deepEqual(hj.beatFromBpm(72), { bpm: 72, rrMs: 833 });
  assert.deepEqual(hj.beatFromBpm(60), { bpm: 60, rrMs: 1000 });
  assert.deepEqual(hj.beatFromBpm(10), { bpm: 30, rrMs: 2000 });
  assert.deepEqual(hj.beatFromBpm(400), { bpm: 240, rrMs: 250 });
  assert.deepEqual(hj.beatFromBpm(71.6), { bpm: 72, rrMs: 833 });
  assert.throws(() => hj.beatFromBpm(Number.NaN));
  for (const bad of [null, undefined, "", "  ", "abc"]) assert.throws(() => hj.beatFromBpm(bad), String(bad));
});

test("tapTempo: steady taps, an outlier gap, and too few taps", () => {
  const steady = [0, 800, 1600, 2400, 3200];
  const r = hj.tapTempo(steady);
  assert.equal(r.bpm, 75);
  assert.equal(r.rrMs, 800);
  assert.equal(r.taps, 5);
  assert.equal(r.steady, true);
  assert.equal(hj.tapTempo([0, 800, 1600]), null, "3 taps are not enough");
  assert.equal(hj.tapTempo([]), null);
  // A 5-second pause resets the run: only the taps after it count.
  const reset = hj.tapTempo([0, 800, 1600, 2400, 7400, 8000, 8600, 9200]);
  assert.equal(reset.taps, 4);
  assert.equal(reset.bpm, 100);
  // After a reset with only 2 gaps there is no tempo.
  assert.equal(hj.tapTempo([0, 800, 1600, 2400, 7400, 8000, 8600]), null);
  // A too-short gap (double tap) also resets.
  assert.equal(hj.tapTempo([0, 800, 1600, 1700, 2500, 3300]), null);
  // Uneven taps: median of the last 8 gaps, not steady.
  const uneven = hj.tapTempo([0, 600, 1500, 2100, 3000, 3600]);
  assert.equal(uneven.steady, false);
  assert.equal(uneven.rrMs, 600); // gaps 600, 900, 600, 900, 600: median 600
  // Only the last 8 gaps count.
  const long = [0];
  for (let i = 1; i <= 6; i++) long.push(long.at(-1) + 1500);
  for (let i = 1; i <= 8; i++) long.push(long.at(-1) + 500);
  assert.equal(hj.tapTempo(long).bpm, 120);
});

test("estimatePulse: a clean 1.2 Hz sine at 30 Hz for 10 s reads 72 ± 2 bpm", () => {
  const r = hj.estimatePulse(signal({}), 30);
  assert.ok(r, "a result");
  assert.ok(Math.abs(r.bpm - 72) <= 2, `bpm ${r.bpm}`);
  assert.ok(r.confidence > 0.8, `confidence ${r.confidence}`);
});

test("estimatePulse: within ± 3 bpm at SNR ≈ 0 dB with slow drift", () => {
  // Signal power amp²/2 = 0.5; noise variance 0.5 → SNR 0 dB.
  for (const seed of [1, 2, 3, 4, 5]) {
    const r = hj.estimatePulse(signal({ noise: Math.SQRT1_2, drift: 3, seed }), 30);
    assert.ok(r, `seed ${seed}: a result`);
    assert.ok(Math.abs(r.bpm - 72) <= 3, `seed ${seed}: bpm ${r.bpm}`);
  }
  const fast = hj.estimatePulse(signal({ hz: 2, noise: Math.SQRT1_2, drift: 3, seed: 9 }), 30);
  assert.ok(Math.abs(fast.bpm - 120) <= 3, `120 bpm read as ${fast.bpm}`);
});

test("estimatePulse: pure noise has confidence under 0.3; too short or flat is null", () => {
  for (const seed of [11, 12, 13, 14, 15, 16, 17, 18]) {
    const r = hj.estimatePulse(signal({ amp: 0, noise: 1, seed }), 30);
    assert.ok(r === null || r.confidence < 0.3, `seed ${seed}: confidence ${r?.confidence}`);
  }
  assert.equal(hj.estimatePulse(signal({ seconds: 5 }), 30), null, "5 s is too short");
  assert.equal(hj.estimatePulse(new Array(300).fill(128), 30), null, "flat");
  assert.equal(hj.estimatePulse([], 30), null);
});

/** A PPG-like pulse: fast upstroke, slow decay and a dicrotic bump, so it is rich in harmonics. */
function ppg({ bpm, fs, seconds = 12, noise = 0.05, seed = 3 }) {
  const rand = mulberry32(seed);
  const hz = bpm / 60;
  const shape = (ph) => Math.exp(-(((ph - 0.12) / 0.05) ** 2)) + 0.35 * Math.exp(-(((ph - 0.42) / 0.09) ** 2)) + 0.6 * Math.exp(-ph * 2.5) * (ph > 0.12 ? 1 : ph / 0.12);
  return Array.from({ length: Math.round(fs * seconds) }, (_, i) => {
    const t = i / fs;
    return 120 + 4 * shape((t * hz) % 1) + noise * gauss(rand) + 0.5 * Math.sin(2 * Math.PI * 0.1 * t);
  });
}
/** A 15 fps camera delivered into a 30 Hz loop: every frame held for two samples. */
const heldFrom15 = (bpm) => ppg({ bpm, fs: 15 }).flatMap((v) => [v, v]);

test("estimatePulse: PPG-shaped pulses read at their rate, never half or double", () => {
  for (const bpm of [60, 72, 100, 150, 180]) {
    for (const [what, x, fs] of [
      ["30 Hz", ppg({ bpm, fs: 30 }), 30],
      ["15 fps held at 30 Hz", heldFrom15(bpm), 30],
      ["15 Hz", ppg({ bpm, fs: 15 }), 15],
    ]) {
      const r = hj.estimatePulse(x, fs);
      assert.ok(r, `${bpm} bpm ${what}: a result`);
      assert.ok(Math.abs(r.bpm - bpm) <= 3, `${bpm} bpm ${what}: read ${r.bpm}`);
      assert.ok(r.confidence > 0.5, `${bpm} bpm ${what}: confidence ${r.confidence}`);
    }
  }
  // The reported half-rate case at 15 fps (180 read as 90) is covered above. At
  // 7.5 fps a 100 bpm pulse has a period of 4.5 samples, so no sample-aligned
  // lag sits on it and a harmonic-rich wave repeats exactly at 9 samples: the
  // estimator cannot tell, which is why the UI refuses such a camera.
  assert.equal(hj.frameRateOk(Array.from({ length: 60 }, (_, i) => (i * 1000) / 7.5)), false);
});

test("frameRateOk refuses cameras slower than about 14 fps", () => {
  const at = (ms, n = 30) => Array.from({ length: n }, (_, i) => i * ms);
  assert.equal(hj.frameRateOk(at(33.3)), true);
  assert.equal(hj.frameRateOk(at(66.7)), true);
  assert.equal(hj.frameRateOk(at(70)), true);
  assert.equal(hj.frameRateOk(at(71)), false);
  assert.equal(hj.frameRateOk(at(133)), false);
  assert.equal(hj.frameRateOk([0]), false);
  assert.equal(hj.frameRateOk([]), false);
  // One slow frame among fast ones does not refuse the camera.
  const jitter = at(33);
  jitter.push(jitter.at(-1) + 400);
  assert.equal(hj.frameRateOk(jitter), true);
});

test("rrMsFromUnits rounds as the legend does", () => {
  assert.equal(hj.rrMsFromUnits(576), 563);
  assert.equal(hj.rrMsFromUnits(853), 833);
  assert.equal(hj.rrMsFromUnits(1024), 1000);
});

test("rrTo1024 / rrFrom1024 round trip within one unit", () => {
  assert.equal(hj.rrTo1024(833), 853);
  assert.equal(hj.rrTo1024(1000), 1024);
  assert.equal(hj.rrFrom1024(1024), 1000);
  for (let ms = 250; ms <= 2000; ms++) assert.ok(Math.abs(hj.rrFrom1024(hj.rrTo1024(ms)) - ms) <= 1000 / 1024 / 2 + 1e-9, String(ms));
});

/* ── station 2 ── */

test("renderGatt round-trips every rate from 30 to 240 through decodeHrm", () => {
  const L = facts.gatt.layout;
  for (let bpm = hj.BPM_MIN; bpm <= hj.BPM_MAX; bpm++) {
    const b = hj.beatFromBpm(bpm);
    const g = hj.renderGatt(L, b);
    assert.equal(g.decoded.heartRate, bpm);
    assert.equal(g.decoded.hrFormat, "uint8");
    assert.deepEqual(g.decoded.rr, [hj.rrTo1024(b.rrMs)]);
    assert.equal(g.decoded.sensorContact, "detected");
    assert.equal(g.bytes.length, 4);
    assert.equal(g.hex, hm.toHex(g.bytes));
    assert.deepEqual(g.spans.map((s) => s.kind), ["flags", "hr", "rr"]);
    assert.equal(g.spans.map((s) => s.text).join(" "), g.hex);
  }
  // The synthetic beat, byte for byte: flags 0x16 (bits 1, 2, 4), 72, 853 little-endian.
  const s = hj.renderGatt(L, beat);
  assert.equal(s.hex, "16 48 55 03");
  assert.equal(s.rrUnits, 853);
  assert.ok(Math.abs(s.rrBackMs - 833.0078125) < 1e-9);
  // Above 255 the uint16 heart-rate field is chosen (outside the clamp, but the helper handles it).
  const big = hj.renderGatt(L, { bpm: 300, rrMs: 200 });
  assert.equal(big.decoded.hrFormat, "uint16");
  assert.equal(big.decoded.heartRate, 300);
  assert.deepEqual(big.spans.map((s) => [s.kind, s.end - s.start]), [["flags", 1], ["hr", 2], ["rr", 2]]);
});

test("spansForBytes colors a real strap notification the decoder way", () => {
  const L = facts.gatt.layout;
  const bytes = hm.encodeHrm(L, { heartRate: 64, contact: "not detected", energyExpended: 750, rr: [890, 870] });
  const spans = hj.spansForBytes(L, bytes);
  assert.deepEqual(spans.map((s) => s.kind), ["flags", "hr", "energy", "rr", "rr"]);
  assert.equal(spans.at(-1).name, "RR-interval 1");
  assert.deepEqual(hj.spansForBytes(L, [0x16, 0x48]).map((s) => s.kind), ["flags", "hr"]);
});

/* ── stations 3, 4, 6 ── */

test("the Google data point is valid JSON in encodeGoogle's shape, and convert() turns it into the same beat", () => {
  for (const [bpm, off] of [[72, 0], [55, 330], [180, -300]]) {
    const b = { ...hj.beatFromBpm(bpm), instantMs: Date.parse("2026-11-30T09:00:00Z"), utcOffsetMin: off };
    const g = hj.renderGoogleHealth(b, facts);
    const j = JSON.parse(g.text);
    assert.deepEqual(Object.keys(j), ["heartRate"]);
    assert.deepEqual(Object.keys(j.heartRate), ["sampleTime", "beatsPerMinute"]);
    assert.deepEqual(Object.keys(j.heartRate.sampleTime), ["physicalTime", "utcOffset"]);
    assert.equal(typeof j.heartRate.beatsPerMinute, "string", "int64 travels as a string");
    // Field names are the discovery document's own.
    for (const k of Object.keys(j.heartRate)) assert.ok(facts.googleHealth.fields.HeartRate.includes(k), k);
    for (const k of Object.keys(j.heartRate.sampleTime)) assert.ok(facts.googleHealth.fields.ObservationSampleTime.includes(k), k);
    const u = hj.renderUnified(g.text, facts.unified.spec);
    assert.equal(u.record.type, "heartRate");
    assert.equal(u.record.beatsPerMinute, bpm);
    assert.equal(u.record.time, "2026-11-30T09:00:00Z");
    assert.equal(u.record.utcOffset, conv.offsetString(off));
    // The trimmed spec and the published mappings give the same row.
    const full = conv.convert(g.text, mappings);
    assert.deepEqual(full.results[0].record, u.record);
  }
  assert.throws(() => hj.renderUnified("{}", facts.unified.spec));
});

test("the HealthKit and Health Connect renderings use the platforms' names and convert to the same beat", () => {
  const k = hj.renderHealthKit(beat, facts);
  assert.deepEqual(Object.keys(JSON.parse(k.text)), ["type", "startDate", "endDate", "value", "unitFamily", "valueUnit"]);
  assert.equal(k.json.type, "HKQuantityTypeIdentifierHeartRate");
  const kr = conv.convert(k.text, mappings);
  assert.deepEqual(kr.errors, []);
  assert.equal(kr.results[0].record.beatsPerMinute, 72);
  assert.equal(kr.results[0].record.time, "2026-11-30T09:00:00Z");

  const c = hj.renderHealthConnect(beat, facts);
  const cj = JSON.parse(c.text);
  const rec = cj.HeartRateRecord[0];
  for (const key of Object.keys(rec)) assert.ok(facts.healthConnect.properties.includes(key), `${key} is a HeartRateRecord property`);
  for (const key of Object.keys(rec.samples[0])) assert.ok(facts.healthConnect.sample.properties.includes(key), `${key} is a Sample property`);
  const cr = conv.convert(c.text, mappings);
  assert.deepEqual(cr.errors, []);
  assert.deepEqual(
    { bpm: cr.results[0].record.beatsPerMinute, time: cr.results[0].record.time, off: cr.results[0].record.utcOffset },
    { bpm: 72, time: "2026-11-30T09:00:00Z", off: "+00:00" },
  );
});

test("small helpers", () => {
  assert.equal(hj.beatsPerValue(72, 300), 360);
  assert.equal(hj.beatsPerValue(60, 1), 1);
  assert.deepEqual(hj.survival(facts.formats.unified.ledger), { kept: 2, optional: 1, elsewhere: 0, reduced: 0, gone: 3, unread: 0 });
  assert.equal(hj.resolutionSeconds("5-minute increments"), 300);
  assert.equal(hj.resolutionSeconds("1 second"), 1);
  assert.equal(hj.resolutionSeconds("Average per cycle or workout"), null);
  const t = hj.shareText({ bpm: 72, hex: "16 48 55 03", source: "synthetic", kept: 2, optional: 1, total: 6, url: "https://aifitnessapi.com/one-heartbeat" });
  assert.match(t, /72 bpm \(synthetic\)/);
  assert.match(t, /16 48 55 03/);
  assert.match(t, /2 of its 6 properties were kept, and 1 more is optional\./);
  assert.ok(t.endsWith("https://aifitnessapi.com/one-heartbeat"));
});

/* ── the ledger ── */

// Rows: interval, rate, time, offset, contact, location.
const EXPECTED = {
  gatt: ["optional", "kept", "gone", "gone", "optional", "elsewhere"],
  healthkit: ["elsewhere", "kept", "kept", "optional", "gone", "optional"],
  "health-connect": ["gone", "kept", "kept", "optional", "gone", "gone"],
  "google-health-api": ["gone", "kept", "kept", "kept", "gone", "optional"],
  oura: ["unread", "reduced", "unread", "unread", "unread", "unread"],
  polar: ["unread", "reduced", "unread", "unread", "unread", "unread"],
  whoop: ["unread", "reduced", "unread", "unread", "unread", "unread"],
  "polar-webhook": ["gone", "gone", "gone", "gone", "gone", "gone"],
  unified: ["gone", "kept", "kept", "optional", "gone", "gone"],
};

test("the 6 × 9 ledger recomputed from the data is exactly the expected table", () => {
  assert.deepEqual(facts.props.map((p) => p.id), ["interval", "rate", "time", "offset", "contact", "location"]);
  assert.deepEqual(facts.formatIds, Object.keys(EXPECTED));
  assert.equal(facts.stations.length, 6);
  assert.equal(facts.formatIds.length, 9);
  assert.deepEqual(facts.stations.find((s) => s.id === "webhook").formats, ["polar-webhook"]);
  assert.equal(facts.formatIds.reduce((n, f) => n + facts.formats[f].ledger.length, 0), 54);
  const got = Object.fromEntries(facts.formatIds.map((f) => [f, facts.formats[f].ledger.map((c) => c.state)]));
  assert.deepEqual(got, EXPECTED);
});

test("every cell carries what it needs: gone has a derivation, the rest evidence, unread only where no field list is held", () => {
  for (const f of facts.formatIds) {
    const F = facts.formats[f];
    assert.ok(F.href.startsWith("/"), `${f} href`);
    assert.match(F.source.url, /^https:\/\//);
    assert.match(F.source.readOn, /^\d{4}-\d{2}-\d{2}$/);
    for (const c of F.ledger) {
      const where = `${f}.${c.prop}`;
      assert.ok(c.note && !/—/.test(c.note), `${where} note`);
      if (c.state === "gone") assert.ok(c.derived && c.derived.length > 20, `${where} derived`);
      if (c.state === "unread") assert.ok(["oura", "polar", "whoop"].includes(f), `${where} unread outside the vendor APIs`);
      else {
        assert.ok(c.evidence.length >= 1, `${where} evidence`);
        for (const e of c.evidence) {
          assert.ok(e.quote.trim().length > 0, `${where} quote`);
          assert.match(e.url, /^https:\/\//, `${where} url`);
          assert.ok(e.label, `${where} label`);
          assert.match(e.readOn, /^\d{4}-\d{2}-\d{2}$/, `${where} readOn`);
        }
      }
    }
  }
  // gone derivations name the field lists they checked.
  const d = (f, p) => facts.formats[f].ledger.find((c) => c.prop === p).derived;
  assert.match(d("gatt", "time"), /Flags, Heart Rate Measurement Value \(8 bit resolution\)/);
  assert.match(d("health-connect", "location"), /clientRecordId, clientRecordVersion, dataOrigin, device, id, lastModifiedTime and recordingMethod/);
  assert.match(d("google-health-api", "interval"), /beatsPerMinute, sampleTime and metadata/);
  assert.match(d("google-health-api", "contact"), /DataPoint has name, dataSource, food and foodMeasurementUnit besides one property per data type \(40, heartRate among them\); DataSource has device, recordingMethod, platform and application; its Device has manufacturer, displayName and formFactor/);
  assert.match(d("healthkit", "contact"), new RegExp(`none of the ${hkm.HK_METADATA_KEYS.length} metadata keys`));
  assert.match(d("healthkit", "contact"), /HKDiscreteQuantitySample: averageQuantity, maximumQuantity, minimumQuantity, mostRecentQuantity and mostRecentQuantityDateInterval; HKQuantitySample: quantity, count and quantityType; HKSample: startDate, endDate, hasUndeterminedDuration and sampleType; HKObject: uuid, metadata, device, sourceRevision and source \(deprecated\)/);
  assert.match(d("healthkit", "offset"), /none is a UTC offset\. The one time-zone item is the metadata key HKMetadataKeyTimeZone/);
  assert.match(d("polar-webhook", "rate"), /event, user_id, date, timestamp and url/);
  assert.match(d("unified", "contact"), /type, source, time, utcOffset and beatsPerMinute, and source has platform, nativeType and sourceName/);
  assert.deepEqual(facts.unified.fields, Object.keys(unifiedJsonSchema.$defs.HeartRate.properties));
  // Notes say what each source says.
  const n = (f, p) => facts.formats[f].ledger.find((c) => c.prop === p).note;
  assert.equal(n("oura", "rate"), "Oura provides heart rate at 5-minute increments.");
  assert.equal(n("polar", "rate"), "Polar records continuous heart-rate samples in 5-minute intervals, and samples from training sessions are not included.");
  assert.equal(n("whoop", "rate"), "WHOOP gives an average heart rate per physiological cycle, and an average per workout.");
  assert.equal(facts.formats.whoop.ledger[1].evidence.length, 2);
  assert.equal(n("healthkit", "offset"), "No property is a UTC offset; the optional HKMetadataKeyTimeZone metadata can hold a time-zone name.");
  assert.equal(facts.props.find((p) => p.id === "offset").label, "UTC offset or time zone");
  assert.equal(facts.states.find((s) => s.id === "reduced").label, "coarser step");
});

test("the facts are plain JSON and small enough to pass as a prop", () => {
  const s = JSON.stringify(facts);
  assert.match(facts.readRange.oldest, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(facts.readRange.oldest <= facts.readRange.newest);
  // The range spans the dates the page's sources were actually read: it moves
  // whenever a source is re-read (the Bluetooth SIG refresh moved it from
  // 2026-11-30 to 2026-12-03 and parked #138 red on a pinned literal), so the
  // test recomputes it from the facts instead of pinning a date.
  const readOns = [
    ...facts.formatIds.flatMap((f) => [facts.formats[f].source.readOn, ...facts.formats[f].ledger.flatMap((c) => c.evidence.map((e) => e.readOn))]),
    facts.webhookCounterExample.source.readOn,
  ].sort();
  assert.equal(facts.readRange.oldest, readOns[0]);
  assert.equal(facts.readRange.newest, readOns.at(-1));
  assert.deepEqual(
    { vendor: facts.webhookCounterExample.vendor, payload: facts.webhookCounterExample.payload, field: facts.webhookCounterExample.field },
    { vendor: "Wahoo", payload: "workout_summary", field: "heart_rate_avg" },
  );
  assert.deepEqual(JSON.parse(s), facts);
  assert.ok(s.length < 64 * 1024, `facts are ${s.length} bytes`);
});

test("compileHeartbeatFacts throws on missing or no-longer-supported data", () => {
  const i1 = inputs();
  i1.webhooks = { ...i1.webhooks, vendors: i1.webhooks.vendors.filter((v) => v.id !== "polar") };
  assert.throws(() => hj.compileHeartbeatFacts(i1), /polar/);
  const i2 = inputs();
  i2.coverage = { ...i2.coverage, vendors: i2.coverage.vendors.map((v) => (v.id === "oura" ? { ...v, cells: { ...v.cells, "heart-rate": { ...v.cells["heart-rate"], res: "1-minute increments" } } } : v)) };
  assert.throws(() => hj.compileHeartbeatFacts(i2), /five minutes/);
  const i3 = inputs();
  i3.coverage = { ...i3.coverage, checked: { oura: i3.coverage.checked.oura } };
  assert.throws(() => hj.compileHeartbeatFacts(i3), /checked date/);
  const i4 = inputs();
  i4.google = { ...i4.google, schemas: { ...i4.google.schemas, HeartRateMetadata: { ...i4.google.schemas.HeartRateMetadata, fields: [...i4.google.schemas.HeartRateMetadata.fields, { name: "sensorContact", required: false }] } } };
  assert.throws(() => hj.compileHeartbeatFacts(i4), /contact/);
  const i5 = inputs();
  i5.unified = { ...i5.unified, schema: { ...i5.unified.schema, $defs: { ...i5.unified.schema.$defs, HeartRate: { ...i5.unified.schema.$defs.HeartRate, properties: { ...i5.unified.schema.$defs.HeartRate.properties, rrIntervals: { type: "array" } } } } } };
  assert.throws(() => hj.compileHeartbeatFacts(i5), /schema's heartRate fields/);
});

/* ── evidence ── */

test("session sources match the evidence file, row for row", () => {
  assert.ok(Array.isArray(evidenceFile) && evidenceFile.length >= 10);
  for (const r of evidenceFile) {
    assert.ok(r.claim && r.url && r.quote, JSON.stringify(r));
    assert.match(r.url, /^https:\/\//);
  }
  // Apple's docs JSON escapes "/" as "\/": the evidence file quotes the raw form the checker reads.
  const has = (url, quote) => evidenceFile.some((r) => r.url === url && (r.quote === quote || r.quote.replace(/\\\//g, "/") === quote));
  const S = hj.SESSION_SOURCES;
  for (const [url, q] of [
    [S.heartbeatSeries.url, S.heartbeatSeries.abstract],
    [S.heartbeatSeries.url, S.heartbeatSeries.query],
    [S.hcSample.url, S.hcSample.time],
    [S.hcSample.url, S.hcSample.beatsPerMinute],
    [S.hcMetadata.url, S.hcMetadata.summary],
    [S.hcMetadata.url, S.hcMetadata.device],
    [S.hcMetadata.url, S.hcMetadata.recordingMethod],
    [S.hcDevice.url, S.hcDevice.type],
    ...S.hkClasses.map((c) => [c.url, c.abstract]),
    [S.hkDevice.url, S.hkDevice.abstract],
    [S.heartRateType.url, S.heartRateType.condensed],
    ...["oneOrMore", "eachQuantity", "abstractSince", "abstractSuperclass", "sameTimes"].flatMap((k) => S.hkClasses.filter((c) => c[k]).map((c) => [c.url, c[k]])),
    ...["dataPoint", "dataSource", "device", "application"].map((k) => [S.google.url, S.google[k].description]),
    [S.google.url, S.google.device.formFactor],
  ]) assert.ok(has(url, q), `evidence file holds ${q}`);
  for (const id of ["oura", "polar", "whoop"]) {
    const r = facts.formats[id].resolution;
    assert.ok(has(r.url, r.quote), `evidence file repeats ${id}'s resolution sentence`);
  }
  for (const id of ["polar-webhook"]) {
    const e = facts.formats[id].ledger[0].evidence[0];
    assert.ok(has(e.url, e.quote), `evidence file repeats ${id}'s payload sentence`);
  }
  const cx = facts.webhookCounterExample.source;
  assert.ok(has(cx.url, cx.quote), "evidence file repeats Wahoo's payload sentence");
  // Every vendor-dated ledger quote is repeated too.
  for (const f of ["oura", "polar", "whoop"]) for (const e of facts.formats[f].ledger.flatMap((c) => c.evidence)) assert.ok(has(e.url, e.quote), `${f}: ${e.quote}`);
  // Every session-dated ledger quote is in the evidence file.
  for (const f of facts.formatIds) for (const c of facts.formats[f].ledger) for (const e of c.evidence) {
    if (e.readOn === S.readOn) assert.ok(has(e.url, e.quote), `${f}.${c.prop}: ${e.quote}`);
  }
});

/* ── copy ── */

const allParagraphs = () => {
  const st = page.stationCopy(facts, beat);
  const fc = page.formatCopy(facts, beat);
  return [...Object.values(st).flatMap((s) => [...s.paragraphs, ...s.after]), ...Object.values(fc).flat(), ...page.LIMITS(facts)];
};

test("title, description and constants", () => {
  assert.equal(page.PATH, "/one-heartbeat");
  assert.equal(page.UPDATED, "2026-11-30");
  assert.ok(page.TITLE.length <= 45, `title ${page.TITLE.length}`);
  assert.ok(page.DESCRIPTION.length <= 155, `description ${page.DESCRIPTION.length}`);
  assert.equal(page.H1.toLowerCase(), page.TITLE.toLowerCase());
  assert.equal(titles.PAGE_H1["/one-heartbeat"], page.H1, "pageTitles.ts PAGE_H1 matches H1");
});

test("copy links only to the allowed internal paths", () => {
  const allowed = new Set(Object.values(facts.links));
  const links = allParagraphs().flat().filter((p) => typeof p === "object" && "a" in p);
  assert.ok(links.length >= 10);
  for (const l of links) assert.ok(allowed.has(l.href), l.href);
});

test("every quote in the copy is verbatim in the facts' evidence", () => {
  const quotes = new Set(facts.formatIds.flatMap((f) => facts.formats[f].ledger.flatMap((c) => c.evidence.map((e) => e.quote))));
  for (const f of ["oura", "polar", "whoop", "google-health-api"]) quotes.add(facts.formats[f].resolution.quote);
  const qs = allParagraphs().flat().filter((p) => typeof p === "object" && "q" in p);
  // The three vendor sentences are printed by the ladder from facts.formats[id].resolution, not by the copy.
  assert.ok(qs.length >= 9, `only ${qs.length} quotes in the copy`);
  for (const q of qs) {
    assert.ok(quotes.has(q.q), `not in the evidence: ${q.q}`);
    assert.match(q.url, /^https:\/\//);
  }
});

test("copy is interpolated from the facts and free of em dashes", () => {
  const text = [page.capsule(facts), ...allParagraphs().map(page.partsToText), ...page.PRIVACY, ...page.faqs(facts).flatMap((f) => [f.q, f.a])].join("\n");
  assert.ok(!text.includes("—"), "no em dashes");
  assert.ok(!text.includes("undefined") && !text.includes("[object"), "nothing left unfilled");
  const cap = page.capsule(facts);
  assert.match(cap, /Heart Rate Measurement \(0x2A37\)/);
  assert.match(cap, /1\/1024 second, when bit 4 of its flags is set/);
  assert.match(cap, /five-minute steps/);
  const st = page.stationCopy(facts, beat);
  assert.equal(page.partsToText(st.beat.paragraphs[0]), "At 72 beats per minute, the gap between one beat and the next is 833 ms (60,000 ÷ 72).");
  assert.match(page.partsToText(st.radio.after[0]), /So 833 ms goes on the air as 853 \(853 ÷ 1024 s\)\./);
  assert.match(page.partsToText(st.cloud.after[0]), /five minutes is about 360 beats behind one value/);
  assert.match(page.partsToText(st.database.paragraphs[0]), /The heartRate record has five fields: type, source, time, utcOffset and beatsPerMinute\./);
  assert.equal(page.partsToText(st.database.after[0]), "Of the six properties of the original beat, this row keeps two, and one more is optional.");
  // A strap's packet: the copy uses the packet's units, never a recomputation.
  const sp = page.stationCopy(facts, { bpm: 72, rrMs: 563, rr: { kind: "packet", units: 576 } });
  assert.equal(page.partsToText(sp.beat.paragraphs[0]), "This strap reports 72 beats per minute, and its last RR-interval puts 563 ms between two beats.");
  assert.match(page.partsToText(sp.radio.after[0]), / This packet's last RR-interval is 576, and 576 ÷ 1024 s is 563 ms\.$/);
  assert.ok(!page.partsToText(sp.radio.after[0]).includes("577"));
  const sa = page.stationCopy(facts, { bpm: 64, rrMs: 938, rr: { kind: "absent" } });
  assert.equal(page.partsToText(sa.beat.paragraphs[0]), "This strap reports 64 beats per minute. Its packet carries no RR-interval, so the gap shown, 938 ms, is only 60,000 ÷ 64.");
  assert.match(page.partsToText(sa.radio.after[0]), / This packet does not set that bit, so it says nothing about the gap between beats\.$/);
  assert.deepEqual(page.stationCopy(facts, { ...beat, rr: { kind: "derived" } }).beat, st.beat);
  // Radio and cloud openings say only what the sources say.
  assert.equal(page.partsToText(st.radio.paragraphs[0]), "The Bluetooth SIG defines a characteristic for this, Heart Rate Measurement (0x2A37): “The Heart Rate Measurement characteristic is used to represent data related to a heart rate measurement.” These are the bytes for this beat, built from the SIG's published structure and decoded again by the same code as the heart-rate lab.");
  assert.equal(page.partsToText(st.cloud.paragraphs[0]), "From here on the formats are web APIs, read from a vendor's servers. This page does not claim one beat visits every station: the stations are ordered by distance from the heart.");
  // A different beat moves the numbers.
  const st2 = page.stationCopy(facts, hj.beatFromBpm(60));
  assert.match(page.partsToText(st2.radio.after[0]), /1000 ms goes on the air as 1024/);
  assert.match(page.partsToText(st2.cloud.after[0]), /about 300 beats/);
  const fc = page.formatCopy(facts, beat);
  assert.deepEqual(Object.keys(fc).sort(), ["health-connect", "healthkit", "polar-webhook"]);
  assert.equal(page.partsToText(fc["polar-webhook"][0]), "Polar tells your server that new continuous heart-rate data exists with a notification. This is its documented CONTINUOUS_HEART_RATE example, verbatim. The ids and dates are Polar's, not yours.");
  assert.match(page.partsToText(fc["polar-webhook"][1]), /^Its fields: event, user_id, date, timestamp and url\. None is a heart rate, so your server calls back for the data\. The samples are behind the URL\.$/);
  assert.match(page.partsToText(st.webhook.after[0]), /^Not every vendor works this way: Wahoo's documented workout_summary payload has a heart-rate field, heart_rate_avg\. Checking that a notification is real is its own step: webhook verifier, with every documented payload on webhooks\. Other vendors' documented payloads are there too\.$/);
  assert.match(page.partsToText(fc.healthkit[0]), /Apple gives its unit family as count\/time and its values as discrete\./);
  assert.ok(!page.partsToText(fc.healthkit[0]).includes("described in"));
  assert.match(page.partsToText(fc.healthkit[0]), /The sample has a start date, an end date and a quantity, and Apple adds: “Sample data may be condensed and\/or coalesced by HealthKit\.” The gap between beats is not part of this type\. Apple has a separate object for beats, HKHeartbeatSeriesSample: /);
  assert.ok(!/one quantity|different object/.test(page.partsToText(fc.healthkit[0])));
  assert.match(page.partsToText(st.cloud.paragraphs[1]), /arrives as a string, in the range 1 to 300: “The heart rate value in beats per minute\.”/);
  assert.deepEqual(facts.googleHealth.bpmRange, { min: 1, max: 300 });
  assert.match(page.faqs(facts)[3].a, /^Polar's documented one does not\. Its CONTINUOUS_HEART_RATE notification has event, user_id, date, timestamp and url, and no heart rate: the url points at the data, which Polar describes as "Samples are recording in 5 minute intervals\." Your server fetches the samples after the notification arrives\. Wahoo's documented workout_summary payload does have a heart-rate field, heart_rate_avg, so it depends on the vendor\.$/);
  assert.match(page.faqs(facts)[0].a, /^Not in the Google Health API heart-rate type, the one cloud format this page reads field by field: a data point holds beatsPerMinute, sampleTime and metadata\. For Oura, Polar and WHOOP this page has read only the documented step, for example Oura's "Heart rate is provided at 5-minute increments\." The gap between beats is carried by a Bluetooth Heart Rate Measurement packet when bit 4 is set: "Each RR-Interval value is represented by a uint16 with 1\/1024 second as the unit\." Apple has a separate object for beats, /);
  assert.match(page.faqs(facts)[4].a, /turns off when you stop it, leave the tab or after a minute\.$/);
  assert.match(page.partsToText(fc["health-connect"][0]), /Its Metadata has seven properties/);
  // No writability claim at station 3.
  assert.equal(page.partsToText(st.phone.paragraphs[0]), "The next format is the phone's health store. HealthKit and Health Connect each define a heart-rate type, and neither has a wire format, so what you see is this page's encoding of the fields each one defines.");
  assert.ok(!/write|save/i.test(page.partsToText(st.phone.paragraphs[0])));
  assert.equal(page.faqs(facts).length, 5);
  assert.equal(page.PRIVACY.length, 3);
  assert.match(page.PRIVACY[0], /the page keeps only the last few seconds of those numbers\.$/);
  assert.match(page.PRIVACY[1], /^The pulse code makes no network request and stores nothing\. The site's ordinary analytics run here as on every page: a page view, once per session a landing event/);
  assert.match(page.PRIVACY[2], /after a minute\.$/);
  assert.ok(!/(strap|device) name/i.test(hj.shareText({ bpm: 72, hex: "16 48", source: "strap", kept: 2, optional: 1, total: 6, url: "u" })));
  const md = page.partsToMarkdown(st.radio.paragraphs[0]);
  assert.match(md, /\[heart-rate lab\]\(https:\/\/aifitnessapi\.com\/tools\/heart-rate-lab\)/);
});

test("no quote that reaches the page carries markup or a dropped-link gap", () => {
  const bad = (q) => /`|\(\s*\)|\(described in\b[^)]*\)|\s\.|\s{2}/.test(q);
  const copyQuotes = allParagraphs().flat().filter((p) => typeof p === "object" && "q" in p).map((p) => p.q);
  for (const q of copyQuotes) assert.ok(!bad(q), `copy quote: ${q}`);
  const faqText = page.faqs(facts).map((f) => f.a).join(" ");
  for (const m of faqText.matchAll(/"([^"]+)"/g)) assert.ok(!bad(m[1]), `faq quote: ${m[1]}`);
  for (const f of facts.formatIds) for (const c of facts.formats[f].ledger) for (const e of c.evidence) {
    assert.ok(!bad(e.quote), `${f}.${c.prop}: ${e.quote}`);
  }
  for (const f of ["google-health-api", "oura", "polar", "whoop"]) assert.ok(!bad(facts.formats[f].resolution.quote), f);
});

test("state glyphs and sentences agree with the states", () => {
  assert.deepEqual(Object.keys(page.STATE_GLYPH).sort(), facts.states.map((s) => s.id).sort());
  assert.deepEqual(page.STATE_GLYPH, { kept: "●", optional: "◐", elsewhere: "↗", reduced: "≈", gone: "○", unread: "?" });
  const interval = facts.props.find((p) => p.id === "interval");
  assert.equal(page.stateSentence(interval, facts.formats.gatt.ledger[0], "the Bluetooth packet"), "Beat-to-beat interval: optional in the Bluetooth packet.");
  for (const s of facts.states) assert.equal(page.stateSentence("X", { state: s.id }, "Y"), `X: ${s.label} in Y.`);
});
