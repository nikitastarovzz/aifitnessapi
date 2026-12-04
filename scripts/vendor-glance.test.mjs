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
    if (g.rate.kind === "limits") for (const r of g.rate.rows) assert.ok(quoted(r.src), `${g.id} rate ${r.label}`);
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
    // qualifier and scopeLabel are the panel's own, tested below and in the next test.
    if (g.rate.kind === "limits") assert.deepEqual(g.rate.rows.map(({ qualifier: _q, scopeLabel: _s, ...row }) => row), limitRows(v), g.id);
  }
  const oura = compiled.glances["/integrate/oura-api"].rate;
  assert.ok(oura.rows.some((r) => r.allowed === "5,000 requests per 5 minutes"), "Oura's 5,000 per 5 minutes");
});

test("the panel's rate block speaks for the vendor, not the calculator", () => {
  assert.deepEqual(vg.PANEL_SCOPE, { app: "per app", user: "per user", unstated: "the pages read do not say whether per app or per user" });
  for (const g of glances) {
    if (g.rate.kind !== "limits") continue;
    const v = rl.RATE_LIMIT_VENDORS.find((x) => x.id === g.id);
    // No scope note: those sentences describe what the calculator assumes.
    assert.ok(!("scopeNote" in g.rate), g.id);
    assert.deepEqual(g.rate.rows.map((r) => r.scopeLabel), v.tiers.flatMap((t) => t.limits.map((l) => vg.PANEL_SCOPE[l.scope])), g.id);
    for (const r of g.rate.rows) assert.doesNotMatch(r.scopeLabel, /applied|whole app/, g.id);
    assert.equal(g.rate.moreTiers, v.tiers.length - 1, g.id);
    assert.equal(g.rate.tiersHref, `/tools/rate-limit-calculator#limits-${g.id}`, g.id);
    // A scope note's quote reaches the Sources block only when a limit row quotes the same sentence.
    const noteQuote = v.scopeNote?.src.quote;
    if (noteQuote && !g.rate.rows.some((r) => r.src.quote === noteQuote))
      assert.ok(!vg.glanceSources(g).some((s) => s.quote === noteQuote), `${g.id} scope note quote leaked`);
  }
  const more = Object.fromEntries(glances.filter((g) => g.rate.kind === "limits").map((g) => [g.id, g.rate.moreTiers]));
  assert.deepEqual(more, { oura: 0, whoop: 0, polar: 0, withings: 0, strava: 1, coros: 0, wahoo: 1, dexcom: 0, terra: 0 });
  // Wahoo publishes no scope for its limits; Oura and COROS neither.
  for (const id of ["wahoo", "oura", "coros"]) {
    const g = glances.find((x) => x.id === id);
    for (const r of g.rate.rows) assert.equal(r.scopeLabel, vg.PANEL_SCOPE.unstated, `${id} ${r.label}`);
  }
});

test("access is present exactly for openness vendors among the 13, with the derived statuses", () => {
  const scored = new Set(oi.OPENNESS_VENDORS.map((v) => v.id));
  for (const g of glances) {
    if (!scored.has(g.id)) {
      assert.equal(g.access, null, g.id);
      assert.equal(g.checked.opennessCompiled, null);
      assert.equal(g.accessNote, vg.ACCESS_NOT_SCORED);
      continue;
    }
    const derived = opennessDerived.find((v) => v.id === g.id);
    assert.equal(g.access.length, 8, g.id);
    assert.deepEqual(g.access.map((c) => c.id), oi.OPENNESS_CHECKS.map((c) => c.id));
    assert.deepEqual(g.access.map((c) => c.status), oi.OPENNESS_CHECKS.map((c) => derived.cells[c.id].status), g.id);
    for (const c of g.access) assert.equal(c.statusLabel, oi.STATUS_LABEL[c.status]);
    assert.equal(g.accessNote, null);
    assert.equal(g.checked.opennessCompiled, OPENNESS_UPDATED);
    const s = vg.glanceSummary(g);
    assert.equal(s.accessDocumented, derived.documented, g.id);
    assert.equal(s.accessApplicable, derived.applicable, g.id);
  }
  // Only Samsung is outside the index. Its note is the constant, never an
  // OPENNESS_NOT_SCORED reason (that list's "no developer account" contradicts
  // Samsung's own partnership requirement).
  assert.deepEqual(glances.filter((g) => !g.access).map((g) => g.id), ["samsung"]);
  assert.equal(vg.ACCESS_NOT_SCORED, "Not scored in the openness index.");
  for (const n of oi.OPENNESS_NOT_SCORED) for (const g of glances) assert.notEqual(g.accessNote, n.reason, g.id);
});

