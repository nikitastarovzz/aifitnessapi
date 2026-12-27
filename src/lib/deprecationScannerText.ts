/**
 * The sentences /tools/deprecation-scanner shares with its markdown mirror,
 * the search index, /llms-index.txt and /llms-full.txt (ops/VIRAL-20-2026-11-06.md
 * items 14 and 15). Every count and date is read from the generated rule
 * bundle, so the page cannot say one number and the Action run another.
 */
import bundleJson from "@/data/deprecationRules.json";

export type DsReplacement = { label: string; href?: string };
export type DsBasis = { url: string; publisher: string; quote: string; literal: string; checkedOn: string; via: string; capturedOn?: string };
export type DsRule = {
  id: string;
  entry: string;
  kind: string;
  label: string;
  patterns: { re: string; flags?: string }[];
  contexts?: string[];
  requiresFile?: string;
  fallback?: boolean;
  specificity: number;
  replacement: DsReplacement[];
  replacementNote: string | null;
  replacementQuotes: { url: string; quote: string }[];
  basis: DsBasis[];
  more?: { href: string; label: string };
  endpoints?: { title: string; method: string | null; status: string; notice?: string | null }[];
  example: string;
};
export type DsEntry = {
  id: string;
  name: string;
  vendor: string;
  kind: string;
  /** "moving" is not a graveyard status: the vendor is changing the address and gives no end for the old one. */
  status: "dead" | "dying" | "deprecated" | "moving";
  statusLabel: string;
  end: string | null;
  endText: string;
  endLast: string | null;
  endLabel: string;
  quote: string;
  url: string;
  publisher: string;
  checkedOn: string;
  replacedBy: DsReplacement[];
  /** Its stone on /graveyard; null for a moving entry, which has none. */
  graveyard: string | null;
  migrate: { href: string; label: string } | null;
};
export type DsBundle = {
  generatedBy: string;
  site: string;
  updated: string;
  inputs: Record<string, string>;
  counts: { rules: number; fitbitEndpointRules: number; fitbitEndpoints: number; entries: number; moving: number };
  entries: Record<string, DsEntry>;
  rules: DsRule[];
  notScanned: { entry: string; name: string; reason: string }[];
};

export const DS_BUNDLE = bundleJson as DsBundle;
export const DS_PATH = "/tools/deprecation-scanner";
export const DS_ACTION_DIR = "actions/fitness-api-deprecation-check";
export const DS_ACTION_USES = "nikitastarovzz/aifitnessapi/actions/fitness-api-deprecation-check@main";
export const DS_REPO_URL = "https://github.com/nikitastarovzz/aifitnessapi";
export const DS_ACTION_URL = `${DS_REPO_URL}/tree/main/${DS_ACTION_DIR}`;
export const DS_TITLE = "Fitbit & Google Fit Deprecation Scanner";
export const DS_H1 = "Fitness API deprecation scanner: find Fitbit Web API, Google Fit and other dead calls";
export const DS_DESCRIPTION =
  "Paste code or a manifest and find Fitbit Web API, Google Fit and other retired fitness API calls, each with its replacement. Runs in your browser.";
export const DS_PRIMARY_QUERY = "find deprecated fitbit web api calls in my code";
export const DS_UPDATED = DS_BUNDLE.updated;

const fitbit = DS_BUNDLE.entries["fitbit-web-api"];
const fit = DS_BUNDLE.entries["google-fit-apis"];

/** Graveyard entries the scanner has at least one rule for, in graveyard order. */
export function dsScannedEntries(): DsEntry[] {
  const ids = new Set(DS_BUNDLE.rules.map((r) => r.entry));
  return Object.values(DS_BUNDLE.entries).filter((e) => ids.has(e.id) && e.status !== "moving");
}

/** Addresses a vendor is changing without ending the old one: scanned, but not retired. */
export function dsMovingEntries(): DsEntry[] {
  return Object.values(DS_BUNDLE.entries).filter((e) => e.status === "moving");
}

/** The sentence that keeps a moving address apart from the retired APIs. */
export function dsMovingText(): string {
  return dsMovingEntries()
    .map((e) => `${e.name}, which is moving and is not retired. ${e.endLabel}.`)
    .join(" ");
}

