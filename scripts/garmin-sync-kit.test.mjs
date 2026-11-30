/**
 * public/kit/garmin-daily-sync.py, the own-Garmin-data-to-CSV script shown on
 * /fix/garmin-api-personal-use, /libraries/garminconnect and /libraries/garth.
 *
 *   node --test scripts/garmin-sync-kit.test.mjs
 *
 * - It is current: rendering the template gives the committed file byte for
 *   byte (node scripts/build-kit.mjs --only garmin-sync).
 * - It is Python: `python3 -m py_compile` accepts it (skipped only where no
 *   python3 is installed).
 * - Every garminconnect name it uses is licensed by a SOURCES row, every row's
 *   library words appear in its quote, every citation is written in the
 *   script, and every quote is an evidence row at the pinned release tag
 *   (scripts/check-source-quotes.mjs re-reads those from GitHub).
 * - It sends nothing anywhere but Garmin: the only URLs in it are citations.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  EVIDENCE_FILE,
  EXAMPLE_URL,
  GARMINCONNECT_VERSION,
  KIT_FILE,
  README_NOTES,
  README_URL,
  SOURCES,
  TEMPLATE_FILE,
  kitValues,
  libraryCalls,
  renderGarminSync,
  squash,
} from "../src/lib/garminSyncKit.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (f) => readFileSync(path.join(ROOT, f), "utf8");
const py = read(KIT_FILE);
const evidence = JSON.parse(read(EVIDENCE_FILE));

test("the committed file is what the template renders", () => {
  assert.equal(py, renderGarminSync(read(TEMPLATE_FILE), kitValues({ evidence })), "stale: run node scripts/build-kit.mjs --only garmin-sync");
  assert.doesNotMatch(py, /\{\{[A-Z_]+\}\}/, "an unfilled placeholder");
});

test("it compiles as Python", (t) => {
  let python = "python3";
  try {
    execFileSync(python, ["--version"], { stdio: "ignore" });
  } catch {
    t.skip("no python3 on this machine");
    return;
  }
  // The bytecode goes to a temporary prefix, never into public/kit.
  const cache = mkdtempSync(path.join(tmpdir(), "garmin-sync-pyc-"));
  try {
    execFileSync(python, ["-m", "py_compile", path.join(ROOT, KIT_FILE)], {
      env: { ...process.env, PYTHONPYCACHEPREFIX: cache },
      stdio: "pipe",
    });
  } finally {
    rmSync(cache, { recursive: true, force: true });
  }
});

test("every garminconnect name the script uses is licensed by a cited source line", () => {
  const licensed = new Set(SOURCES.flatMap((s) => s.calls));
  const used = libraryCalls(py);
  assert.ok(used.includes("get_stats") && used.includes("get_sleep_data") && used.includes("get_heart_rates"), "the three reads");
  for (const name of used) assert.ok(licensed.has(name), `${name} is used but no SOURCES row licenses it`);
});

test("each source row's library words are in its quote, and its citation and call are in the script", () => {
  const code = squash(py.replace(/^\s*#.*$/gm, ""));
  for (const s of SOURCES) {
    assert.ok(py.includes(`# ${s.cite}`) || py.includes(`${s.cite}`), `the script never cites ${s.cite}`);
    for (const call of s.calls) {
      // Words of the call, compared case-insensitively against the quote, so
      // a local rename (tokenstore_path -> tokenstore, garmin -> api) is fine
      // but a method or argument the quote does not contain is not.
      for (const w of call.match(/[A-Za-z_]{3,}/g) ?? []) {
        assert.ok(s.quote.toLowerCase().includes(w.toLowerCase()), `${s.cite}: "${w}" (from ${call}) is not in the quoted line`);
      }
      const inCode = /^[a-z_]+$/.test(call) ? new RegExp(`\\bapi\\.${call}\\b`).test(code) : code.includes(squash(call));
      assert.ok(inCode || /^GarminConnect/.test(call) || call === "Garmin", `${s.cite}: ${call} does not appear in the script's code`);
    }
    if (s.inScript) assert.ok(squash(py).includes(squash(s.quote)), `${s.cite}: the script quotes it but the text differs`);
  }
});

test("every quote is an evidence row at the pinned release tag", () => {
  for (const u of [README_URL, EXAMPLE_URL]) assert.ok(u.includes(`/${GARMINCONNECT_VERSION}/`), u);
  const rows = new Set(evidence.map((r) => `${r.url}\n${squash(r.quote)}`));
  for (const s of SOURCES) {
    const url = s.file === "README.md" ? README_URL : EXAMPLE_URL;
    assert.ok(rows.has(`${url}\n${squash(s.quote)}`), `${s.cite} is not a row of ${EVIDENCE_FILE}`);
  }
  for (const [k, n] of Object.entries(README_NOTES)) {
    assert.ok(rows.has(`${README_URL}\n${squash(n.quote)}`), `README note ${k} is not a row of ${EVIDENCE_FILE}`);
  }
});

test("it sends nothing anywhere: the only URLs are citations, and no credential is stored by the script", () => {
  const urls = [...py.matchAll(/https?:\/\/[^\s"')]+/g)].map((m) => m[0]);
  const allowed = [/^https:\/\/aifitnessapi\.com\//, /^https:\/\/raw\.githubusercontent\.com\/cyberjunky\/python-garminconnect\//, /^https:\/\/www\.garmin\.com\/en-US\/legal\/terms-of-use\/$/];
  for (const u of urls) assert.ok(allowed.some((re) => re.test(u)), `unexpected URL ${u}`);
  const code = py.replace(/"""[\s\S]*?"""/, "").replace(/^\s*#.*$/gm, "");
  assert.doesNotMatch(code, /https?:\/\//, "the code itself names no host");
  assert.doesNotMatch(code, /\b(requests|urllib|http\.client|socket)\b/, "no network module of its own");
  assert.doesNotMatch(code, /GARMIN_PASSWORD/, "the password is never read from the environment");
  assert.match(code, /getpass\("Garmin password: "\)/);
});