test("sourcesLine names read dates as read and the openness date as compiled", () => {
  const line = (path) => vg.sourcesLine(compiled.glances[path]);
  const oura = compiled.glances["/integrate/oura-api"].checked;
  assert.equal(line("/integrate/oura-api"), `Sources read: coverage ${oura.coverage}, limits ${oura.rate}. Developer basics compiled ${OPENNESS_UPDATED}.`);
  const sam = compiled.glances["/integrate/samsung-health-api"].checked;
  assert.equal(line("/integrate/samsung-health-api"), `Sources read: coverage ${sam.coverage}, limits ${sam.rate}.`);
  const bare = { ...compiled.glances["/integrate/samsung-health-api"], checked: { coverage: "2026-01-02", rate: null, opennessCompiled: null } };
  assert.equal(vg.sourcesLine(bare), "Sources read: coverage 2026-01-02.");
  for (const g of glances) {
    assert.doesNotMatch(vg.sourcesLine(g), /undefined|null|NaN|unknown/, g.id);
    assert.ok(!vg.sourcesLine(g).includes(`read: coverage ${OPENNESS_UPDATED}, basics`), g.id);
  }
});

test("vendorGlanceData.ts wires the real date maps and datasets to the right inputs", () => {
  // The build module imports with `@/`, so plain node cannot run it; read its
  // source instead and hold each input to the export that must feed it.
  const src = readFileSync(at("src/lib/vendorGlanceData.ts"), "utf8");
  const block = (name, next) => {
    const m = src.match(new RegExp(`\\n    ${name}: \\{([\\s\\S]*?)\\n    ${next}: `));
    assert.ok(m, `no ${name} block before ${next}`);
    return m[1];
  };
  const coverage = block("coverage", "rate");
  const rateBlock = src.match(/\n    rate: \{([^}]*)\}/)?.[1];
  const openness = block("openness", "tools");
  assert.ok(rateBlock, "no rate block");
  assert.match(coverage, /\bchecked: COVERAGE_CHECKED,/);
  assert.match(coverage, /\bvendors: COVERAGE_VENDORS,/);
  assert.match(rateBlock, /\bchecked: RATE_CHECKED\b/);
  assert.match(rateBlock, /\bvendors: RATE_LIMIT_VENDORS\b/);
  assert.match(rateBlock, /\bnotDocumented: NOT_DOCUMENTED\b/);
  assert.match(openness, /\bupdated: OPENNESS_UPDATED,/);
  assert.match(openness, /\bvendors: opennessVendors\(\),/);
  assert.doesNotMatch(src, /checked: RATE_CHECKED[\s\S]*coverage: \{/);
  // Each name comes from the module that defines it.
  assert.match(src, /import \{ COVERAGE_CHECKED, RATE_CHECKED \} from "@\/lib\/coverageView";/);
  assert.match(src, /import \{ OPENNESS_UPDATED, opennessVendors \} from "@\/lib\/openness";/);
  assert.match(src, /webhookPayloads: WEBHOOK_DOCS,/);
  assert.match(src, /import \{ WEBHOOK_VENDORS as WEBHOOK_DOCS \} from "@\/data\/webhookPayloads";/);
  assert.match(src, /verifier: VERIFIER_VENDORS/);
  assert.match(src, /import \{ WEBHOOK_VENDORS as VERIFIER_VENDORS \} from "@\/lib\/webhookVerifier\.mjs";/);
  // And the maps differ in a way a swap would show: OPENNESS_UPDATED is no guide's date for most vendors.
  assert.ok(glances.some((g) => g.checked.coverage !== OPENNESS_UPDATED));
});

