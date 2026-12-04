#!/usr/bin/env node
/**
 * End-to-end check of the vendor "at a glance" panel on the 13 vendor
 * integration guides (ops/VENDOR-GLANCE-2026-12-04.md, sections 5 and 6: T3,
 * T5 and T10), in Playwright's Chromium against the DOM contract in section 5.
 *
 *   node scripts/vendor-glance-e2e.mjs [--base http://localhost:3000]
 *        [--only ssr,tools,…] [--shots <dir>] [--repeat N] [--selftest]
 *
 * With no --base it starts `next start` on a free port against the existing
 * .next build and stops it at the end. With --base https://aifitnessapi.com it
 * runs against production.
 *
 * The 13 guide paths, their metric states, quotations and tool links are not
 * written here: they are recompiled from the data modules with the same
 * compileVendorGlances the build runs (the loader below is the one qa's
 * VENDOR-GLANCE gate and scripts/vendor-glance.test.mjs use), so the suite
 * follows the data instead of a copy of it.
 *
 * Not part of `npm test` (the name keeps it out of the scripts/*.test.mjs
 * glob): it needs a build and a browser. `--selftest` checks the pure helpers
 * the scenarios lean on without either.
 *
 * Every scenario gets a fresh browser context and fails on any console error
 * or uncaught page error, except failed loads of Vercel's analytics scripts,
 * which 404 outside Vercel. A selector the contract names that is missing at
 * run time fails the scenario with the selector in the message; nothing is
 * skipped silently.
 */
import { chromium, devices } from "playwright";
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// ── Contract constants (plan section 5) ───────────────────────────────────
const ROOT_SEL = "section[data-vendor-glance]";
const BLOCKS = ["delivery", "history", "rate", "access", "tools", "sources"];
const ANALYTICS = /\/_vercel\/(insights|speed-insights)\//;
const ANALYTICS_HOSTS = new Set(["va.vercel-scripts.com", "vitals.vercel-insights.com"]);
/** Pages that must never carry the panel (plan section 2). */
const ABSENT_PATHS = ["/integrate/healthkit", "/integrate/mindbody-api", "/fitness-apis/wearable-data-apis", "/tools/api-coverage-matrix"];
/**
 * The weight scenario: a guide with the panel against a guide without one
 * that differ in nothing else that loads script. What does load script
 * differently between guides, found from the build of 2026-12-04 15:36:
 *
 *   - Every /integrate guide's HTML references the same 14 chunks (Oura,
 *     Samsung Health and Mindbody compared file by file, flight data
 *     included). The access-report and preflight blocks are server output:
 *     Samsung's guide has both, Mindbody's neither, and they load the same
 *     files.
 *   - The one extra file on Oura's guide is static/chunks/1g6pszz5qd0dd.js
 *     (18,748 bytes, 6,383 gzipped): of all the pages compared, only the
 *     Portuguese edition /pt-br/integrate/oura-api references it. Oura's guide
 *     has a language switch (a next/link, data-lang-switch="pt-BR") to that
 *     edition, and its prefetch decodes the edition's flight data, which loads
 *     the chunk. The chunk is a route bundle of client modules (an embed-code
 *     copier, the bookmark button, ContentAge, ShareRow), not one component.
 *     Garmin, Strava and Terra have editions too; Samsung, Concept2 and
 *     Mindbody do not. This was read from the build output, not watched in a
 *     browser: no production server could be started for it.
 *
 * So the pair is Concept2 (panel) and Mindbody (none): neither has a
 * Portuguese edition, an access-report block or a preflight block. The
 * scenario asserts that precondition from the pages themselves, then holds
 * the two to the SAME set of script URLs; byte totals are printed only.
 */
const WEIGHT_PAIR = ["/integrate/concept2-api", "/integrate/mindbody-api"];
const PANEL_MAX_PX = 2600;
/** React's hydration complaints, in development wording and as production's minified error codes. */
const HYDRATION = /hydrat|Minified React error|#418|#423|#425/i;

// ── Arguments ─────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const out = { base: null, only: null, shots: path.join(ROOT, ".cache/vendor-glance/shots"), repeat: 1, selftest: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${a} needs a value`);
      return v;
    };
    if (a === "--base") out.base = next().replace(/\/+$/, "");
    else if (a === "--only") out.only = next().split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--shots") out.shots = path.resolve(next());
    else if (a === "--repeat") out.repeat = Math.max(1, Number.parseInt(next(), 10) || 1);
    else if (a === "--selftest") out.selftest = true;
    else if (a === "--help" || a === "-h") {
      console.log("usage: node scripts/vendor-glance-e2e.mjs [--base URL] [--only a,b] [--shots DIR] [--repeat N] [--selftest]");
      process.exit(0);
    } else throw new Error(`unknown argument ${a}`);
  }
  return out;
}

// ── The glances, recompiled (same inputs as qa's VENDOR-GLANCE) ───────────
async function loadGlances() {
  const load = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
  const { loadOpennessSources } = await load("scripts/lib/openness-sources.mjs");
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
  const guideUpdated = (guide) => ie.integrateEntries.find((e) => e.slug === guide.slice("/integrate/".length))?.updated ?? "unknown";
  const dates = (list) => Object.fromEntries(list.map((v) => [v.id, guideUpdated(v.guide)]));
  const opennessUpdated = /export const OPENNESS_UPDATED = "(\d{4}-\d{2}-\d{2})"/.exec(fs.readFileSync(path.join(ROOT, "src/lib/openness.ts"), "utf8"))?.[1];
  if (!opennessUpdated) throw new Error("OPENNESS_UPDATED could not be read from src/lib/openness.ts");
  const compiled = vg.compileVendorGlances({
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
    rate: { vendors: rl.RATE_LIMIT_VENDORS, notDocumented: rl.NOT_DOCUMENTED, windowLabel: rl.windowLabel, checked: dates([...rl.RATE_LIMIT_VENDORS, ...rl.NOT_DOCUMENTED]) },
    openness: {
      checks: oi.OPENNESS_CHECKS,
      vendors: oi.deriveOpenness(await loadOpennessSources()),
      notScored: oi.OPENNESS_NOT_SCORED,
      statusLabels: oi.STATUS_LABEL,
      path: oi.OPENNESS_PATH,
      vendorAnchor: oi.vendorAnchor,
      updated: opennessUpdated,
    },
    tools: {
      names: { ...Object.fromEntries(tr.ALL_TOOLS.map((t) => [t.path, t.name])), "/webhooks": pt.PAGE_H1["/webhooks"] },
      oauth: oa.OAUTH_VENDORS,
      verifier: wv.WEBHOOK_VENDORS,
      scaffold: ss.SCAFFOLD_VENDORS,
      webhookPayloads: wp.WEBHOOK_VENDORS,
    },
  });
  return {
    vg,
    glances: Object.values(compiled.glances),
    // Vendor id ↔ the name each tool shows, for reading a selection from the DOM.
    toolVendors: {
      oauth: oa.OAUTH_VENDORS.map((v) => ({ id: v.id, name: v.name })),
      "webhook-verifier": wv.WEBHOOK_VENDORS.map((v) => ({ id: v.id, name: v.name })),
      scaffold: ss.SCAFFOLD_VENDORS.map((v) => ({ id: v.id, name: v.name })),
    },
  };
}

// ── Pure helpers (also exercised by --selftest) ───────────────────────────

