/**
 * public/kit/garmin-daily-sync.py: a Python script that saves your own Garmin
 * Connect daily stats, sleep and heart rate to CSV, rendered from
 * scripts/templates/garmin-daily-sync.template.py by scripts/build-kit.mjs and
 * shown on /fix/garmin-api-personal-use, /libraries/garminconnect and
 * /libraries/garth (components/GarminOwnData).
 *
 * The script uses the unofficial garminconnect library, and only calls its
 * README.md or example.py document at one pinned release tag. SOURCES lists
 * every such call or statement with the file and line it was copied from and
 * the verbatim line, and each `quote` is also a row of EVIDENCE_FILE, which
 * scripts/check-source-quotes.mjs re-reads from raw.githubusercontent.com.
 * scripts/garmin-sync-kit.test.mjs holds the three together: every library
 * call in the rendered script is in SOURCES, every SOURCES citation appears in
 * the script, every quote is an evidence row at the pinned tag.
 *
 * Pure: the caller passes the evidence rows in, so the test renders exactly
 * what the build writes.
 */

export const KIT_FILE = "public/kit/garmin-daily-sync.py";
export const KIT_PATH = "/kit/garmin-daily-sync.py";
export const TEMPLATE_FILE = "scripts/templates/garmin-daily-sync.template.py";
export const EVIDENCE_FILE = "ops/sources/evidence/fix-garmin-api-personal-use.json";

/** The release whose README.md and example.py the script was written from, and the day they were read. */
export const GARMINCONNECT_VERSION = "0.3.20";
export const GARMINCONNECT_READ_ON = "2026-11-30";
export const GARMINCONNECT_REPO = "cyberjunky/python-garminconnect";

const SITE = "https://aifitnessapi.com";
const RAW = `https://raw.githubusercontent.com/${GARMINCONNECT_REPO}/${GARMINCONNECT_VERSION}`;
export const README_URL = `${RAW}/README.md`;
export const EXAMPLE_URL = `${RAW}/example.py`;
/** The same files on GitHub, for a reader (the raw URLs are what the checker reads). */
export const BLOB = (file, line) =>
  `https://github.com/${GARMINCONNECT_REPO}/blob/${GARMINCONNECT_VERSION}/${file}${line ? `#L${line}` : ""}`;

/**
 * Every library call and every statement about the library the script makes.
 * `cite` is the exact citation written in the script; `quote` is the source
 * text (whitespace-normalized; check-source-quotes normalizes the same way);
 * `calls` are the library names the row licenses the script to use.
 */
export const SOURCES = [
  {
    cite: "example.py lines 26-32",
    file: "example.py",
    line: 26,
    quote:
      "from garminconnect import ( Garmin, GarminConnectAuthenticationError, GarminConnectConnectionError, GarminConnectNotFoundError, GarminConnectTooManyRequestsError, )",
    calls: [
      "Garmin",
      "GarminConnectAuthenticationError",
      "GarminConnectConnectionError",
      "GarminConnectNotFoundError",
      "GarminConnectTooManyRequestsError",
    ],
  },
  {
    cite: "example.py line 98",
    file: "example.py",
    line: 98,
    quote: 'tokenstore = os.getenv("GARMINTOKENS", "~/.garminconnect")',
    calls: ['os.getenv("GARMINTOKENS", "~/.garminconnect")'],
  },
  {
    cite: "example.py line 99",
    file: "example.py",
    line: 99,
    quote: "tokenstore_path = str(Path(tokenstore).expanduser())",
    calls: ["str(Path(TOKENSTORE).expanduser())"],
  },
  {
    cite: "example.py lines 103-104",
    file: "example.py",
    line: 103,
    quote: "garmin = Garmin() garmin.login(tokenstore_path)",
    calls: ["Garmin()", ".login(tokenstore)"],
  },
  {
    cite: "example.py line 112",
    file: "example.py",
    line: 112,
    quote: "except (GarminConnectAuthenticationError, GarminConnectConnectionError):",
    calls: ["except (GarminConnectAuthenticationError, GarminConnectConnectionError):"],
  },
  {
    cite: "example.py lines 121-125",
    file: "example.py",
    line: 121,
    quote: 'garmin = Garmin( email=email, password=password, prompt_mfa=lambda: input("MFA code: ").strip(), )',
    calls: ['Garmin( email=email, password=password, prompt_mfa=lambda: input("MFA code: ").strip(), )'],
  },
  {
    cite: "example.py line 128",
    file: "example.py",
    line: 128,
    quote: "garmin.login(tokenstore_path)",
    calls: [".login(tokenstore)"],
  },
  {
    cite: "README.md line 231",
    file: "README.md",
    line: 231,
    quote: "`get_stats(cdate)` | Return the daily summary for 'cdate' format 'YYYY-MM-DD'",
    calls: ["get_stats"],
  },
  {
    cite: "README.md line 227",
    file: "README.md",
    line: 227,
    quote: "`get_sleep_data(cdate)` | Return sleep data for 'cdate' format 'YYYY-MM-DD'.",
    calls: ["get_sleep_data"],
  },
  {
    cite: "README.md line 205",
    file: "README.md",
    line: 205,
    quote: "`get_heart_rates(cdate)` | Fetch available heart rates data 'cDate' format 'YYYY-MM-DD'.",
    calls: ["get_heart_rates"],
  },
  {
    cite: "README.md line 107",
    file: "README.md",
    line: 107,
    quote: "pip install --upgrade garminconnect curl_cffi",
    calls: [],
  },
  {
    cite: "README.md line 102",
    file: "README.md",
    line: 102,
    quote: "Requires Python 3.12 or later.",
    calls: [],
    inScript: true,
  },
  {
    cite: "README.md line 634",
    file: "README.md",
    line: 634,
    quote: "~/.garminconnect/garmin_tokens.json # saved automatically, mode 0600",
    calls: [],
  },
  {
    cite: "README.md line 640",
    file: "README.md",
    line: 640,
    quote: "prefer `getpass()` or another interactive secret prompt.",
    calls: [],
    inScript: true,
  },
  {
    cite: "README.md line 696",
    file: "README.md",
    line: 696,
    quote: "This is an unofficial client for Garmin's web services",
    calls: [],
    inScript: true,
  },
];

