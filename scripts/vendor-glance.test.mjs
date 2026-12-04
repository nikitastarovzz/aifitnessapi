/**
 * The per-vendor "at a glance" panel (src/lib/vendorGlance.mjs, wired by
 * src/lib/vendorGlanceData.ts; ops/VENDOR-GLANCE-2026-12-04.md).
 *
 *   node --test scripts/vendor-glance.test.mjs
 *
 * The glances are recompiled here from the raw data modules with the same
 * `compileVendorGlances` the build calls, and the whole 13 × 13 metric grid,
 * each vendor's rate kind and the tools offered are compared with tables
 * written out below, so a dataset change that flips a cell fails loudly
 * instead of changing the page.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadOpennessSources } from "./lib/openness-sources.mjs";

const at = (p) => new URL(`../${p}`, import.meta.url);
const load = (p) => import(at(p).href);

const [vg, vc, rl, oi, ie, oa, wp, wv, ss, tr, pt] = await Promise.all([
  load("src/lib/vendorGlance.mjs"),
  load("src/lib/vendorCoverage.mjs"),
  load("src/lib/rateLimitCalc.mjs"),
  load("src/lib/opennessIndex.mjs"),
  load("src/data/integrate.entries.ts"),
  load("src/data/oauthVendors.ts"),
  load("src/data/webhookPayloads.ts"),
  load("src/lib/webhookVerifier.mjs"),
  load("src/lib/starterScaffold.mjs"),
  load("src/lib/toolRegistry.ts"),
  load("src/data/pageTitles.ts"),
]);

// The read dates as src/lib/coverageView.ts computes them: each guide's `updated`.
const guideUpdated = (guide) => ie.integrateEntries.find((e) => e.slug === guide.slice("/integrate/".length))?.updated ?? "unknown";
const dates = (list) => Object.fromEntries(list.map((v) => [v.id, guideUpdated(v.guide)]));
// OPENNESS_UPDATED lives in src/lib/openness.ts, which imports with `@/`; read the literal.
const OPENNESS_UPDATED = readFileSync(at("src/lib/openness.ts"), "utf8").match(/export const OPENNESS_UPDATED = "(\d{4}-\d{2}-\d{2})"/)[1];
const opennessDerived = oi.deriveOpenness(await loadOpennessSources());

function inputs() {
  return {
    coverage: {
      metrics: vc.COVERAGE_METRICS,
      vendors: vc.COVERAGE_VENDORS,
      deliveryLabels: vc.DELIVERY_LABELS,
      kindLabels: vc.KIND_LABELS,
      cellState: vc.cellState,
      pushes: vc.pushes,
      stateToSearch: vc.coverageStateToSearch,
      checked: dates(vc.COVERAGE_VENDORS),
    },
    rate: {
      vendors: rl.RATE_LIMIT_VENDORS,
      notDocumented: rl.NOT_DOCUMENTED,
      windowLabel: rl.windowLabel,
      checked: dates([...rl.RATE_LIMIT_VENDORS, ...rl.NOT_DOCUMENTED]),
    },
    openness: {
      checks: oi.OPENNESS_CHECKS,
      vendors: opennessDerived,
      notScored: oi.OPENNESS_NOT_SCORED,
      statusLabels: oi.STATUS_LABEL,
      path: oi.OPENNESS_PATH,
      vendorAnchor: oi.vendorAnchor,
      updated: OPENNESS_UPDATED,
    },
    tools: {
      names: { ...Object.fromEntries(tr.ALL_TOOLS.map((t) => [t.path, t.name])), "/webhooks": pt.PAGE_H1["/webhooks"] },
      oauth: oa.OAUTH_VENDORS,
      verifier: wv.WEBHOOK_VENDORS,
      scaffold: ss.SCAFFOLD_VENDORS,
      webhookPayloads: wp.WEBHOOK_VENDORS,
    },
  };
}

const compiled = vg.compileVendorGlances(inputs());
const glances = Object.values(compiled.glances);

const PATHS = [
  "/integrate/oura-api",
  "/integrate/whoop-api",
  "/integrate/garmin-api",
  "/integrate/polar-api",
  "/integrate/withings-api",
  "/integrate/strava-api",
  "/integrate/suunto-api",
  "/integrate/coros-api",
  "/integrate/wahoo-api",
  "/integrate/dexcom-api",
  "/integrate/concept2-api",
  "/integrate/terra-api",
  "/integrate/samsung-health-api",
];

// Columns in COVERAGE_METRICS order:
// heart-rate hrv sleep steps workouts gps-route spo2 respiration temperature body vo2max glucose stress
// Y = yes (documented), N = no (the docs say no), ? = unknown.
// Checked by hand against src/lib/vendorCoverage.mjs: Oura heart-rate Y,
// Suunto sleep N and body N, Dexcom glucose Y, Samsung glucose Y, COROS stress Y.
const EXPECTED_GRID = {
  oura: "Y?YY??Y??YY?Y",
  whoop: "YYYYY????Y??Y",
  garmin: "YYYYY?YY?Y??Y",
  polar: "Y?YYYYY?Y????",
  withings: "Y?YYY????Y?Y?",
  strava: "????Y????????",
  suunto: "YYNYYY???N???",
  coros: "YY?YYY????Y?Y",
  wahoo: "????Y????????",
  dexcom: "???????????Y?",
  concept2: "????Y????????",
  terra: "??Y?Y????Y???",
  samsung: "Y?YYYYY?YY?Y?",
};

const EXPECTED_RATE = {
  oura: "limits",
  whoop: "limits",
  garmin: "not-documented",
  polar: "limits",
  withings: "limits",
  strava: "limits",
  suunto: "not-documented",
  coros: "limits",
  wahoo: "limits",
  dexcom: "limits",
  concept2: "unlimited",
  terra: "limits",
  samsung: "not-documented",
};

const httpsUrl = (u) => typeof u === "string" && /^https:\/\/\S+$/.test(u);
const quoted = (src) => !!src && typeof src.quote === "string" && src.quote.trim() !== "" && httpsUrl(src.url);
const clone = (x) => structuredClone(x);

test("13 glances, keyed by the 13 /integrate guide paths", () => {
  assert.equal(vg.GLANCE_VENDOR_COUNT, 13);
  assert.deepEqual(Object.keys(compiled.glances), PATHS);
  for (const [path, g] of Object.entries(compiled.glances)) {
    assert.equal(g.path, path);
    assert.equal(vg.glanceHeading(g), `${g.name} at a glance`);
    assert.equal(g.kindLabel, vc.KIND_LABELS[g.kind]);
    assert.match(g.checked.coverage, /^\d{4}-\d{2}-\d{2}$/, g.id);
  }
  assert.deepEqual(compiled.metrics, vc.COVERAGE_METRICS.map((m) => ({ id: m.id, label: m.label })));
  assert.deepEqual(compiled.checks.map((c) => c.id), oi.OPENNESS_CHECKS.map((c) => c.id));
});

test("the 13 × 13 metric grid equals the pinned table", () => {
  const ab = { yes: "Y", no: "N", unknown: "?" };
  const grid = Object.fromEntries(glances.map((g) => [g.id, g.metrics.map((m) => ab[m.state]).join("")]));
  assert.deepEqual(grid, EXPECTED_GRID);
  for (const g of glances) {
    assert.deepEqual(g.metrics.map((m) => m.id), vc.COVERAGE_METRICS.map((m) => m.id), g.id);
    for (const m of g.metrics) {
      if (m.state === "unknown") assert.deepEqual([m.note, m.res, m.src], [null, null, null], `${g.id} ${m.id}`);
      assert.ok(vg.stateSentence(m).startsWith(`${m.label}: `));
    }
  }
  assert.equal(vg.stateSentence({ label: "Sleep", state: "yes" }), "Sleep: documented.");
  assert.equal(vg.stateSentence({ label: "Sleep", state: "no" }), "Sleep: the docs say no.");
  assert.equal(vg.stateSentence({ label: "Glucose", state: "unknown" }), "Glucose: not found in the pages read.");
});

test("every yes/no cell, delivery, history, resolution and rate row carries a quote and an https url", () => {
  for (const g of glances) {
    for (const m of g.metrics) if (m.state !== "unknown") assert.ok(quoted(m.src) && m.note, `${g.id} ${m.id}`);
    for (const d of g.delivery) {
      assert.ok(quoted(d.src), `${g.id} delivery ${d.mode}`);
      assert.equal(d.label, vc.DELIVERY_LABELS[d.mode]);
    }
    for (const h of g.history) assert.ok(quoted(h.src), `${g.id} history`);
    for (const r of g.resolution ?? []) assert.ok(quoted(r.src), `${g.id} resolution`);
    if (g.rate.kind === "limits") {
      for (const r of g.rate.rows) assert.ok(quoted(r.src), `${g.id} rate ${r.label}`);
      if (g.rate.scopeNote) assert.ok(quoted(g.rate.scopeNote.src), `${g.id} scope note`);
    }
    if (g.rate.kind === "unlimited") assert.ok(quoted(g.rate.src), `${g.id} unlimited`);
    if (g.rate.kind === "not-documented" && g.rate.src) assert.ok(quoted(g.rate.src), `${g.id} not documented`);
    for (const s of vg.glanceSources(g)) assert.ok(quoted(s), `${g.id} source`);
    assert.equal(g.pushes, vc.pushes(vc.COVERAGE_VENDORS.find((v) => v.id === g.id)));
  }
});

test("rate kind per vendor equals the pinned map; no vendor falls to 'none'", () => {
  assert.deepEqual(Object.fromEntries(glances.map((g) => [g.id, g.rate.kind])), EXPECTED_RATE);
  // Samsung's NOT_DOCUMENTED row carries a reason and no source.
  const samsung = compiled.glances["/integrate/samsung-health-api"].rate;
  assert.equal(samsung.kind, "not-documented");
  assert.equal(samsung.src, null);
  assert.ok(samsung.reason.length > 0);
  for (const g of glances) assert.equal(g.checked.rate, g.rate.kind === "none" ? null : guideUpdated(g.path));
});

test("rate rows read as /tools/rate-limit-calculator prints them (coverageView.ts limitRows)", () => {
  // coverageView.ts's SCOPE_TEXT, read from its source so a change there fails here.
  const view = readFileSync(at("src/lib/coverageView.ts"), "utf8");
  const scope = Function(`return (${view.match(/const SCOPE_TEXT: Record<string, string> = (\{[^}]*\});/)[1]})`)();
  assert.deepEqual(vg.SCOPE_TEXT, scope);
  assert.ok(
    view.includes('allowed: `${l.max.toLocaleString("en-US")}${l.perUser ? ` + ${l.perUser} × users` : ""} ${l.unit === "days" ? "requested days" : "requests"} per ${windowLabel(l.window)}`'),
    "coverageView.ts limitRows changed its formula: update limitAllowed and this test",
  );
  const limitRows = (v) =>
    v.tiers.flatMap((t) =>
      t.limits.map((l) => ({
        tier: t.label,
        label: l.label,
        allowed: `${l.max.toLocaleString("en-US")}${l.perUser ? ` + ${l.perUser} × users` : ""} ${l.unit === "days" ? "requested days" : "requests"} per ${rl.windowLabel(l.window)}`,
        scope: scope[l.scope],
        src: { quote: l.src.quote, url: l.src.url, ev: l.src.ev },
      })),
    );
  for (const g of glances) {
    const v = rl.RATE_LIMIT_VENDORS.find((x) => x.id === g.id);
    if (g.rate.kind === "limits") assert.deepEqual(g.rate.rows.map(({ qualifier: _q, ...row }) => row), limitRows(v), g.id); // qualifier is the panel's own, tested below
  }
  const oura = compiled.glances["/integrate/oura-api"].rate;
  assert.ok(oura.rows.some((r) => r.allowed === "5,000 requests per 5 minutes"), "Oura's 5,000 per 5 minutes");
});

test("access is present exactly for openness vendors among the 13, with the derived statuses", () => {
  const scored = new Set(oi.OPENNESS_VENDORS.map((v) => v.id));
  for (const g of glances) {
    if (!scored.has(g.id)) {
      assert.equal(g.access, null, g.id);
      assert.equal(g.checked.openness, null);
      continue;
    }
    const derived = opennessDerived.find((v) => v.id === g.id);
    assert.equal(g.access.length, 8, g.id);
    assert.deepEqual(g.access.map((c) => c.id), oi.OPENNESS_CHECKS.map((c) => c.id));
    assert.deepEqual(g.access.map((c) => c.status), oi.OPENNESS_CHECKS.map((c) => derived.cells[c.id].status), g.id);
    for (const c of g.access) assert.equal(c.statusLabel, oi.STATUS_LABEL[c.status]);
    assert.equal(g.accessNote, null);
    assert.equal(g.checked.openness, OPENNESS_UPDATED);
    const s = vg.glanceSummary(g);
    assert.equal(s.accessDocumented, derived.documented, g.id);
    assert.equal(s.accessApplicable, derived.applicable, g.id);
  }
  // Only Samsung is outside the index, and OPENNESS_NOT_SCORED names it.
  assert.deepEqual(glances.filter((g) => !g.access).map((g) => g.id), ["samsung"]);
  const samsung = compiled.glances["/integrate/samsung-health-api"];
  assert.equal(samsung.accessNote, oi.OPENNESS_NOT_SCORED.find((n) => n.name.includes("Samsung Health Data SDK")).reason);
});

test("tool links: offered exactly where the tool's dataset holds the vendor, and they round-trip", () => {
  const ids13 = vc.COVERAGE_VENDORS.map((v) => v.id);
  const datasetIds = {
    oauth: oa.OAUTH_VENDORS.map((v) => v.id),
    "webhook-verifier": wv.WEBHOOK_VENDORS.map((v) => v.id),
    scaffold: ss.SCAFFOLD_VENDORS.map((v) => v.id),
    "webhook-payloads": wp.WEBHOOK_VENDORS.map((v) => v.id),
    coverage: ids13,
    "rate-limits": rl.RATE_LIMIT_VENDORS.map((v) => v.id),
    openness: oi.OPENNESS_VENDORS.map((v) => v.id),
  };
  const names = inputs().tools.names;
  for (const id of vg.TOOL_IDS) {
    const offered = glances.filter((g) => g.tools.some((t) => t.id === id)).map((g) => g.id).sort();
    assert.deepEqual(offered, ids13.filter((x) => datasetIds[id].includes(x)).sort(), id);
  }
  for (const g of glances) {
    assert.deepEqual(g.tools.map((t) => t.id), vg.TOOL_IDS.filter((id) => g.tools.some((t) => t.id === id)), `${g.id} order`);
    for (const t of g.tools) {
      assert.match(t.href, /^\/[a-z]/, `${g.id} ${t.id}`);
      assert.ok(!t.href.startsWith("//"));
      const u = new URL(t.href, "https://example.test");
      assert.equal(u.pathname, vg.TOOL_PATHS[t.id]);
      assert.equal(t.name, names[u.pathname]);
      assert.equal(t.does, vg.TOOL_DOES[t.id]);
      assert.equal(t.label, vg.TOOL_LABEL[t.id]);
      assert.ok(t.label.length <= 28, `${t.id} label fits a phone button`);
      if (u.searchParams.has("vendor")) assert.equal(vg.parseVendorParam(u.search, datasetIds[t.id]), g.id, `${g.id} ${t.id}`);
    }
    const href = (id) => g.tools.find((t) => t.id === id)?.href;
    assert.equal(href("coverage"), `/tools/api-coverage-matrix${vc.coverageStateToSearch({ vendors: [g.id] })}`);
    assert.deepEqual(vc.parseCoverageState(new URL(href("coverage"), "https://x.test").search, ids13).vendors, [g.id]);
    if (href("webhook-payloads")) assert.equal(href("webhook-payloads"), `/webhooks#${g.id}`);
    if (href("openness")) assert.equal(href("openness"), `/openness-index#${oi.vendorAnchor(g.id)}`);
  }
  assert.equal(names["/webhooks"], pt.PAGE_H1["/webhooks"]);
  // The calculator's anchors: `limits-<id>` for vendors with tiers, `none` for Concept2's "not rate limited".
  const page = readFileSync(at("src/app/tools/rate-limit-calculator/page.tsx"), "utf8");
  assert.ok(page.includes("id={`limits-${v.id}`}") && page.includes('id="none"'), "rate-limit calculator anchors moved");
  assert.equal(compiled.glances["/integrate/oura-api"].tools.find((t) => t.id === "rate-limits").href, "/tools/rate-limit-calculator#limits-oura");
  assert.equal(compiled.glances["/integrate/concept2-api"].tools.find((t) => t.id === "rate-limits").href, "/tools/rate-limit-calculator#none");
});

test("every id shared with a tool dataset names the same guide", () => {
  const guides = Object.fromEntries(vc.COVERAGE_VENDORS.map((v) => [v.id, v.guide]));
  for (const list of [oa.OAUTH_VENDORS, wp.WEBHOOK_VENDORS, ss.SCAFFOLD_VENDORS, rl.RATE_LIMIT_VENDORS, rl.NOT_DOCUMENTED, oi.OPENNESS_VENDORS])
    for (const e of list) {
      if (guides[e.id]) assert.equal(e.guide, guides[e.id], e.id);
      const byGuide = vc.COVERAGE_VENDORS.find((v) => v.guide === e.guide);
      if (byGuide) assert.equal(e.id, byGuide.id, e.guide);
    }
  // google-health is in four tool datasets but is not an /integrate guide and not one of the 13.
  assert.ok(!glances.some((g) => g.id === "google-health"));
});

test("summarySentence reads as plain English for all 13", () => {
  for (const g of glances) {
    const s = vg.summarySentence(g);
    assert.doesNotMatch(s, /undefined|null|NaN|—/, g.id);
    assert.match(s, /^In the pages this site read, \d+ of 13 tracked metrics (is|are) documented/, g.id);
    assert.ok(s.endsWith("."), g.id);
    const sum = vg.glanceSummary(g);
    assert.equal(sum.documented + sum.saysNo + sum.unknown, 13);
    assert.equal(sum.total, 13);
    assert.ok(s.startsWith(`In the pages this site read, ${sum.documented} of 13`));
  }
  const s = (path) => vg.summarySentence(compiled.glances[path]);
  assert.equal(s("/integrate/strava-api"), "In the pages this site read, 1 of 13 tracked metrics is documented, data arrives by webhook or pull, and 6 of 8 developer basics are documented.");
  assert.equal(s("/integrate/garmin-api"), "In the pages this site read, 9 of 13 tracked metrics are documented, data arrives by push or pull, and 1 of 8 developer basics is documented.");
  assert.equal(s("/integrate/polar-api"), "In the pages this site read, 7 of 13 tracked metrics are documented, data arrives by webhook or pull, and 5 of the 7 developer basics that apply are documented.");
  assert.equal(s("/integrate/samsung-health-api"), "In the pages this site read, 9 of 13 tracked metrics are documented and data is read on the device.");
  assert.equal(s("/integrate/dexcom-api"), "In the pages this site read, 1 of 13 tracked metrics is documented, data arrives by pull, and 4 of 8 developer basics are documented.");
  // Synthetic: no delivery at all.
  const bare = { ...compiled.glances["/integrate/samsung-health-api"], delivery: [] };
  assert.equal(vg.summarySentence(bare), "In the pages this site read, 9 of 13 tracked metrics are documented and no delivery method is documented in the pages read.");
});

test("parseVendorParam keeps only an exact, allowed, unambiguous id", () => {
  const ids = ["oura", "whoop", "google-health"];
  assert.equal(vg.parseVendorParam("?vendor=oura", ids), "oura");
  assert.equal(vg.parseVendorParam("vendor=whoop", ids), "whoop");
  assert.equal(vg.parseVendorParam("?vendor=google-health&x=1", ids), "google-health");
  assert.equal(vg.parseVendorParam("?vendor=oura&vendor=oura", ids), "oura");
  assert.equal(vg.parseVendorParam("?vendor=oura&vendor=whoop", ids), null);
  assert.equal(vg.parseVendorParam("?vendor=OURA", ids), null);
  assert.equal(vg.parseVendorParam("?vendor=Oura", ids), null);
  assert.equal(vg.parseVendorParam("?vendor=%20oura", ids), null);
  assert.equal(vg.parseVendorParam("?vendor=garmin", ids), null);
  assert.equal(vg.parseVendorParam("?vendor=", ids), null);
  assert.equal(vg.parseVendorParam("?vendor", ids), null);
  assert.equal(vg.parseVendorParam("", ids), null);
  assert.equal(vg.parseVendorParam("?v=oura", ids), null);
  assert.equal(vg.parseVendorParam("?vendor=<script>", ids), null);
  assert.equal(vg.parseVendorParam("?vendor=oura%00", ids), null);
  assert.equal(vg.parseVendorParam("?vendor=__proto__", ids), null);
  assert.equal(vg.parseVendorParam(undefined, ids), null);
  assert.equal(vg.parseVendorParam("?vendor=oura", []), null);
});

test("compile throws on a doctored input", () => {
  const throwsWith = (mutate, re) => {
    const i = inputs();
    i.coverage.vendors = clone(vc.COVERAGE_VENDORS);
    i.rate.vendors = clone(rl.RATE_LIMIT_VENDORS);
    mutate(i);
    assert.throws(() => vg.compileVendorGlances(i), re);
  };
  throwsWith((i) => i.coverage.vendors.pop(), /expected 13 coverage vendors, got 12/);
  throwsWith((i) => (i.coverage.vendors[0].cells["heart-rate"].src.quote = " "), /oura: heart-rate is "yes" without a quote/);
  throwsWith((i) => (i.coverage.vendors[6].no.sleep.src.url = "http://example.com"), /suunto: sleep is "no" without a quote/);
  throwsWith((i) => (i.coverage.vendors[1].guide = "/integrate/oura-api"), /shared by two vendors/);
  throwsWith((i) => (i.coverage.vendors[1].guide = "/whoop-api"), /not under \/integrate\//);
  throwsWith((i) => (i.coverage.vendors[0].delivery[0].src.quote = ""), /oura: delivery 0/);
  throwsWith((i) => (i.coverage.vendors[0].history[0].src.quote = ""), /oura: history 0/);
  throwsWith((i) => (i.rate.vendors[0].tiers[0].limits[0].src.quote = ""), /whoop: rate limit/);
  throwsWith((i) => (i.rate.vendors.find((v) => v.id === "concept2").unlimited.src.url = ""), /concept2: unlimited/);
  throwsWith((i) => delete i.tools.names["/tools/oauth-playground"], /tool oauth: no name/);
  throwsWith((i) => delete i.tools.names["/webhooks"], /tool webhook-payloads: no name/);
  throwsWith((i) => (i.tools.oauth = [...i.tools.oauth, { id: "oura-ring", guide: "/integrate/oura-api" }]), /oura-ring names \/integrate\/oura-api/);
});

test("rowQualifier names what a limit applies to only when the label says so", () => {
  assert.equal(vg.rowQualifier("non-upload, per 15 minutes"), "non-upload");
  assert.equal(vg.rowQualifier("overall, per day"), "overall");
  assert.equal(vg.rowQualifier("per minute"), null);
  assert.equal(vg.rowQualifier("requested days per hour, per user"), null);
  assert.equal(vg.rowQualifier("per minute, per caller"), null);
  const strava = glances.find((g) => g.id === "strava");
  assert.deepEqual(strava.rate.rows.filter((r) => r.tier === strava.rate.rows[0].tier).map((r) => r.qualifier), ["non-upload", "non-upload", "overall", "overall"]);
  for (const g of glances) if (g.id !== "strava" && g.rate.kind === "limits") for (const r of g.rate.rows) assert.equal(r.qualifier, null, `${g.id} ${r.label}`);
});
