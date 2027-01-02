/**
 * Which withdrawn pages Google should fetch again. Writes src/data/recrawl.ts,
 * which src/lib/sitemap.ts serves as /sitemaps/recrawl.xml.
 *
 *   node scripts/build-recrawl.mjs
 *
 * A noindex counts only once Google has fetched the page again, and its
 * documentation says that can take months. A page that left the sitemap has
 * lost the one place that says it changed, so for a limited time the
 * withdrawn pages are listed in a sitemap of their own.
 *
 * Listed: every page in GOOGLE_NOINDEX_PAGES, and every page in NOINDEX_PAGES
 * or marked noindex in src/data/indexDemand.ts that Google showed in any
 * committed pull (data/gsc/snapshots). A page it never showed has nothing to
 * drop.
 *
 * Each row is dated by the day the page was withdrawn: the first commit of
 * the unbroken run, up to now, in which its list names it. A page withdrawn in
 * the working tree and not committed yet is dated today, and keeps that date
 * on later runs. Needs the full history, so it refuses a shallow clone.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const OUT = "src/data/recrawl.ts";
/** Twelve weeks from 2027-01-02. Move it only for a new round of withdrawals. */
const UNTIL = "2027-03-27";
const MIN_SHOWN = 300;

function fail(msg) {
  console.error(`build-recrawl: ${msg}`);
  process.exit(1);
}
const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28, env: { ...process.env, TZ: "UTC" } });
if (git("rev-parse", "--is-shallow-repository").trim() !== "false") fail("shallow clone — run git fetch --unshallow origin");

const setIn = (name) => (src) => {
  const block = new RegExp(`export const ${name}[^=]*=\\s*new Set\\(\\[([\\s\\S]*?)\\]\\)`).exec(src)?.[1] ?? "";
  return new Set([...block.matchAll(/"(\/[^"]+)"/g)].map((m) => m[1]));
};
const noindexRows = (src) =>
  new Set([...src.matchAll(/"path":\s*"([^"]+)"[^}]*?"decision":\s*"noindex"/g)].map((m) => m[1]));

const today = new Date().toISOString().slice(0, 10);

/** path → the day its current unbroken run on the list began. */
function withdrawnSince(file, read) {
  const now = read(fs.readFileSync(file, "utf8"));
  const since = new Map([...now].map((p) => [p, today]));
  const open = new Set(now);
  const log = git("log", "--format=%H %ad", "--date=format-local:%Y-%m-%d", "--", file).trim().split("\n").filter(Boolean);
  for (const line of log) {
    const [sha, date] = line.split(" ");
    let src = "";
    try {
      src = git("show", `${sha}:${file}`);
    } catch {
      break; // the commit that removed the file
    }
    const then = read(src);
    for (const p of [...open]) {
      if (then.has(p)) since.set(p, date);
      else open.delete(p);
    }
    if (open.size === 0) break;
  }
  return since;
}

const SNAPSHOTS = "data/gsc/snapshots";
const shown = new Set();
for (const f of fs.readdirSync(SNAPSHOTS).filter((n) => n.endsWith(".json"))) {
  for (const r of JSON.parse(fs.readFileSync(`${SNAPSHOTS}/${f}`, "utf8")).engines?.google ?? []) {
    if (r.impressions > 0) shown.add((r.path.replace(/^https?:\/\/(www\.)?aifitnessapi\.com/, "").replace(/[?#].*$/, "").replace(/\/$/, "") || "/").toLowerCase());
  }
}
if (shown.size < MIN_SHOWN) fail(`${SNAPSHOTS} names ${shown.size} pages shown on Google, expected at least ${MIN_SHOWN}`);

const google = withdrawnSince("src/data/noindex.ts", setIn("GOOGLE_NOINDEX_PAGES"));
const hand = withdrawnSince("src/data/noindex.ts", setIn("NOINDEX_PAGES"));
const generated = withdrawnSince("src/data/indexDemand.ts", noindexRows);
if (google.size === 0 || hand.size === 0 || generated.size === 0) fail(`short read: ${google.size} Google-only, ${hand.size} hand-listed, ${generated.size} generated`);

// A page withdrawn but not committed yet keeps the date the last run gave it.
const before = new Map(
  (fs.existsSync(OUT) ? [...fs.readFileSync(OUT, "utf8").matchAll(/^  \["([^"]+)", "([^"]+)"\],$/gm)] : []).map((m) => [m[1], m[2]]),
);
const rows = new Map();
for (const [p, d] of [...hand, ...generated]) if (shown.has(p.toLowerCase())) rows.set(p, d);
for (const [p, d] of google) rows.set(p, d);
for (const [p, d] of rows) if (before.has(p) && before.get(p) < d) rows.set(p, before.get(p));
const sorted = [...rows].sort(([a], [b]) => (a < b ? -1 : 1));

fs.writeFileSync(
  OUT,
  `/**
 * GENERATED — do not hand-edit. Rebuild with: node scripts/build-recrawl.mjs
 * after any change to src/data/noindex.ts or src/data/indexDemand.ts.
 *
 * Pages withdrawn from search that Google should fetch again, each with the
 * day it was withdrawn. Served as /sitemaps/recrawl.xml by src/lib/sitemap.ts
 * in builds up to RECRAWL_UNTIL, and left out after it. The rule is in the
 * script's header. qa: RECRAWL-SITEMAP.
 */
export const RECRAWL_UNTIL = "${UNTIL}";

export const RECRAWL_ROWS: readonly (readonly [path: string, withdrawnOn: string])[] = [
${sorted.map(([p, d]) => `  ["${p}", "${d}"],`).join("\n")}
];
`,
);
const byDay = {};
for (const d of rows.values()) byDay[d] = (byDay[d] ?? 0) + 1;
console.log(`build-recrawl: ${rows.size} pages until ${UNTIL} → ${OUT}; withdrawn on ${JSON.stringify(byDay)}`);
