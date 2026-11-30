#!/usr/bin/env node
/**
 * End-to-end check of /one-heartbeat (ops/ONE-HEARTBEAT-2026-11-30.md, section 7,
 * T3, T5 and T10), in Playwright's Chromium against the DOM contract in
 * section 5 of that plan.
 *
 *   node scripts/one-heartbeat-e2e.mjs [--base http://localhost:3000]
 *        [--only ssr,tap,…] [--shots <dir>] [--repeat N] [--selftest]
 *
 * With no --base it starts `next start` on a free port against the existing
 * .next build and stops it at the end. With --base https://aifitnessapi.com it
 * runs against production and needs nothing local except the generated camera
 * file (.cache/one-heartbeat/pulse-72bpm.y4m, written on first use).
 *
 * Not part of `npm test` (the name keeps it out of the scripts/*.test.mjs
 * glob): it needs a build and a browser. `--selftest` checks the two pieces
 * of arithmetic the scenarios lean on (the 0x2A37 decoder and the y4m
 * generator) without either.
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
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// ── Contract constants (plan sections 2 and 5) ────────────────────────────
const PATH = "/one-heartbeat";
const H1 = "One heartbeat: how a beat becomes JSON";
const STATIONS = ["beat", "radio", "phone", "cloud", "webhook", "database"];
const PROPS = ["interval", "rate", "time", "offset", "contact", "location"];
const STATES = ["kept", "optional", "elsewhere", "reduced", "gone", "unread"];
const MATRIX_FORMATS = 9;
// Formats with chips on the page (station → format); oura, polar and whoop
// exist only as matrix rows and on the resolution ladder.
const CHIP_FORMATS = ["gatt", "healthkit", "health-connect", "google-health-api", "polar-webhook", "unified"];
const UNREAD_ROWS = ["oura", "polar", "whoop"];
const SYNTHETIC_BPM = 72;
const ANALYTICS = /\/_vercel\/(insights|speed-insights)\//;
const ANALYTICS_HOSTS = new Set(["va.vercel-scripts.com", "vitals.vercel-insights.com"]);

// ── Arguments ─────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const out = { base: null, only: null, shots: path.join(ROOT, ".cache/one-heartbeat/shots"), repeat: 1, selftest: false };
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
      console.log("usage: node scripts/one-heartbeat-e2e.mjs [--base URL] [--only a,b] [--shots DIR] [--repeat N] [--selftest]");
      process.exit(0);
    } else throw new Error(`unknown argument ${a}`);
  }
  return out;
}

// ── Pure helpers (also exercised by --selftest) ───────────────────────────

/**
 * Heart Rate Measurement (0x2A37), decoded independently of the site's own
 * decoder: Flags bit 0 → uint16 rate (else uint8), bits 1–2 sensor contact,
 * bit 3 → a uint16 Energy Expended follows, bit 4 → RR-intervals follow,
 * uint16 little-endian in 1/1024 s, to the end of the value.
 */
export function decodeHrmBytes(bytes) {
  const b = Uint8Array.from(bytes);
  if (b.length < 2) throw new Error(`0x2A37 value too short: ${b.length} bytes`);
  const flags = b[0];
  let i = 1;
  let bpm;
  if (flags & 0x01) {
    if (b.length < 3) throw new Error("uint16 rate flagged but value too short");
    bpm = b[i] | (b[i + 1] << 8);
    i += 2;
  } else {
    bpm = b[i];
    i += 1;
  }
  const contactSupported = Boolean(flags & 0x04);
  const contactDetected = contactSupported ? Boolean(flags & 0x02) : null;
  let energy = null;
  if (flags & 0x08) {
    if (b.length < i + 2) throw new Error("Energy Expended flagged but value too short");
    energy = b[i] | (b[i + 1] << 8);
    i += 2;
  }
  const rr1024 = [];
  if (flags & 0x10) {
    if ((b.length - i) % 2 !== 0 || b.length - i === 0) throw new Error(`RR-intervals flagged but ${b.length - i} bytes remain`);
    for (; i < b.length; i += 2) rr1024.push(b[i] | (b[i + 1] << 8));
  } else if (i !== b.length) {
    throw new Error(`${b.length - i} trailing bytes with no RR flag`);
  }
  return { flags, bpm, contactSupported, contactDetected, energy, rr1024, rrMs: rr1024.map((v) => (v * 1000) / 1024) };
}

const BYTE_LINE = /^(?:0x)?[0-9a-f]{2}(?:[\s:,-]+(?:0x)?[0-9a-f]{2})+$/i;

/**
 * The bytes a GATT output block shows. Tries, in order: a data-hex /
 * data-bytes attribute; the first line that is nothing but byte pairs
 * ("10 40 A8 03"); the leading byte pairs of each line of a field-by-field
 * listing ("10   Flags …", "A8 03   RR-Interval …"). Returns null when none
 * applies, so the caller can fail with the text it saw.
 */
export function extractHexBytes(text, attr = null) {
  const parse = (s) => s.match(/[0-9a-f]{2}/gi).map((h) => Number.parseInt(h, 16));
  if (attr && /[0-9a-f]{2}/i.test(attr)) return { bytes: parse(attr.replace(/0x/gi, "")), how: "attribute" };
  const lines = String(text).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const whole = lines.find((l) => BYTE_LINE.test(l));
  if (whole) return { bytes: parse(whole.replace(/0x/gi, "")), how: "byte line" };
  const lead = [];
  for (const l of lines) {
    const m = /^((?:[0-9a-f]{2}(?:\s|$))+)/i.exec(l);
    if (m) lead.push(...parse(m[1]));
  }
  return lead.length >= 2 ? { bytes: lead, how: "field lines" } : null;
}

export const hexOf = (bytes) => bytes.map((v) => v.toString(16).toUpperCase().padStart(2, "0")).join(" ");

// ── The fake camera: a 72 bpm fingertip, as YUV4MPEG2 ───────────────────────
export const Y4M = {
  width: 160,
  height: 120,
  fps: 30,
  frames: 300,
  hz: 1.2,
  header: "YUV4MPEG2 W160 H120 F30:1 Ip A1:1 C420jpeg\n",
  get ySize() { return this.width * this.height; },
  get cSize() { return (this.width / 2) * (this.height / 2); },
  get frameSize() { return 6 + this.ySize + 2 * this.cSize; },
  get fileSize() { return Buffer.byteLength(this.header) + this.frames * this.frameSize; },
};

/** One frame's Y and V values: the luma and red channel pulse at 1.2 Hz. */
export function y4mFrameValues(n) {
  const t = n / Y4M.fps;
  const s = Math.sin(2 * Math.PI * Y4M.hz * t);
  return { y: Math.round(128 + 28 * s), u: 128, v: Math.round(150 + 20 * s) };
}

export function writeY4m(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const fd = fs.openSync(file, "w");
  try {
    fs.writeSync(fd, Buffer.from(Y4M.header, "ascii"));
    for (let n = 0; n < Y4M.frames; n++) {
      const { y, u, v } = y4mFrameValues(n);
      const frame = Buffer.alloc(Y4M.frameSize);
      frame.write("FRAME\n", 0, "ascii");
      frame.fill(y, 6, 6 + Y4M.ySize);
      frame.fill(u, 6 + Y4M.ySize, 6 + Y4M.ySize + Y4M.cSize);
      frame.fill(v, 6 + Y4M.ySize + Y4M.cSize);
      fs.writeSync(fd, frame);
    }
  } finally {
    fs.closeSync(fd);
  }
  return file;
}

export function ensureY4m() {
  const file = path.join(ROOT, ".cache/one-heartbeat/pulse-72bpm.y4m");
  if (!fs.existsSync(file) || fs.statSync(file).size !== Y4M.fileSize) writeY4m(file);
  return file;
}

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

/** Deep search a parsed JSON value for the first object owning `key`. */
function findKey(v, key) {
  if (v && typeof v === "object") {
    if (!Array.isArray(v) && Object.hasOwn(v, key)) return v;
    for (const x of Object.values(v)) {
      const r = findKey(x, key);
      if (r) return r;
    }
  }
  return null;
}
function containsValue(v, pred) {
  if (pred(v)) return true;
  if (v && typeof v === "object") return Object.values(v).some((x) => containsValue(x, pred));
  return false;
}
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
const near = (a, b, tol) => Number.isFinite(a) && Math.abs(a - b) <= tol;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Self-test ─────────────────────────────────────────────────────────────
function selftest() {
  const results = [];
  const t = (label, cond, detail = "") => {
    results.push(cond);
    console.log(`${cond ? "ok  " : "FAIL"}  selftest: ${label}${detail ? ` — ${detail}` : ""}`);
  };
  const a = decodeHrmBytes(extractHexBytes("10 40 A8 03").bytes);
  t("10 40 A8 03 → 64 bpm", a.bpm === 64, `bpm ${a.bpm}`);
  t("10 40 A8 03 → RR 936/1024 s = 914 ms", a.rr1024.length === 1 && a.rr1024[0] === 936 && Math.round(a.rrMs[0]) === 914, `rr ${a.rr1024} → ${a.rrMs.map((x) => x.toFixed(3))} ms`);
  t("10 40 A8 03 → no contact feature, no energy", a.contactSupported === false && a.contactDetected === null && a.energy === null);
  const b = decodeHrmBytes(extractHexBytes("16 48 55 03").bytes);
  t("16 48 55 03 → 72 bpm (uint8)", b.bpm === 72, `bpm ${b.bpm}`);
  t("16 48 55 03 → contact supported and detected", b.contactSupported === true && b.contactDetected === true);
  t("16 48 55 03 → RR 853/1024 s = 833 ms", b.rr1024[0] === 853 && Math.round(b.rrMs[0]) === 833, `${b.rrMs[0].toFixed(3)} ms`);
  const c = decodeHrmBytes([0x19, 0x2c, 0x01, 0x10, 0x00, 0x00, 0x02]);
  t("19 2C 01 10 00 00 02 → uint16 300 bpm, energy 16, RR 512 = 500 ms", c.bpm === 300 && c.energy === 16 && c.rrMs[0] === 500);
  const d = decodeHrmBytes(extractHexBytes("16 48 20 03 40 02").bytes);
  t("16 48 20 03 40 02 → 72 bpm, RR 800 and 576; last RR 562.5 → 563 ms", d.bpm === 72 && d.rr1024.join() === "800,576" && d.rrMs[1] === 562.5 && Math.round(d.rrMs[1]) === 563, `rr ${d.rr1024} → ${d.rrMs}`);
  const e = decodeHrmBytes([0x00, 0x48]);
  t("00 48 → 72 bpm, no RR-interval, contact not supported", e.bpm === 72 && e.rr1024.length === 0 && e.contactSupported === false);
  const g6 = decodeHrmBytes([0x06, 0x00]);
  t("06 00 → rate 0, contact supported and detected (bits 1 and 2)", g6.bpm === 0 && g6.contactSupported === true && g6.contactDetected === true);
  const g4 = decodeHrmBytes([0x04, 0x00]);
  t("04 00 → rate 0, contact supported, not detected", g4.bpm === 0 && g4.contactSupported === true && g4.contactDetected === false);
  const f = extractHexBytes("Flags\n10        flags 0b00010000\n40        heart rate 64\nA8 03     RR 936/1024 s");
  t("field-by-field listing → 10 40 A8 03", f && hexOf(f.bytes) === "10 40 A8 03" && f.how === "field lines", f ? `${hexOf(f.bytes)} (${f.how})` : "null");
  t("data-hex attribute wins", extractHexBytes("junk", "0x10 0x40")?.how === "attribute");
  t("text with no bytes → null", extractHexBytes("no bytes here at all") === null);

  const file = ensureY4m();
  const size = fs.statSync(file).size;
  const header = Buffer.byteLength(Y4M.header);
  t(`y4m size = ${header} + 300 × (6 + 28800) = ${Y4M.fileSize}`, size === header + 300 * (6 + 28800) && size === Y4M.fileSize, `${size} bytes at ${path.relative(ROOT, file)}`);
  const buf = fs.readFileSync(file);
  t("y4m header", buf.subarray(0, header).toString("ascii") === Y4M.header);
  const frameAt = (n) => header + n * Y4M.frameSize;
  const tagsOk = [0, 1, 150, 299].every((n) => buf.subarray(frameAt(n), frameAt(n) + 6).toString("ascii") === "FRAME\n");
  t("y4m FRAME tags at frames 0, 1, 150, 299", tagsOk);
  const yAt = (n) => buf[frameAt(n) + 6];
  const vAt = (n) => buf[frameAt(n) + 6 + Y4M.ySize + Y4M.cSize];
  const uAt = (n) => buf[frameAt(n) + 6 + Y4M.ySize];
  t("y4m frame 0: Y 128, U 128, V 150", yAt(0) === 128 && uAt(0) === 128 && vAt(0) === 150, `Y ${yAt(0)} U ${uAt(0)} V ${vAt(0)}`);
  // 1.2 Hz at 30 fps is one cycle per 25 frames; 300 frames are 12 whole cycles.
  const periodic = Array.from({ length: 275 }, (_, n) => yAt(n) === yAt(n + 25) && vAt(n) === vAt(n + 25)).every(Boolean);
  t("y4m repeats every 25 frames (1.2 Hz) and loops seamlessly", periodic && y4mFrameValues(300).y === yAt(0));
  const ys = Array.from({ length: 25 }, (_, n) => yAt(n));
  t("y4m luma swings 100…156", Math.min(...ys) === 100 && Math.max(...ys) === 156, `${Math.min(...ys)}…${Math.max(...ys)}`);
  t("contrast: black on white is 21:1", Math.abs(contrastRatio([0, 0, 0], [255, 255, 255]) - 21) < 1e-9);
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

// Whatever ends this process, the next server it started goes with it.
process.on("exit", () => killTree());
for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(sig, () => {
    killTree();
    process.exit(130);
  });
}
process.on("uncaughtException", (e) => {
  console.error(`one-heartbeat-e2e: ${e?.stack ?? e}`);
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

async function newContext(run, opts = {}, browser = BROWSER) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opts });
  const errors = [];
  ctx.on("page", (p) => watchErrors(p, errors));
  return { ctx, errors };
}

