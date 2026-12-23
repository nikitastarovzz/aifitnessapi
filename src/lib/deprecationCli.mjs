/**
 * The command-line half of the deprecation scanner: walk files, scan them with
 * src/lib/deprecationScan.mjs, report. Source of the one-file checker that
 * scripts/build-deprecation-rules.mjs writes to public/kit/deprecation-check.mjs,
 * packages/deprecation-check/ and the GitHub Action's dist/ (engine + runner +
 * rules, the same bytes in all three).
 *
 * Inside GitHub Actions hits are workflow annotations and a job summary;
 * elsewhere, plain lines. Node 18 or newer (so no import.meta shortcuts for paths), three
 * node: imports, no dependencies, no network.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { annotation, compileRules, countsText, describeHits, fileContext, hitMessage, IGNORE_MARKER, scanText, summarize, todayUtc } from "./deprecationScan.mjs";

const SKIP_DIRS = new Set([".git", "node_modules", ".next", "dist", "build", "out", "vendor", "Pods", ".gradle", "venv", ".venv", "__pycache__", "target", "coverage", ".turbo", ".cache"]);
const MAX_BYTES = 2 * 1024 * 1024;
/** Opens the generated file: a copy of the checker holds every pattern's text, so it never scans itself. */
const SELF = "#!/usr/bin/env node\n/**\n * fitness-api-deprecation-check, one file";

const HELP = `fitness-api-deprecation-check: find references to shut-down, dying, deprecated
or moving fitness APIs and SDKs (Fitbit Web API, Google Fit, Strava and more).

Usage: node deprecation-check.mjs [paths...] [options]

  paths                 files or directories to scan (default: the current directory)
  --fail-on <level>     when to exit 1. error (default): an API is gone or past the
                        date its vendor gave. warning: any hit. never: report only
  --exclude <path>      a path to skip; repeat it for more
  --json                print the result as JSON
  --help                print this

A line containing ${IGNORE_MARKER} is skipped, and so are .git,
node_modules, common build folders, symbolic links, binary files and files over 2 MB.
Exit codes: 0 pass, 1 hits at the --fail-on level, 2 a wrong argument or path.
Reads files only: no network request, nothing uploaded.`;

class UsageError extends Error {}

function parseArgs(argv, env) {
  const opts = { paths: [], exclude: [], failOn: env.FADC_FAIL_ON || "error", json: false, help: false, today: env.FADC_TODAY || todayUtc() };
  const queue = argv.flatMap((a) => (/^--[\w-]+=/.test(a) ? [a.slice(0, a.indexOf("=")), a.slice(a.indexOf("=") + 1)] : [a]));
  const value = (flag) => {
    const v = queue.shift();
    if (!v || v.startsWith("--")) throw new UsageError(`${flag} needs a value`);
    return v;
  };
  while (queue.length) {
    const a = queue.shift();
    if (a === "--fail-on") opts.failOn = value(a);
    else if (a === "--exclude") opts.exclude.push(value(a));
    else if (a === "--json") opts.json = true;
    else if (a === "--help" || a === "-h") opts.help = true;
    else if (a.startsWith("-")) throw new UsageError(`unknown option ${a}`);
    else opts.paths.push(a);
  }
  // A path that does not exist must not read as a clean scan.
  for (const p of opts.paths) if (!fs.existsSync(p)) throw new UsageError(`no such file or directory: ${p}`);
  const split = (s) => String(s ?? "").split(/\s+/).filter(Boolean);
  if (!opts.paths.length) opts.paths = split(env.FADC_PATH);
  if (!opts.paths.length) opts.paths = ["."];
  opts.exclude.push(...split(env.FADC_EXCLUDE));
  if (!["error", "warning", "never"].includes(opts.failOn)) throw new UsageError(`fail-on must be error, warning or never (got ${opts.failOn})`);
  return opts;
}

