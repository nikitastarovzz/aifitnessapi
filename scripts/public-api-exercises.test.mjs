/**
 * The exercise collection of the public JSON API (/api/v1/exercises), checked
 * against the code the build prerenders it from (src/lib/publicApi.ts) and
 * the published Open Exercises dataset, without a build:
 *
 *   node --test scripts/public-api-exercises.test.mjs   (also part of npm test)
 *
 * qa's API-* gates hold the built output to the same rules after a build;
 * these catch a broken collection before one.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadTs } from "./lib/load-ts.mjs";
import { staleFixtures } from "./build-exercise-adapter-fixtures.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const api = await loadTs("src/lib/publicApi.ts");
const { openApiDocument } = await loadTs("src/lib/openapi.ts");
const pageMod = await loadTs("src/lib/openExercisesPage.ts");
const { OPEN_EXERCISES_API_COLLECTION: COL, OPEN_EXERCISES_DATASET: SLUG } = pageMod;

const dataset = JSON.parse(fs.readFileSync(path.join(ROOT, "public/datasets", `${SLUG}.json`), "utf8"));
const card = fs.readFileSync(path.join(ROOT, "public/datasets", `${SLUG}.md`), "utf8");
const docs = api.apiDocuments();
const list = docs.find((d) => d.path === COL);

test("the exercise collection is in the API's document list and its index", () => {
  assert.ok(list, `${COL} is not among apiDocuments()`);
  assert.equal(list.body.self, `https://aifitnessapi.com/api/v1/${COL}`);
  assert.equal(list.body.dataset.slug, SLUG);
  const index = api.apiIndex([]);
  const row = index.collections.find((c) => c.url === list.body.self);
  assert.ok(row, "the /api/v1 index does not list the collection");
  assert.equal(row.count, dataset.items.length);
  assert.ok(
    index.rules.some((r) => r.includes(`largest has ${Math.max(...index.collections.map((c) => c.count))} rows`)),
    "the index's no-pagination rule names the largest collection's row count",
  );
});

test("it serves every row of the dataset, one item document per row", () => {
  assert.ok(dataset.items.length >= 876, `the dataset has ${dataset.items.length} rows`);
  assert.equal(list.body.count, dataset.items.length);
  assert.equal(list.body.items.length, dataset.items.length);
  assert.deepEqual(list.body.excluded, []);
  assert.deepEqual(list.body.items, dataset.items, "items are the dataset's rows, unchanged");
  const children = docs.filter((d) => d.path.startsWith(`${COL}/`));
  assert.equal(children.length, dataset.items.length);
});

test("ids are free-exercise-db's own, unique, URL-safe and the same as the item paths", () => {
  const ids = list.body.items.map((r) => r[list.body.key]);
  assert.equal(list.body.key, "id");
  assert.equal(new Set(ids).size, ids.length);
  for (const [i, id] of ids.entries()) {
    assert.match(id, /^[A-Za-z0-9._-]+$/);
    assert.equal(id, dataset.items[i].id);
    // Stable: the id names free-exercise-db's own JSON file at the pinned commit.
    assert.ok(String(dataset.items[i].source).endsWith(`/exercises/${id}.json`), `${id} is not its source file's name`);
    const item = api.apiDocument(`${COL}/${id}`);
    assert.ok(item, `${COL}/${id} has no document`);
    assert.equal(item.body.id, id);
    assert.equal(item.body.self, `https://aifitnessapi.com/api/v1/${COL}/${id}`);
  }
});

test("the license statement in the envelope is the dataset card's, word for word", () => {
  const covers = /^What the license covers: (.*)$/m.exec(card)?.[1];
  assert.ok(covers, "the dataset card has no 'What the license covers' line");
  const notice = /The source's own notice, verbatim:\n\n((?:>.*\n)+)/.exec(card)?.[1];
  assert.ok(notice, "the dataset card has no quoted source notice");
  const terms = notice
    .trimEnd()
    .split("\n")
    .map((l) => l.replace(/^> ?/, ""))
    .join("\n");
  assert.equal(list.body.licenseNote, covers);
  assert.equal(list.body.sourceTerms, terms);
  assert.equal(list.body.license, "CC-BY-4.0");
  const one = api.apiDocument(`${COL}/${list.body.items[0].id}`).body;
  assert.equal(one.licenseNote, covers, "a single item carries the same statement");
  assert.deepEqual(one.dataset.isBasedOn, dataset.isBasedOn, "upstream attribution rides in every response");
  assert.ok(one.source.endsWith("/tools/exercise-taxonomy-crosswalk#normalize"));
});

test("the OpenAPI document describes both paths and enumerates every id", () => {
  const doc = openApiDocument([]);
  const listOp = doc.paths[`/api/v1/${COL}`]?.get;
  const itemOp = doc.paths[`/api/v1/${COL}/{id}`]?.get;
  assert.ok(listOp && itemOp, "the OpenAPI document lacks the exercise paths");
  assert.equal(listOp.operationId, "listExercises");
  assert.equal(itemOp.operationId, "getExercise");
  const ids = itemOp.parameters.find((p) => p.in === "path" && p.name === "id").schema.enum;
  assert.deepEqual(ids, list.body.items.map((r) => r.id));
  const row = doc.components.schemas.Exercise;
  assert.deepEqual(row.required, Object.keys(dataset.items[0]));
  assert.ok(doc.components.schemas.ExercisesCollection && doc.components.schemas.ExerciseResponse);
  assert.match(doc.info.description, /free-exercise-db/);
});

test("the exercise-adapter's aifitnessapi fixtures are what the collection code renders", async () => {
  assert.deepEqual(await staleFixtures(), [], "run: node scripts/build-exercise-adapter-fixtures.mjs");
});

test("every data-cta id the exercise API pointers use is in ops/MEASUREMENT.md", () => {
  const measurement = fs.readFileSync(path.join(ROOT, "ops/MEASUREMENT.md"), "utf8");
  const files = ["src/app/developers/page.tsx", "src/app/tools/exercise-taxonomy-crosswalk/page.tsx", "src/components/OpenExercisesApiNote.tsx"];
  const ids = new Set();
  for (const f of files) {
    for (const m of fs.readFileSync(path.join(ROOT, f), "utf8").matchAll(/data-cta="(exercise-api-[a-z-]+)"/g)) ids.add(m[1]);
  }
  assert.ok(ids.size >= 6, `found only ${[...ids].join(", ")}`);
  for (const id of ids) assert.ok(measurement.includes(`\`${id}\``), `${id} is not in ops/MEASUREMENT.md`);
});