function watchErrors(page, errors) {
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const where = msg.location()?.url ?? "";
    if (ANALYTICS.test(where) || ANALYTICS.test(msg.text())) return;
    // The analytics script itself, blocked or missing where the suite runs (a
    // sandbox, next dev): its failed load is not the page's error.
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

function finishErrors(run, errors) {
  run.check(errors.length === 0, "no console errors or page errors", errors.slice(0, 5).join(" | ") + (errors.length > 5 ? ` (+${errors.length - 5} more)` : ""));
}

async function open(ctx, { waitHydrated = true } = {}) {
  const page = await ctx.newPage();
  await page.goto(BASE + PATH, { waitUntil: "load" });
  await need(page, "section[data-one-heartbeat]");
  if (waitHydrated) await page.waitForLoadState("networkidle").catch(() => {});
  return page;
}

/** Wait for a contract selector; a miss is a failure naming it. */
async function need(page, selector, { state = "attached", timeout = 8000 } = {}) {
  try {
    await page.waitForSelector(selector, { state, timeout });
  } catch {
    throw new Missing(`selector not found (${state}): ${selector}`);
  }
  return page.locator(selector);
}

async function rootState(page) {
  return page.$eval("section[data-one-heartbeat]", (el) => ({
    source: el.getAttribute("data-source"),
    bpm: Number(el.getAttribute("data-bpm")),
    rrMs: Number(el.getAttribute("data-rr-ms")),
    camera: el.getAttribute("data-camera"),
    live: el.getAttribute("data-live"),
  }));
}

async function waitForState(page, pred, timeout = 8000, every = 100) {
  const end = Date.now() + timeout;
  let s = await rootState(page);
  while (!pred(s) && Date.now() < end) {
    await sleep(every);
    s = await rootState(page);
  }
  return s;
}

/** Click a button at `gap` ms intervals, scheduled against the wall clock. */
async function clickRhythm(page, selector, count, gap) {
  const btn = await need(page, selector, { state: "visible" });
  await btn.first().scrollIntoViewIfNeeded();
  const box = await btn.first().boundingBox();
  if (!box) throw new Missing(`no box for ${selector}`);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const times = [];
  const t0 = Date.now();
  for (let i = 0; i < count; i++) {
    const wait = t0 + i * gap - Date.now();
    if (wait > 0) await page.waitForTimeout(wait);
    await page.mouse.click(x, y);
    times.push(Date.now());
  }
  return times.slice(1).map((t, i) => t - times[i]);
}

async function preText(page, format) {
  const sel = `pre[data-format="${format}"]`;
  await need(page, sel);
  return page.$eval(sel, (el) => ({ text: el.textContent ?? "", hex: el.getAttribute("data-hex") ?? el.querySelector("[data-hex]")?.getAttribute("data-hex") ?? el.getAttribute("data-bytes") ?? null }));
}

async function gattBytes(page) {
  const { text, hex } = await preText(page, "gatt");
  const r = extractHexBytes(text, hex);
  if (!r) throw new Error(`pre[data-format="gatt"] shows no byte pairs: ${JSON.stringify(text.slice(0, 160))}`);
  return { ...r, text };
}

function parseJsonPre(run, label, text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    run.fail(label, `not valid JSON (${e.message}): ${JSON.stringify(text.slice(0, 120))}`);
    return undefined;
  }
}

/** Chips of a station that are visible, as {prop: state}. */
async function stationChips(page, station) {
  const sel = `article[data-station="${station}"]`;
  await need(page, sel);
  return page.$eval(sel, (el) => {
    const out = [];
    for (const li of el.querySelectorAll("li[data-ledger-prop][data-ledger-state]")) {
      const r = li.getBoundingClientRect();
      const cs = getComputedStyle(li);
      if (r.width === 0 || r.height === 0 || cs.visibility === "hidden" || cs.display === "none") continue;
      out.push([li.getAttribute("data-ledger-prop"), li.getAttribute("data-ledger-state")]);
    }
    return out;
  });
}

function chipsMap(run, label, pairs) {
  const m = Object.fromEntries(pairs);
  const props = pairs.map(([p]) => p);
  const ok = pairs.length === PROPS.length && PROPS.every((p) => props.includes(p)) && pairs.every(([, s]) => STATES.includes(s));
  if (!ok) run.fail(label, `expected the six props ${PROPS.join(",")} once each with a state in ${STATES.join("/")}, got ${JSON.stringify(pairs)}`);
  return ok ? m : null;
}

async function lamps(page) {
  await need(page, "[data-lamps] [data-lamp-prop][data-lamp-state]");
  return page.$$eval("[data-lamps] [data-lamp-prop][data-lamp-state]", (els) =>
    Object.fromEntries(els.map((e) => [e.getAttribute("data-lamp-prop"), e.getAttribute("data-lamp-state")])),
  );
}

/** The matrix column for each format, as {format: {prop: state}}. */
async function matrix(page) {
  await need(page, "table[data-ledger-matrix] td[data-prop][data-format][data-state]");
  const cells = await page.$$eval("table[data-ledger-matrix] td[data-prop]", (tds) =>
    tds.map((td) => [td.getAttribute("data-prop"), td.getAttribute("data-format"), td.getAttribute("data-state")]),
  );
  const cols = {};
  for (const [p, f, s] of cells) (cols[f] ??= {})[p] = s;
  return { cells, cols };
}

/** Tabs inside a station, with the selected one. */
async function stationTabs(page, station) {
  return page.$$eval(`article[data-station="${station}"] button[role="tab"][data-tab-format]`, (els) =>
    els.map((e) => ({ format: e.getAttribute("data-tab-format"), selected: e.getAttribute("aria-selected") === "true" })),
  );
}

/** The format a station currently shows: its selected tab, else its one visible pre. */
async function activeFormat(page, station) {
  const tabs = await stationTabs(page, station);
  if (tabs.length) return tabs.find((t) => t.selected)?.format ?? null;
  const shown = await page.$$eval(`article[data-station="${station}"] pre[data-format]`, (els) =>
    els.filter((e) => e.getBoundingClientRect().height > 0).map((e) => e.getAttribute("data-format")),
  );
  return shown.length === 1 ? shown[0] : shown.length > 1 ? `ambiguous:${shown.join("|")}` : null;
}

async function tapRun(page, count = 8, gap = 500) {
  const gaps = await clickRhythm(page, 'button[data-action="tap"]', count, gap);
  const s = await waitForState(page, (x) => x.source === "tap" && near(x.bpm, 60000 / gap, 4), 3000);
  return { gaps, s };
}

// ── Scenarios ─────────────────────────────────────────────────────────────