/**
 * Statements the page makes about the library beside the script, from the
 * same README at the same tag. Rendered by components/GarminOwnData.
 */
export const README_NOTES = {
  unofficial: { line: 696, quote: "This is an unofficial client for Garmin's web services" },
  tokenFile: {
    line: 637,
    quote: "Treat the token file like a password: the refresh token can provide persistent account access.",
  },
  autoRefresh: { line: 628, quote: "DI tokens auto-refresh indefinitely as long as the refresh token remains valid." },
  strategies: {
    line: 644,
    quote: "`login()` tries several authentication strategies in order (mobile, SSO widget, web portal — each with and without TLS impersonation)",
  },
  credentials: {
    line: 698,
    quote: "your credentials and MFA code are sent over HTTPS to Garmin's login service.",
  },
  logoutFile: { line: 689, quote: "`logout()` removes only the local `garmin_tokens.json` file" },
  logout: {
    line: 690,
    quote: "It does **not** revoke a token that has already been issued by Garmin.",
  },
  revoke: { line: 692, quote: "Revoke account access from Garmin's account/security settings" },
};

/** Whitespace-normalized, as scripts/check-source-quotes.mjs compares. */
export const squash = (s) => s.replace(/\s+/g, " ").trim();

/** The values the template needs; refuses to run unless every SOURCES quote is an evidence row at the pinned tag. */
export function kitValues({ evidence }) {
  const urlFor = (file) => (file === "README.md" ? README_URL : EXAMPLE_URL);
  const rows = new Set(evidence.map((r) => `${r.url}\n${squash(r.quote)}`));
  const missing = [
    ...SOURCES.map((s) => ({ url: urlFor(s.file), quote: s.quote })),
    ...Object.values(README_NOTES).map((n) => ({ url: README_URL, quote: n.quote })),
  ].filter((s) => !rows.has(`${s.url}\n${squash(s.quote)}`));
  if (missing.length) {
    throw new Error(
      `garmin-sync kit: ${missing.length} quote(s) are not rows of ${EVIDENCE_FILE}: ` +
        missing.map((m) => `${m.url} "${m.quote}"`).join("; "),
    );
  }
  return { SITE, SITE_HOST: new URL(SITE).host, VERSION: GARMINCONNECT_VERSION, README_URL, EXAMPLE_URL };
}

/** Fill {{NAME}} placeholders; every one must have a single-line value. */
export function renderGarminSync(template, values) {
  return template.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => {
    if (!(k in values)) throw new Error(`garmin-sync kit: no value for {{${k}}}`);
    const v = String(values[k]);
    if (/[\n"\\]/.test(v)) throw new Error(`garmin-sync kit: {{${k}}} must be one line without quotes or backslashes: ${v}`);
    return v;
  });
}

/**
 * The garminconnect names the script uses: the imported names, `Garmin(...)`
 * constructions and every `api.<method>(` / `api.<method>` reference.
 */
export function libraryCalls(script) {
  const code = script.replace(/^\s*#.*$/gm, "").replace(/"""[\s\S]*?"""/, "");
  const out = new Set();
  const imp = /from garminconnect import \(([\s\S]*?)\)/.exec(code);
  if (imp) for (const n of imp[1].split(",").map((s) => s.trim()).filter(Boolean)) out.add(n);
  for (const m of code.matchAll(/\bapi\.([a-z_]+)\b/g)) out.add(m[1] === "login" ? ".login(tokenstore)" : m[1]);
  if (/\bGarmin\(\)/.test(code)) out.add("Garmin()");
  // Each Garmin(...) construction with arguments, by balanced parentheses.
  const flat = squash(code);
  for (const m of flat.matchAll(/\bGarmin\((?!\))/g)) {
    let depth = 0;
    for (let i = m.index + "Garmin".length; i < flat.length; i++) {
      if (flat[i] === "(") depth++;
      else if (flat[i] === ")" && --depth === 0) {
        out.add(flat.slice(m.index, i + 1));
        break;
      }
    }
  }
  for (const m of code.matchAll(/\bimport\s+([A-Za-z_]+)|from\s+([A-Za-z_.]+)\s+import/g)) {
    const mod = m[1] ?? m[2];
    if (mod.startsWith("garminconnect") && mod !== "garminconnect") out.add(`module ${mod}`);
  }
  return [...out];
}
