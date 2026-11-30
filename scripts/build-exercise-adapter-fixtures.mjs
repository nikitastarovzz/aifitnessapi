#!/usr/bin/env node
/**
 * Writes the aifitnessapi provider's fixtures for packages/exercise-adapter
 * from the site's own collection code, never by hand and never from the
 * network:
 *
 *   node scripts/build-exercise-adapter-fixtures.mjs           write them
 *   node scripts/build-exercise-adapter-fixtures.mjs --check   exit 1 when stale
 *
 * src/lib/publicApi.ts builds every /api/v1 response from public/datasets at
 * build time, and the route prerenders exactly those bodies, so the documents
 * apiDocument() returns here are the files the build serves. Two are saved:
 *
 *   aifitnessapi-exercises-list.json   GET /api/v1/exercises, items cut to the
 *                                      first three (every other field as served)
 *   aifitnessapi-exercises-Plank.json  GET /api/v1/exercises/Plank, whole
 *
 * and their entries in test/fixtures/sources.json. Rerun after
 * `npm run datasets` changes open-exercises-2026.json or after the collection
 * changes; scripts/public-api-exercises.test.mjs fails while they are stale.
 * The collection must serve at least EXPECTED_MIN exercises, or this exits 1
 * rather than writing a short fixture.
 */
import fs from "node:fs";
import path from "node:path";
import { loadTs } from "./lib/load-ts.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
export const FIXTURES = path.join(ROOT, "packages/exercise-adapter/test/fixtures");
export const EXPECTED_MIN = 876;
export const LIST_FILE = "aifitnessapi-exercises-list.json";
export const ITEM_ID = "Plank";
export const ITEM_FILE = `aifitnessapi-exercises-${ITEM_ID}.json`;
const LIST_KEEP = 3;

const json = (v) => `${JSON.stringify(v, null, 2)}\n`;

/** The fixture files' contents, keyed by file name, rendered from the collection code. */
export async function renderFixtures() {
  const api = await loadTs("src/lib/publicApi.ts");
  const { OPEN_EXERCISES_API_COLLECTION } = await loadTs("src/lib/openExercisesPage.ts");
  const list = api.apiDocument(OPEN_EXERCISES_API_COLLECTION);
  if (!list || !Array.isArray(list.body.items)) throw new Error(`no ${OPEN_EXERCISES_API_COLLECTION} collection in src/lib/publicApi.ts`);
  if (list.body.items.length < EXPECTED_MIN) {
    throw new Error(`${OPEN_EXERCISES_API_COLLECTION} serves ${list.body.items.length} exercises, expected at least ${EXPECTED_MIN}`);
  }
  const item = api.apiDocument(`${OPEN_EXERCISES_API_COLLECTION}/${ITEM_ID}`);
  if (!item) throw new Error(`${OPEN_EXERCISES_API_COLLECTION}/${ITEM_ID} is not served`);

  const sourcesPath = path.join(FIXTURES, "sources.json");
  const sources = JSON.parse(fs.readFileSync(sourcesPath, "utf8"));
  const via =
    "rendered by scripts/build-exercise-adapter-fixtures.mjs from src/lib/publicApi.ts (apiDocument), the code the site's build prerenders /api/v1 from; not fetched";
  sources.fixtures[LIST_FILE] = {
    url: list.body.self,
    via,
    trimmed: `items cut to the first ${LIST_KEEP} of ${list.body.items.length}; count and every other field as served`,
    contentLicense: "the exercise records are free-exercise-db's (Unlicense, public domain); see licenseNote and sourceTerms in the file",
  };
  sources.fixtures[ITEM_FILE] = {
    url: item.body.self,
    via,
    trimmed: "nothing",
    contentLicense: "the exercise record is free-exercise-db's (Unlicense, public domain); see licenseNote in the file",
  };
  return {
    [LIST_FILE]: json({ ...list.body, items: list.body.items.slice(0, LIST_KEEP) }),
    [ITEM_FILE]: json(item.body),
    "sources.json": json(sources),
  };
}

/** File names whose committed contents differ from what renderFixtures() writes. */
export async function staleFixtures() {
  const want = await renderFixtures();
  return Object.entries(want)
    .filter(([f, body]) => {
      const p = path.join(FIXTURES, f);
      return !fs.existsSync(p) || fs.readFileSync(p, "utf8") !== body;
    })
    .map(([f]) => f);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    if (process.argv.includes("--check")) {
      const stale = await staleFixtures();
      if (stale.length) {
        console.error(`stale: ${stale.join(", ")} — run node scripts/build-exercise-adapter-fixtures.mjs`);
        process.exit(1);
      }
      console.log("exercise-adapter aifitnessapi fixtures are current.");
    } else {
      for (const [f, body] of Object.entries(await renderFixtures())) fs.writeFileSync(path.join(FIXTURES, f), body);
      console.log(`wrote ${LIST_FILE}, ${ITEM_FILE} and sources.json in ${path.relative(ROOT, FIXTURES)}`);
    }
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