async function ssr(run) {
  const res = await fetch(BASE + PATH);
  run.check(res.status === 200, "GET /one-heartbeat is 200", `status ${res.status}`);
  const html = await res.text();
  const h1 = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1]?.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
  run.check(h1 === H1, "H1", `got ${JSON.stringify(h1)}`);
  run.check(/\bid="answer"/.test(html), 'id="answer"', "missing");
  const stations = [...html.matchAll(/<article\b[^>]*\bdata-station="([a-z]+)"/g)].map((m) => m[1]);
  run.check(STATIONS.every((s) => stations.includes(s)) && stations.length === STATIONS.length, "six article[data-station]", `got ${JSON.stringify(stations)}`);
  const root = /<section\b[^>]*\bdata-one-heartbeat\b[^>]*>/.exec(html)?.[0] ?? "";
  run.check(root, "section[data-one-heartbeat]", "missing");
  run.check(/\bdata-source="synthetic"/.test(root), 'root data-source="synthetic"', root.slice(0, 200));
  run.check(/\bdata-bpm="72"/.test(root), 'root data-bpm="72"', root.slice(0, 200));
  run.check(/\bdata-rr-ms="\d+(\.\d+)?"/.test(root), "root data-rr-ms", root.slice(0, 200));
  const gattTag = /<pre\b[^>]*\bdata-format="gatt"[^>]*>([\s\S]*?)<\/pre>/.exec(html);
  if (run.check(gattTag, 'pre[data-format="gatt"]', "missing")) {
    const hexAttr = /\bdata-hex="([^"]*)"/.exec(gattTag[0])?.[1];
    const inner = gattTag[1].replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, "").trim();
    run.check(hexAttr !== undefined, 'pre[data-format="gatt"] has data-hex', gattTag[0].slice(0, 120));
    run.check(/^[0-9A-F]{2}( [0-9A-F]{2})+$/.test(inner) && inner === hexAttr, "SSR GATT text is one line of uppercase hex equal to data-hex", `text ${JSON.stringify(inner.slice(0, 80))}, data-hex ${JSON.stringify(hexAttr)}`);
    const r = extractHexBytes(inner, hexAttr ?? null);
    if (r) {
      const d = decodeHrmBytes(r.bytes);
      run.check(d.bpm === SYNTHETIC_BPM && d.rrMs.length === 1 && near(d.rrMs[0], Math.round(60000 / SYNTHETIC_BPM), 2), "SSR GATT bytes decode to 72 bpm and one RR ≈ 833 ms", `${hexOf(r.bytes)} → ${d.bpm} bpm, RR ${d.rrMs.map((v) => v.toFixed(1))}`);
    }
  }
  const table = /<table\b[^>]*\bdata-ledger-matrix\b[\s\S]*?<\/table>/.exec(html)?.[0];
  if (!run.check(table, "table[data-ledger-matrix]", "missing")) return;
  const tds = [...table.matchAll(/<td\b[^>]*\bdata-prop="[^"]*"[^>]*>/g)].map((m) => m[0]);
  const attr = (tag, a) => new RegExp(`\\b${a}="([^"]*)"`).exec(tag)?.[1];
  const cells = tds.map((t) => [attr(t, "data-prop"), attr(t, "data-format"), attr(t, "data-state")]);
  const formats = new Set(cells.map((c) => c[1]));
  const pairs = new Set(cells.map((c) => `${c[0]}|${c[1]}`));
  run.check(
    cells.length === PROPS.length * MATRIX_FORMATS && formats.size === MATRIX_FORMATS && pairs.size === cells.length && cells.every((c) => PROPS.includes(c[0]) && c[1] && STATES.includes(c[2])),
    `matrix: 6 props × ${MATRIX_FORMATS} formats = ${PROPS.length * MATRIX_FORMATS} cells, each with a state`,
    `${cells.length} cells, ${formats.size} formats (${[...formats].join(", ")}), ${pairs.size} distinct, bad: ${JSON.stringify(cells.filter((c) => !PROPS.includes(c[0]) || !c[1] || !STATES.includes(c[2])).slice(0, 3))}`,
  );
  const ld = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
    try {
      const j = JSON.parse(m[1]);
      return Array.isArray(j) ? j : j["@graph"] ? j["@graph"] : [j];
    } catch {
      return [];
    }
  });
  const faq = ld.find((x) => [].concat(x?.["@type"]).includes("FAQPage"));
  run.check(faq && Array.isArray(faq.mainEntity) && faq.mainEntity.length === 5, "FAQPage JSON-LD with 5 questions", faq ? `${faq.mainEntity?.length} questions` : "no FAQPage");
  run.check(/<link\b[^>]*rel="alternate"[^>]*type="text\/markdown"|<link\b[^>]*type="text\/markdown"[^>]*rel="alternate"/.test(html), '<link rel="alternate" type="text/markdown">', "missing");
  const canon = /<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/.exec(html)?.[1] ?? /<link\b[^>]*href="([^"]+)"[^>]*rel="canonical"/.exec(html)?.[1];
  run.check(canon && new URL(canon, BASE).pathname === PATH, "canonical /one-heartbeat", `got ${canon}`);
}

