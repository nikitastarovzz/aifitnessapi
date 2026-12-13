# @aifitnessapi/exercise-adapter

One `Exercise` type over four free exercise sources, so an app can start on
one and move to another without rewriting its model: free-exercise-db (a
public-domain JSON file), wger (its public REST API v2), ExerciseDB V1's
free tier (oss.exercisedb.dev) and aifitnessapi.com's static JSON copy of
free-exercise-db (`/api/v1/exercises`). No API keys, no paid providers, no
dependencies, TypeScript with ESM output.

**npm.** The repository's publish workflow
(`.github/workflows/publish-packages.yml`) builds, tests and publishes this
package as `@aifitnessapi/exercise-adapter` once the owner's npm token is set;
whether a release is out yet is on
[npmjs.com](https://www.npmjs.com/package/@aifitnessapi/exercise-adapter).
If none is, use it from a clone of this repository.

## Providers

| Provider | Reads | Key | Paging | License of the data, as this site's sources state it |
|---|---|---|---|---|
| `freeExerciseDb()` | `dist/exercises.json`, passed in or fetched once from raw.githubusercontent.com at a `ref` | none | offset over the file | Unlicense: "released into the public domain", usable "for any purpose, commercial or non-commercial" ([LICENSE.md](https://github.com/yuhonas/free-exercise-db/blob/main/LICENSE.md)) |
| `wger()` | `GET /api/v2/exerciseinfo/` and `/api/v2/exerciseinfo/{id}/` on wger.de or your own instance | none | `limit` and `offset` | Exercise data "Creative Commons (see individual entries)", code AGPL-3.0-or-later ([README](https://github.com/wger-project/wger/blob/master/README.md)); each record carries its own license and author |
| `exerciseDbV1()` | `GET /api/v1/exercises` and `/api/v1/exercises/{id}` on oss.exercisedb.dev | none | `after=<nextCursor>` | Not stated: AscendAPI's terms of use could not be read when this site checked, and its repository carries an AGPL-3.0 LICENSE file ([pricing page](https://aifitnessapi.com/pricing/exercise-database-api-pricing#can-i-ship-it)) |
| `aifitnessapi()` | `GET /api/v1/exercises` (every exercise in one static file, fetched once) and `/api/v1/exercises/{id}` on aifitnessapi.com | none | offset over the file | The records are free-exercise-db's at a pinned commit, Unlicense (public domain); the columns the site adds are CC BY 4.0. Every response says so in `licenseNote`, and the list carries the Unlicense in `sourceTerms` ([docs](https://aifitnessapi.com/developers#exercises)) |

Read the live terms before you ship any of them; the table is what the pages
this site read say, not legal advice.

## Use it from the repository

```sh
git clone https://github.com/nikitastarovzz/aifitnessapi.git
cd aifitnessapi/packages/exercise-adapter
npm ci && npm run build   # pinned typescript; writes dist/ (ESM + .d.ts)
```

Then `npm install /path/to/aifitnessapi/packages/exercise-adapter`, or copy
`src/index.ts` into your codebase; it imports nothing.

```ts
import { freeExerciseDb, wger, exerciseDbV1, aifitnessapi, all, type Exercise } from "@aifitnessapi/exercise-adapter";

// Pin a commit: main moves, and image URLs resolve against the same ref.
const fedb = freeExerciseDb({ ref: "f00c92c7dcf1216a928a52c3706c7ce8e2f71ed5" });
const page = await fedb.list({ limit: 20 });       // { items, next, total, skipped }
const more = await fedb.list({ limit: 20, cursor: page.next });

const w = wger();                                   // English names; wger({ language: 1 }) for German
const squat: Exercise | null = await w.get("12");

const site = aifitnessapi();                        // the same records as fedb, as served JSON
const plank = await site.get("Plank");             // null for an id the edition does not have

const edb = exerciseDbV1();
for await (const e of all(edb, { limit: 25 })) {
  // every exercise, page by page; mind the source's rate limits
}
```

A `get` for an id the source does not have returns `null` (wger, the free V1
host and aifitnessapi.com answer 404). Any other failed response throws a `ProviderError`
with the status and URL.

## The `Exercise` type and where each field comes from

| Field | free-exercise-db | wger exerciseinfo | ExerciseDB V1 (free) | aifitnessapi.com |
|---|---|---|---|---|
| `id` | `id` | `id` (as a string) | `exerciseId` | `id` (free-exercise-db's) |
| `name` | `name` | the translation's `name` in the requested language | `name` | `name` |
| `category` | `category` | `category.name` | null | `category` |
| `bodyParts` | [] | [] | `bodyParts` | [] |
| `equipment` | `[equipment]`, or [] when null | `equipment[].name` | `equipments` | `[equipment]`, or [] when null |
| `primaryMuscles` | `primaryMuscles` | `muscles[].name_en`, else `name` | `targetMuscles` | `primaryMuscles` split on `"; "` |
| `secondaryMuscles` | `secondaryMuscles` | `muscles_secondary[].name_en`, else `name` | `secondaryMuscles` | `secondaryMuscles` split on `"; "`, or [] when null |
| `instructions` | `instructions` | [] | `instructions` (verbatim, "Step:1 …") | `instructions` split on `" \| "`, or [] when null |
| `description` | null | the translation's `description` (HTML, verbatim) | null | null |
| `level` | `level` | null | null | `level` |
| `media` | `images[]` under `exercises/` at the ref, as images | `images[].image`, as images | `gifUrl`, as a GIF | `images` split on `"; "` (already absolute, on GitHub at the pinned commit), as images |
| `license` | Unlicense | `license.short_name`, `license.url`, `license_author` | null | Unlicense |
| `sourceUrl` | the exercise's JSON file on GitHub | `/api/v2/exerciseinfo/{id}/` | `/api/v1/exercises/{exerciseId}` | `https://aifitnessapi.com/api/v1/exercises/{id}` |
| `raw` | the record | the record | the record | the served item, with the site's added columns |

Not mapped, and still in `raw`: free-exercise-db's `force` and `mechanic`
(on both free-exercise-db providers); the columns aifitnessapi.com adds
(`steps`, `imageCount`, `healthkitWorkoutType`, `healthConnectExerciseType`,
`healthConnectSegmentType`, `crosswalkBasis`, CC BY 4.0);
wger's translations in other languages, aliases, notes, videos, and the license
and author of each translation and image (republishing wger text or images
needs those, per entry); ExerciseDB's paid-tier and V2 fields. A wger record
with no translation in the requested language is left out of `items` and
counted in `skipped`, never given a made-up name.

## How the mappings were checked

Every mapping was written from real responses read on 2026-11-24: free-exercise-db
directly from raw.githubusercontent.com at commit `f00c92c`, wger.de and
oss.exercisedb.dev through the repository's source-snapshot workflow (runs
45495879916, 45496377203 and 45498719063), because both hosts are blocked
where this package was written. Trimmed copies are in `test/fixtures`, with
each URL, date and run in `test/fixtures/sources.json`, and the quotes behind
the field names are in `ops/sources/evidence/packages-exercise-adapter.json`,
which the repository's source-quotes workflow re-reads against the live hosts.
The two `aifitnessapi-*` fixtures are not fetched: `node
scripts/build-exercise-adapter-fixtures.mjs` renders them from the site's own
`/api/v1` collection code (`src/lib/publicApi.ts`), and
`scripts/public-api-exercises.test.mjs` fails when they are stale.

```sh
npm run test:exercise-adapter   # from the repository root; also part of npm test
```

## Publishing

`.github/workflows/publish-packages.yml` publishes this package with
`@aifitnessapi/mcp` and `@aifitnessapi/health-data`: on a push to `main` that
touches this directory it runs `npm ci`, `npm run build` and `npm test` here,
then `scripts/publish-package.mjs`, which publishes only when the packed
files (`dist/`, `src/`, this README, `LICENSE`, `package.json`) changed since
the registry's latest release. It skips with a notice until the repository
secret `NPM_TOKEN` exists; the workflow's SETUP comment lists the owner's
one-time steps. The code is MIT (`LICENSE`); the data each provider returns
keeps its source's license, as the table above says.