// Tool ids per vendor, in panel order.
const EXPECTED_TOOLS = {
  oura: ["oauth", "webhook-verifier", "scaffold", "webhook-payloads", "coverage", "rate-limits", "openness"],
  whoop: ["oauth", "webhook-verifier", "scaffold", "webhook-payloads", "coverage", "rate-limits", "openness"],
  garmin: ["coverage", "openness"],
  polar: ["oauth", "webhook-verifier", "scaffold", "webhook-payloads", "coverage", "rate-limits", "openness"],
  withings: ["oauth", "webhook-verifier", "webhook-payloads", "coverage", "rate-limits", "openness"],
  strava: ["oauth", "webhook-verifier", "scaffold", "webhook-payloads", "coverage", "rate-limits", "openness"],
  suunto: ["oauth", "coverage", "openness"],
  coros: ["coverage", "rate-limits", "openness"],
  wahoo: ["oauth", "webhook-verifier", "scaffold", "webhook-payloads", "coverage", "rate-limits", "openness"],
  dexcom: ["oauth", "coverage", "rate-limits", "openness"],
  concept2: ["coverage", "openness"],
  terra: ["webhook-verifier", "webhook-payloads", "coverage", "rate-limits", "openness"],
  samsung: ["coverage"],
};

test("tool links equal the pinned table, and each clause holds for each vendor offered", () => {
  assert.deepEqual(Object.fromEntries(glances.map((g) => [g.id, g.tools.map((t) => t.id)])), EXPECTED_TOOLS);
  const ids13 = vc.COVERAGE_VENDORS.map((v) => v.id);
  // Computed independently from each dataset, with the condition that makes its clause true.
  const datasetIds = {
    oauth: oa.OAUTH_VENDORS.filter((v) => v.authorizeUrl && v.tokenUrl).map((v) => v.id),
    "webhook-verifier": wv.WEBHOOK_VENDORS.map((v) => v.id),
    scaffold: ss.SCAFFOLD_VENDORS.filter((v) => v.authorizeUrl && v.tokenUrl && v.webhook?.kind).map((v) => v.id),
    "webhook-payloads": wp.WEBHOOK_VENDORS.filter((v) => v.payloads.length >= 1).map((v) => v.id),
    coverage: ids13,
    "rate-limits": rl.RATE_LIMIT_VENDORS.filter((v) => v.tiers.length >= 1 && v.tiers.every((t) => t.limits.length >= 1)).map((v) => v.id),
    openness: opennessDerived.filter((v) => Object.keys(v.cells).length === 8).map((v) => v.id),
  };
  const allowed = {
    oauth: oa.OAUTH_VENDORS.map((v) => v.id),
    "webhook-verifier": wv.WEBHOOK_VENDORS.map((v) => v.id),
    scaffold: ss.SCAFFOLD_VENDORS.map((v) => v.id),
  };
  // Suunto has an entry in the payload library but no documented payload.
  assert.deepEqual(wp.WEBHOOK_VENDORS.find((v) => v.id === "suunto").payloads, []);
  assert.ok(!EXPECTED_TOOLS.suunto.includes("webhook-payloads"));
  // Concept2 is "not rate limited": no tiers, so nothing to calculate and no link.
  assert.equal(rl.RATE_LIMIT_VENDORS.find((v) => v.id === "concept2").tiers.length, 0);
  // The OAuth clause names no scopes: Dexcom and Suunto list none.
  assert.deepEqual(oa.OAUTH_VENDORS.filter((v) => ids13.includes(v.id) && v.scopes.length === 0).map((v) => v.id).sort(), ["dexcom", "suunto"]);
  assert.doesNotMatch(vg.TOOL_DOES.oauth, /scope/);
  assert.match(vg.TOOL_DOES.coverage, /\brow\b/);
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
      if (u.searchParams.has("vendor")) assert.equal(vg.parseVendorParam(u.search, allowed[t.id]), g.id, `${g.id} ${t.id}`);
    }
    const href = (id) => g.tools.find((t) => t.id === id)?.href;
    assert.equal(href("coverage"), `/tools/api-coverage-matrix${vc.coverageStateToSearch({ vendors: [g.id] })}`);
    assert.deepEqual(vc.parseCoverageState(new URL(href("coverage"), "https://x.test").search, ids13).vendors, [g.id]);
    if (href("webhook-payloads")) assert.equal(href("webhook-payloads"), `/webhooks#${g.id}`);
    if (href("openness")) assert.equal(href("openness"), `/openness-index#${oi.vendorAnchor(g.id)}`);
  }
  assert.equal(names["/webhooks"], pt.PAGE_H1["/webhooks"]);
  // The calculator's anchor: `limits-<id>`, rendered for vendors with tiers.
  const page = readFileSync(at("src/app/tools/rate-limit-calculator/page.tsx"), "utf8");
  assert.ok(page.includes("id={`limits-${v.id}`}") && page.includes("ALL_RATE_VENDORS.filter((v) => v.tiers.length)"), "rate-limit calculator anchors moved");
  assert.equal(compiled.glances["/integrate/oura-api"].tools.find((t) => t.id === "rate-limits").href, "/tools/rate-limit-calculator#limits-oura");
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
    // Never a per-metric delivery claim: several vendors push only some data (COROS via its MCP, WHOOP, Suunto, Wahoo).
    assert.doesNotMatch(s, /data arrives|every metric|all data/, g.id);
  }
  const s = (path) => vg.summarySentence(compiled.glances[path]);
  assert.equal(s("/integrate/strava-api"), "In the pages this site read, 1 of 13 tracked metrics is documented, the documented delivery methods are webhook and pull, and 6 of 8 developer basics are documented.");
  assert.equal(s("/integrate/garmin-api"), "In the pages this site read, 9 of 13 tracked metrics are documented, the documented delivery methods are push and pull, and 1 of 8 developer basics is documented.");
  assert.equal(s("/integrate/polar-api"), "In the pages this site read, 7 of 13 tracked metrics are documented, the documented delivery methods are webhook and pull, and 5 of the 7 developer basics that apply are documented.");
  assert.equal(s("/integrate/samsung-health-api"), "In the pages this site read, 9 of 13 tracked metrics are documented and the documented delivery method is reading on the device.");
  assert.equal(s("/integrate/dexcom-api"), "In the pages this site read, 1 of 13 tracked metrics is documented, the documented delivery method is pull, and 4 of 8 developer basics are documented.");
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
  throwsWith((i) => (i.rate.vendors[0].tiers[0].limits[0].scope = "team"), /whoop: rate limit .* has scope team/);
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