export function dsCapsule(): string {
  const others = dsScannedEntries().filter((e) => !["fitbit-web-api", "google-fit-apis", "google-fit-goals-api", "google-fit-sensors-ble-apis"].includes(e.id));
  return `Paste code, a package.json, build.gradle, Podfile or requirements.txt, or a list of URLs, and this scanner finds references to fitness APIs and SDKs their vendors have shut down, scheduled to shut down or deprecated: all ${DS_BUNDLE.counts.fitbitEndpoints} Fitbit Web API endpoints (${fitbit.endLabel.toLowerCase()} ${fitbit.endText}, per Google), the Google Fit REST and Android APIs (${fit.end ? `${fit.endLabel.toLowerCase()} ${fit.endText}` : `${fit.endLabel.toLowerCase()}, no end date given`}), and ${others.length} more from this site's Fitness API Graveyard, ${DS_BUNDLE.counts.rules} patterns in all. It also flags the ${dsMovingText()} Each hit shows the line, what happened in the vendor's own words at the precision the vendor gave, and the replacement the vendor or Google's migration tables name, with the migration guide. The scan runs in your browser; nothing is uploaded. The same rules run in CI as a GitHub Action and on the command line as one downloadable file.`;
}

/** "How a hit is decided", shared word for word by the page and its mirror. */
export const DS_HOW: { title: string; text: string }[] = [
  {
    title: "Only strings a vendor prints.",
    text: "Every pattern is a written form of something on a vendor page (a path in Fitbit's request tables, a host or a Gradle coordinate in Google's Fit docs, a package name on its registry page), and “Why this pattern” under each hit quotes that page. An API the site has not sourced is not guessed at.",
  },
  {
    title: "Most specific wins.",
    text: "A Fitbit URL is matched against every endpoint path, placeholders and all ({date}, ${id}, %s), and the longest fixed text wins. The bare host, or a /1/user/ path in a file that names Fitbit, reports only when no endpoint matched the line, which is how a URL built by string concatenation is still found.",
  },
  {
    title: "Packages by registry.",
    text: "npm names match in code and package.json; PyPI names only on a line of a Python manifest (requirements.txt, pyproject.toml, Pipfile), since a Python import name need not be the package name.",
  },
  {
    title: "Severity from the vendor's date.",
    text: "Red (an error in CI) when the vendor says it is gone, or it is dying and the date given has passed; a year counts as passed only after December 31. Amber (a warning) for deprecated, dying with the date ahead, or moving: the vendor is changing the address and gives no end date for the old one.",
  },
  {
    title: "The replacement is the vendor's.",
    text: "For Fitbit endpoints, the Google Health API data type and method from Google's migration tables, the same rows as the Fitbit to Google Health API map; where the tables have no row, the hit says so.",
  },
];

export const DS_CLI_PATH = "/kit/deprecation-check.mjs";

/** The two commands a reader copies. The npm package is not named here until it is published. */
export function dsCliCommands(): string {
  return `curl -O ${DS_BUNDLE.site}${DS_CLI_PATH}\nnode deprecation-check.mjs .`;
}

/** What the one-file checker does, shared by the page, its mirror and the llms surfaces. */
export function dsCliText(): string {
  return `One file, deprecation-check.mjs, holds the same rules and engine as this page and the Action. It needs Node 18 or newer and nothing else, makes no network request and uploads nothing. It walks the paths you give it, skips .git, node_modules and common build folders, and prints one line per hit with the file, the line, the vendor's words and the replacement. It exits 1 when an API is gone or past the date its vendor gave; --fail-on warning exits 1 on any hit and --fail-on never only reports. --exclude <path> skips a path, --json prints JSON and --help lists the options. The file carries the rules of the day you downloaded it (now ${DS_BUNDLE.updated}), so download it again for newer ones.`;
}

/** The workflow a reader copies. */
export function dsActionYaml(): string {
  return [
    "name: Fitness API deprecation check",
    "on: [pull_request]",
    "jobs:",
    "  scan:",
    "    runs-on: ubuntu-latest",
    "    steps:",
    "      - uses: actions/checkout@v4",
    `      - uses: ${DS_ACTION_USES}`,
    "        with:",
    "          path: .",
    "          fail-on: error # or: warning, never",
    "",
  ].join("\n");
}

/** One line on the Action, for the mirror and llms surfaces. */
export function dsActionText(): string {
  return `GitHub Action: uses: ${DS_ACTION_USES} (inputs path, exclude, fail-on = error | warning | never; outputs hits, errors, warnings). It writes an annotation on each line and a job summary table, with no dependencies and nothing sent anywhere. "error" means the vendor says the API is gone, or it is dying and the date the vendor gave has passed; "warning" means deprecated, dying with the date still ahead, or moving to a new address with no end date for the old one. A line containing fitness-api-deprecation-ignore is skipped.`;
}
