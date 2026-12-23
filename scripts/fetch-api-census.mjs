#!/usr/bin/env node
/**
 * The retired-API census: how many public GitHub repositories still hold code
 * that calls a fitness API its vendor has turned off, is retiring or is
 * moving (rendered on /tools/deprecation-scanner#census).
 *
 *   node scripts/fetch-api-census.mjs             # resume or run the read (about 40 minutes)
 *   node scripts/fetch-api-census.mjs --offline   # reparse .cache/api-census
 *
 * Reads GitHub's REST search through `gh api`: search/code (10 requests a
 * minute) and search/repositories (30 a minute). Code search returns at most
 * 1,000 results per query, so each literal is split by file size until every
 * slice is under that. A slice that cannot be split further is counted as
 * truncated and the totals say "at least".
 *
 * What is counted:
 *   - a file only when GitHub's own match fragment contains the literal;
 *   - a repository when it is public and not a fork;
 *   - "code" when at least one confirmed file is its own code: not
 *     documentation (isDoc), not an installed dependency (isVendored), and
 *     not an excerpt found word for word in 5 or more repositories (a copied
 *     library or template);
 *   - "active" when it is not archived and was pushed to within 365 days of
 *     the read.
 * What that leaves out, and the page says so: GitHub indexes default branches
 * and skips large files, a URL built from pieces does not match, and a string
 * in a file is not proof the code runs.
 *
 * Output is aggregates only: src/data/apiCensus.ts names no repository or
 * person. The cache does, so it stays in .cache (gitignored).
 *
 * House rule: a short read exits non-zero and writes nothing.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { API_CENSUS_TARGETS, collectFiles, summarizeTarget, activeCutoff } from "./lib/api-census.mjs";

const CACHE = ".cache/api-census";
const OUT = "src/data/apiCensus.ts";
const OFFLINE = process.argv.includes("--offline");
const MAX_SIZE = 400_000;
fs.mkdirSync(CACHE, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lastCall = {};
async function gh(endpoint, params, gapMs) {
  const key = encodeURIComponent(JSON.stringify([endpoint, params])).slice(0, 60) + "-" + hash(JSON.stringify([endpoint, params]));
  const file = path.join(CACHE, `${key.replace(/[^\w-]/g, "")}.json`);
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));
  if (OFFLINE) throw new Error(`--offline: not in the cache: ${JSON.stringify(params)}`);
  for (let attempt = 1; ; attempt++) {
    const wait = (lastCall[endpoint] ?? 0) + gapMs - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall[endpoint] = Date.now();
    try {
      const args = ["api", "-X", "GET", endpoint, "-H", "Accept: application/vnd.github.text-match+json"];
      for (const [k, v] of Object.entries(params)) args.push("-f", `${k}=${v}`);
      const d = JSON.parse(execFileSync("gh", args, { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] }));
      if (d.incomplete_results && attempt < 4) continue;
      const slim = endpoint === "search/code"
        ? { total: d.total_count, incomplete: d.incomplete_results, items: d.items.map((i) => ({ repo: i.repository.full_name, private: i.repository.private, fork: i.repository.fork, path: i.path, fragments: (i.text_matches ?? []).map((m) => m.fragment) })) }
        : { total: d.total_count, incomplete: d.incomplete_results, items: d.items.map((r) => ({ repo: r.full_name, private: r.private, fork: r.fork, archived: r.archived, pushedAt: r.pushed_at })) };
      fs.writeFileSync(file, JSON.stringify(slim));
      return slim;
    } catch (e) {
      const msg = String(e.stderr ?? e.message).slice(0, 200);
      if (attempt >= 6) throw new Error(`${endpoint} ${JSON.stringify(params)}: ${msg}`);
      await sleep(/rate limit|403|429/.test(msg) ? 65_000 : 5_000 * attempt);
    }
  }
}
function hash(s) {
  let h = 5381;
  for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

/** Every page of every size slice; slices over 1,000 results are halved. */
async function readLiteral(literal) {
  const items = [];
  let truncated = 0;
  const stack = [[0, 1500], [1501, 3000], [3001, 5000], [5001, 8000], [8001, 13000], [13001, 25000], [25001, 60000], [60001, MAX_SIZE]].reverse();
  while (stack.length) {
    const [lo, hi] = stack.pop();
    const q = `"${literal}" size:${lo}..${hi}`;
    const first = await gh("search/code", { q, per_page: 100, page: 1 }, 6_300);
    if (first.total > 1000 && hi > lo) {
      const mid = lo + Math.floor((hi - lo) / 2);
      stack.push([mid + 1, hi], [lo, mid]);
      continue;
    }
    if (first.total > 1000 || first.incomplete) truncated++;
    items.push(...first.items);
    for (let page = 2; page <= Math.min(10, Math.ceil(first.total / 100)); page++) {
      const p = await gh("search/code", { q, per_page: 100, page }, 6_300);
      items.push(...p.items);
      if (!p.items.length) break;
    }
  }
  return { items, truncated };
}