/** WCAG 2 relative luminance and contrast, for sRGB 0–255 triples. */
export function contrastRatio(a, b) {
  const lum = ([r, g, bb]) => {
    const f = (c) => {
      const x = c / 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bb);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The WCAG threshold for text of this size and weight (large: ≥ 24 px, or bold ≥ 18.66 px). */
export function contrastNeed(px, weight) {
  return px >= 24 || (Number(weight) >= 700 && px >= 18.66) ? 3 : 4.5;
}

const decodeAmp = (s) => String(s).replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');

/**
 * Two hrefs name the same internal address: entities decoded, resolved
 * against one origin, compared as path + query + fragment. An absolute URL
 * on another origin never equals a relative one.
 */
export function sameHref(a, b, origin = "https://example.test") {
  try {
    const x = new URL(decodeAmp(a), origin);
    const y = new URL(decodeAmp(b), origin);
    return x.origin === y.origin && x.pathname === y.pathname && x.search === y.search && x.hash === y.hash;
  } catch {
    return false;
  }
}

/** The page a tool href lands on, and how its vendor is shown there. */
export function toolExpectation(tool, vendorId) {
  const u = new URL(tool.href, "https://example.test");
  const kinds = {
    oauth: "radio",
    "webhook-verifier": "radio",
    scaffold: "checkbox",
    "webhook-payloads": "anchor-in-view",
    coverage: "matrix-row",
    "rate-limits": "anchor",
    openness: "anchor",
  };
  return { path: u.pathname, search: u.search, hash: decodeURIComponent(u.hash.slice(1)), kind: kinds[tool.id] ?? null, vendor: vendorId };
}

/** A request host the panel may reach: this origin or Vercel's analytics. */
export function allowedHost(url, base) {
  try {
    const u = new URL(url);
    if (u.protocol === "data:" || u.protocol === "blob:") return true;
    return u.origin === new URL(base).origin || ANALYTICS_HOSTS.has(u.hostname);
  } catch {
    return true;
  }
}

/** A vendor id from the text a tool shows for it, by the tool's own name list. */
export function idByName(list, text) {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  return list.find((v) => v.name === t)?.id ?? null;
}

/** WCAG 2.5.3 Label in Name: the accessible name begins with the visible text, case, punctuation and spacing aside. */
export function labelInName(name, shown) {
  const norm = (x) => String(x ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  return norm(shown) !== "" && norm(name).startsWith(norm(shown));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pick3 = (xs) => [xs[0], xs[Math.floor(xs.length / 2)], xs.at(-1)];

// ── Self-test ─────────────────────────────────────────────────────────────
function selftest() {
  const results = [];
  const t = (label, cond, detail = "") => {
    results.push(Boolean(cond));
    console.log(`${cond ? "ok  " : "FAIL"}  selftest: ${label}${detail ? ` — ${detail}` : ""}`);
  };
  t("contrast: black on white is 21:1", Math.abs(contrastRatio([0, 0, 0], [255, 255, 255]) - 21) < 1e-9);
  t("contrast: symmetric", contrastRatio([10, 20, 30], [200, 210, 220]) === contrastRatio([200, 210, 220], [10, 20, 30]));
  t("contrast: same color is 1:1", Math.abs(contrastRatio([119, 119, 119], [119, 119, 119]) - 1) < 1e-12);
  const grey = contrastRatio([0x76, 0x76, 0x76], [255, 255, 255]);
  t("contrast: #767676 on white passes 4.5:1", grey >= 4.5 && grey < 4.6, grey.toFixed(3));
  const grey2 = contrastRatio([0x77, 0x77, 0x77], [255, 255, 255]);
  t("contrast: #777777 on white fails 4.5:1", grey2 < 4.5, grey2.toFixed(3));
  t("threshold: 16 px normal needs 4.5", contrastNeed(16, 400) === 4.5);
  t("threshold: 24 px needs 3", contrastNeed(24, 400) === 3);
  t("threshold: 18.66 px bold needs 3, 18 px bold needs 4.5", contrastNeed(18.66, 700) === 3 && contrastNeed(18, 700) === 4.5);
  t("href: &amp; decoded", sameHref("/tools/api-coverage-matrix?v=oura&amp;m=sleep", "/tools/api-coverage-matrix?v=oura&m=sleep"));
  t("href: absolute same-origin equals relative", sameHref("https://example.test/webhooks#oura", "/webhooks#oura"));
  t("href: other origin differs", !sameHref("https://evil.test/webhooks#oura", "/webhooks#oura"));
  t("href: different query differs", !sameHref("/tools/oauth-playground?vendor=oura", "/tools/oauth-playground?vendor=whoop"));
  t("href: different fragment differs", !sameHref("/openness-index#openness-oura", "/openness-index#openness-whoop"));
  t("href: missing query differs", !sameHref("/tools/oauth-playground", "/tools/oauth-playground?vendor=oura"));
  const e1 = toolExpectation({ id: "webhook-payloads", href: "/webhooks#oura" }, "oura");
  t("tool expectation: /webhooks#oura → anchor in view, hash oura", e1.path === "/webhooks" && e1.hash === "oura" && e1.kind === "anchor-in-view");
  const e2 = toolExpectation({ id: "coverage", href: "/tools/api-coverage-matrix?v=oura" }, "oura");
  t("tool expectation: coverage → matrix row, ?v=oura", e2.kind === "matrix-row" && e2.search === "?v=oura");
  t("tool expectation: unknown tool → null kind", toolExpectation({ id: "x", href: "/x" }, "oura").kind === null);
  t("hosts: same origin allowed", allowedHost("http://127.0.0.1:3000/_next/x.js", "http://127.0.0.1:3000"));
  t("hosts: Vercel analytics allowed", allowedHost("https://va.vercel-scripts.com/v1/script.js", "http://127.0.0.1:3000"));
  t("hosts: a third party refused", !allowedHost("https://www.google-analytics.com/g/collect", "http://127.0.0.1:3000"));
  t("names: exact name → id; near miss → null", idByName([{ id: "polar", name: "Polar AccessLink" }], " Polar  AccessLink ") === "polar" && idByName([{ id: "polar", name: "Polar AccessLink" }], "Polar") === null);
  t("label in name: \"OAuth playground: build…\" starts with \"OAuth playground\"", labelInName("OAuth playground: build the URL", "OAuth playground"));
  t("label in name: desktop text with its second line still matches", labelInName("OAuth playground: build the URL", "OAuth playground\nbuild the URL"));
  t("label in name: a name that puts the clause first fails", !labelInName("build the URL — OAuth playground", "OAuth playground"));
  t("label in name: empty visible text fails", !labelInName("x", " "));
  t("hydration: dev wording, minified #418 and #423 match; an ordinary error does not", HYDRATION.test("Warning: Text content did not match. Hydration failed") && HYDRATION.test("Uncaught Error: Minified React error #418; visit https://react.dev/errors/418") && HYDRATION.test("Error #423") && !HYDRATION.test("Failed to load resource: 404"));
  t("pick3: first, middle, last", pick3([1, 2, 3, 4, 5]).join() === "1,3,5" && pick3([1, 2, 3, 4]).join() === "1,3,4");
  const ok = results.every(Boolean);
  console.log(`\nselftest: ${results.filter(Boolean).length}/${results.length} ${ok ? "passed" : "FAILED"}`);
  return ok;
}

// ── Server ────────────────────────────────────────────────────────────────
function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

let CHILD = null;

function killTree(child = CHILD) {
  if (!child || child.exitCode !== null || child.killed) return;
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch {
    try {
      child.kill("SIGTERM");
    } catch {
      /* already gone */
    }
  }
}

process.on("exit", () => killTree());
for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(sig, () => {
    killTree();
    process.exit(130);
  });
}
process.on("uncaughtException", (e) => {
  console.error(`vendor-glance-e2e: ${e?.stack ?? e}`);
  killTree();
  process.exit(2);
});

async function startOnce(port) {
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: ROOT,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, NODE_ENV: "production" },
  });
  CHILD = child;
  let log = "";
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  const base = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) return { error: `next start exited (${child.exitCode}):\n${log.slice(-2000)}`, inUse: /EADDRINUSE/.test(log) };
    try {
      const r = await fetch(`${base}/`, { redirect: "manual" });
      if (r.status < 500) return { base, child };
    } catch {
      /* not listening yet */
    }
    await sleep(500);
  }
  killTree(child);
  return { error: `next start did not answer on ${base} within 90 s:\n${log.slice(-2000)}` };
}