/** Every file under the given paths, skipping dependency and build folders. */
export function listFiles(paths, exclude = []) {
  const norm = (p) => path.normalize(p).replace(/\\/g, "/").replace(/^\.\//, "");
  const ex = exclude.map((e) => path.resolve(e));
  const skipped = (p) => ex.some((e) => p === e || p.startsWith(e + path.sep));
  const out = [];
  const walk = (p, stat) => {
    if (skipped(path.resolve(p))) return;
    let st;
    let names;
    try {
      st = stat(p);
      if (st.isDirectory()) names = fs.readdirSync(p).sort();
    } catch {
      return;
    }
    if (names) {
      // Links found on the way are not followed: they can loop, and a target inside the tree is scanned anyway.
      for (const name of names) if (!SKIP_DIRS.has(name)) walk(path.join(p, name), fs.lstatSync);
    } else if (st.isFile() && st.size <= MAX_BYTES) out.push(norm(p));
  };
  for (const p of paths) walk(p, fs.statSync);
  return [...new Set(out)];
}

/** A file's text, or null for a binary, unreadable or generated-checker file. */
function readText(file) {
  let buf;
  try {
    buf = fs.readFileSync(file);
  } catch {
    return null;
  }
  if (buf.subarray(0, 8000).includes(0)) return null;
  const text = buf.toString("utf8");
  return text.replace(/\r\n/g, "\n").startsWith(SELF) ? null : text;
}

/** Scan files; returns described hits with their file. */
export function scanFiles(files, bundle, today) {
  const compiled = compileRules(bundle);
  const all = [];
  for (const file of files) {
    const text = readText(file);
    if (text == null) continue;
    const hits = scanText(text, { compiled, context: fileContext(file) });
    for (const d of describeHits(hits, bundle, today)) all.push({ file, ...d });
  }
  return all;
}

function mdCell(s) {
  return String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function summaryMarkdown(found, sum, bundle) {
  const site = bundle.site;
  const lines = [
    "## Fitness API deprecation check",
    "",
    sum.total ? `${sum.total} reference${sum.total === 1 ? "" : "s"}: ${countsText(sum)}.` : "No references to the APIs this check knows.",
    "",
  ];
  if (sum.total) {
    lines.push("| Where | What | Status | Replacement |", "|---|---|---|---|");
    for (const d of found) {
      const e = d.entry;
      const when = e.end ? `${e.endLabel}: ${e.endText}` : e.endLabel;
      const repl = d.rule.replacement.length ? d.rule.replacement.map((r) => (r.href ? `[${r.label}](${site}${r.href})` : r.label)).join("; ") : "None named by the vendor";
      const mig = e.migrate ? ` ([migration](${site}${e.migrate.href}))` : "";
      lines.push(`| \`${mdCell(d.file)}:${d.line}\` | ${mdCell(d.rule.label)} | ${mdCell(`${e.statusLabel}. ${when}`)} | ${mdCell(repl)}${mig} |`);
    }
    lines.push("");
  }
  const { rules, entries, moving } = bundle.counts;
  lines.push(
    `Rules from [${site.replace(/^https:\/\//, "")}](${site}/tools/deprecation-scanner), built ${bundle.updated}: ${rules} patterns over ${entries} retired APIs and ${moving} that ${moving === 1 ? "is" : "are"} moving to a new address, each quoted from its vendor.`,
    "",
  );
  return lines.join("\n");
}

/** Run the check and return the exit code. */
export function main(bundle, argv = process.argv.slice(2), env = process.env) {
  let opts;
  try {
    opts = parseArgs(argv, env);
  } catch (e) {
    if (!(e instanceof UsageError)) throw e;
    console.error(`fitness-api-deprecation-check: ${e.message} (--help lists the options)`);
    return 2;
  }
  if (opts.help) {
    console.log(HELP);
    return 0;
  }
  const files = listFiles(opts.paths, opts.exclude);
  const found = scanFiles(files, bundle, opts.today);
  const sum = summarize(found);

  if (opts.json) {
    const hits = found.map((d) => ({ file: d.file, line: d.line, column: d.column, rule: d.rule.id, entry: d.entry.id, status: d.entry.status, severity: d.severity.level, match: d.match, message: hitMessage(d) }));
    console.log(JSON.stringify({ files: files.length, rulesBuilt: bundle.updated, ...sum, hits }, null, 2));
  } else {
    for (const d of found) {
      if (env.GITHUB_ACTIONS === "true") console.log(annotation(d, d.file, bundle.site));
      else console.log(`${d.file}:${d.line}:${d.column} ${d.severity.level}: ${hitMessage(d)}${d.entry.migrate ? ` ${bundle.site}${d.entry.migrate.href}` : ""}`);
    }
    console.log(`fitness-api-deprecation-check: ${files.length} files, ${sum.total} hits (${sum.errors} errors, ${sum.warnings} warnings), rules of ${bundle.updated}`);
  }
  if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, summaryMarkdown(found, sum, bundle));
  if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, `hits=${sum.total}\nerrors=${sum.errors}\nwarnings=${sum.warnings}\n`);
  if (opts.failOn === "never") return 0;
  return (opts.failOn === "warning" ? sum.total : sum.errors) > 0 ? 1 : 0;
}

/** True when the module at `url` is the file Node was started with, through a symlink (npm's bin) too. */
export function isMain(url) {
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(url));
  } catch {
    return false;
  }
}