const stampFile = path.join(CACHE, "read-on.txt");
if (!fs.existsSync(stampFile)) fs.writeFileSync(stampFile, new Date().toISOString().slice(0, 10));
const readOn = fs.readFileSync(stampFile, "utf8").trim();

const perTarget = [];
for (const t of API_CENSUS_TARGETS) {
  const { items, truncated } = await readLiteral(t.literal);
  const files = collectFiles(items, t.literal);
  console.log(`${t.id}: ${items.length} results, ${files.length} confirmed files, ${truncated} truncated slices`);
  perTarget.push({ t, files, truncated, results: items.length });
}
const repos = [...new Set(perTarget.flatMap((p) => p.files.map((f) => f.repo)))].sort();
const meta = new Map();
for (let i = 0; i < repos.length; i += 50) {
  const q = `${repos.slice(i, i + 50).map((r) => `repo:${r}`).join(" ")} fork:true`;
  for (const r of (await gh("search/repositories", { q, per_page: 100 }, 2_200)).items) meta.set(r.repo.toLowerCase(), r);
}
const found = repos.filter((r) => meta.has(r.toLowerCase())).length;
console.log(`metadata: ${found} of ${repos.length} repositories`);

const rows = perTarget.map((p) => ({ ...summarizeTarget(p.t, p.files, meta, activeCutoff(readOn)), truncated: p.truncated > 0 }));
for (const r of rows) {
  const min = API_CENSUS_TARGETS.find((t) => t.id === r.id).minRepos;
  if (r.repos < min) throw new Error(`${r.id}: ${r.repos} repositories, expected at least ${min}; nothing written`);
}
if (found < repos.length * 0.97) throw new Error(`metadata for only ${found} of ${repos.length} repositories; nothing written`);

fs.writeFileSync(OUT, `/**
 * GENERATED — do not hand-edit. Rebuild with:
 *   node scripts/fetch-api-census.mjs
 *
 * Public, non-fork GitHub repositories whose files hold each address, from
 * GitHub code search. Method and limits: the script's header. Totals only; no
 * repository is named.
 */
export type ApiCensusRow = {
  id: string;
  literal: string;
  /** Confirmed files in the counted repositories. */
  files: number;
  /** Public, non-fork repositories with a confirmed file. */
  repos: number;
  /** ...of those, with the address in their own code: documentation, installed dependencies and excerpts shared by 5+ repositories left out. */
  codeRepos: number;
  /** ...of those, not archived and pushed to in the 365 days before the read. */
  activeCodeRepos: number;
  /** ...of codeRepos, pushed to since \`sinceDate\`, when the target has one. */
  since: { date: string; codeRepos: number } | null;
  /** True when a slice hit GitHub's 1,000-result cap: totals are minimums. */
  truncated: boolean;
};

export const API_CENSUS_READ_ON = ${JSON.stringify(readOn)};

export const API_CENSUS: ApiCensusRow[] = ${JSON.stringify(rows, null, 2)};
`);
console.log(JSON.stringify(rows, null, 1));