async function startServer() {
  if (!fs.existsSync(path.join(ROOT, ".next", "BUILD_ID"))) {
    throw new Error("no .next build found: run `npm run build` first, or pass --base");
  }
  let last = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = await startOnce(await freePort());
    if (r.base) {
      console.log(`server: next start on ${r.base} (pid ${r.child.pid})`);
      return { base: r.base, stop: () => killTree(r.child) };
    }
    last = r.error;
    if (!r.inUse) break;
  }
  throw new Error(last);
}

// ── Reporting ─────────────────────────────────────────────────────────────
class Run {
  constructor(name) {
    this.name = name;
    this.fails = 0;
    this.oks = 0;
  }
  ok(label, detail = "") {
    this.oks++;
    console.log(`ok    ${this.name}: ${label}${detail ? ` — ${detail}` : ""}`);
  }
  fail(label, reason) {
    this.fails++;
    console.log(`FAIL  ${this.name}: ${label} — ${reason}`);
  }
  note(label) {
    console.log(`note  ${this.name}: ${label}`);
  }
  check(cond, label, reason, detail = "") {
    if (cond) this.ok(label, detail);
    else this.fail(label, reason);
    return Boolean(cond);
  }
}

class Missing extends Error {}

// ── Browser helpers ───────────────────────────────────────────────────────
let BASE = "";
let BROWSER = null;
let SHOTS = "";
let DATA = null; // { vg, glances, toolVendors }

async function newContext(run, opts = {}) {
  const ctx = await BROWSER.newContext({ viewport: { width: 1280, height: 800 }, ...opts });
  const errors = [];
  const messages = [];
  ctx.on("page", (p) => watchErrors(p, errors, messages));
  return { ctx, errors, messages };
}

