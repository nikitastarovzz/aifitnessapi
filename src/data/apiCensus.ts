/**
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
  /** ...of codeRepos, pushed to since `sinceDate`, when the target has one. */
  since: { date: string; codeRepos: number } | null;
  /** True when a slice hit GitHub's 1,000-result cap: totals are minimums. */
  truncated: boolean;
};

export const API_CENSUS_READ_ON = "2026-12-23";

export const API_CENSUS: ApiCensusRow[] = [
  {
    "id": "fitbit-web-api",
    "literal": "api.fitbit.com",
    "files": 5932,
    "repos": 2960,
    "codeRepos": 1947,
    "activeCodeRepos": 715,
    "since": {
      "date": "2026-11-02",
      "codeRepos": 285
    },
    "truncated": false
  },
  {
    "id": "strava-api-v3",
    "literal": "www.strava.com/api/v3",
    "files": 11656,
    "repos": 6802,
    "codeRepos": 5156,
    "activeCodeRepos": 3288,
    "since": null,
    "truncated": false
  },
  {
    "id": "google-fit-rest",
    "literal": "googleapis.com/fitness/v1",
    "files": 3163,
    "repos": 2627,
    "codeRepos": 835,
    "activeCodeRepos": 460,
    "since": null,
    "truncated": false
  },
  {
    "id": "strava-deauthorize",
    "literal": "strava.com/oauth/deauthorize",
    "files": 1004,
    "repos": 825,
    "codeRepos": 460,
    "activeCodeRepos": 349,
    "since": null,
    "truncated": false
  }
];
