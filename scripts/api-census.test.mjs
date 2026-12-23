import test from "node:test";
import assert from "node:assert/strict";
import { activeCutoff, collectFiles, isDoc, isVendored, summarizeTarget } from "./lib/api-census.mjs";

const LIT = "api.fitbit.com";
const file = (repo, path, o = {}) => ({ repo, path, private: false, fork: false, fragments: ["GET https://API.fitbit.com/1/user"], ...o });

test("collectFiles keeps confirmed files of public, non-fork repositories, once each", () => {
  const got = collectFiles([file("a/a", "x.py"), file("a/a", "x.py"), file("b/b", "y.py", { private: true }), file("c/c", "z.py", { fork: true }), file("d/d", "w.py", { fragments: ["api fitbit com"] })], LIT);
  assert.deepEqual(got, [{ repo: "a/a", path: "x.py", copied: false }]);
});

test("summarizeTarget separates documentation, archived, stale and unknown repositories", () => {
  const meta = new Map([
    ["a/a", { pushedAt: "2026-12-01T00:00:00Z", archived: false }],
    ["a/docs", { pushedAt: "2026-12-01T00:00:00Z", archived: false }],
    ["a/old", { pushedAt: "2019-01-01T00:00:00Z", archived: false }],
    ["a/arch", { pushedAt: "2026-12-01T00:00:00Z", archived: true }],
    ["a/fork", { pushedAt: "2026-12-01T00:00:00Z", archived: false, fork: true }],
  ]);
  const files = [["A/a", "s.js"], ["A/a", "README.md"], ["a/docs", "README.md"], ["a/old", "m.py"], ["a/arch", "m.py"], ["a/fork", "m.py"], ["a/gone", "m.py"]].map(([repo, path]) => ({ repo, path }));
  assert.deepEqual(summarizeTarget({ id: "t", literal: LIT, since: "2026-11-02" }, files, meta, activeCutoff("2026-12-23")), {
    id: "t", literal: LIT, files: 5, repos: 4, codeRepos: 3, activeCodeRepos: 1, since: { date: "2026-11-02", codeRepos: 1 },
  });
});

test("isDoc and activeCutoff", () => {
  assert.ok(isDoc("docs/a.md") && isDoc("README") && !isDoc("src/a.ts") && !isDoc("a/b.ipynb"));
  assert.equal(activeCutoff("2026-12-23"), "2025-12-23");
});

test("installed dependencies and excerpts shared by five repositories are not a repository's own code", () => {
  assert.ok(isVendored("app/node_modules/x/i.js") && isVendored("lib/googleapiclient/discovery_cache/documents/fitness.v1.json") && !isVendored("src/environment/a.ts"));
  const items = ["a", "b", "c", "d", "e"].map((r) => file(`${r}/r`, "strava.py"));
  items.push(file("f/f", "own.py", { fragments: ["mine = 'api.fitbit.com'"] }));
  const files = collectFiles(items, LIT);
  assert.deepEqual(files.map((f) => f.copied), [true, true, true, true, true, false]);
  const meta = new Map(files.map((f) => [f.repo, { pushedAt: "2026-12-01T00:00:00Z", archived: false }]));
  assert.equal(summarizeTarget({ id: "t", literal: LIT }, files, meta, "2025-12-23").codeRepos, 1);
});