function watchErrors(page, errors, messages = []) {
  page.on("console", (msg) => {
    messages.push({ type: msg.type(), text: msg.text(), url: page.url() });
    if (msg.type() !== "error") return;
    const where = msg.location()?.url ?? "";
    if (ANALYTICS.test(where) || ANALYTICS.test(msg.text())) return;
    let host = "";
    try {
      host = new URL(where).hostname;
    } catch {
      /* no location */
    }
    if (ANALYTICS_HOSTS.has(host)) return;
    errors.push(`console: ${msg.text()}${where ? ` (${where})` : ""}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
}

function finishErrors(run, errors, label = "no console errors or page errors") {
  run.check(errors.length === 0, label, errors.slice(0, 5).join(" | ") + (errors.length > 5 ? ` (+${errors.length - 5} more)` : ""));
  errors.length = 0;
}

/** Wait for a contract selector; a miss is a failure naming it. */
async function need(page, selector, { state = "attached", timeout = 8000 } = {}) {
  try {
    await page.waitForSelector(selector, { state, timeout });
  } catch {
    throw new Missing(`selector not found (${state}) on ${new URL(page.url()).pathname}: ${selector}`);
  }
  return page.locator(selector);
}

const rootOf = (g) => `section[data-vendor-glance="${g.id}"]`;

async function openGuide(ctx, g, { wait = "load" } = {}) {
  const page = await ctx.newPage();
  const res = await page.goto(BASE + g.path, { waitUntil: wait });
  if (!res || res.status() !== 200) throw new Error(`GET ${g.path} answered ${res?.status() ?? "nothing"}`);
  await need(page, rootOf(g));
  return page;
}

/** Poll an in-page reading until `pred` holds or time runs out; returns the last reading. */
async function until(read, pred, timeout = 6000, every = 100) {
  const end = Date.now() + timeout;
  let v = await read();
  while (!pred(v) && Date.now() < end) {
    await sleep(every);
    v = await read();
  }
  return v;
}

// ── Scenarios ─────────────────────────────────────────────────────────────

/** 1. Raw HTML of all 13: the panel is in the server render. */
async function ssr(run) {
  const { vg, glances } = DATA;
  const attr = (tag, a) => new RegExp(`\\s${a}="([^"]*)"`).exec(tag)?.[1];
  for (const g of glances) {
    const res = await fetch(BASE + g.path);
    if (!run.check(res.status === 200, `${g.path}: 200`, `status ${res.status}`)) continue;
    const html = await res.text();
    const roots = [...html.matchAll(/<section\b[^>]*\sdata-vendor-glance="([^"]*)"[^>]*>/g)];
    if (!run.check(roots.length === 1 && roots[0][1] === g.id, `${g.id}: one ${rootOf(g)}`, `found ${JSON.stringify(roots.map((r) => r[1]))}`)) continue;
    const start = roots[0].index;
    const sec = html.slice(start, html.indexOf("</section>", start));
    const h2 = /<h2\b[^>]*>([\s\S]*?)<\/h2>/.exec(sec)?.[1]?.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
    run.check(h2 === vg.glanceHeading(g), `${g.id}: h2 "${vg.glanceHeading(g)}"`, `got ${JSON.stringify(h2)}`);
    const cells = [...sec.matchAll(/<li\b[^>]*\sdata-glance-metric="[^"]*"[^>]*>/g)].map((m) => `${attr(m[0], "data-glance-metric")}=${attr(m[0], "data-state")}`);
    const want = g.metrics.map((m) => `${m.id}=${m.state}`);
    run.check(cells.join() === want.join(), `${g.id}: 13 metric cells with the recomputed states, in order`, `got [${cells.join(", ")}], want [${want.join(", ")}]`);
    const missing = BLOCKS.filter((b) => !new RegExp(`\\sdata-glance-block="${b}"`).test(sec));
    run.check(missing.length === 0, `${g.id}: blocks ${BLOCKS.join(", ")}`, `missing [data-glance-block] ${missing.join(", ")}`);
    const tools = [...sec.matchAll(/<a\b[^>]*\sdata-glance-tool="[^"]*"[^>]*>/g)].map((m) => ({ id: attr(m[0], "data-glance-tool"), href: attr(m[0], "href") }));
    const toolOk = tools.length === g.tools.length && g.tools.every((t) => tools.some((x) => x.id === t.id && sameHref(x.href, t.href)));
    run.check(toolOk, `${g.id}: ${g.tools.length} tool links with the recomputed hrefs`, `got ${JSON.stringify(tools)}, want ${JSON.stringify(g.tools.map((t) => ({ id: t.id, href: t.href })))}`);
  }
}

/** 2. JavaScript off, phone width: the panel is complete without script. */
async function nojs(run) {
  const { vg, glances } = DATA;
  const { ctx, errors } = await newContext(run, { javaScriptEnabled: false, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  try {
    for (const g of pick3(glances)) {
      const page = await openGuide(ctx, g);
      const root = page.locator(rootOf(g));
      run.check(await root.isVisible(), `${g.id}: panel visible without JavaScript`, "not visible");
      const sum = await need(page, `${rootOf(g)} details[data-glance-block="sources"] > summary`);
      const before = await page.$eval(`${rootOf(g)} details[data-glance-block="sources"]`, (d) => d.open);
      run.check(!before, `${g.id}: sources closed at first`, "already open");
      await sum.click();
      const after = await page.$eval(`${rootOf(g)} details[data-glance-block="sources"]`, (d) => d.open);
      run.check(after, `${g.id}: sources <details> opens on click (native)`, "still closed");
      const qs = await page.$$eval(`${rootOf(g)} details[data-glance-block="sources"] q`, (els) => els.filter((e) => e.getBoundingClientRect().height > 0).length);
      const n = vg.glanceSources(g).length;
      run.check(qs === n, `${g.id}: ${n} quotations shown once open`, `${qs} visible <q>`);
      const links = await page.$$eval(`${rootOf(g)} a[data-glance-tool]`, (as) =>
        as.map((a) => ({ tag: a.tagName, href: a.getAttribute("href") ?? "", visible: a.getBoundingClientRect().height > 0 })),
      );
      const fake = links.filter((l) => l.tag !== "A" || !l.href || l.href === "#" || /^javascript:/i.test(l.href) || !l.visible);
      run.check(links.length === g.tools.length && fake.length === 0, `${g.id}: ${g.tools.length} tool links are real, visible links`, `${links.length} links, not real: ${JSON.stringify(fake)}`);
      await page.close();
    }
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

/** 3. The panel appears on the 13 English guides and nowhere else. */
async function absent(run) {
  const { glances } = DATA;
  const paths = [...ABSENT_PATHS];
  let ptbr = null;
  for (const g of glances) {
    const r = await fetch(`${BASE}/pt-br${g.path}`, { redirect: "manual" });
    if (r.status === 200) {
      ptbr = `/pt-br${g.path}`;
      break;
    }
  }
  if (ptbr) paths.push(ptbr);
  else run.note("no pt-BR edition of any of the 13 guides answered 200; the pt-BR check had nothing to read");
  for (const p of paths) {
    const res = await fetch(BASE + p);
    if (!run.check(res.status === 200, `${p}: 200`, `status ${res.status}`)) continue;
    const html = await res.text();
    run.check(!/<[a-z][a-z0-9]*\b[^>]*\sdata-vendor-glance\b/.test(html), `${p}: no panel`, "renders a [data-vendor-glance] element");
  }
}

/** The vendor a tool page shows as chosen, read from its own controls. */
async function chosen(page, toolId) {
  const { toolVendors } = DATA;
  if (toolId === "oauth" || toolId === "webhook-verifier") {
    const sel = '[role="radiogroup"][aria-label="Vendor"] [role="radio"]';
    await need(page, sel);
    const radios = await page.$$eval(sel, (els) => els.map((e) => ({ checked: e.getAttribute("aria-checked") === "true", id: e.getAttribute("data-vendor"), text: e.textContent })));
    const on = radios.filter((r) => r.checked);
    return on.map((r) => r.id ?? idByName(toolVendors[toolId], r.text) ?? `?${(r.text ?? "").trim()}`);
  }
  if (toolId === "scaffold") {
    await need(page, 'fieldset input[type="checkbox"]');
    const boxes = await page.$$eval("fieldset", (fss) => {
      const fs = fss.find((f) => (f.querySelector("legend")?.textContent ?? "").trim() === "Vendors");
      if (!fs) return null;
      return [...fs.querySelectorAll('input[type="checkbox"]')].map((i) => ({ checked: i.checked, id: i.getAttribute("data-vendor") ?? i.value ?? null, text: i.closest("label")?.textContent ?? "" }));
    });
    if (!boxes) throw new Missing(`selector not found on ${new URL(page.url()).pathname}: fieldset with legend "Vendors"`);
    return boxes.filter((b) => b.checked).map((b) => (b.id && b.id !== "on" ? b.id : idByName(toolVendors.scaffold, b.text) ?? `?${b.text.trim()}`));
  }
  throw new Error(`no reader for tool ${toolId}`);
}

/** Read the state a tool landing should be in, and whether it is. */
async function landed(page, exp) {
  if (exp.kind === "radio" || exp.kind === "checkbox") {
    const got = await until(() => chosen(page, exp.toolId), (v) => v.length === 1 && v[0] === exp.vendor);
    return { ok: got.length === 1 && got[0] === exp.vendor, detail: `chosen ${JSON.stringify(got)}` };
  }
  if (exp.kind === "matrix-row") {
    await need(page, "table[data-coverage-matrix]");
    const read = () => page.$$eval("table[data-coverage-matrix] tbody tr", (trs) => trs.map((tr) => tr.querySelector('th a[href^="#vendor-"]')?.getAttribute("href") ?? "?"));
    const rows = await until(read, (r) => r.length === 1 && r[0] === `#vendor-${exp.vendor}`);
    return { ok: rows.length === 1 && rows[0] === `#vendor-${exp.vendor}`, detail: `rows ${JSON.stringify(rows.slice(0, 5))}${rows.length > 5 ? ` (+${rows.length - 5})` : ""}` };
  }
  if (exp.kind === "anchor" || exp.kind === "anchor-in-view") {
    const r = await until(
      () =>
        page.evaluate((id) => {
          const el = document.getElementById(id);
          if (!el) return { exists: false };
          const b = el.getBoundingClientRect();
          return { exists: true, inView: b.bottom > 0 && b.top < innerHeight, top: Math.round(b.top) };
        }, exp.hash),
      (v) => v.exists && (exp.kind === "anchor" || v.inView),
      3000,
    );
    return { ok: r.exists && (exp.kind === "anchor" || r.inView), detail: r.exists ? `#${exp.hash} top ${r.top} px${r.inView ? ", in view" : ", not in view"}` : `no element with id "${exp.hash}"` };
  }
  return { ok: false, detail: `unknown expectation ${exp.kind}` };
}

const TOOL_PAGE = { oauth: "/tools/oauth-playground", "webhook-verifier": "/tools/webhook-verifier", scaffold: "/tools/starter-scaffold" };

/** Pick a vendor other than `current` by hand, as a reader would: a click on its control. */
async function pickOther(page, toolId, current) {
  if (toolId === "scaffold") {
    const box = page.locator("fieldset", { has: page.locator("legend", { hasText: /^Vendors$/ }) }).locator('input[type="checkbox"]:not(:checked)').first();
    if (!(await box.count())) throw new Missing(`no unchecked vendor box on ${new URL(page.url()).pathname}`);
    await box.click();
    return;
  }
  const radio = page.locator('[role="radiogroup"][aria-label="Vendor"] [role="radio"][aria-checked="false"]').first();
  if (!(await radio.count())) throw new Missing(`no unselected vendor radio on ${new URL(page.url()).pathname}`);
  await radio.click();
  void current;
}

/** 4. Every tool link of every vendor lands on the tool, opened on that vendor. */
async function tools(run) {
  const { glances, toolVendors } = DATA;
  const { ctx, errors, messages } = await newContext(run);
  try {
    // Each tool's own default, read with no parameter.
    const defaults = {};
    for (const [toolId, toolPath] of Object.entries(TOOL_PAGE)) {
      const page = await ctx.newPage();
      const res = await page.goto(BASE + toolPath, { waitUntil: "load" });
      await page.waitForLoadState("networkidle").catch(() => {});
      await page.waitForTimeout(500);
      defaults[toolId] = await chosen(page, toolId);
      await page.close();
      run.check(res?.status() === 200 && defaults[toolId].length > 0, `${toolPath}: default selection read`, `status ${res?.status()}, chosen ${JSON.stringify(defaults[toolId])}`, JSON.stringify(defaults[toolId]));
    }

    for (const g of glances) {
      const links = [...g.tools.map((t) => ({ t, sel: `${rootOf(g)} a[data-glance-tool="${t.id}"]` }))];
      if (g.rate.kind === "limits" && g.rate.moreTiers > 0 && g.rate.tiersHref) {
        links.push({ t: { id: "rate-limits", label: "more tiers", does: "", href: g.rate.tiersHref, more: true }, sel: `${rootOf(g)} a[data-glance-more-tiers]` });
      }
      for (const { t, sel } of links) {
        const tag = t.more ? `${g.id} → more tiers` : `${g.id} → ${t.id}`;
        const exp = { ...toolExpectation(t, g.id), toolId: t.id };
        const page = await openGuide(ctx, g);
        await page.waitForLoadState("networkidle").catch(() => {});
        const link = page.locator(sel);
        if (!(await link.count())) throw new Missing(`selector not found on ${g.path}: ${sel}`);
        await link.scrollIntoViewIfNeeded();
        if (!t.more) {
          // WCAG 2.5.3 Label in Name: the accessible name begins with the words the link shows.
          const n = await link.evaluate((a) => ({ label: a.getAttribute("aria-label") ?? "", shown: a.innerText ?? "" }));
          run.check(n.label === `${t.label}: ${t.does}`, `${tag}: aria-label is "<label>: <does>"`, `got ${JSON.stringify(n.label)}`);
          run.check(labelInName(n.label, n.shown), `${tag}: accessible name starts with the visible text`, `shown ${JSON.stringify(n.shown)}, name ${JSON.stringify(n.label)}`);
        }
        const [res] = await Promise.all([page.waitForNavigation({ waitUntil: "load" }).catch(() => null), link.click()]);
        // A client-side navigation (next/link) has no document response; the address is the evidence then.
        const url = new URL(page.url());
        const status = res ? res.status() : (await fetch(BASE + exp.path + exp.search)).status;
        run.check(status === 200 && url.pathname === exp.path && url.search === exp.search, `${tag}: lands on ${t.href} (200)`, `status ${status}, at ${url.pathname}${url.search}${url.hash}`);
        await page.waitForLoadState("networkidle").catch(() => {});
        const r = await landed(page, exp);
        run.check(r.ok, `${tag}: opened on ${g.id}`, r.detail, r.detail);
        if (exp.kind === "anchor") {
          const text = await page.evaluate((id) => document.getElementById(id)?.textContent ?? "", exp.hash);
          run.check(text.includes(g.name), `${tag}: #${exp.hash} is ${g.name}'s`, `its text does not name ${g.name}: ${JSON.stringify(text.slice(0, 80))}`);
        }
        if (exp.kind === "radio" || exp.kind === "checkbox") {
          // A pick by hand outranks the link: the parameter leaves the address, and a reload is the plain tool.
          await pickOther(page, t.id, g.id);
          const after = await until(() => Promise.resolve(new URL(page.url()).searchParams.has("vendor")), (v) => v === false, 3000);
          run.check(after === false, `${tag}: a pick by hand drops ?vendor= from the address`, `still at ${page.url()}`);
          await page.reload({ waitUntil: "load" });
          await page.waitForLoadState("networkidle").catch(() => {});
          await page.waitForTimeout(500);
          const v = await chosen(page, t.id);
          run.check(JSON.stringify(v) === JSON.stringify(defaults[t.id]), `${tag}: after the pick, a reload shows the tool's default`, `chosen ${JSON.stringify(v)}, default ${JSON.stringify(defaults[t.id])}`);
        }
        await page.close();
        finishErrors(run, errors, `${tag}: no console errors`);
      }
    }
    // ?vendor= that is unknown or differently cased leaves each tool on its default.
    for (const [toolId, toolPath] of Object.entries(TOOL_PAGE)) {
      const read = async (search) => {
        const page = await ctx.newPage();
        const res = await page.goto(BASE + toolPath + search, { waitUntil: "load" });
        await page.waitForLoadState("networkidle").catch(() => {});
        await page.waitForTimeout(500);
        const v = await chosen(page, toolId);
        await page.close();
        return { status: res?.status(), v };
      };
      const def = defaults[toolId];
      // A non-default id, upper-cased, so a case-insensitive parse would visibly move it.
      const other = toolVendors[toolId].map((v) => v.id).find((id) => !def.includes(id)) ?? toolVendors[toolId][1].id;
      for (const search of ["?vendor=nonsense", `?vendor=${other.toUpperCase()}`]) {
        const r = await read(search);
        run.check(r.status === 200 && JSON.stringify(r.v) === JSON.stringify(def), `${toolPath}${search}: stays on the default`, `chosen ${JSON.stringify(r.v)}, default ${JSON.stringify(def)}`);
      }
      finishErrors(run, errors, `${toolPath}: no console errors with a bad ?vendor=`);
    }
    // No hydration complaint on the three tools opened with a ?vendor= (development or production wording).
    const hyd = messages.filter((m) => HYDRATION.test(m.text) && /\/tools\/(oauth-playground|webhook-verifier|starter-scaffold)\?vendor=/.test(m.url));
    run.check(hyd.length === 0, "no hydration warning or minified React hydration error on the three tools with ?vendor=", hyd.slice(0, 3).map((m) => `${m.url}: ${m.text.slice(0, 120)}`).join(" | "));
  } finally {
    await ctx.close();
  }
}

const strip = (d) => {
  const { defaultBrowserType, ...rest } = d;
  return rest;
};
const VIEWPORTS = [
  ["320x640", { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }],
  ["390x844 iPhone 13", strip(devices["iPhone 13"])],
  ["412x915 Pixel 7", strip(devices["Pixel 7"])],
  ["768x1024", { viewport: { width: 768, height: 1024 } }],
  ["1280x800", { viewport: { width: 1280, height: 800 } }],
  ["1920x1080", { viewport: { width: 1920, height: 1080 } }],
];

/** 5. Six viewports, all 13: no sideways scroll, 44 px targets, panel height at 390. */
async function responsive(run) {
  const { glances } = DATA;
  const heights = [];
  for (const [label, opts] of VIEWPORTS) {
    const { ctx, errors } = await newContext(run, opts);
    try {
      for (const g of glances) {
        const page = await openGuide(ctx, g);
        const r = await page.evaluate((sel) => {
          const de = document.documentElement;
          const root = document.querySelector(sel);
          const b = root.getBoundingClientRect();
          const small = [...root.querySelectorAll("a[data-glance-tool]")]
            .map((a) => [a.getAttribute("data-glance-tool"), a.getBoundingClientRect()])
            .filter(([, x]) => x.height < 44)
            .map(([id, x]) => `${id} ${Math.round(x.width)}×${Math.round(x.height)}`);
          return { vw: de.clientWidth, docW: de.scrollWidth, right: Math.round(b.right), left: Math.round(b.left), height: Math.round(b.height), small };
        }, rootOf(g));
        run.check(r.docW <= r.vw + 1, `${label} ${g.id}: no horizontal page overflow`, `scrollWidth ${r.docW} > clientWidth ${r.vw}`);
        run.check(r.right <= r.vw + 1 && r.left >= -1, `${label} ${g.id}: panel inside the viewport`, `panel ${r.left}…${r.right} px, viewport ${r.vw}`);
        if (opts.hasTouch) run.check(r.small.length === 0, `${label} ${g.id}: tool links ≥ 44 px tall`, r.small.join(", "));
        if (label.startsWith("390")) heights.push([g.id, r.height]);
        await page.close();
      }
      finishErrors(run, errors, `${label}: no console errors`);
    } finally {
      await ctx.close();
    }
  }
  console.log("\n  panel height at 390 px wide");
  for (const [id, h] of heights) console.log(`  ${id.padEnd(12)} ${String(h).padStart(5)} px  ${(h / 844).toFixed(2)} screens`);
  console.log("");
  const over = heights.filter(([, h]) => h > PANEL_MAX_PX);
  run.check(heights.length === glances.length && over.length === 0, `panel at most ${PANEL_MAX_PX} px tall at 390 wide on all ${glances.length}`, over.map(([id, h]) => `${id} ${h} px`).join(", ") || `${heights.length} measured`);
}

/** In-page: WCAG contrast of every text node in the panel against its effective background. */
function contrastAudit(sel) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const g = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (c) => {
    g.clearRect(0, 0, 1, 1);
    g.fillStyle = "#000";
    g.fillStyle = c;
    g.fillRect(0, 0, 1, 1);
    const d = g.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]));
  const lum = (c) => {
    const f = (v) => {
      const x = v / 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const ratio = (a, b) => {
    const [h, l] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (h + 0.05) / (l + 0.05);
  };
  const background = (el) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (c[3] > 0) layers.push(c);
      if (c[3] >= 1) break;
    }
    let base = layers.length && layers.at(-1)[3] >= 1 ? layers.pop().slice(0, 3) : [255, 255, 255];
    for (const l of layers.reverse()) base = over(l, base);
    return base;
  };
  const root = document.querySelector(sel);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const low = [];
  let checked = 0;
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!t.textContent.trim()) continue;
    const el = t.parentElement;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    // Hidden, or screen-reader-only (clipped to a pixel): nothing to see.
    if (r.width <= 1 || r.height <= 1 || cs.visibility === "hidden" || el.closest("[hidden]")) continue;
    checked++;
    const bg = background(el);
    const fg = over(rgba(cs.color), bg);
    const px = Number.parseFloat(cs.fontSize);
    const large = px >= 24 || (Number(cs.fontWeight) >= 700 && px >= 18.66);
    const need = large ? 3 : 4.5;
    const v = ratio(fg, bg);
    if (v < need) low.push(`"${t.textContent.trim().slice(0, 30)}" ${v.toFixed(2)}:1 < ${need} (${cs.color} on rgb(${bg.map(Math.round).join(",")}), ${px}px)`);
  }
  return { checked, low };
}

/** 6. Light and dark, phone and desktop, three vendors: screenshots and contrast. */
async function themes(run) {
  const { glances } = DATA;
  fs.mkdirSync(SHOTS, { recursive: true });
  for (const theme of ["light", "dark"]) {
    for (const [w, h] of [[390, 844], [1280, 800]]) {
      const { ctx, errors } = await newContext(run, { colorScheme: theme, viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 768, hasTouch: w < 768 });
      try {
        for (const g of pick3(glances)) {
          const page = await openGuide(ctx, g);
          await page.waitForLoadState("networkidle").catch(() => {});
          await page.$eval(`${rootOf(g)} details[data-glance-block="sources"]`, (d) => (d.open = true));
          const file = path.join(SHOTS, `${g.id}-${theme}-${w}.png`);
          await page.locator(rootOf(g)).screenshot({ path: file });
          run.ok(`${theme} ${w} ${g.id}: screenshot`, path.relative(process.cwd(), file));
          const c = await page.evaluate(contrastAudit, rootOf(g));
          run.check(c.checked > 30 && c.low.length === 0, `${theme} ${w} ${g.id}: every text node meets WCAG contrast`, c.checked <= 30 ? `only ${c.checked} text nodes found to check` : c.low.slice(0, 6).join(" | "), `${c.checked} text nodes`);
          await page.close();
        }
        finishErrors(run, errors, `${theme} ${w}: no console errors`);
      } finally {
        await ctx.close();
      }
    }
  }
}

/** 7. Outline, names, decorative SVGs, the summary by keyboard, tab order. */
async function a11y(run) {
  const { vg, glances } = DATA;
  const { ctx, errors } = await newContext(run);
  try {
    for (const g of glances) {
      const page = await openGuide(ctx, g);
      await page.waitForLoadState("networkidle").catch(() => {});
      const sentences = Object.fromEntries(g.metrics.map((m) => [m.id, { sentence: vg.stateSentence(m), label: m.label }]));
      const r = await page.evaluate(
        ({ sel, sentences }) => {
          const ws = (s) => (s ?? "").replace(/\s+/g, " ").trim();
          const visible = (e) => {
            const b = e.getBoundingClientRect();
            return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== "hidden";
          };
          const name = (e) =>
            ws(e.getAttribute("aria-label")) ||
            ws(
              (e.getAttribute("aria-labelledby") ?? "")
                .split(/\s+/)
                .map((id) => document.getElementById(id)?.textContent ?? "")
                .join(" "),
            ) ||
            ws(e.textContent) ||
            ws(e.getAttribute("title"));
          const root = document.querySelector(sel);
          const h1s = document.querySelectorAll("h1").length;
          const levels = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(visible).map((h) => [Number(h.tagName[1]), ws(h.textContent).slice(0, 40)]);
          const skips = [];
          for (let i = 1; i < levels.length; i++) if (levels[i][0] > levels[i - 1][0] + 1) skips.push(`h${levels[i - 1][0]} "${levels[i - 1][1]}" → h${levels[i][0]} "${levels[i][1]}"`);
          const count = (t, x) => (x ? t.split(x).length - 1 : -1);
          const cells = [...root.querySelectorAll("li[data-glance-metric]")].map((li) => {
            // The label is counted outside the note: a note may name the metric in its own words.
            const bare = li.cloneNode(true);
            bare.querySelectorAll("[data-glance-note],[data-glance-res]").forEach((e) => e.remove());
            return { id: li.getAttribute("data-glance-metric"), text: ws(li.textContent), bare: ws(bare.textContent) };
          });
          const badCells = cells
            .filter((c) => count(c.text, sentences[c.id]?.sentence) !== 1 || count(c.bare, sentences[c.id]?.label) !== 1)
            .map((c) => `${c.id}: sentence ×${count(c.text, sentences[c.id]?.sentence)}, label ×${count(c.bare, sentences[c.id]?.label)} in "${c.text.slice(0, 70)}"`);
          const absent = [...root.querySelectorAll('li[data-glance-check][data-status="absent"]')].map((li) => {
            const note = li.querySelector("[data-glance-check-note]");
            const shown = !!note && !note.closest("details:not([open])") && note.checkVisibility({ visibilityProperty: true }) && ws(note.textContent).length > 0;
            return { id: li.getAttribute("data-glance-check"), shown };
          });
          const hasAccess = root.querySelectorAll("li[data-glance-check]").length > 0;
          const key = root.querySelector('p[data-glance-key="access"]');
          const unnamed = [...root.querySelectorAll("a")].filter((a) => !name(a)).map((a) => a.outerHTML.slice(0, 80));
          const svgs = [...root.querySelectorAll("svg")];
          const loud = svgs.filter((s) => s.getAttribute("aria-hidden") !== "true" && !s.closest("[aria-hidden='true']")).map((s) => s.outerHTML.slice(0, 60));
          return { h1s, skips, cells: cells.length, badCells, unnamed, svgs: svgs.length, loud, absent, hasAccess, key: !!key };
        },
        { sel: rootOf(g), sentences },
      );
      run.check(r.h1s === 1, `${g.id}: exactly one h1`, `${r.h1s} h1 elements`);
      run.check(r.skips.length === 0, `${g.id}: headings never skip a level`, r.skips.join(" | "));
      run.check(r.cells === 13 && r.badCells.length === 0, `${g.id}: every metric cell's text holds its state sentence once and its label once`, `${r.cells} cells; ${r.badCells.slice(0, 3).join(" | ")}`);
      const hidden = r.absent.filter((x) => !x.shown).map((x) => x.id);
      const wantAbsent = (g.access ?? []).filter((c) => c.status === "absent").length;
      run.check(r.absent.length === wantAbsent && hidden.length === 0, `${g.id}: each of ${wantAbsent} "absent" checks shows its note`, `${r.absent.length} absent checks rendered; note hidden or missing on ${hidden.join(", ") || "none"}`);
      if (g.access) run.check(r.key, `${g.id}: the developer-basics status key is there`, 'no p[data-glance-key="access"]');
      else run.check(!r.hasAccess, `${g.id}: no developer-basics checks for a vendor outside the index`, "renders li[data-glance-check]");
      run.check(r.unnamed.length === 0, `${g.id}: every link in the panel has an accessible name`, r.unnamed.slice(0, 3).join(" | "));
      run.check(r.loud.length === 0, `${g.id}: every svg in the panel is aria-hidden`, `${r.loud.length} of ${r.svgs}: ${r.loud.slice(0, 2).join(" | ")}`);

      // The summary: focusable, Enter and Space toggle it.
      const detailsSel = `${rootOf(g)} details[data-glance-block="sources"]`;
      await need(page, `${detailsSel} > summary`);
      await page.focus(`${detailsSel} > summary`);
      const focused = await page.evaluate((s) => document.activeElement === document.querySelector(`${s} > summary`), detailsSel);
      run.check(focused, `${g.id}: the sources summary takes focus`, "focus did not land on it");
      const isOpen = () => page.$eval(detailsSel, (d) => d.open);
      const o0 = await isOpen();
      await page.keyboard.press("Enter");
      const o1 = await isOpen();
      await page.keyboard.press("Space");
      const o2 = await isOpen();
      run.check(o0 === false && o1 === true && o2 === false, `${g.id}: Enter opens and Space closes the sources`, `open: ${o0} → Enter ${o1} → Space ${o2}`);

      // Tab order through the panel follows DOM order, sources closed and open.
      for (const open of [false, true]) {
        await page.$eval(detailsSel, (d, o) => (d.open = o), open);
        const order = await page.evaluate((sel) => {
          const root = document.querySelector(sel);
          root.querySelectorAll("[data-e2e-order]").forEach((e) => e.removeAttribute("data-e2e-order"));
          // Rendered and reachable: a closed <details> hides its content with
          // content-visibility, which a bounding box does not show, so ask the
          // browser (checkVisibility) and skip the closed content explicitly.
          const focusable = [...root.querySelectorAll("a[href], summary, button, input, select, textarea, [tabindex]")].filter((e) => {
            const closed = e.closest("details:not([open])");
            if (closed && !(e.tagName === "SUMMARY" && e.parentElement === closed)) return false;
            const b = e.getBoundingClientRect();
            return b.width > 0 && b.height > 0 && e.checkVisibility({ visibilityProperty: true }) && e.getAttribute("tabindex") !== "-1" && !e.closest("[inert]");
          });
          focusable.forEach((e, i) => e.setAttribute("data-e2e-order", String(i)));
          return focusable.length;
        }, rootOf(g));
        if (!order) throw new Missing(`no focusable element in ${rootOf(g)}`);
        await page.$eval(`${rootOf(g)} [data-e2e-order="0"]`, (e) => e.focus());
        const seen = [0];
        for (let i = 1; i < order + 1; i++) {
          await page.keyboard.press("Tab");
          const k = await page.evaluate((sel) => {
            const a = document.activeElement;
            return a && document.querySelector(sel).contains(a) ? Number(a.getAttribute("data-e2e-order") ?? -2) : -1;
          }, rootOf(g));
          if (k === -1) break;
          seen.push(k);
        }
        const want = Array.from({ length: order }, (_, i) => i);
        run.check(seen.join() === want.join(), `${g.id}: Tab walks the panel's ${order} focusable elements in DOM order (sources ${open ? "open" : "closed"})`, `visited [${seen.join(", ")}], DOM order [${want.join(", ")}]`);
      }
      await page.close();
    }
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

/** 8. Every quotation is a linked, noopener https source; one per glance source. */
async function quotes(run) {
  const { vg, glances } = DATA;
  const { ctx, errors } = await newContext(run);
  try {
    for (const g of glances) {
      const page = await openGuide(ctx, g);
      const r = await page.$$eval(`${rootOf(g)} q`, (qs) =>
        qs.map((q) => {
          const a = q.closest("a");
          return { text: (q.textContent ?? "").replace(/\s+/g, " ").trim(), href: a?.getAttribute("href") ?? null, rel: a?.getAttribute("rel") ?? "" };
        }),
      );
      const bad = r.filter((q) => !q.href || !q.href.startsWith("https://") || !/(^|\s)noopener(\s|$)/.test(q.rel));
      run.check(r.length > 0 && bad.length === 0, `${g.id}: every <q> is inside an https link with rel noopener`, r.length ? bad.slice(0, 3).map((q) => `"${q.text.slice(0, 40)}" href=${q.href} rel=${q.rel}`).join(" | ") : "no <q> in the panel");
      const distinct = new Set(r.map((q) => `${q.href}\u0000${q.text}`)).size;
      const want = vg.glanceSources(g).length;
      run.check(distinct === want, `${g.id}: ${want} distinct quotations (glanceSources)`, `${distinct} distinct, ${r.length} <q> in all`);
      await page.close();
    }
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

/** Bytes of script responses a page transfers, cache disabled, measured by CDP. */
async function scriptBytes(p) {
  const ctx = await BROWSER.newContext({ viewport: { width: 1280, height: 800 } });
  try {
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    const scripts = new Map();
    const urls = new Set();
    let total = 0;
    cdp.on("Network.responseReceived", (e) => {
      if (e.type === "Script") scripts.set(e.requestId, e.response.url);
    });
    cdp.on("Network.loadingFinished", (e) => {
      if (scripts.has(e.requestId)) {
        total += e.encodedDataLength;
        const u = new URL(scripts.get(e.requestId));
        urls.add(u.origin === new URL(BASE).origin ? u.pathname : u.href);
      }
    });
    const res = await page.goto(BASE + p, { waitUntil: "load" });
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.waitForTimeout(1000);
    const has = await page.evaluate(() => ({
      panel: !!document.querySelector("section[data-vendor-glance]"),
      langSwitch: !!document.querySelector("[data-lang-switch]"),
      accessReports: !!document.querySelector("[data-access-reports]"),
      preflight: !!document.querySelector("[data-access-preflight]"),
    }));
    return { status: res?.status(), total, urls, has };
  } finally {
    await ctx.close();
  }
}

/** 9. A guide with the panel loads exactly the script files of a guide without one. */
async function weight(run) {
  const [a, b] = await Promise.all(WEIGHT_PAIR.map(scriptBytes));
  console.log(`\n  script transferred (cache disabled; information only)\n  ${WEIGHT_PAIR[0].padEnd(28)} ${String(a.total).padStart(8)} B in ${a.urls.size} files\n  ${WEIGHT_PAIR[1].padEnd(28)} ${String(b.total).padStart(8)} B in ${b.urls.size} files\n`);
  run.check(a.status === 200 && b.status === 200, "both pages answer 200", `${a.status}, ${b.status}`);
  // The precondition: the pair differs in the panel and in nothing known to load script.
  run.check(a.has.panel && !b.has.panel, `${WEIGHT_PAIR[0]} has the panel and ${WEIGHT_PAIR[1]} does not`, JSON.stringify({ a: a.has.panel, b: b.has.panel }));
  for (const k of ["langSwitch", "accessReports", "preflight"])
    run.check(a.has[k] === b.has[k], `precondition: both pages ${a.has[k] ? "have" : "lack"} ${k}`, `${WEIGHT_PAIR[0]} ${a.has[k]}, ${WEIGHT_PAIR[1]} ${b.has[k]}: the pair no longer differs in the panel only; choose another`);
  run.check(a.urls.size > 0 && b.urls.size > 0, "scripts were measured on both", `${a.urls.size} and ${b.urls.size} script files`);
  const onlyA = [...a.urls].filter((u) => !b.urls.has(u));
  const onlyB = [...b.urls].filter((u) => !a.urls.has(u));
  run.check(onlyA.length === 0 && onlyB.length === 0, `${WEIGHT_PAIR[0]} loads exactly the script files ${WEIGHT_PAIR[1]} loads`, `only on the panel guide: ${onlyA.join(", ") || "none"}; only on the other: ${onlyB.join(", ") || "none"}`, `${a.urls.size} files each`);
}

/** 10. A tool click navigates cleanly; panel interaction calls no third party. */
async function cta(run) {
  const { glances } = DATA;
  const { ctx, errors } = await newContext(run);
  try {
    for (const g of pick3(glances)) {
      const page = await openGuide(ctx, g);
      await page.waitForLoadState("networkidle").catch(() => {});
      const foreign = [];
      const onReq = (req) => {
        if (!allowedHost(req.url(), BASE)) foreign.push(req.url());
      };
      page.on("request", onReq);
      const sum = await need(page, `${rootOf(g)} details[data-glance-block="sources"] > summary`);
      await sum.click();
      for (const a of await page.locator(`${rootOf(g)} a`).all()) {
        if (await a.isVisible()) await a.hover().catch(() => {});
      }
      await page.waitForTimeout(800);
      page.off("request", onReq);
      run.check(foreign.length === 0, `${g.id}: opening the sources and hovering every link calls no third-party host`, foreign.slice(0, 4).join(", "));
      const t = g.tools[0];
      const link = page.locator(`${rootOf(g)} a[data-glance-tool="${t.id}"]`);
      if (!(await link.count())) throw new Missing(`selector not found on ${g.path}: ${rootOf(g)} a[data-glance-tool="${t.id}"]`);
      await Promise.all([page.waitForURL((u) => u.pathname === new URL(t.href, BASE).pathname, { timeout: 10000 }).catch(() => {}), link.click()]);
      await page.waitForLoadState("networkidle").catch(() => {});
      run.check(new URL(page.url()).pathname === new URL(t.href, BASE).pathname, `${g.id}: clicking ${t.id} navigates to ${t.href}`, `at ${page.url()}`);
      finishErrors(run, errors, `${g.id}: no console error through the click`);
      await page.close();
    }
  } finally {
    await ctx.close();
  }
}

/** 11. The panel's links do not prefetch: scrolling them into view requests none of their routes. */
async function prefetch(run) {
  const { glances } = DATA;
  const { ctx, errors } = await newContext(run, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  try {
    for (const g of pick3(glances)) {
      const page = await openGuide(ctx, g);
      await page.waitForLoadState("networkidle").catch(() => {});
      await page.waitForTimeout(500);
      // A route the page also links outside the panel may be prefetched by that
      // other link; those paths cannot be told apart, so they are left out and named.
      const { outside, panel } = await page.evaluate((sel) => {
        const root = document.querySelector(sel);
        const pathOf = (a) => {
          try {
            const u = new URL(a.getAttribute("href"), location.href);
            return u.origin === location.origin ? u.pathname : null;
          } catch {
            return null;
          }
        };
        const all = [...document.querySelectorAll("a[href]")];
        return {
          outside: [...new Set(all.filter((a) => !root.contains(a)).map(pathOf).filter(Boolean))],
          panel: [...new Set([...root.querySelectorAll("a[data-glance-tool], a[data-glance-more-tiers]")].map(pathOf).filter(Boolean))],
        };
      }, rootOf(g));
      const watched = panel.filter((p) => !outside.includes(p));
      const shared = panel.filter((p) => outside.includes(p));
      if (shared.length) run.note(`${g.id}: ${shared.join(", ")} also linked outside the panel, so not attributable here`);
      const seen = [];
      const onReq = (req) => {
        const u = new URL(req.url());
        if (watched.includes(u.pathname)) seen.push(`${req.resourceType()} ${u.pathname}${u.search}`);
      };
      page.on("request", onReq);
      await page.locator(rootOf(g)).scrollIntoViewIfNeeded();
      await page.$eval(`${rootOf(g)} [data-glance-block="tools"]`, (e) => e.scrollIntoView({ block: "center" }));
      await page.waitForTimeout(3000);
      page.off("request", onReq);
      run.check(watched.length > 0, `${g.id}: some panel link routes are only in the panel`, `every panel route (${panel.join(", ")}) is linked elsewhere too, so nothing could be observed`, watched.join(", "));
      run.check(seen.length === 0, `${g.id}: no request for a panel link's route within 3 s of it entering the viewport`, seen.slice(0, 4).join(", "));
      await page.close();
    }
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

/** 12. On a phone the floating Contents list leads with the panel, and choosing it lands there. */
async function toc(run) {
  const { vg, glances } = DATA;
  const { ctx, errors } = await newContext(run, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  try {
    for (const g of pick3(glances)) {
      const page = await openGuide(ctx, g);
      await page.waitForLoadState("networkidle").catch(() => {});
      // PageToc shows its button once the reader is past three quarters of the first screen.
      await page.evaluate(() => window.scrollTo(0, Math.round(innerHeight * 1.5)));
      const btnSel = 'button[aria-controls="page-contents-sheet"]';
      const btn = await need(page, btnSel, { state: "visible" });
      await page.waitForTimeout(300);
      await btn.click();
      const firstSel = "#page-contents-sheet ul li a";
      await need(page, firstSel, { state: "visible" });
      const first = await page.$eval(firstSel, (a) => ({ text: (a.textContent ?? "").replace(/\s+/g, " ").trim(), href: a.getAttribute("href") }));
      run.check(first.text === vg.glanceHeading(g) && first.href === "#vendor-glance", `${g.id}: Contents lists "${vg.glanceHeading(g)}" first`, `first entry ${JSON.stringify(first)}`);
      await page.locator(firstSel).first().click();
      const inView = await until(
        () => page.$eval(`${rootOf(g)} h2#vendor-glance`, (h) => {
          const b = h.getBoundingClientRect();
          // Whole within the viewport, sub-pixel scroll positions allowed for.
          return b.top >= -2 && b.bottom <= innerHeight + 2;
        }).catch(() => false),
        (v) => v === true,
        3000,
      );
      run.check(inView, `${g.id}: choosing it brings the panel's h2 into view`, "h2#vendor-glance not in the viewport");
      await page.close();
    }
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

const SCENARIOS = { ssr, nojs, absent, tools, responsive, themes, a11y, quotes, weight, cta, prefetch, toc };

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.selftest) process.exit(selftest() ? 0 : 1);
  const names = args.only ?? Object.keys(SCENARIOS);
  const unknown = names.filter((n) => !SCENARIOS[n]);
  if (unknown.length) throw new Error(`unknown scenario(s) ${unknown.join(", ")}; known: ${Object.keys(SCENARIOS).join(", ")}`);
  SHOTS = args.shots;
  DATA = await loadGlances();
  console.log(`glances: ${DATA.glances.length} guides recompiled from the data modules (${DATA.glances.map((g) => g.id).join(", ")})`);

  let server = null;
  if (args.base) BASE = args.base;
  else {
    server = await startServer();
    BASE = server.base;
  }
  const tally = Object.fromEntries(names.map((n) => [n, { pass: 0, runs: 0, ms: 0 }]));
  try {
    BROWSER = await chromium.launch();
    for (let rep = 1; rep <= args.repeat; rep++) {
      if (args.repeat > 1) console.log(`\n── run ${rep} of ${args.repeat} ──`);
      for (const n of names) {
        const run = new Run(n);
        const t0 = Date.now();
        try {
          await SCENARIOS[n](run);
        } catch (e) {
          run.fail("scenario", e instanceof Missing ? e.message : `threw: ${e?.stack?.split("\n").slice(0, 3).join(" ") ?? e}`);
        }
        const ms = Date.now() - t0;
        if (run.oks === 0 && run.fails === 0) run.fail("scenario", "made no checks");
        const passed = run.fails === 0 && run.oks > 0;
        tally[n].runs++;
        tally[n].ms += ms;
        if (passed) tally[n].pass++;
        console.log(`${passed ? "PASS" : "FAIL"}  ${n} (${run.oks} ok, ${run.fails} failed, ${(ms / 1000).toFixed(1)} s)`);
      }
    }
  } finally {
    await BROWSER?.close().catch(() => {});
    server?.stop();
  }

  console.log(`\nVendor glance e2e against ${BASE}`);
  console.log("scenario         passed  runs  avg s");
  for (const n of names) {
    const t = tally[n];
    console.log(`${n.padEnd(16)} ${String(t.pass).padStart(6)}  ${String(t.runs).padStart(4)}  ${(t.ms / t.runs / 1000).toFixed(1).padStart(5)}`);
  }
  const failed = names.filter((n) => tally[n].pass !== tally[n].runs);
  console.log(failed.length ? `\nFAILED: ${failed.map((n) => `${n} (${tally[n].pass}/${tally[n].runs})`).join(", ")}` : `\nALL ${names.length} SCENARIOS PASSED${args.repeat > 1 ? ` ${args.repeat} TIMES` : ""}`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error(`vendor-glance-e2e: ${e.message}`);
  process.exit(2);
});
