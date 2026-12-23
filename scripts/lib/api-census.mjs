/**
 * The pure half of scripts/fetch-api-census.mjs: what is searched and how a
 * result is counted. No network, no clock.
 */

/** `since`: also count code repositories pushed to on or after this date. */
export const API_CENSUS_TARGETS = [
  { id: "fitbit-web-api", literal: "api.fitbit.com", minRepos: 1500, since: "2026-11-02" },
  { id: "strava-api-v3", literal: "www.strava.com/api/v3", minRepos: 3000, since: null },
  { id: "google-fit-rest", literal: "googleapis.com/fitness/v1", minRepos: 700, since: null },
  { id: "strava-deauthorize", literal: "strava.com/oauth/deauthorize", minRepos: 200, since: null },
];

const DOC_EXT = /\.(md|mdx|markdown|txt|rst|adoc|org|html?|pdf|csv|tsv|log|tex)$/i;
const DOC_NAME = /(^|\/)(readme|changelog|license|notes)[^/]*$/i;

/** A page about an API rather than a program that calls it. */
export const isDoc = (p) => DOC_EXT.test(p) || DOC_NAME.test(p);

/** Public, non-fork files whose match fragment holds the literal, once each. */
export function collectFiles(items, literal) {
  const want = literal.toLowerCase();
  const seen = new Map();
  for (const i of items) {
    if (i.private || i.fork) continue;
    if (!i.fragments.some((f) => f.toLowerCase().includes(want))) continue;
    seen.set(`${i.repo}\n${i.path}`, { repo: i.repo, path: i.path });
  }
  return [...seen.values()];
}

/** The day 365 days before the read. */
export function activeCutoff(readOn) {
  return new Date(Date.parse(`${readOn}T00:00:00Z`) - 365 * 86400000).toISOString().slice(0, 10);
}

/** Counts for one target. A repository with no public, non-fork metadata is not counted. */
export function summarizeTarget(target, files, meta, cutoff) {
  const kept = files.filter((f) => {
    const m = meta.get(f.repo.toLowerCase());
    return m && !m.private && !m.fork;
  });
  const all = new Set(kept.map((f) => f.repo));
  const code = [...new Set(kept.filter((f) => !isDoc(f.path)).map((f) => f.repo))];
  const pushed = (r) => meta.get(r.toLowerCase()).pushedAt.slice(0, 10);
  const live = code.filter((r) => !meta.get(r.toLowerCase()).archived);
  return {
    id: target.id,
    literal: target.literal,
    files: kept.length,
    repos: all.size,
    codeRepos: code.length,
    activeCodeRepos: live.filter((r) => pushed(r) >= cutoff).length,
    since: target.since ? { date: target.since, codeRepos: live.filter((r) => pushed(r) >= target.since).length } : null,
  };
}