async function nojs(run) {
  const { ctx, errors } = await newContext(run, { javaScriptEnabled: false });
  try {
    const page = await ctx.newPage();
    await page.goto(BASE + PATH, { waitUntil: "load" });
    await need(page, "section[data-one-heartbeat]");
    for (const s of STATIONS) {
      const sel = `article[data-station="${s}"]`;
      await need(page, sel);
      const loc = page.locator(sel);
      const txt = (await loc.innerText()).trim();
      run.check((await loc.isVisible()) && txt.length > 40, `station ${s} visible with text`, `visible ${await loc.isVisible()}, ${txt.length} chars`);
    }
    const pres = await page.$$eval("pre[data-format]", (els) =>
      els.filter((e) => e.getBoundingClientRect().height > 0).map((e) => [e.getAttribute("data-format"), (e.textContent ?? "").trim().length]),
    );
    run.check(pres.length >= 5 && pres.every(([, n]) => n > 0), "every visible pre[data-format] has text", JSON.stringify(pres));
    for (const f of ["gatt", "google-health-api", "unified"]) {
      run.check(pres.some(([x]) => x === f), `pre[data-format="${f}"] shown without JavaScript`, `visible: ${pres.map(([x]) => x).join(", ")}`);
    }
    run.check(pres.some(([x]) => x === "healthkit" || x === "health-connect"), "a phone-store pre shown without JavaScript", `visible: ${pres.map(([x]) => x).join(", ")}`);
    run.check(pres.some(([x]) => /-webhook$/.test(x)), "a webhook pre shown without JavaScript", `visible: ${pres.map(([x]) => x).join(", ")}`);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    run.check(h > 3000, "page taller than 3000 px", `${h} px`);
    const hidden = await page.$$eval("section[data-one-heartbeat] *", (els) =>
      els
        .filter((e) => {
          const cs = getComputedStyle(e);
          return (cs.opacity === "0" || cs.visibility === "hidden") && (e.textContent ?? "").trim().length > 0 && !e.closest("[hidden],[aria-hidden='true']");
        })
        .slice(0, 5)
        .map((e) => `<${e.tagName.toLowerCase()} class="${String(e.className).slice(0, 40)}">`),
    );
    run.check(hidden.length === 0, "no text held at opacity 0 / visibility hidden waiting on script", hidden.join(" "));
    await page.locator('article[data-station="database"]').scrollIntoViewIfNeeded();
    run.check(await page.locator('article[data-station="database"]').isVisible(), "station 6 visible after scrolling", "not visible");
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function tap(run) {
  const { ctx, errors } = await newContext(run);
  try {
    const page = await open(ctx);
    const before = await gattBytes(page);
    const { gaps, s } = await tapRun(page, 8, 500);
    run.note(`measured click gaps ${gaps.join(", ")} ms (median ${median(gaps)})`);
    run.check(s.source === "tap", 'data-source becomes "tap"', `got ${s.source}`);
    run.check(near(s.bpm, 120, 4), "data-bpm 120 ± 4", `got ${s.bpm}`);
    run.check(near(s.rrMs, 500, 20), "data-rr-ms 500 ± 20", `got ${s.rrMs}`);
    const after = await gattBytes(page);
    run.check(after.text !== before.text, "GATT output changed from the server render", "unchanged");
    run.check(after.how === "attribute" && /^[0-9A-F]{2}( [0-9A-F]{2})+$/.test(after.text.trim()) && after.text.trim() === hexOf(after.bytes), "GATT pre is one uppercase hex line equal to its data-hex", `text ${JSON.stringify(after.text.trim().slice(0, 80))}, read from ${after.how}`);
    const d = decodeHrmBytes(after.bytes);
    run.check(d.bpm === s.bpm, "GATT bytes decode to data-bpm", `bytes ${hexOf(after.bytes)} (${after.how}) → ${d.bpm} bpm, root ${s.bpm}`);
    run.check(d.rrMs.length > 0 && d.rrMs.every((v) => near(v, s.rrMs, 2)), "GATT RR-interval ≈ data-rr-ms (± 2 ms)", `bytes ${hexOf(after.bytes)} → RR ${d.rrMs.map((v) => v.toFixed(1)).join(", ")} ms, root ${s.rrMs}`);
    const g = parseJsonPre(run, "google-health-api JSON", (await preText(page, "google-health-api")).text);
    if (g !== undefined) {
      const hr = findKey(g, "heartRate")?.heartRate;
      run.check(hr && hr.beatsPerMinute === String(s.bpm), 'google-health-api heartRate.beatsPerMinute === String(bpm)', `got ${JSON.stringify(hr?.beatsPerMinute)}`);
    }
    const u = parseJsonPre(run, "unified JSON", (await preText(page, "unified")).text);
    if (u !== undefined) run.check(containsValue(u, (v) => v && typeof v === "object" && v.beatsPerMinute === s.bpm), "unified row has beatsPerMinute === bpm", JSON.stringify(u).slice(0, 160));
    const t1 = await page.locator('article[data-station="beat"]').innerText();
    run.check(t1.includes(String(s.bpm)), "station 1 text contains the bpm", JSON.stringify(t1.slice(0, 160)));
    await (await need(page, 'button[data-action="reset"]', { state: "visible" })).first().click();
    const r = await waitForState(page, (x) => x.source === "synthetic" && x.bpm === SYNTHETIC_BPM, 3000);
    run.check(r.source === "synthetic" && r.bpm === SYNTHETIC_BPM, "reset → synthetic / 72", JSON.stringify(r));
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function keyboard(run) {
  const { ctx, errors } = await newContext(run);
  try {
    const page = await open(ctx);
    // Space on the page itself is the browser's: it scrolls and taps nothing.
    await page.evaluate(() => {
      window.scrollTo(0, 0);
      document.activeElement?.blur?.();
      document.body.focus();
    });
    const y0 = await page.evaluate(() => scrollY);
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Space");
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(300);
    const s0 = await rootState(page);
    const y1 = await page.evaluate(() => scrollY);
    run.check(s0.source === "synthetic", "Space with focus on the body does not tap (data-source stays synthetic)", JSON.stringify(s0));
    run.check(y1 > y0, "Space with focus on the body scrolls the page", `scrollY ${y0} → ${y1}`);

    // Space on the focused tap button taps.
    const tapBtn = (await need(page, 'button[data-action="tap"]', { state: "visible" })).first();
    await tapBtn.focus();
    const t0 = Date.now();
    for (let i = 0; i < 6; i++) {
      const wait = t0 + i * 600 - Date.now();
      if (wait > 0) await page.waitForTimeout(wait);
      await page.keyboard.press("Space");
    }
    const s = await waitForState(page, (x) => x.source === "tap" && near(x.bpm, 100, 4), 3000);
    run.check(s.source === "tap" && near(s.bpm, 100, 4), "Space × 6 at 600 ms on the tap button → tap, 100 ± 4 bpm", JSON.stringify(s));

    // Holding Space (auto-repeat keydowns) counts once: hold + two presses is
    // three taps, under the four a tempo needs; a third press makes four.
    const reset = (await need(page, 'button[data-action="reset"]')).first();
    await reset.click();
    await waitForState(page, (x) => x.source === "synthetic", 3000);
    await tapBtn.focus();
    const h0 = Date.now();
    await page.keyboard.down("Space");
    for (let i = 0; i < 6; i++) {
      await page.waitForTimeout(30);
      await page.keyboard.down("Space"); // repeat: true
    }
    await page.keyboard.up("Space");
    for (let i = 1; i <= 2; i++) {
      const wait = h0 + i * 600 - Date.now();
      if (wait > 0) await page.waitForTimeout(wait);
      await page.keyboard.press("Space");
    }
    await page.waitForTimeout(300);
    const held = await rootState(page);
    run.check(held.source === "synthetic", "a held Space counts once (hold + 2 presses is not yet a tempo)", JSON.stringify(held));
    const wait3 = h0 + 3 * 600 - Date.now();
    if (wait3 > 0) await page.waitForTimeout(wait3);
    await page.keyboard.press("Space");
    const four = await waitForState(page, (x) => x.source === "tap", 2000);
    run.check(four.source === "tap" && near(four.bpm, 100, 6), "a third press makes four taps → tap, ≈ 100 bpm", JSON.stringify(four));

    // Tab order: the tap button and every tablist's selected tab (the ARIA tab
    // pattern keeps only the selected tab of a tablist in the Tab sequence).
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.evaluate(() => document.activeElement?.blur?.());
    const tablists = await page.$$eval('section[data-one-heartbeat] [role="tablist"]', (ls) =>
      ls.map((l) => [...l.querySelectorAll('[role="tab"][data-tab-format]')].map((t) => t.getAttribute("data-tab-format"))),
    );
    if (!tablists.length) throw new Missing('selector not found: section[data-one-heartbeat] [role="tablist"]');
    const reached = new Set();
    for (let i = 0; i < 500; i++) {
      await page.keyboard.press("Tab");
      const k = await page.evaluate(() => {
        const a = document.activeElement;
        if (!a || !a.closest("section[data-one-heartbeat]")) return a === document.body ? "body" : null;
        return a.getAttribute("data-action") ? `action:${a.getAttribute("data-action")}` : a.getAttribute("data-tab-format") ? `tab:${a.getAttribute("data-tab-format")}` : "other";
      });
      if (k) reached.add(k);
      if (reached.has("action:tap") && tablists.every((l) => l.some((f) => reached.has(`tab:${f}`)))) break;
    }
    run.check(reached.has("action:tap"), "Tab reaches the tap button", [...reached].join(", "));
    tablists.forEach((l, i) => run.check(l.some((f) => reached.has(`tab:${f}`)), `Tab reaches tablist ${i + 1} (${l.join("/")})`, [...reached].join(", ")));

    // Arrow keys within each tablist.
    for (const [i, l] of tablists.entries()) {
      if (l.length < 2) {
        run.note(`tablist ${i + 1} has one tab; no arrow movement to test`);
        continue;
      }
      const sel = (f) => `section[data-one-heartbeat] button[role="tab"][data-tab-format="${f}"]`;
      const selIdx = await page.evaluate((fs) => fs.findIndex((f) => document.querySelector(`section[data-one-heartbeat] button[role="tab"][data-tab-format="${f}"]`)?.getAttribute("aria-selected") === "true"), l);
      const from = Math.max(0, selIdx);
      await page.locator(sel(l[from])).focus();
      await page.keyboard.press("ArrowRight");
      const want = l[(from + 1) % l.length];
      let st = await page.evaluate((s) => ({ focused: document.activeElement === document.querySelector(s), selected: document.querySelector(s)?.getAttribute("aria-selected") }), sel(want));
      if (st.focused && st.selected !== "true") {
        await page.keyboard.press("Enter");
        st = await page.evaluate((s) => ({ focused: document.activeElement === document.querySelector(s), selected: document.querySelector(s)?.getAttribute("aria-selected") }), sel(want));
      }
      run.check(st.focused && st.selected === "true", `tablist ${i + 1}: ArrowRight moves to ${want} and selects it`, JSON.stringify(st));
      await page.keyboard.press("ArrowLeft");
      let back = await page.evaluate((s) => ({ focused: document.activeElement === document.querySelector(s), selected: document.querySelector(s)?.getAttribute("aria-selected") }), sel(l[from]));
      if (back.focused && back.selected !== "true") {
        await page.keyboard.press("Enter");
        back = await page.evaluate((s) => ({ focused: document.activeElement === document.querySelector(s), selected: document.querySelector(s)?.getAttribute("aria-selected") }), sel(l[from]));
      }
      run.check(back.focused && back.selected === "true", `tablist ${i + 1}: ArrowLeft moves back to ${l[from]}`, JSON.stringify(back));
    }
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function tabs(run) {
  const { ctx, errors } = await newContext(run);
  try {
    const page = await open(ctx);
    const bpm = (await rootState(page)).bpm;
    for (const [format, interval] of [["health-connect", "gone"], ["healthkit", "elsewhere"]]) {
      await (await need(page, `button[role="tab"][data-tab-format="${format}"]`, { state: "visible" })).first().click();
      await need(page, `pre[data-format="${format}"]`, { state: "visible" });
      const j = parseJsonPre(run, `${format} JSON`, (await preText(page, format)).text);
      if (j !== undefined) run.check(containsValue(j, (v) => v === bpm || v === String(bpm)), `${format} JSON contains the bpm (${bpm})`, JSON.stringify(j).slice(0, 160));
      const chips = chipsMap(run, `phone chips under ${format}`, await stationChips(page, "phone"));
      if (chips) run.check(chips.interval === interval, `${format}: interval chip is ${interval}`, `got ${chips.interval}`);
    }
    const tabFormats = await page.$$eval('button[role="tab"][data-tab-format]', (els) => els.map((e) => [e.closest("article[data-station]")?.getAttribute("data-station"), e.getAttribute("data-tab-format")]));
    run.check(tabFormats.every(([st]) => st === "phone") && tabFormats.length === 2, "only the phone station has tabs (healthkit, health-connect)", JSON.stringify(tabFormats));
    await need(page, 'article[data-station="webhook"] pre[data-format="polar-webhook"]', { state: "visible" });
    const pw = (await preText(page, "polar-webhook")).text.trim();
    run.check(pw.length > 0 && pw.includes("CONTINUOUS_HEART_RATE"), 'pre[data-format="polar-webhook"] is non-empty and names CONTINUOUS_HEART_RATE', JSON.stringify(pw.slice(0, 120)));
    const wh = await textOfStations(page, ["webhook"]);
    run.check(wh.includes("Wahoo") && wh.includes("heart_rate_avg"), "the webhook station names Wahoo's heart_rate_avg", JSON.stringify(wh.slice(-300)));
    const db = await textOfStations(page, ["database"]);
    run.check(/five fields/.test(db), 'the database station says "five fields"', JSON.stringify(db.slice(0, 300)));
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function lampsScenario(run) {
  const { ctx, errors } = await newContext(run);
  try {
    const page = await open(ctx);
    for (const s of STATIONS) {
      await page.$eval(`article[data-station="${s}"]`, (el) => el.scrollIntoView({ block: "center" }));
      await page.waitForTimeout(500);
      if (s === "beat") {
        // Station 1 has no format and no chips; the lamps show a neutral state.
        const l = await lamps(page);
        run.check(PROPS.every((p) => p in l) && Object.keys(l).length === PROPS.length, "station beat: six lamps present", JSON.stringify(l));
        continue;
      }
      const chips = chipsMap(run, `station ${s} chips`, await stationChips(page, s));
      const l = await lamps(page);
      if (chips) run.check(PROPS.every((p) => l[p] === chips[p]), `lamps match station ${s}`, `lamps ${JSON.stringify(l)} vs chips ${JSON.stringify(chips)}`);
    }
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function ledger(run) {
  const { ctx, errors } = await newContext(run);
  try {
    const page = await open(ctx);
    const { cols } = await matrix(page);
    run.check(Object.keys(cols).length === MATRIX_FORMATS, `matrix has ${MATRIX_FORMATS} format rows`, Object.keys(cols).join(", "));
    const compared = new Set();
    for (const s of STATIONS.filter((x) => x !== "beat")) {
      const tabList = await stationTabs(page, s);
      const formats = tabList.length ? tabList.map((t) => t.format) : [await activeFormat(page, s)];
      for (const f of formats) {
        if (tabList.length) await page.locator(`article[data-station="${s}"] button[role="tab"][data-tab-format="${f}"]`).first().click();
        if (!f || f.startsWith("ambiguous:")) {
          run.fail(`station ${s} format`, f ? `several visible pre[data-format] and no tabs: ${f.slice(10)}` : `no selected tab and no single visible pre[data-format] in article[data-station="${s}"]`);
          continue;
        }
        if (!cols[f]) {
          run.fail(`station ${s} / ${f}`, `no td[data-format="${f}"] in table[data-ledger-matrix] (formats: ${Object.keys(cols).join(", ")})`);
          continue;
        }
        await page.waitForTimeout(100);
        const chips = chipsMap(run, `station ${s} / ${f} chips`, await stationChips(page, s));
        if (!chips) continue;
        compared.add(f);
        const diff = PROPS.filter((p) => chips[p] !== cols[f][p]).map((p) => `${p}: chip ${chips[p]} vs table ${cols[f][p]}`);
        run.check(diff.length === 0, `station ${s} / ${f}: chips equal the matrix row`, diff.join("; "));
      }
    }
    const missing = CHIP_FORMATS.filter((f) => !compared.has(f));
    run.check(missing.length === 0, `chips compared for ${CHIP_FORMATS.join(", ")}`, `not compared: ${missing.join(", ")}`);
    const labels = await page.evaluate(() => {
      const t = document.querySelector("table[data-ledger-matrix]");
      return { head: t.querySelector("thead")?.innerText ?? "", oura: t.querySelector('td[data-format="oura"][data-prop="rate"]')?.innerText ?? "" };
    });
    run.check(labels.head.includes("UTC offset or time zone"), 'the matrix header says "UTC offset or time zone"', JSON.stringify(labels.head.slice(0, 200)));
    run.check(/coarser step/i.test(labels.oura) && !/averaged/i.test(labels.oura), 'Oura × rate reads "coarser step", not "averaged"', JSON.stringify(labels.oura));
    for (const f of UNREAD_ROWS) {
      const row = cols[f];
      const ok = row && row.rate === "reduced" && PROPS.filter((p) => p !== "rate").every((p) => row[p] === "unread");
      run.check(ok, `matrix row ${f}: rate reduced, the other five unread`, JSON.stringify(row ?? null));
    }
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function share(run) {
  const { ctx, errors } = await newContext(run, { acceptDownloads: true });
  try {
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(BASE).origin });
    const page = await open(ctx);
    await tapRun(page, 6, 600);
    const s = await rootState(page);
    const dl = await need(page, 'button[data-action="share-download"]', { state: "visible" });
    const got = page.waitForEvent("download", { timeout: 10_000 }).catch(() => null);
    await dl.first().click();
    const download = await got;
    if (download) {
      const file = path.join(os.tmpdir(), `ohb-share-${process.pid}-${Date.now()}.png`);
      await download.saveAs(file);
      const buf = fs.readFileSync(file);
      fs.rmSync(file, { force: true });
      const png = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      run.check(png && buf.length > 10 * 1024, "share-download saves a PNG over 10 KB", `${buf.length} bytes, PNG signature ${png}, name ${download.suggestedFilename()}`);
      if (png && buf.length >= 24) run.check(buf.readUInt32BE(16) === 1200 && buf.readUInt32BE(20) === 630, "share PNG is 1200 × 630", `${buf.readUInt32BE(16)} × ${buf.readUInt32BE(20)}`);
    } else {
      const c = await page.evaluate(() => {
        const cv = [...document.querySelectorAll("canvas")].find((x) => x.width === 1200 && x.height === 630);
        if (!cv) return null;
        const g = cv.getContext("2d");
        const d = g.getImageData(0, 0, cv.width, cv.height).data;
        const seen = new Set();
        for (let i = 0; i < d.length; i += 4 * 997) seen.add(`${d[i]},${d[i + 1]},${d[i + 2]},${d[i + 3]}`);
        return { colours: seen.size };
      });
      run.check(c && c.colours > 3, "no download: a 1200 × 630 canvas that is not blank", c ? `${c.colours} sampled colours` : "no download event within 10 s and no 1200 × 630 canvas");
    }
    await (await need(page, 'button[data-action="share-copy"]', { state: "visible" })).first().click();
    await page.waitForTimeout(400);
    const clip = await page.evaluate(() => navigator.clipboard.readText()).catch((e) => `<<${e.message}>>`);
    run.check(clip.includes(String(s.bpm)) && clip.includes("aifitnessapi.com/one-heartbeat"), "share-copy puts the bpm and aifitnessapi.com/one-heartbeat on the clipboard", JSON.stringify(clip.slice(0, 200)));
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

/** A fake navigator.bluetooth with one heart-rate strap, "Fake H10". */
function fakeBluetoothInit(initial = [[0x10, 0x40, 0xa8, 0x03]]) {
  const BASE_UUID = "-0000-1000-8000-00805f9b34fb";
  const full = (n) => `0000${n.toString(16).padStart(4, "0")}${BASE_UUID}`;
  const NAMES = { heart_rate: 0x180d, heart_rate_measurement: 0x2a37, body_sensor_location: 0x2a38, battery_service: 0x180f, battery_level: 0x2a19 };
  const alias = (u) => {
    if (typeof u === "number") return u;
    const s = String(u).toLowerCase();
    if (s in NAMES) return NAMES[s];
    const m = /^0000([0-9a-f]{4})-0000-1000-8000-00805f9b34fb$/.exec(s);
    if (m) return Number.parseInt(m[1], 16);
    if (/^(0x)?[0-9a-f]{1,4}$/.test(s)) return Number.parseInt(s.replace(/^0x/, ""), 16);
    return NaN;
  };
  const notFound = (what) => {
    const e = new Error(`No ${what} matching UUID found.`);
    e.name = "NotFoundError";
    return Promise.reject(e);
  };
  const log = (window.__fakeBtLog = []);
  // The packets the strap notifies, in turn; a test swaps them with __fakeBtSet.
  let packets = initial;
  let next = 0;
  window.__fakeBtSet = (list) => {
    packets = list;
    next = 0;
  };
  const props = { read: false, write: false, writeWithoutResponse: false, notify: true, indicate: false, broadcast: false, authenticatedSignedWrites: false, reliableWrite: false, writableAuxiliaries: false };
  const hrm = new EventTarget();
  let timer = null;
  Object.assign(hrm, {
    uuid: full(0x2a37),
    properties: props,
    value: null,
    async startNotifications() {
      log.push("startNotifications");
      if (!timer) {
        timer = setInterval(() => {
          hrm.value = new DataView(new Uint8Array(packets[next++ % packets.length]).buffer);
          hrm.dispatchEvent(new Event("characteristicvaluechanged"));
        }, 300);
      }
      return hrm;
    },
    async stopNotifications() {
      log.push("stopNotifications");
      clearInterval(timer);
      timer = null;
      return hrm;
    },
    async readValue() {
      const e = new Error("GATT operation not permitted.");
      e.name = "NotSupportedError";
      throw e;
    },
    async writeValue() {
      throw new Error("not writable");
    },
    async getDescriptor() {
      return notFound("descriptor");
    },
    async getDescriptors() {
      return [];
    },
  });
  const service = {
    uuid: full(0x180d),
    isPrimary: true,
    async getCharacteristic(u) {
      log.push(`getCharacteristic:${String(u)}`);
      return alias(u) === 0x2a37 ? hrm : notFound("Characteristics");
    },
    async getCharacteristics(u) {
      return u === undefined || alias(u) === 0x2a37 ? [hrm] : notFound("Characteristics");
    },
  };
  hrm.service = service;
  const device = new EventTarget();
  const server = {
    connected: false,
    device,
    async connect() {
      log.push("connect");
      server.connected = true;
      return server;
    },
    disconnect() {
      log.push("disconnect");
      server.connected = false;
      clearInterval(timer);
      timer = null;
      device.dispatchEvent(new Event("gattserverdisconnected"));
    },
    async getPrimaryService(u) {
      log.push(`getPrimaryService:${String(u)}`);
      return alias(u) === 0x180d ? service : notFound("Services");
    },
    async getPrimaryServices(u) {
      return u === undefined || alias(u) === 0x180d ? [service] : notFound("Services");
    },
  };
  Object.assign(device, { id: "fake-h10", name: "Fake H10", gatt: server, watchingAdvertisements: false, async watchAdvertisements() {}, forget: async () => {} });
  const bluetooth = new EventTarget();
  Object.assign(bluetooth, {
    async getAvailability() {
      return true;
    },
    async requestDevice(opts) {
      log.push(`requestDevice:${JSON.stringify(opts)}`);
      return device;
    },
    async getDevices() {
      return [];
    },
  });
  Object.defineProperty(Navigator.prototype, "bluetooth", { configurable: true, get: () => bluetooth });
  if (!window.BluetoothUUID) {
    window.BluetoothUUID = {
      canonicalUUID: (n) => full(n),
      getService: (u) => full(alias(u)),
      getCharacteristic: (u) => full(alias(u)),
      getDescriptor: (u) => full(alias(u)),
    };
  }
}

async function pairStrap(run, ctx, packets) {
  await ctx.addInitScript(fakeBluetoothInit, packets);
  const page = await open(ctx);
  const pair = page.locator('button[data-action="pair"]');
  if (!(await pair.count())) throw new Missing('selector not found: button[data-action="pair"] (navigator.bluetooth is faked, so the button must render)');
  await pair.first().scrollIntoViewIfNeeded();
  if (await pair.first().isDisabled()) throw new Missing('button[data-action="pair"] is disabled although navigator.bluetooth is faked');
  await pair.first().click();
  return page;
}

const textOfStations = (page, ids) =>
  page.evaluate((ids) => ids.map((id) => document.querySelector(`article[data-station="${id}"]`)?.innerText ?? "").join("\n").replace(/\s+/g, " "), ids);

async function strap(run) {
  const { ctx, errors } = await newContext(run);
  try {
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(BASE).origin });
    const page = await pairStrap(run, ctx, [[0x10, 0x40, 0xa8, 0x03]]);
    const s = await waitForState(page, (x) => x.source === "strap" && x.bpm === 64 && near(x.rrMs, 914, 2), 8000);
    const btLog = await page.evaluate(() => window.__fakeBtLog ?? []);
    run.note(`Web Bluetooth calls: ${btLog.join(" → ")}`);
    run.check(s.source === "strap", 'data-source becomes "strap"', JSON.stringify(s));
    run.check(s.bpm === 64, "data-bpm 64", `got ${s.bpm}`);
    run.check(near(s.rrMs, 914, 2), "data-rr-ms 914 ± 2", `got ${s.rrMs}`);
    const g = await gattBytes(page);
    run.check(hexOf(g.bytes) === "10 40 A8 03", "pre[data-format=gatt] shows the strap's own bytes 10 40 A8 03", `got ${hexOf(g.bytes)} (${g.how})`);
    const text = await page.locator("section[data-one-heartbeat]").innerText();
    run.check(text.includes("Fake H10"), "the device name is shown", "\"Fake H10\" not in the component text");
    // One stray tap must not take the beat away from a connected strap.
    await (await need(page, 'button[data-action="tap"]', { state: "visible" })).first().click();
    await page.waitForTimeout(700);
    run.check((await rootState(page)).source === "strap", "one tap click while a strap is connected keeps data-source strap", JSON.stringify(await rootState(page)));
    // The share text names the source, never the device.
    await (await need(page, 'button[data-action="share-copy"]', { state: "visible" })).first().click();
    await page.waitForTimeout(400);
    const clip = await page.evaluate(() => navigator.clipboard.readText()).catch((e) => `<<${e.message}>>`);
    run.check(!clip.includes("Fake H10"), "the copied share text does not name the device", JSON.stringify(clip.slice(0, 200)));
    run.check(/strap/i.test(clip), 'the copied share text says "strap"', JSON.stringify(clip.slice(0, 200)));
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function strapRr(run) {
  const { ctx, errors } = await newContext(run);
  try {
    // 72 bpm, two RR-intervals, 800 and 576 units: the last one is the gap shown.
    const page = await pairStrap(run, ctx, [[0x16, 0x48, 0x20, 0x03, 0x40, 0x02]]);
    const s = await waitForState(page, (x) => x.source === "strap" && x.bpm === 72 && near(x.rrMs, 563, 1), 8000);
    run.check(s.source === "strap" && s.bpm === 72, "strap at 72 bpm", JSON.stringify(s));
    run.check(near(s.rrMs, 563, 1), "data-rr-ms is the packet's last RR (576/1024 s = 563 ms ± 1)", `got ${s.rrMs}`);
    const t = await textOfStations(page, ["beat", "radio"]);
    run.check(t.includes("576") && t.includes("563 ms"), 'beat and radio stations say "576" and "563 ms"', JSON.stringify(t.slice(0, 300)));
    run.check(!t.includes("60,000 ÷ 72"), 'no "60,000 ÷ 72" when the packet carries the gap', JSON.stringify(t.slice(0, 300)));
    const g = await gattBytes(page);
    run.check(hexOf(g.bytes) === "16 48 20 03 40 02", "pre[data-format=gatt] shows 16 48 20 03 40 02", `got ${hexOf(g.bytes)}`);
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function strapNoRr(run) {
  const { ctx, errors } = await newContext(run);
  try {
    const page = await pairStrap(run, ctx, [[0x00, 0x48]]);
    const s = await waitForState(page, (x) => x.source === "strap" && x.bpm === 72, 8000);
    run.check(s.source === "strap" && s.bpm === 72, "strap at 72 bpm with no RR-interval", JSON.stringify(s));
    const t = await textOfStations(page, ["radio"]);
    run.check(t.includes("does not set that bit"), 'radio station says the packet "does not set that bit"', JSON.stringify(t.slice(0, 300)));
    run.check(!t.includes("goes on the air as"), 'radio station does not say "goes on the air as"', JSON.stringify(t.slice(0, 300)));
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function strapNoContact(run) {
  const { ctx, errors } = await newContext(run);
  try {
    const page = await pairStrap(run, ctx, [[0x10, 0x40, 0xa8, 0x03]]);
    const s = await waitForState(page, (x) => x.source === "strap" && x.bpm === 64, 8000);
    run.check(s.bpm === 64, "a valid reading first (64 bpm)", JSON.stringify(s));
    // Rate 0: 06 00 (the brief's packet; bits 1 and 2 are contact detected and
    // contact supported) and 04 00 (contact supported, not detected).
    for (const pkt of [[0x06, 0x00], [0x04, 0x00]]) {
      await page.evaluate((p) => window.__fakeBtSet([p]), pkt);
      await page.waitForTimeout(1500);
      const after = await rootState(page);
      run.check(after.bpm === 64 && after.source === "strap", `packet ${hexOf(pkt)} (rate 0) keeps data-bpm at the previous 64`, JSON.stringify(after));
    }
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function camera(run) {
  const file = ensureY4m();
  const browser = await chromium.launch({
    args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-video-capture=${file}`],
  });
  const { ctx, errors } = await newContext(run, {}, browser);
  try {
    await ctx.grantPermissions(["camera"], { origin: new URL(BASE).origin });
    const page = await open(ctx);
    const btn = await need(page, 'button[data-action="camera"]', { state: "visible" });
    await btn.first().scrollIntoViewIfNeeded();
    if (await btn.first().isDisabled()) throw new Missing('button[data-action="camera"] is disabled although getUserMedia and a fake camera exist');
    await btn.first().click();
    const s = await waitForState(page, (x) => x.source === "camera" && near(x.bpm, 72, 3), 40_000, 500);
    run.check(s.source === "camera", 'data-source becomes "camera" within 40 s', JSON.stringify(s));
    run.check(near(s.bpm, 72, 3), "camera pulse 72 ± 3 bpm from a 1.2 Hz video", `got ${s.bpm}`);
    run.check(s.camera === "on", 'root data-camera="on" while the camera runs', `got ${s.camera}`);
    await btn.first().click();
    let off = await waitForState(page, (x) => x.source !== "camera", 4000);
    if (off.source === "camera") {
      const reset = page.locator('button[data-action="reset"]');
      if (await reset.count()) await reset.first().click();
      off = await waitForState(page, (x) => x.source !== "camera", 4000);
    }
    run.check(off.source !== "camera", "stopping the camera leaves the camera source", JSON.stringify(off));
    run.check(off.camera === "off", 'root data-camera="off" after stopping', `got ${off.camera}`);
    const videos = await page.$$eval("section[data-one-heartbeat] video", (vs) => vs.map((v) => Boolean(v.srcObject && v.srcObject.getTracks().some((t) => t.readyState === "live"))));
    run.check(!videos.some(Boolean), "no <video> in the component still holds a live track", JSON.stringify(videos));
    finishErrors(run, errors);
  } finally {
    await ctx.close();
    await browser.close();
  }
}

/** Records every stream getUserMedia hands out; optionally delays each by `delayMs`. */
function cameraSpyInit(delayMs) {
  const md = navigator.mediaDevices;
  if (!md?.getUserMedia) return;
  const real = md.getUserMedia.bind(md);
  window.__streams = [];
  md.getUserMedia = async (c) => {
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
    const st = await real(c);
    window.__streams.push(st);
    return st;
  };
}
const liveTracks = (page) => page.evaluate(() => (window.__streams ?? []).flatMap((s) => s.getTracks()).filter((t) => t.readyState === "live").length);

async function cameraRace(run) {
  const file = ensureY4m();
  const browser = await chromium.launch({
    args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-video-capture=${file}`],
  });
  try {
    // 1. Two clicks within 50 ms, then stop.
    {
      const { ctx, errors } = await newContext(run, {}, browser);
      try {
        await ctx.grantPermissions(["camera"], { origin: new URL(BASE).origin });
        await ctx.addInitScript(cameraSpyInit, 0);
        const page = await open(ctx);
        const btn = await need(page, 'button[data-action="camera"]', { state: "visible" });
        await btn.first().scrollIntoViewIfNeeded();
        const box = await btn.first().boundingBox();
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForTimeout(30);
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        const on = await waitForState(page, (x) => x.camera === "on", 10_000);
        run.check(on.camera === "on", 'double click: data-camera="on" (the second click did not cancel or double-start)', JSON.stringify(on));
        await page.waitForTimeout(900); // past the component's 600 ms double-click guard
        if (await btn.first().isDisabled()) await page.waitForFunction(() => !document.querySelector('button[data-action="camera"]').disabled, null, { timeout: 5000 }).catch(() => {});
        await btn.first().click();
        const off = await waitForState(page, (x) => x.camera === "off", 2000, 50);
        run.check(off.camera === "off", 'stop: data-camera="off" within 2 s', JSON.stringify(off));
        const src0 = off.source;
        let flipped = null;
        for (let i = 0; i < 25; i++) {
          await page.waitForTimeout(200);
          const x = await rootState(page);
          if (x.camera !== "off" || x.source !== src0) {
            flipped = x;
            break;
          }
        }
        run.check(!flipped, `stays off for 5 s with data-source ${src0}`, JSON.stringify(flipped));
        run.check((await liveTracks(page)) === 0, "no live camera track after stopping", `${await liveTracks(page)} live`);
        finishErrors(run, errors);
      } finally {
        await ctx.close();
      }
    }
    // 2. Start, then reset before the (delayed) stream arrives.
    {
      const { ctx, errors } = await newContext(run, {}, browser);
      try {
        await ctx.grantPermissions(["camera"], { origin: new URL(BASE).origin });
        await ctx.addInitScript(cameraSpyInit, 1500);
        const page = await open(ctx);
        const btn = await need(page, 'button[data-action="camera"]', { state: "visible" });
        await btn.first().scrollIntoViewIfNeeded();
        await btn.first().click();
        await page.waitForTimeout(100);
        run.check(await btn.first().isDisabled(), "the camera button is disabled while starting", "enabled");
        const reset = await need(page, 'button[data-action="reset"]');
        if (await reset.first().isDisabled()) run.fail("reset while the camera starts", 'button[data-action="reset"] is disabled while the camera is starting, so a start cannot be cancelled');
        else await reset.first().click();
        const seen = [];
        let onAt = null;
        const t0 = Date.now();
        while (Date.now() - t0 < 5000) {
          const x = await rootState(page);
          seen.push(x.camera);
          if (x.camera === "on" && onAt === null) onAt = Date.now();
          if (x.camera !== "on" && onAt !== null && Date.now() - onAt <= 2000) onAt = -1;
          await page.waitForTimeout(100);
        }
        const last = await rootState(page);
        run.check(last.camera === "off" && (onAt === null || onAt === -1), 'reset before the stream: data-camera never on, or off again within 2 s', `sequence ${[...new Set(seen)].join("→")}, final ${last.camera}`);
        run.check((await liveTracks(page)) === 0, "the late stream's tracks are stopped", `${await liveTracks(page)} live`);
        run.check(last.source !== "camera", "data-source is not camera after the cancelled start", JSON.stringify(last));
        finishErrors(run, errors);
      } finally {
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
}

async function privacy(run) {
  const { ctx, errors } = await newContext(run, { acceptDownloads: true });
  try {
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(BASE).origin });
    // Every storage write from page load on, by key and value.
    await ctx.addInitScript(() => {
      window.__storageWrites = [];
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        window.__storageWrites.push({ area: this === window.sessionStorage ? "session" : "local", key: String(k), value: String(v) });
        return set.call(this, k, v);
      };
    });
    const page = await open(ctx);
    await page.waitForTimeout(1500);
    const storage = () =>
      page.evaluate(() => ({
        local: Object.keys(localStorage).sort(),
        session: Object.keys(sessionStorage).sort(),
        cookies: document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter(Boolean).sort(),
      }));
    const before = await storage();
    const reqs = [];
    const onReq = (r) => reqs.push({ url: r.url(), method: r.method(), body: r.postData() ?? "" });
    page.on("request", onReq);
    await tapRun(page, 8, 500);
    const s = await rootState(page);
    const hex = hexOf((await gattBytes(page)).bytes);
    for (const f of ["health-connect", "healthkit"]) {
      const t = page.locator(`button[role="tab"][data-tab-format="${f}"]`);
      if (await t.count()) await t.first().click();
    }
    const dl = page.locator('button[data-action="share-download"]');
    if (await dl.count()) {
      const w = page.waitForEvent("download", { timeout: 5000 }).catch(() => null);
      await dl.first().click();
      await w;
    }
    const cp = page.locator('button[data-action="share-copy"]');
    if (await cp.count()) await cp.first().click();
    await (await need(page, 'button[data-action="reset"]')).first().click();
    await page.waitForTimeout(1500);
    page.off("request", onReq);
    const origin = new URL(BASE).origin;
    const values = new Set([String(s.bpm), String(Math.round(s.rrMs)), String(s.rrMs)]);
    const hexes = [hex, hex.replace(/ /g, ""), hex.replace(/ /g, "").toLowerCase(), hex.toLowerCase()];
    const bad = [];
    for (const r of reqs) {
      const u = new URL(r.url);
      if (u.protocol === "blob:" || u.protocol === "data:") continue;
      const local = u.origin === origin;
      if (!local && !ANALYTICS_HOSTS.has(u.hostname)) bad.push(`third-party host ${u.hostname}: ${r.url.slice(0, 120)}`);
      const params = [...u.searchParams.values()];
      let bodyVals = [];
      try {
        const j = JSON.parse(r.body);
        const walk = (v) => (v && typeof v === "object" ? Object.values(v).forEach(walk) : bodyVals.push(String(v)));
        walk(j);
      } catch {
        bodyVals = [...new URLSearchParams(r.body).values()];
      }
      for (const v of [...params, ...bodyVals]) if (values.has(v.trim())) bad.push(`pulse value ${v} sent in ${r.method} ${r.url.slice(0, 120)}`);
      const hay = `${u.search} ${r.body}`;
      for (const h of hexes) if (h.length >= 4 && hay.includes(h)) bad.push(`GATT hex ${h} sent in ${r.method} ${r.url.slice(0, 120)}`);
      // The page's own address is in every page-view beacon; the words are
      // checked with it taken out.
      const words = hay.replace(/one-heartbeat/gi, "");
      const w = /\b(tap|pulse|bpm|heartbeat)\b/i.exec(words);
      if (w) bad.push(`word "${w[1]}" in query or body of ${r.method} ${r.url.slice(0, 120)}`);
    }
    run.note(`${reqs.length} requests during the interaction: ${[...new Set(reqs.map((r) => { try { return new URL(r.url).pathname; } catch { return r.url; } }))].slice(0, 12).join(", ")}`);
    run.check(bad.length === 0, "no request carries pulse data or goes to a third party", bad.slice(0, 6).join(" | "));
    const after = await storage();
    run.check(JSON.stringify(before) === JSON.stringify(after), "localStorage, sessionStorage and cookies unchanged", `before ${JSON.stringify(before)} after ${JSON.stringify(after)}`);
    const writes = await page.evaluate(() => window.__storageWrites ?? []);
    const foreign = writes.filter((w) => w.key !== "aifa_landed");
    run.check(foreign.length === 0, "no storage key written other than the site-wide aifa_landed", foreign.map((w) => `${w.area}:${w.key}`).join(", "));
    const word = (v) => new RegExp(`(^|[^0-9A-Za-z])${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^0-9A-Za-z]|$)`);
    const leaky = writes.filter((w) => w.key === "aifa_landed" && ([...values].some((v) => word(v).test(w.value)) || hexes.some((h) => w.value.includes(h))));
    run.check(leaky.length === 0, "aifa_landed holds no bpm, RR or GATT hex", leaky.map((w) => w.value.slice(0, 80)).join(" | "));
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function reducedMotion(run) {
  const { ctx, errors } = await newContext(run, { reducedMotion: "reduce" });
  try {
    const page = await open(ctx);
    const { s } = await tapRun(page, 8, 500);
    run.check(s.source === "tap" && near(s.bpm, 120, 4), "values still update under reduced motion", JSON.stringify(s));
    await page.waitForTimeout(500);
    const running = await page.evaluate(() => {
      const root = document.querySelector("section[data-one-heartbeat]");
      return document
        .getAnimations()
        .filter((a) => {
          const t = a.effect?.target;
          const it = a.effect?.getComputedTiming?.().iterations;
          return t && root.contains(t) && a.playState === "running" && it === Infinity;
        })
        .map((a) => `${a.animationName ?? a.constructor.name} on <${a.effect.target.tagName.toLowerCase()} class="${String(a.effect.target.className).slice(0, 40)}">`);
    });
    run.check(running.length === 0, "no infinite running animation in the component", running.slice(0, 5).join(" | "));
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

const strip = ({ defaultBrowserType, ...d }) => d;
const VIEWPORTS = [
  ["320x640", { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }],
  ["390x844 iPhone 13", strip(devices["iPhone 13"])],
  ["412x915 Pixel 7", strip(devices["Pixel 7"])],
  ["768x1024", { viewport: { width: 768, height: 1024 } }],
  ["1280x800", { viewport: { width: 1280, height: 800 } }],
  ["1920x1080", { viewport: { width: 1920, height: 1080 } }],
];

async function responsive(run) {
  for (const [label, opts] of VIEWPORTS) {
    const { ctx, errors } = await newContext(run, opts);
    try {
      const page = await open(ctx);
      const r = await page.evaluate(() => {
        const de = document.documentElement;
        const vw = de.clientWidth;
        const stations = [...document.querySelectorAll("article[data-station]")].map((a) => [a.getAttribute("data-station"), Math.round(a.getBoundingClientRect().right)]);
        return { vw, docW: de.scrollWidth, stations };
      });
      run.check(r.docW <= r.vw + 1, `${label}: no horizontal page overflow`, `scrollWidth ${r.docW} > clientWidth ${r.vw}`);
      const over = r.stations.filter(([, right]) => right > r.vw + 1);
      run.check(over.length === 0, `${label}: every station inside the viewport`, over.map(([s, x]) => `${s} right ${x}`).join(", "));
      if (opts.hasTouch) {
        const small = await page.$$eval("button[data-action]", (bs) =>
          bs
            .map((b) => [b.getAttribute("data-action"), b.getBoundingClientRect(), getComputedStyle(b)])
            .filter(([, rect, cs]) => rect.width > 0 && rect.height > 0 && cs.visibility !== "hidden")
            .filter(([, rect]) => rect.width < 44 || rect.height < 44)
            .map(([a, rect]) => `${a} ${Math.round(rect.width)}×${Math.round(rect.height)}`),
        );
        run.check(small.length === 0, `${label}: visible action buttons ≥ 44 × 44`, small.join(", "));
      }
      await page.$eval('article[data-station="phone"]', (el) => el.scrollIntoView({ block: "center" }));
      await page.waitForTimeout(300);
      const bar = await page.evaluate(() => {
        let n = document.querySelector("[data-lamps]");
        if (!n) return { missing: true };
        while (n && n !== document.body) {
          const p = getComputedStyle(n).position;
          if (p === "sticky" || p === "fixed") {
            const rect = n.getBoundingClientRect();
            return { h: rect.height, vh: innerHeight, tag: n.tagName.toLowerCase() };
          }
          n = n.parentElement;
        }
        return { none: true };
      });
      if (bar.missing) throw new Missing("selector not found: [data-lamps]");
      if (bar.none) run.fail(`${label}: sticky lamp bar`, "no position: sticky/fixed element at or above [data-lamps]");
      else if (label.startsWith("320")) {
        const rows = await page.evaluate(() => {
          let n = document.querySelector("[data-lamps]");
          while (n && !["sticky", "fixed"].includes(getComputedStyle(n).position)) n = n.parentElement;
          const leaves = [...n.querySelectorAll("*")].filter((e) => !e.children.length && e.getBoundingClientRect().height > 0 && getComputedStyle(e).visibility !== "hidden");
          const bands = [];
          for (const r of leaves.map((e) => e.getBoundingClientRect()).sort((a, b) => a.top - b.top)) {
            const last = bands.at(-1);
            if (last && r.top < last.bottom - 2) last.bottom = Math.max(last.bottom, r.bottom);
            else bands.push({ top: r.top, bottom: r.bottom });
          }
          return bands.length;
        });
        run.check(rows <= 2, `${label}: sticky lamp bar is at most two rows tall`, `${rows} rows`);
      }
      if (!bar.none) run.check(bar.h <= 0.3 * bar.vh, `${label}: sticky lamp bar ≤ 30% of the viewport height`, `${Math.round(bar.h)} of ${bar.vh} px (${Math.round((100 * bar.h) / bar.vh)}%)`, `${Math.round((100 * bar.h) / bar.vh)}%`);
      const after = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
      run.check(after, `${label}: no overflow with the bar stuck`, "overflow after scrolling");
      finishErrors(run, errors);
    } finally {
      await ctx.close();
    }
  }
}

/** In-page: WCAG contrast of chips, lamps and station paragraphs. */
function contrastAudit() {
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
  const els = [
    ...document.querySelectorAll("section[data-one-heartbeat] li[data-ledger-prop]"),
    ...document.querySelectorAll("[data-lamps] [data-lamp-prop]"),
    ...document.querySelectorAll("article[data-station] p"),
  ];
  const out = [];
  for (const el of els) {
    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (!rect.width || !rect.height || cs.visibility === "hidden" || !(el.textContent ?? "").trim()) continue;
    // The text of the element and of each descendant that sets its own colour.
    const targets = [el, ...el.querySelectorAll("*")].filter((n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()));
    for (const t of targets) {
      const tcs = getComputedStyle(t);
      const bg = background(t);
      const fg = over(rgba(tcs.color), bg);
      const px = Number.parseFloat(tcs.fontSize);
      const bold = Number(tcs.fontWeight) >= 700;
      const large = px >= 24 || (bold && px >= 18.66);
      const need = large ? 3 : 4.5;
      const r = ratio(fg, bg);
      if (r < need) out.push(`${(t.textContent ?? "").trim().slice(0, 30)} ${r.toFixed(2)}:1 < ${need} (${tcs.color} on rgb(${bg.map(Math.round).join(",")}), ${px}px)`);
    }
  }
  return { checked: els.length, low: out };
}

async function themes(run) {
  fs.mkdirSync(SHOTS, { recursive: true });
  for (const theme of ["light", "dark"]) {
    for (const [w, h] of [[1280, 800], [390, 844]]) {
      const { ctx, errors } = await newContext(run, { colorScheme: theme, viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 768, hasTouch: w < 768 });
      try {
        const page = await open(ctx);
        await page.waitForTimeout(500);
        const file = path.join(SHOTS, `${theme}-${w}.png`);
        await page.screenshot({ path: file, fullPage: true });
        run.ok(`${theme} ${w}: screenshot`, path.relative(ROOT, file));
        const c = await page.evaluate(contrastAudit);
        run.check(c.checked > 12 && c.low.length === 0, `${theme} ${w}: chip, lamp and station text meet WCAG contrast`, c.checked <= 12 ? `only ${c.checked} elements found to check` : c.low.slice(0, 6).join(" | "), `${c.checked} elements`);
        finishErrors(run, errors);
      } finally {
        await ctx.close();
      }
    }
  }
}

async function a11yBasics(run) {
  const { ctx, errors } = await newContext(run);
  try {
    const page = await open(ctx);
    const r = await page.evaluate(() => {
      const visible = (e) => {
        const rect = e.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && getComputedStyle(e).visibility !== "hidden";
      };
      const name = (e) =>
        (e.getAttribute("aria-label") ?? "").trim() ||
        (e.getAttribute("aria-labelledby") ?? "")
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent?.trim() ?? "")
          .join(" ")
          .trim() ||
        (e.textContent ?? "").trim() ||
        (e.getAttribute("title") ?? "").trim();
      const h1s = document.querySelectorAll("h1").length;
      const levels = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(visible).map((h) => [Number(h.tagName[1]), (h.textContent ?? "").trim().slice(0, 40)]);
      const skips = [];
      for (let i = 1; i < levels.length; i++) if (levels[i][0] > levels[i - 1][0] + 1) skips.push(`h${levels[i - 1][0]} "${levels[i - 1][1]}" → h${levels[i][0]} "${levels[i][1]}"`);
      const unnamed = [...document.querySelectorAll("button")].filter((b) => !name(b)).map((b) => b.outerHTML.slice(0, 80));
      const imgs = [...document.querySelectorAll("img")].filter((i) => !i.hasAttribute("alt") && i.getAttribute("aria-hidden") !== "true").map((i) => i.outerHTML.slice(0, 80));
      const root = document.querySelector("section[data-one-heartbeat]");
      const svgImg = [...root.querySelectorAll('svg[role="img"]')].filter((s) => !name(s) && !s.querySelector("title")?.textContent?.trim()).map((s) => s.outerHTML.slice(0, 80));
      const decorative = [...root.querySelectorAll("svg:not([role='img'])")].filter((s) => s.getAttribute("aria-hidden") !== "true" && !s.closest("[aria-hidden='true']")).map((s) => s.outerHTML.slice(0, 80));
      const panels = [...document.querySelectorAll('[role="tabpanel"]')];
      const unlabelled = panels.filter((p) => !(p.getAttribute("aria-labelledby") ?? "").split(/\s+/).some((id) => document.getElementById(id)?.getAttribute("role") === "tab")).map((p) => p.outerHTML.slice(0, 80));
      const dangling = [...document.querySelectorAll('[role="tab"][aria-selected="true"]')].filter((t) => document.getElementById(t.getAttribute("aria-controls") ?? "")?.getAttribute("role") !== "tabpanel").map((t) => t.getAttribute("data-tab-format") ?? t.textContent);
      return { h1s, skips, unnamed, imgs, svgImg, decorative, panels: panels.length, unlabelled, dangling };
    });
    run.check(r.h1s === 1, "exactly one h1", `${r.h1s} h1 elements`);
    run.check(r.skips.length === 0, "headings never skip a level", r.skips.join(" | "));
    run.check(r.unnamed.length === 0, "every button has an accessible name", r.unnamed.slice(0, 4).join(" | "));
    run.check(r.imgs.length === 0, "every img has alt or is aria-hidden", r.imgs.slice(0, 4).join(" | "));
    run.check(r.svgImg.length === 0, 'every svg[role="img"] is named', r.svgImg.slice(0, 4).join(" | "));
    run.check(r.decorative.length === 0, 'decorative svgs are aria-hidden="true"', r.decorative.slice(0, 4).join(" | "));
    run.check(r.panels > 0 && r.unlabelled.length === 0, "every tab panel is labelled by its tab", r.panels ? r.unlabelled.slice(0, 4).join(" | ") : 'no [role="tabpanel"] found');
    run.check(r.dangling.length === 0, "every selected tab controls a tab panel", r.dangling.join(", "));
    const { s } = await tapRun(page, 8, 500);
    await page.waitForTimeout(400);
    const live = await page.$$eval('[aria-live="polite"],[aria-live="assertive"],[role="status"],[role="alert"]', (els) => els.map((e) => (e.textContent ?? "").trim()));
    run.check(live.some((t) => t.includes(String(s.bpm)) && /tap/i.test(t)), "an aria-live region announces the bpm and the source after a tap run", JSON.stringify(live.filter(Boolean).slice(0, 4)));
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function mirror(run) {
  const md = await fetch(`${BASE}${PATH}.md`);
  const text = await md.text();
  run.check(md.status === 200, "GET /one-heartbeat.md is 200", `status ${md.status}`);
  run.check((md.headers.get("content-type") ?? "").includes("text/markdown"), "content-type text/markdown", md.headers.get("content-type"));
  run.check(text.includes(H1), "mirror has the H1", text.slice(0, 120));
  const html = await (await fetch(BASE + PATH)).text();
  const titles = [...html.matchAll(/<article\b[^>]*\bdata-station="[a-z]+"[^>]*>[\s\S]*?<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").trim());
  run.check(titles.length === 6 && titles.every((t) => text.includes(t)), "mirror has the six station titles", titles.length === 6 ? `missing: ${titles.filter((t) => !text.includes(t)).join(" | ")}` : `found ${titles.length} station headings on the page`);
  const ld = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
    try {
      const j = JSON.parse(m[1]);
      return Array.isArray(j) ? j : j["@graph"] ?? [j];
    } catch {
      return [];
    }
  });
  const qs = (ld.find((x) => [].concat(x?.["@type"]).includes("FAQPage"))?.mainEntity ?? []).map((q) => q.name);
  run.check(qs.length === 5 && qs.every((q) => text.includes(q)), "mirror has all five FAQ questions", qs.length === 5 ? `missing: ${qs.filter((q) => !text.includes(q)).join(" | ")}` : `page FAQPage has ${qs.length}`);
  // The matrix has one row per format: its name is the row's header cell.
  const matrixHtml = /<table\b[^>]*\bdata-ledger-matrix\b[\s\S]*?<\/table>/.exec(html)?.[0] ?? "";
  const formats = [...new Set([...matrixHtml.matchAll(/<td\b[^>]*\bdata-format="([^"]+)"/g)].map((m) => m[1]))];
  const formatNames = [...matrixHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)]
    .filter((m) => /\bdata-format="/.test(m[1]))
    .map((m) => (/<th\b[^>]*>([\s\S]*?)<\/th>/.exec(m[1])?.[1] ?? "").replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").trim())
    .filter(Boolean);
  // A row's first cell is a markdown link followed by its station; the page's
  // <th> is the same words without the link syntax, so compare on plain text.
  const tableLines = text
    .split("\n")
    .filter((l) => /^\s*\|.*\|\s*$/.test(l))
    .map((l) => l.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"));
  const names = formatNames.length === MATRIX_FORMATS ? formatNames : [];
  run.check(
    tableLines.length > 2 && names.length === MATRIX_FORMATS && names.every((n) => tableLines.some((l) => l.includes(n))),
    `mirror has a markdown table naming the ${MATRIX_FORMATS} formats`,
    `${tableLines.length} table lines; page row names ${JSON.stringify(formatNames)} (${formats.length} data-format values); missing ${names.filter((n) => !tableLines.some((l) => l.includes(n))).join(" | ")}`,
  );
  // Sitemap, following an index to its children.
  const seen = new Set();
  let inSitemap = false;
  const queue = [`${BASE}/sitemap.xml`];
  while (queue.length && !inSitemap && seen.size < 20) {
    const u = queue.shift();
    if (seen.has(u)) continue;
    seen.add(u);
    const x = await (await fetch(u)).text();
    if (/<loc>[^<]*\/one-heartbeat<\/loc>/.test(x)) inSitemap = true;
    if (/<sitemapindex\b/.test(x)) for (const m of x.matchAll(/<loc>([^<]+)<\/loc>/g)) queue.push(BASE + new URL(m[1]).pathname);
  }
  run.check(inSitemap, "sitemap lists /one-heartbeat", `read ${[...seen].map((u) => new URL(u).pathname).join(", ")}`);
  const ogMeta = /<meta\b[^>]*property="og:image"[^>]*content="([^"]+)"/.exec(html)?.[1];
  const ogUrls = [`${BASE}${PATH}/opengraph-image`];
  if (ogMeta) {
    const m = new URL(ogMeta, BASE);
    ogUrls.push(BASE + m.pathname + m.search);
  }
  for (const u of ogUrls) {
    const og = await fetch(u);
    const buf = Buffer.from(await og.arrayBuffer());
    run.check(og.status === 200 && (og.headers.get("content-type") ?? "").startsWith("image/") && buf.length > 5 * 1024, `OG image ${new URL(u).pathname}${new URL(u).search} is an image over 5 KB`, `status ${og.status}, ${og.headers.get("content-type")}, ${buf.length} bytes`);
  }
  const si = await (await fetch(`${BASE}/search-index.json`)).text();
  run.check(si.includes('"/one-heartbeat"') || si.includes("/one-heartbeat"), "/search-index.json has /one-heartbeat", "missing");
  const llms = await (await fetch(`${BASE}/llms.txt`)).text();
  const llmsIndex = await (await fetch(`${BASE}/llms-index.txt`)).text();
  run.check(/\/one-heartbeat\.md\b/.test(llms) || /\/one-heartbeat\.md\b/.test(llmsIndex), "/llms.txt or /llms-index.txt links /one-heartbeat.md", `llms.txt ${/\/one-heartbeat\.md/.test(llms)}, llms-index.txt ${/\/one-heartbeat\.md/.test(llmsIndex)}`);
}

async function idle(run) {
  const { ctx, errors } = await newContext(run);
  try {
    const page = await open(ctx);
    await page.$eval("section[data-one-heartbeat]", (el) => el.scrollIntoView({ block: "start" }));
    const first = await rootState(page);
    if (first.live === null) throw new Missing("attribute not found: section[data-one-heartbeat][data-live]");
    run.note(`data-live right after scrolling the journey into view: ${first.live}`);
    // No input of any kind for 25 s: the animations must stand down after 20.
    await page.waitForTimeout(25_000);
    const idleState = await rootState(page);
    run.check(idleState.live === "off", 'data-live="off" after 25 s without input', `got ${idleState.live}`);
    const running = await page.evaluate(() => {
      const root = document.querySelector("section[data-one-heartbeat]");
      return document
        .getAnimations()
        .filter((a) => a.effect?.target && root.contains(a.effect.target) && a.playState === "running")
        .map((a) => `${a.animationName ?? a.constructor.name} on <${a.effect.target.tagName.toLowerCase()} class="${String(a.effect.target.className).slice(0, 40)}">`);
    });
    run.check(running.length === 0, "no animation under the section is running while idle", running.slice(0, 5).join(" | "));
    const vp = page.viewportSize() ?? { width: 1280, height: 800 };
    await page.mouse.move(vp.width / 2, vp.height / 2);
    await page.mouse.move(vp.width / 2 + 40, vp.height / 2 + 20, { steps: 4 });
    await page.mouse.wheel(0, 40);
    const woke = await waitForState(page, (x) => x.live === "on", 1000, 50);
    run.check(woke.live === "on", 'a real mouse move and scroll set data-live="on" within 1 s', `got ${woke.live}`);
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

async function ladder(run) {
  const { ctx, errors } = await newContext(run);
  try {
    const page = await open(ctx);
    const { s } = await tapRun(page, 8, 500);
    run.check(s.source === "tap" && near(s.bpm, 120, 4), "tap run at 120 bpm", JSON.stringify(s));
    const cloud = await need(page, 'article[data-station="cloud"]');
    await page.waitForTimeout(300);
    const text = (await cloud.first().innerText()).replace(/\s+/g, " ");
    // The Oura row's step, from the DOM if it states it, else Oura's documented five minutes.
    const seconds = await page.$eval('article[data-station="cloud"]', (el) => {
      const n = el.querySelector('[data-format="oura"][data-seconds], [data-ladder="oura"][data-seconds], [data-resolution="oura"][data-seconds]');
      return n ? Number(n.getAttribute("data-seconds")) : null;
    });
    const step = Number.isFinite(seconds) && seconds > 0 ? seconds : 300;
    run.note(`Oura step ${step} s (${seconds ? "from data-seconds" : "no data-seconds in the DOM; Oura's documented 5 minutes"})`);
    const per = Math.round((s.bpm * step) / 60);
    run.check(text.includes(String(per)), `cloud station shows ${per} beats per ${step / 60}-minute value at ${s.bpm} bpm`, JSON.stringify(text.slice(0, 200)));
    if (s.bpm === 120) run.check(text.includes("600"), 'cloud station shows "600" at 120 bpm', "missing");
    for (const q of ["5-minute increments", "5 minute intervals", "physiological cycle"]) {
      run.check(text.includes(q), `cloud station still quotes "${q}"`, "missing");
    }
    // The vendor quotes live on the ladder rows, not in the station's paragraphs.
    const split = await page.$eval('article[data-station="cloud"]', (el) => {
      const rows = [...el.querySelectorAll("[data-ladder]")].map((r) => [r.getAttribute("data-ladder"), r.innerText.replace(/\s+/g, " ")]);
      const copy = el.cloneNode(true);
      copy.querySelectorAll("[data-ladder]").forEach((r) => r.remove());
      return { rows, rest: copy.textContent.replace(/\s+/g, " ") };
    });
    if (!split.rows.length) throw new Missing('selector not found: article[data-station="cloud"] [data-ladder]');
    const row = (id) => split.rows.find(([x]) => x === id)?.[1] ?? "";
    run.check(row("oura").includes(String(per)), `the Oura ladder row shows ${per}`, JSON.stringify(row("oura").slice(0, 200)));
    run.check(row("oura").includes("5-minute increments") && row("polar").includes("5 minute intervals") && row("whoop").includes("physiological cycle"), "each vendor's quote is on its ladder row", JSON.stringify(split.rows.map(([x, t]) => [x, t.slice(0, 60)])));
    run.check(!["5-minute increments", "5 minute intervals", "physiological cycle"].some((q) => split.rest.includes(q)), "the cloud station's paragraphs no longer carry the vendor quotes", JSON.stringify(split.rest.slice(0, 300)));
    finishErrors(run, errors);
  } finally {
    await ctx.close();
  }
}

const SCENARIOS = {
  ssr,
  nojs,
  tap,
  keyboard,
  tabs,
  lamps: lampsScenario,
  ledger,
  share,
  strap,
  camera,
  privacy,
  "reduced-motion": reducedMotion,
  responsive,
  themes,
  "a11y-basics": a11yBasics,
  mirror,
  idle,
  ladder,
  "strap-rr": strapRr,
  "strap-no-rr": strapNoRr,
  "strap-no-contact": strapNoContact,
  "camera-race": cameraRace,
};

// ── Main ──────────────────────────────────────────────────────────────────
async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.selftest) process.exit(selftest() ? 0 : 1);
  const names = args.only ?? Object.keys(SCENARIOS);
  const unknown = names.filter((n) => !SCENARIOS[n]);
  if (unknown.length) throw new Error(`unknown scenario(s) ${unknown.join(", ")}; known: ${Object.keys(SCENARIOS).join(", ")}`);
  SHOTS = args.shots;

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
        const passed = run.fails === 0 && run.oks > 0;
        if (run.oks === 0 && run.fails === 0) run.fail("scenario", "made no checks");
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

  console.log(`\nOne heartbeat e2e against ${BASE}`);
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
  console.error(`one-heartbeat-e2e: ${e.message}`);
  process.exit(2);
});
