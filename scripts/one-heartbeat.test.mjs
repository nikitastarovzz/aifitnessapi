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
    unified: { records: us.UNIFIED_RECORDS, timeFields: us.UNIFIED_TIME_FIELDS, converter: us.UNIFIED_CONVERTER, readOn: us.UNIFIED_READ_ON, schemaId: us.UNIFIED_SCHEMA_ID },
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
  assert.match(d("healthkit", "contact"), new RegExp(`none of the ${hkm.HK_METADATA_KEYS.length} metadata keys`));
  assert.match(d("healthkit", "contact"), /HKQuantitySample: quantity, count and quantityType; HKSample: startDate, endDate, hasUndeterminedDuration and sampleType; HKObject: uuid, metadata, device, sourceRevision and source \(deprecated\)/);
  assert.match(d("healthkit", "offset"), /none is a UTC offset\. The one time-zone item is the metadata key HKMetadataKeyTimeZone/);
  assert.match(d("polar-webhook", "rate"), /event, user_id, date, timestamp and url/);
  assert.match(d("unified", "contact"), /time, utcOffset and beatsPerMinute/);
});

test("the facts are plain JSON and small enough to pass as a prop", () => {
  const s = JSON.stringify(facts);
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
});

/* ── evidence ── */

test("session sources match the evidence file, row for row", () => {
  assert.ok(Array.isArray(evidenceFile) && evidenceFile.length >= 10);
  for (const r of evidenceFile) {
    assert.ok(r.claim && r.url && r.quote, JSON.stringify(r));
    assert.match(r.url, /^https:\/\//);
  }
  const has = (url, quote) => evidenceFile.some((r) => r.url === url && r.quote === quote);
  const S = hj.SESSION_SOURCES;
  for (const [url, q] of [
    [S.heartbeatSeries.url, S.heartbeatSeries.abstract],
    [S.heartbeatSeries.url, S.heartbeatSeries.query],
    [S.heartbeatSeries.url, S.heartbeatSeries.introducedQuote],
    [S.hcSample.url, S.hcSample.time],
    [S.hcSample.url, S.hcSample.beatsPerMinute],
    [S.hcMetadata.url, S.hcMetadata.summary],
    [S.hcMetadata.url, S.hcMetadata.device],
    [S.hcMetadata.url, S.hcMetadata.recordingMethod],
    [S.hcDevice.url, S.hcDevice.type],
    ...S.hkClasses.map((c) => [c.url, c.abstract]),
    [S.hkDevice.url, S.hkDevice.abstract],
  ]) assert.ok(has(url, q), `evidence file holds ${q}`);
  for (const id of ["oura", "polar", "whoop"]) {
    const r = facts.formats[id].resolution;
    assert.ok(has(r.url, r.quote), `evidence file repeats ${id}'s resolution sentence`);
  }
  for (const id of ["polar-webhook"]) {
    const e = facts.formats[id].ledger[0].evidence[0];
    assert.ok(has(e.url, e.quote), `evidence file repeats ${id}'s payload sentence`);
  }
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
  assert.match(page.partsToText(st.database.paragraphs[0]), /three fields: time, utcOffset and beatsPerMinute/);
  assert.equal(page.partsToText(st.database.after[0]), "Of the six properties of the original beat, this row keeps two, and one more is optional.");
  // A different beat moves the numbers.
  const st2 = page.stationCopy(facts, hj.beatFromBpm(60));
  assert.match(page.partsToText(st2.radio.after[0]), /1000 ms goes on the air as 1024/);
  assert.match(page.partsToText(st2.cloud.after[0]), /about 300 beats/);
  const fc = page.formatCopy(facts, beat);
  assert.deepEqual(Object.keys(fc).sort(), ["health-connect", "healthkit", "polar-webhook"]);
  assert.equal(page.partsToText(fc["polar-webhook"][0]), "When new data lands, the cloud tells your server that something changed. This is Polar's documented CONTINUOUS_HEART_RATE notification, verbatim. The ids and dates are Polar's, not yours.");
  assert.match(page.partsToText(fc["polar-webhook"][1]), /^Its fields: event, user_id, date, timestamp and url\. None is a heart rate, so your server calls back for the data\. The samples are behind the URL\.$/);
  assert.match(page.partsToText(st.webhook.after[0]), /webhooks\. Other vendors' documented payloads are there too\.$/);
  assert.match(page.partsToText(fc.healthkit[0]), /Apple gives its unit family as count\/time and its values as discrete\./);
  assert.ok(!page.partsToText(fc.healthkit[0]).includes("described in"));
  assert.match(page.partsToText(st.cloud.paragraphs[1]), /arrives as a string, in the range 1 to 300: “The heart rate value in beats per minute\.”/);
  assert.deepEqual(facts.googleHealth.bpmRange, { min: 1, max: 300 });
  assert.match(page.faqs(facts)[3].a, /^Polar's documented one does not\. Its CONTINUOUS_HEART_RATE notification has event, user_id, date, timestamp and url, and no heart rate: the url points at the data, which Polar describes as "Samples are recording in 5 minute intervals\." Your server fetches the samples after the notification arrives\.$/);
  assert.match(page.partsToText(fc["health-connect"][0]), /Its Metadata has seven properties/);
  // No writability claim at station 3.
  assert.equal(page.partsToText(st.phone.paragraphs[0]), "The next format is the phone's health store. HealthKit and Health Connect each define a heart-rate type, and neither has a wire format, so what you see is this page's encoding of the fields each one defines.");
  assert.ok(!/write|save/i.test(page.partsToText(st.phone.paragraphs[0])));
  assert.equal(page.faqs(facts).length, 5);
  assert.equal(page.PRIVACY.length, 3);
  assert.match(page.PRIVACY[1], /^The pulse code makes no network request and stores nothing\./);
  const md = page.partsToMarkdown(st.radio.paragraphs[0]);
  assert.match(md, /\[heart-rate lab\]\(https:\/\/aifitnessapi\.com\/tools\/heart-rate-lab\)/);
});

test("no quote that reaches the page carries markup or a dropped-link gap", () => {
  const bad = (q) => /`|\(\s*\)|\(described in \)|\s\.|\s{2}/.test(q);
  const copyQuotes = allParagraphs().flat().filter((p) => typeof p === "object" && "q" in p).map((p) => p.q);
  for (const q of copyQuotes) assert.ok(!bad(q), `copy quote: ${q}`);
  const faqText = page.faqs(facts).map((f) => f.a).join(" ");
  for (const m of faqText.matchAll(/"([^"]+)"/g)) assert.ok(!bad(m[1]), `faq quote: ${m[1]}`);
  // Ledger evidence may hold Apple's aggregation sentence (the reader checks it there); nothing else may.
  for (const f of facts.formatIds) for (const c of facts.formats[f].ledger) for (const e of c.evidence) {
    if (e.quote === facts.healthkit.aggregationEvidence) continue;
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