test("cellNote leaves out a note that only repeats its label, and nothing else", () => {
  const m = (label, note, state = "yes", res = null) => ({ label, note, state, res });
  assert.equal(vg.cellNote(m("Heart rate", "Heart rate")), null);
  assert.equal(vg.cellNote(m("Blood oxygen (SpO2)", "Blood oxygen")), null);
  assert.equal(vg.cellNote(m("Respiration", "Respiration")), null);
  assert.equal(vg.cellNote(m("Workouts", "Exercise")), "Exercise");
  assert.equal(vg.cellNote(m("Heart rate", "Daily heart rate (via the COROS MCP)")), "Daily heart rate (via the COROS MCP)");
  assert.equal(vg.cellNote(m("Sleep", null, "unknown")), null);
  assert.equal(vg.cellRes(m("Heart rate", "Heart rate", "yes", "5-minute increments")), "5-minute increments");
  assert.equal(vg.cellRes(m("Steps", "Daily summary of steps", "yes", "Daily summary")), null);
  // Every qualifier the review named survives on the real data.
  const cell = (path, id) => compiled.glances[path].metrics.find((x) => x.id === id);
  assert.match(vg.cellNote(cell("/integrate/coros-api", "hrv")), /via the COROS MCP/);
  assert.match(vg.cellNote(cell("/integrate/oura-api", "spo2")), /Gen 3 ring only/);
  assert.match(vg.cellNote(cell("/integrate/polar-api", "heart-rate")), /excluding training sessions/);
  assert.match(vg.cellNote(cell("/integrate/suunto-api", "sleep")), /yet/);
  // A yes/no cell with no printed note must be one whose note repeats the label.
  for (const g of glances) for (const x of g.metrics) if (x.state !== "unknown" && vg.cellNote(x) === null) assert.ok(!x.note || x.label.toLowerCase().replace(/[^a-z0-9]+/g, "").includes(x.note.toLowerCase().replace(/[^a-z0-9]+/g, "")), `${g.id} ${x.id}`);
});
