/**
 * The census section of /tools/deprecation-scanner and its markdown mirror:
 * how many public GitHub repositories still hold a retired or moving fitness
 * API address. Every number comes from src/data/apiCensus.ts.
 */
import { API_CENSUS, API_CENSUS_READ_ON, type ApiCensusRow } from "@/data/apiCensus";
import { DS_BUNDLE } from "@/lib/deprecationScannerText";

const n = (x: number) => x.toLocaleString("en-US");
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

/** The scanner entry each address belongs to; its name and state are the scanner's. */
const ENTRY: Record<string, string> = {
  "fitbit-web-api": "fitbit-web-api",
  "strava-api-v3": "strava-api-base-url",
  "google-fit-rest": "google-fit-apis",
  "strava-deauthorize": "strava-oauth-deauthorize",
};

export const CENSUS_TITLE = "How much public code still calls them";
export const CENSUS_HEAD = ["Address searched", "State", "Repositories with it in their own code", "Of those, active in the last year"];

const atLeast = (r: ApiCensusRow) => (r.truncated ? "at least " : "");
const row = (id: string) => {
  const r = API_CENSUS.find((x) => x.id === id);
  if (!r) throw new Error(`apiCensus: no row ${id}`);
  return r;
};

export function censusLead(): string {
  const f = row("fitbit-web-api");
  const s = row("strava-api-v3");
  const since = f.since ? ` ${n(f.since.codeRepos)} of them have been pushed to since ${day(f.since.date)}, the turn-off date Google gave.` : "";
  return `On ${day(API_CENSUS_READ_ON)}, ${atLeast(f)}${n(f.codeRepos)} public GitHub repositories had api.fitbit.com, the address of the retired Fitbit Web API, in their own code.${since} ${atLeast(s) ? "At least " : ""}${n(s.codeRepos)} had Strava’s www.strava.com/api/v3, the base URL Strava is moving.`;
}

export function censusRows(): { id: string; name: string; entry: string; cells: string[] }[] {
  return API_CENSUS.map((r) => {
    const e = DS_BUNDLE.entries[ENTRY[r.id]];
    if (!e) throw new Error(`apiCensus: no scanner entry for ${r.id}`);
    const state = `${e.statusLabel}. ${e.end ? `${e.endLabel}: ${e.endText}` : e.endLabel}`;
    return { id: r.id, name: e.name, entry: e.id, cells: [r.literal, state, `${atLeast(r)}${n(r.codeRepos)}`, `${atLeast(r)}${n(r.activeCodeRepos)}`] };
  });
}

export const CENSUS_METHOD =
  "Counted with GitHub’s code search, split by file size because one query returns at most 1,000 results. A repository counts once, when it is public, not a fork, and has the address in its own code or configuration, confirmed in the matching text GitHub returned. Documentation, installed dependencies, and excerpts that appear word for word in five or more repositories (copied libraries and templates) are left out. Active means not archived and pushed to in the 365 days before the count; the push can be to any file. The search covers default branches only and skips large files, misses an address assembled from pieces, and cannot tell whether the code still runs, so read these as repositories that hold the address, not as broken apps. No repository is named here.";
