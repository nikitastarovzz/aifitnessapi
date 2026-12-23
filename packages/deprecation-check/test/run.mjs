/**
 * The package as a user gets it: the bin in package.json, run as a child
 * process on a temporary folder. The rules, the engine and every option are
 * tested in the repository's scripts/deprecation-scan.test.mjs.
 *
 *   npm test
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(fs.readFileSync(path.join(DIR, "package.json"), "utf8"));
const bin = path.join(DIR, pkg.bin["deprecation-check"]);

test("the bin finds a dead, a dying and a moving API, and passes a clean file", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "deprecation-check-"));
  const run = (...args) => spawnSync(process.execPath, [bin, ...args], { cwd: dir, encoding: "utf8", env: { PATH: process.env.PATH, FADC_TODAY: "2026-12-23" } });
  try {
    fs.writeFileSync(path.join(dir, "old.js"), ['"https://api.fitbit.com/1/user/-/profile.json"', '"https://www.strava.com/oauth/deauthorize"', '"https://www.strava.com/api/v3/athlete"', ""].join("\n"));
    fs.writeFileSync(path.join(dir, "new.js"), '"https://api-v3.strava.com/athlete"\n');
    const old = run("old.js", "--json");
    assert.equal(old.status, 1, old.stderr);
    assert.deepEqual(JSON.parse(old.stdout).hits.map((h) => [h.line, h.status, h.severity]), [
      [1, "dead", "error"],
      [2, "dying", "warning"],
      [3, "moving", "warning"],
    ]);
    assert.equal(run("new.js", "--fail-on", "warning").status, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("the package has no dependencies and starts with a node shebang", () => {
  assert.equal(pkg.dependencies, undefined);
  assert.ok(fs.readFileSync(bin, "utf8").startsWith("#!/usr/bin/env node\n"));
});
