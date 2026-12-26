/**
 * Read-only URL Inspection of every URL in the live sitemap, plus a few
 * non-sitemap URLs (host variants, .md mirrors, llms-full.txt).
 *
 *   NODE_USE_ENV_PROXY=1 node scripts/gsc-inspect.mjs [--date YYYY-MM-DD]
 *
 * Writes data/gsc/inspection-<date>.json. Results are cached one line per URL
 * in .cache/gsc-inspect/<date>.jsonl, so an interrupted run resumes.
 *
 * Credentials: GSC_SERVICE_ACCOUNT_JSON (scripts/lib/gsc-auth.mjs). The
 * credential the aifitnessapi cloud environment's proxy injects covers
 * https://www.googleapis.com/webmasters/v3/ only, not this API's host
 * (searchconsole.googleapis.com), so there the API answers 401.
 *
 * Quota per property: 2,000 a day, 600 a minute. A refused or incomplete run
 * exits non-zero and writes no result file.
 */
import fs from "node:fs";
import { serviceAccountToken } from "./lib/gsc-auth.mjs";

const SITE = "sc-domain:aifitnessapi.com";
const API = "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect";
const SITEMAP = "https://aifitnessapi.com/sitemap.xml";
const EXTRA = [
  "http://aifitnessapi.com/",
  "https://www.aifitnessapi.com/",
  "https://aifitnessapi.com/index.md",
  "https://aifitnessapi.com/integrate/garmin-api.md",
  "https://aifitnessapi.com/llms-full.txt",
];
const CONCURRENCY = 8;
const at = process.argv.indexOf("--date");
const date = at > 0 ? process.argv[at + 1] : new Date().toISOString().slice(0, 10);
const cacheFile = `.cache/gsc-inspect/${date}.jsonl`;
const outFile = `data/gsc/inspection-${date}.json`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function fail(msg) {
  console.error(`gsc-inspect: ${msg}`);
  process.exit(1);
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("--date must be YYYY-MM-DD.");

async function locs(url) {
  const res = await fetch(url);
  if (!res.ok) fail(`${url} answered HTTP ${res.status}.`);
  return [...(await res.text()).matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));
}
const sitemapUrls = [];
for (const child of await locs(SITEMAP)) sitemapUrls.push(...(await locs(child)));
if (sitemapUrls.length < 500) fail(`the sitemap lists only ${sitemapUrls.length} URLs; refusing to run on a short read.`);
const urls = [...new Set([...sitemapUrls, ...EXTRA])];

const sa = await serviceAccountToken().catch((e) => fail(e.message));
const headers = { "Content-Type": "application/json", ...(sa && { Authorization: `Bearer ${sa.token}` }) };

const done = new Map();
if (fs.existsSync(cacheFile)) {
  for (const line of fs.readFileSync(cacheFile, "utf8").split("\n")) {
    try {
      const r = JSON.parse(line);
      done.set(r.url, r);
    } catch {
      // a line cut short by an interrupted run is inspected again
    }
  }
}
fs.mkdirSync(".cache/gsc-inspect", { recursive: true });

function compact(url, result) {
  const i = result.indexStatusResult ?? {};
  const row = { url };
  for (const k of ["verdict", "coverageState", "robotsTxtState", "indexingState", "pageFetchState", "lastCrawlTime", "crawledAs"]) row[k] = i[k] ?? null;
  if (i.googleCanonical && i.googleCanonical !== url) row.googleCanonical = i.googleCanonical;
  if (i.userCanonical && i.userCanonical !== url) row.userCanonical = i.userCanonical;
  if (result.richResultsResult) {
    row.richResults = result.richResultsResult.verdict ?? null;
    const issues = (result.richResultsResult.detectedItems ?? []).flatMap((d) =>
      (d.items ?? []).flatMap((it) => (it.issues ?? []).map((s) => `${d.richResultType}: ${s.severity}: ${s.issueMessage}`)),
    );
    if (issues.length) row.richIssues = [...new Set(issues)];
  }
  return row;
}

async function inspect(url) {
  for (const wait of [5000, 20000, 60000, null]) {
    const res = await fetch(API, {
      method: "POST",
      headers,
      body: JSON.stringify({ inspectionUrl: url, siteUrl: SITE }),
      signal: AbortSignal.timeout(90_000),
    }).catch(() => null);
    if (res?.ok) return compact(url, (await res.json()).inspectionResult ?? {});
    // Google's error text names the problem and never echoes a credential.
    if (res && res.status !== 429 && res.status < 500) fail(`HTTP ${res.status} for ${url}: ${(await res.text()).slice(0, 1500)}`);
    if (wait !== null) await sleep(wait);
  }
  return null;
}

const queue = urls.filter((u) => !done.has(u));
console.log(`gsc-inspect: ${urls.length} URLs (${sitemapUrls.length} sitemap entries), ${queue.length} to inspect`);
let failures = 0;
async function worker() {
  for (let url; (url = queue.shift()); ) {
    const row = await inspect(url);
    if (!row) {
      failures++;
      continue;
    }
    done.set(url, row);
    fs.appendFileSync(cacheFile, JSON.stringify(row) + "\n");
  }
}
await inspectFirst();
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
if (failures) fail(`${failures} URLs got no answer; run again to resume from ${cacheFile}.`);

const rows = urls.map((u) => done.get(u));
fs.writeFileSync(outFile, `{"inspectedOn":${JSON.stringify(date)},"site":${JSON.stringify(SITE)},"rows":[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]}\n`);
console.log(`gsc-inspect: wrote ${rows.length} rows to ${outFile}`);

/** One URL alone first, so a refused credential costs one call, not eight. */
async function inspectFirst() {
  const url = queue.shift();
  if (!url) return;
  const row = await inspect(url);
  if (!row) return void failures++;
  done.set(url, row);
  fs.appendFileSync(cacheFile, JSON.stringify(row) + "\n");
}
