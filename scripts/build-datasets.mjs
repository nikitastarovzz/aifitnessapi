#!/usr/bin/env node
/**
 * Open-dataset generator — builds public/datasets/*.json and *.csv from the
 * site's own TypeScript data modules, so a published dataset can never drift
 * from the pages that carry the sourced claims.
 *
 * Usage:
 *   node scripts/build-datasets.mjs        # rewrite every generated dataset
 *
 * Plain .mjs cannot import the TS modules, so it reads them as text and parses
 * them with a small string-aware scanner (same constraint scripts/qa.mjs and
 * scripts/indexnow.mjs work under). That parsing is the risk, so every dataset
 * declares how many rows the module should yield and the script exits non-zero
 * on a short parse: a silently truncated dataset is worse than none.
 *
 * Invariants:
 *  - Idempotent. No timestamps, no generation date, no ordering by anything
 *    but the source module — re-running produces byte-identical files.
 *  - Nothing is invented. Every value is copied from a repo data module; a
 *    field that cannot be filled is null (JSON) / empty (CSV), never guessed.
 *  - Versioned, not overwritten in spirit: the version string is pinned to
 *    2026.1 and the next edition gets a new file name, so a citation to 2026.1
 *    keeps pointing at what 2026.1 said.
 *  - It does NOT touch motion-sdk-scorecard.csv, which predates this
 *    generator.
 *  - Alongside each dataset's JSON and CSV it writes a card,
 *    public/datasets/<slug>.md, and at the repository root CITATION.cff
 *    listing every dataset (see "dataset cards" below).
 *
 * CSV follows RFC 4180: every non-null cell is quoted, embedded quotes are
 * doubled, nulls are empty unquoted fields (matching fitness-apis-2026.csv).
 * The script re-parses its own CSV and fails if any row's field count or value
 * disagrees with the JSON it was written from.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "public", "datasets");

// Canonical site URL. Keep in sync with src/lib/site.ts `url` — plain .mjs
// can't import the TS config (same note as scripts/indexnow.mjs).
const SITE_URL = "https://aifitnessapi.com";

const VERSION = "2026.1";
const PUBLISHER = "AIFitnessAPI (aifitnessapi.com)";
const LICENSE = "CC BY 4.0";

const abs = (p) => `${SITE_URL}${p.startsWith("/") ? p : `/${p}`}`;

function fail(msg) {
  console.error(`\n✗ build-datasets: ${msg}\n`);
  process.exit(1);
}

const read = (rel) => {
  const p = path.join(ROOT, rel);
  if (!fs.existsSync(p)) fail(`missing source module ${rel}`);
  return fs.readFileSync(p, "utf8");
};

/* ─────────────────────────── TypeScript-as-text parsing ─────────────────── */

/**
 * Index of the bracket that closes the one at `open`, skipping brackets that
 * live inside string literals. Handles ", ' and ` so an apostrophe in prose
 * ("don't") or a URL can't derail the scan.
 */
function matchBracket(src, open) {
  const closeOf = { "[": "]", "{": "}" };
  const openCh = src[open];
  const closeCh = closeOf[openCh];
  if (!closeCh) fail(`matchBracket called on "${openCh}"`);
  let depth = 0;
  let inStr = null;
  let esc = false;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === inStr) inStr = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      inStr = c;
      continue;
    }
    if (c === openCh) depth++;
    else if (c === closeCh) {
      depth--;
      if (depth === 0) return i;
    }
  }
  fail("unbalanced brackets while parsing a data module");
  return -1;
}

/** The `[ … ]` literal assigned to `export const <name>`, brackets included. */
function arrayLiteral(src, name) {
  const re = new RegExp(`export const ${name}\\b[^=]*=\\s*\\[`);
  const m = re.exec(src);
  if (!m) fail(`could not find "export const ${name}" as an array literal`);
  const open = m.index + m[0].length - 1;
  return src.slice(open, matchBracket(src, open) + 1);
}

/** The `{ … }` literal that follows `<key>:` inside an object literal. */
function objectAfterKey(objSrc, key) {
  const at = objSrc.search(new RegExp(`(?:^|[\\s{,])${key}:\\s*\\{`));
  if (at < 0) return null;
  const open = objSrc.indexOf("{", at + 1);
  return objSrc.slice(open, matchBracket(objSrc, open) + 1);
}

/** The `[ … ]` literal that follows `<key>:` inside an object literal. */
function arrayAfterKey(objSrc, key) {
  const at = objSrc.search(new RegExp(`(?:^|[\\s{,])${key}:\\s*\\[`));
  if (at < 0) return null;
  const open = objSrc.indexOf("[", at + 1);
  return objSrc.slice(open, matchBracket(objSrc, open) + 1);
}

/** Top-level `{ … }` members of an array literal, in source order. */
function objectsIn(arrayText) {
  const out = [];
  let i = 1; // skip the opening "["
  while (i < arrayText.length) {
    if (arrayText[i] === "{") {
      const end = matchBracket(arrayText, i);
      out.push(arrayText.slice(i, end + 1));
      i = end + 1;
    } else i++;
  }
  return out;
}

/**
 * A double-quoted string property. Values in these modules routinely wrap onto
 * the following line, so the match is whitespace-tolerant. Returns null when
 * the key is absent (optional fields such as `watchOut`).
 */
function strProp(objSrc, key, { required = true, where = "" } = {}) {
  const re = new RegExp(`(?:^|[\\s{,])${key}:\\s*("(?:[^"\\\\]|\\\\.)*")`);
  const m = re.exec(objSrc);
  if (!m) {
    if (required) fail(`missing required field "${key}"${where ? ` in ${where}` : ""}`);
    return null;
  }
  try {
    return JSON.parse(m[1]);
  } catch {
    fail(`could not decode the string literal for "${key}"${where ? ` in ${where}` : ""}`);
    return null;
  }
}

/** Count of a declared row marker in a module — the cross-check for a parse. */
const countOf = (src, re) => (src.match(re) ?? []).length;

/* ──────────────────────────────── CSV ───────────────────────────────────── */

function csvCell(v) {
  if (v === null || v === undefined) return "";
  const s = String(v);
  return `"${s.replace(/"/g, '""')}"`;
}

function toCsv(columns, rows) {
  const lines = [columns.join(",")];
  for (const row of rows) lines.push(columns.map((c) => csvCell(row[c])).join(","));
  return lines.join("\n");
}

/** RFC 4180 reader, used only to verify what we just wrote. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  let i = 0;
  const pushField = () => {
    row.push(field);
    field = "";
  };
  const pushRow = () => {
    rows.push(row);
    row = [];
  };
  while (i < text.length) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        quoted = false;
        i++;
        continue;
      }
      field += c;
      i++;
      continue;
    }
    if (c === '"') {
      quoted = true;
      i++;
      continue;
    }
    if (c === ",") {
      pushField();
      i++;
      continue;
    }
    if (c === "\n") {
      pushField();
      pushRow();
      i++;
      continue;
    }
    if (c === "\r") {
      i++;
      continue;
    }
    field += c;
    i++;
  }
  pushField();
  pushRow();
  return rows;
}

/* ─────────────────────────────── datasets ───────────────────────────────── */

/**
 * a. HealthKit ↔ Health Connect identifier matrix — src/data/matrix.ts.
 * The module carries id, label, href (our per-metric guide), apple, android
 * and an optional watchOut; nothing else is invented here.
 */
function buildMatrixDataset() {
  const rel = "src/data/matrix.ts";
  const src = read(rel);
  const declared = countOf(src, /\bid: "[a-z0-9-]+"/g); // same marker scripts/qa.mjs counts
  const objs = objectsIn(arrayLiteral(src, "ROWS"));

  const items = objs.map((o) => {
    const id = strProp(o, "id", { where: `${rel} ROWS` });
    return {
      id,
      label: strProp(o, "label", { where: `${rel} ${id}` }),
      appleHealthKit: strProp(o, "apple", { where: `${rel} ${id}` }),
      androidHealthConnect: strProp(o, "android", { where: `${rel} ${id}` }),
      watchOut: strProp(o, "watchOut", { required: false }),
      source: abs(strProp(o, "href", { where: `${rel} ${id}` })),
    };
  });

  if (items.length !== declared) {
    fail(
      `matrix parse yielded ${items.length} rows but ${rel} declares ${declared} — refusing to write a truncated dataset`,
    );
  }
  for (const it of items) {
    if (!it.appleHealthKit || !it.androidHealthConnect) {
      fail(`matrix row "${it.id}" is missing a platform identifier — every row needs both`);
    }
  }

  return {
    slug: "health-data-type-matrix-2026",
    declared,
    columns: ["id", "label", "appleHealthKit", "androidHealthConnect", "watchOut", "source"],
    doc: {
      name: "Health Data Type Matrix 2026 (HealthKit ↔ Health Connect)",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology:
        "One row per common health metric, pairing Apple's HealthKit type identifier with Android Health Connect's record type. Every identifier was confirmed against Apple's and Google's own developer documentation (HKQuantityTypeIdentifier, HKCategoryTypeIdentifier, and the Health Connect data-types guide) before publication; the full source list and the platform-level notes are on https://aifitnessapi.com/matrix. Scope is deliberately narrow — only the two on-device platform stores, because those are the cells we could verify. watchOut is null where the module records no cross-platform gotcha; it is never a guess.",
      generatedFrom: "src/data/matrix.ts (generated by scripts/build-datasets.mjs)",
      fields: {
        id: "Stable metric slug used across aifitnessapi.com",
        label: "Human-readable metric name",
        appleHealthKit: "Apple HealthKit type identifier(s) for this metric",
        androidHealthConnect: "Android Health Connect record type(s) for this metric",
        watchOut: "The cross-platform gotcha, where one exists (null = none recorded)",
        source: "aifitnessapi.com page carrying the verified claims for this metric",
      },
      stats: {
        totalItems: items.length,
        platforms: ["Apple HealthKit", "Android Health Connect"],
        rowsWithBothIdentifiers: items.filter((i) => i.appleHealthKit && i.androidHealthConnect).length,
        rowsWithWatchOut: items.filter((i) => i.watchOut).length,
        rowsWithMultipleAppleIdentifiers: items.filter((i) => i.appleHealthKit.includes(", ")).length,
        rowsWithMultipleHealthConnectIdentifiers: items.filter((i) =>
          i.androidHealthConnect.includes(", "),
        ).length,
      },
      items,
    },
  };
}

/**
 * b. The dated ecosystem record — src/data/changes.ts (CHANGE_EVENTS).
 * WATCH_ITEMS is deliberately excluded: those entries carry no date and no
 * status in the module, and inventing either would break the grading this
 * dataset exists to publish.
 */
function buildChangesDataset() {
  const rel = "src/data/changes.ts";
  const src = read(rel);
  const arr = arrayLiteral(src, "CHANGE_EVENTS");
  const declared = countOf(arr, /\bsortDate:\s*"/g);
  const objs = objectsIn(arr);

  const items = objs.map((o) => {
    const title = strProp(o, "title", { where: `${rel} CHANGE_EVENTS` });
    const pageSrc = objectAfterKey(o, "page");
    if (!pageSrc) fail(`change event "${title}" has no page reference`);
    const href = strProp(pageSrc, "href", { where: `${rel} ${title}` });
    return {
      date: strProp(o, "date", { where: `${rel} ${title}` }),
      sortDate: strProp(o, "sortDate", { where: `${rel} ${title}` }),
      title,
      summary: strProp(o, "summary", { where: `${rel} ${title}` }),
      status: strProp(o, "status", { where: `${rel} ${title}` }),
      source: abs(href),
      sourceLabel: strProp(pageSrc, "label", { where: `${rel} ${title}` }),
      verifiedOn: strProp(o, "verifiedOn", { where: `${rel} ${title}` }),
    };
  });

  if (items.length !== declared) {
    fail(
      `changes parse yielded ${items.length} rows but CHANGE_EVENTS declares ${declared} — refusing to write a truncated dataset`,
    );
  }
  const allowed = new Set(["confirmed", "reported", "watch"]);
  for (const it of items) {
    if (!allowed.has(it.status)) fail(`change event "${it.title}" has unknown status "${it.status}"`);
  }

  // Newest first, mirroring changesSorted() in the module.
  items.sort((a, b) => (a.sortDate < b.sortDate ? 1 : a.sortDate > b.sortDate ? -1 : 0));

  const byStatus = {};
  for (const it of items) byStatus[it.status] = (byStatus[it.status] ?? 0) + 1;
  const sortDates = items.map((i) => i.sortDate).sort();

  return {
    slug: "fitness-api-changes-2026",
    declared,
    columns: ["date", "sortDate", "title", "summary", "status", "source", "sourceLabel", "verifiedOn"],
    doc: {
      name: "Fitness API Changes & Deadlines 2026",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology:
        "One row per dated ecosystem event tracked on https://aifitnessapi.com/changes — deprecations, deadlines, term changes, model freezes. The status field is the point of the dataset: confirmed means a vendor's own words are quoted on the linked page; reported means vendor or community notices we could not confirm on an official page; watch means an undated live risk. Date precision is kept exactly as sourced (\"2026-09\" means a reported month) and is never sharpened. Every row links the page on this site that carries the sourced claim, and verifiedOn records when that page was last checked. The undated watch items published on /changes are excluded here because they carry no date to publish.",
      generatedFrom: "src/data/changes.ts CHANGE_EVENTS (generated by scripts/build-datasets.mjs)",
      fields: {
        date: "Event date at the precision the source supports (YYYY, YYYY-MM or YYYY-MM-DD)",
        sortDate: "Full ISO date used only for ordering when `date` is fuzzy",
        title: "Short name of the event",
        summary: "What changed, in the words the linked page can support",
        status: "confirmed | reported | watch — the evidence grade, see methodology",
        source: "aifitnessapi.com page carrying the sourced claim",
        sourceLabel: "Title of that page",
        verifiedOn: "Date this entry was last checked against its source page",
      },
      stats: {
        totalItems: items.length,
        byStatus,
        confirmed: byStatus.confirmed ?? 0,
        reported: byStatus.reported ?? 0,
        watch: byStatus.watch ?? 0,
        earliestSortDate: sortDates[0] ?? null,
        latestSortDate: sortDates[sortDates.length - 1] ?? null,
      },
      items,
    },
  };
}

/**
 * c. The glossary vocabulary — src/data/glossary.ts.
 * The anchor is computed with the same slug rule as termId() in that module,
 * so a citation to a term's #term-… fragment resolves on /glossary.
 */
function buildGlossaryDataset() {
  const rel = "src/data/glossary.ts";
  const src = read(rel);

  // Mirror of termId()'s slug rule in src/data/glossary.ts. Kept identical on
  // purpose: the fragment is a published, citable id.
  const termSlug = (term) =>
    term
      .toLowerCase()
      .replace(/\(.*?\)/g, " ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const glossaryPath = (() => {
    const m = /export const GLOSSARY_PATH\s*=\s*("(?:[^"\\]|\\.)*")/.exec(src);
    if (!m) fail(`could not read GLOSSARY_PATH from ${rel}`);
    return JSON.parse(m[1]);
  })();

  const declaredTerms = countOf(src, /\{\s*term:\s*"/g);
  const groups = objectsIn(arrayLiteral(src, "GROUPS"));
  const declaredGroups = countOf(src, /^\s{4}title:\s*"/gm);

  const items = [];
  for (const g of groups) {
    const group = strProp(g, "title", { where: `${rel} GROUPS` });
    const termsArr = arrayAfterKey(g, "terms");
    if (!termsArr) fail(`glossary group "${group}" has no terms array`);
    for (const t of objectsIn(termsArr)) {
      const term = strProp(t, "term", { where: `${rel} ${group}` });
      const slug = termSlug(term);
      if (!slug) fail(`glossary term "${term}" produced an empty anchor slug`);
      items.push({
        term,
        definition: strProp(t, "def", { where: `${rel} ${term}` }),
        group,
        href: abs(strProp(t, "href", { where: `${rel} ${term}` })),
        anchor: `#term-${slug}`,
        id: `${abs(glossaryPath)}#term-${slug}`,
      });
    }
  }

  if (items.length !== declaredTerms) {
    fail(
      `glossary parse yielded ${items.length} terms but ${rel} declares ${declaredTerms} — refusing to write a truncated dataset`,
    );
  }
  if (groups.length !== declaredGroups) {
    fail(`glossary parse yielded ${groups.length} groups but ${rel} declares ${declaredGroups}`);
  }
  const seen = new Set();
  for (const it of items) {
    if (seen.has(it.id)) fail(`glossary anchor collision on ${it.id}`);
    seen.add(it.id);
  }

  const byGroup = {};
  for (const it of items) byGroup[it.group] = (byGroup[it.group] ?? 0) + 1;

  return {
    slug: "fitness-api-glossary-2026",
    declared: declaredTerms,
    columns: ["term", "definition", "group", "href", "anchor", "id"],
    doc: {
      name: "Fitness & Health API Glossary 2026",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology:
        "The controlled vocabulary behind https://aifitnessapi.com/glossary, published as data. Each term has exactly one canonical explanation on this site — the href column — and one stable fragment id, so a machine reader can cite the definition it used rather than the top of a long page. The definitions are the site's own editorial definitions written against the vendor documentation cited on the linked pages, not quotations from a standards body. Groups are our sections, not an industry taxonomy.",
      generatedFrom: "src/data/glossary.ts (generated by scripts/build-datasets.mjs)",
      fields: {
        term: "The term as it appears in the glossary",
        definition: "The site's definition of the term",
        group: "Glossary section the term belongs to",
        href: "The canonical aifitnessapi.com page explaining this term",
        anchor: "Stable fragment on /glossary, computed by termId() in the source module",
        id: "Absolute, citable URL of the term entry (the JSON-LD DefinedTerm @id)",
      },
      stats: {
        totalItems: items.length,
        totalGroups: groups.length,
        byGroup,
      },
      items,
    },
  };
}

/* ──────────────────────────────── write ─────────────────────────────────── */

function writeDataset(ds) {
  const { slug, doc, columns } = ds;
  const jsonPath = path.join(OUT_DIR, `${slug}.json`);
  const csvPath = path.join(OUT_DIR, `${slug}.csv`);

  const json = JSON.stringify(doc, null, 2);
  const csv = toCsv(columns, doc.items);

  // Verify the CSV against the JSON it came from before either lands on disk.
  const parsed = parseCsv(csv);
  if (parsed.length !== doc.items.length + 1) {
    fail(`${slug}.csv re-parsed to ${parsed.length} lines, expected ${doc.items.length + 1}`);
  }
  const header = parsed[0];
  if (header.join(",") !== columns.join(",")) fail(`${slug}.csv header does not match the column list`);
  for (let r = 0; r < doc.items.length; r++) {
    const rowFields = parsed[r + 1];
    if (rowFields.length !== header.length) {
      fail(
        `${slug}.csv row ${r + 1} has ${rowFields.length} fields, header has ${header.length} — quoting bug`,
      );
    }
    for (let c = 0; c < columns.length; c++) {
      const want = doc.items[r][columns[c]];
      const got = rowFields[c];
      const expected = want === null || want === undefined ? "" : String(want);
      if (got !== expected) fail(`${slug}.csv row ${r + 1} column "${columns[c]}" did not round-trip`);
    }
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const before = {
    json: fs.existsSync(jsonPath) ? fs.readFileSync(jsonPath, "utf8") : null,
    csv: fs.existsSync(csvPath) ? fs.readFileSync(csvPath, "utf8") : null,
  };
  // Only write when the bytes actually differ — the working tree is shared,
  // and a no-op run should leave mtimes alone.
  if (before.json !== json) fs.writeFileSync(jsonPath, json);
  if (before.csv !== csv) fs.writeFileSync(csvPath, csv);

  const changed = before.json !== json || before.csv !== csv;
  console.log(
    `${slug}: ${doc.items.length} rows (module declares ${ds.declared}), ` +
      `${columns.length} columns → ${slug}.json + ${slug}.csv${changed ? "" : " (unchanged)"}`,
  );
  return { slug, rows: doc.items.length, ds };
}


/**
 * HealthKit quantity type identifiers.
 *
 * Unlike the other sources, src/data/healthkitIdentifiers.ts is itself
 * generated (by scripts/fetch-healthkit-identifiers.mjs) and holds a plain
 * JSON array literal. So this reads it with JSON.parse rather than the string
 * scanner the hand-maintained modules need — deterministic, and it fails hard
 * rather than half-parsing if the generator's output shape ever changes.
 */
function buildHealthKitDataset() {
  const rel = "src/data/healthkitIdentifiers.ts";
  const src = read(rel);

  const marker = "export const HK_IDENTIFIERS: HkIdentifier[] = ";
  const start = src.indexOf(marker);
  if (start === -1) fail(`could not find HK_IDENTIFIERS in ${rel}`);
  const open = start + marker.length;
  const end = src.indexOf("\n];", open);
  if (end === -1) fail(`could not find the end of HK_IDENTIFIERS in ${rel}`);

  let rows;
  try {
    rows = JSON.parse(src.slice(open, end + 3).trim().replace(/;$/, ""));
  } catch (e) {
    fail(`HK_IDENTIFIERS in ${rel} is not parseable JSON: ${e.message}`);
  }
  if (!Array.isArray(rows) || rows.length === 0) fail(`HK_IDENTIFIERS parsed to no rows`);

  const fetchedOn = (() => {
    const m = /export const HK_FETCHED_ON\s*=\s*("(?:[^"\\]|\\.)*")/.exec(src);
    if (!m) fail(`could not read HK_FETCHED_ON from ${rel}`);
    return JSON.parse(m[1]);
  })();

  // Cross-check against the file's own declaration count, same guard the
  // other datasets use: a short parse must fail, not publish quietly.
  //
  // Counted over the HK_IDENTIFIERS slice ONLY. The module also exports
  // HK_ERRORS, whose rows carry a "case" key too, so counting the whole file
  // inflates the expectation by the error count and fails a correct parse.
  const declared = countOf(src.slice(open, end), /^\s{4}"case":\s*"/gm);
  if (rows.length !== declared) {
    fail(`HealthKit parse yielded ${rows.length} rows but ${rel} declares ${declared}`);
  }

  // Apple's reference page is per family — hkcategorytypeidentifier/,
  // hkworkoutactivitytype/, … — and a category type's page under
  // hkquantitytypeidentifier/ is a 404. This file once built every URL with
  // the quantity path, so the generator now records the page each row was
  // read from, and the dataset refuses to publish a row without one or with
  // one that does not sit under the row's own family.
  for (const r of rows) {
    if (typeof r.docUrl !== "string" || !r.docUrl.startsWith("https://developer.apple.com/documentation/healthkit/")) {
      fail(`HealthKit row ${r.case} has no docUrl — regenerate ${rel} with scripts/fetch-healthkit-identifiers.mjs`);
    }
    if (!r.docUrl.includes(`/${r.familyType.toLowerCase()}/`)) {
      fail(`HealthKit row ${r.case} (${r.familyType}) has a docUrl outside its family: ${r.docUrl}`);
    }
    // Deprecation must arrive with its evidence: a deprecated row with no
    // platform carrying deprecatedAt (or Apple's flag) means the generator's
    // shape changed under us.
    if (r.deprecated && !r.platforms.some((p) => p.deprecatedAt || p.deprecated)) {
      fail(`HealthKit row ${r.case} is deprecated with no platform evidence`);
    }
    if (r.deprecated !== Boolean(r.deprecation)) {
      fail(`HealthKit row ${r.case}: deprecated=${r.deprecated} but deprecation is ${JSON.stringify(r.deprecation)}`);
    }
  }

  const items = rows.map((r) => ({
    identifier: r.case,
    objcConstant: r.objc,
    family: r.familyType,
    group: r.group,
    abstract: r.abstract || null,
    aggregation: r.aggregation,
    unitFamily: r.unitFamily,
    valueEnum: r.valueEnum,
    iosIntroduced: r.platforms.find((p) => p.name === "iOS")?.introducedAt ?? null,
    watchosIntroduced: r.platforms.find((p) => p.name === "watchOS")?.introducedAt ?? null,
    deprecated: r.deprecated ? "yes" : "no",
    iosDeprecated: r.platforms.find((p) => p.name === "iOS")?.deprecatedAt ?? null,
    deprecationNote: r.deprecation?.message ?? null,
    renamedTo: r.deprecation?.renamedTo ?? null,
    appleDocumented: r.undocumented ? "no" : "yes",
    appleDocs: r.docUrl,
  }));

  return {
    slug: "healthkit-type-identifiers-2026",
    declared,
    columns: [
      "identifier", "objcConstant", "family", "group", "abstract", "aggregation", "unitFamily",
      "valueEnum", "iosIntroduced", "watchosIntroduced", "deprecated", "iosDeprecated", "deprecationNote",
      "renamedTo", "appleDocumented", "appleDocs",
    ],
    doc: {
      name: "HealthKit Type Identifiers 2026",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology:
        `Every identifier in HealthKit's four naming families — HKQuantityTypeIdentifier, HKCategoryTypeIdentifier, HKCharacteristicTypeIdentifier and HKWorkoutActivityType — read on ${fetchedOn} from the JSON Apple serves to render developer.apple.com. The identifier, Objective-C constant, group, abstract and platform versions are copied from Apple's payload unchanged. Two columns are DERIVED because Apple states them only in prose and not as machine-readable properties: aggregation (cumulative vs discrete) and unitFamily. Both are matched literally against Apple's own sentences — "measure cumulative values", "use energy units" — and are null where Apple's wording does not state them, never guessed. Both apply ONLY to quantity types: for the other three families they are null because the concept does not exist, not because Apple declined to state it — read them together with the family column. Aggregation is included because it determines whether HKStatisticsQuery should use .cumulativeSum or a discrete option, and choosing wrong returns a plausible wrong number rather than an error. valueEnum names the HKCategoryValue enum that decodes a category sample, which is null for every other family. Deprecation is read from Apple's availability data: a type counts as deprecated when any platform entry carries a deprecatedAt version, because Apple leaves its separate deprecated flag false even on deprecated symbols, and the iOS version, Apple's own deprecation note and any renamed-to target are published beside it. Apple's abstracts are reproduced for identification of the API surface; the analysis and the aggregation classification are this site's.`,
      generatedFrom: `${rel} (generated by scripts/fetch-healthkit-identifiers.mjs, then by scripts/build-datasets.mjs)`,
  isBasedOn: "https://developer.apple.com/documentation/healthkit",
      sourceReadOn: fetchedOn,
      fields: {
        identifier: "Swift case name within its family",
        family: "Which of the four HealthKit identifier types this is a case of",
        objcConstant: "The equivalent Objective-C constant",
        group: "Apple's own topic grouping for the type",
        abstract: "Apple's one-line description, verbatim; null where Apple ships none",
        aggregation: "DERIVED, quantity types only: cumulative or discrete per Apple's prose; null where unstated or not applicable",
        unitFamily: "DERIVED, quantity types only: the unit family Apple names in prose",
        valueEnum: "Category types only: the HKCategoryValue enum that decodes the sample",
        iosIntroduced: "iOS version the type was introduced in",
        watchosIntroduced: "watchOS version the type was introduced in",
        deprecated: "yes when any platform entry in Apple's availability data carries a deprecatedAt version (or Apple's deprecated flag, which Apple leaves false even on deprecated symbols)",
        iosDeprecated: "iOS version Apple says the type was deprecated in; null when not deprecated on iOS",
        deprecationNote: "Apple's deprecation note, verbatim, with symbol links resolved to their names; null where Apple gives none",
        renamedTo: "The symbol Apple's availability data says the type was renamed to; null where Apple names none",
        appleDocumented: "no when Apple ships the type with neither abstract nor discussion",
        appleDocs: "Apple's reference page for the type — the page the row was read from, under the type's own family path",
      },
      items,
    },
  };
}


/**
 * Health Connect record types and permission strings.
 *
 * Like the HealthKit dataset, src/data/healthConnectRecords.ts is itself
 * generated (by scripts/fetch-health-connect-records.mjs) and holds plain JSON
 * array literals, so this reads them with JSON.parse. Two guards, both hard:
 * the parsed row count must equal the count of row markers in the module's own
 * slice, and must not fall below the floor the generator itself enforces
 * (42 record classes and 219 framework permissions on Google's pages read
 * 2026-10-03). Move the floors only with a regeneration that changes them.
 */
const HC_MIN_RECORDS = 42;
const HC_MIN_PERMISSIONS = 219;

function hcJsonArray(src, rel, name) {
  const re = new RegExp(`export const ${name}: [^=]+= `);
  const m = re.exec(src);
  if (!m) fail(`could not find ${name} in ${rel}`);
  const open = m.index + m[0].length;
  const end = src.indexOf("\n];", open);
  if (end === -1) fail(`could not find the end of ${name} in ${rel}`);
  let rows;
  try {
    rows = JSON.parse(src.slice(open, end + 3).trim().replace(/;$/, ""));
  } catch (e) {
    fail(`${name} in ${rel} is not parseable JSON: ${e.message}`);
  }
  if (!Array.isArray(rows) || rows.length === 0) fail(`${name} parsed to no rows`);
  return { rows, slice: src.slice(open, end) };
}

function hcConst(src, rel, name) {
  const m = new RegExp(`export const ${name}\\s*=\\s*("(?:[^"\\\\]|\\\\.)*")`).exec(src);
  if (!m) fail(`could not read ${name} from ${rel}`);
  return JSON.parse(m[1]);
}

const HC_REL = "src/data/healthConnectRecords.ts";

function buildHealthConnectRecordsDataset() {
  const src = read(HC_REL);
  const { rows, slice } = hcJsonArray(src, HC_REL, "HC_RECORDS");
  const declared = countOf(slice, /^\s{4}"className":\s*"/gm);
  if (rows.length !== declared) fail(`Health Connect parse yielded ${rows.length} records but ${HC_REL} declares ${declared}`);
  if (rows.length < HC_MIN_RECORDS) fail(`Health Connect records: ${rows.length}, expected at least ${HC_MIN_RECORDS}`);
  const fetchedOn = hcConst(src, HC_REL, "HC_FETCHED_ON");
  const dataTypesUrl = hcConst(src, HC_REL, "HC_DATA_TYPES_URL");

  for (const r of rows) {
    if (!r.className || !r.slug) fail(`Health Connect row without className/slug in ${HC_REL}`);
    if (typeof r.sourceUrl !== "string" || !r.sourceUrl.startsWith("https://developer.android.com/reference/kotlin/androidx/health/connect/client/records/")) {
      fail(`Health Connect row ${r.className} has no Jetpack reference sourceUrl — regenerate ${HC_REL}`);
    }
    if (!r.permissionEvidence) fail(`Health Connect row ${r.className} has permissions without evidence`);
  }

  const join = (a) => (Array.isArray(a) && a.length ? a.join("; ") : null);
  const items = rows.map((r) => ({
    className: r.className,
    qualifiedName: r.qualifiedName,
    dataType: r.dataTypeLabel,
    category: r.category,
    recordShape: r.recordShape,
    unitClass: r.unitClass,
    mandatoryFields: join(r.mandatoryFields),
    readPermissions: join(r.readPermissions),
    writePermissions: join(r.writePermissions),
    permissionEvidence: r.permissionEvidence,
    aggregateMetrics: join(r.aggregateMetrics.map((m) => `${r.className}.${m.name}`)),
    addedIn: r.addedIn,
    featureFlag: r.featureFlag,
    deprecated: r.deprecated ? "yes" : "no",
    description: Array.isArray(r.description) && r.description.length ? r.description[0] : null,
    googleDocs: r.sourceUrl,
    sourceUpdated: r.sourceUpdated,
    page: abs(`/health-connect/${r.slug}`),
  }));

  return {
    slug: "health-connect-records-2026",
    declared,
    columns: [
      "className", "qualifiedName", "dataType", "category", "recordShape", "unitClass", "mandatoryFields",
      "readPermissions", "writePermissions", "permissionEvidence", "aggregateMetrics", "addedIn", "featureFlag",
      "deprecated", "description", "googleDocs", "sourceUpdated", "page",
    ],
    doc: {
      name: "Health Connect Record Types 2026",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology:
        `Every record class in Google's Health Connect data-types table (${dataTypesUrl}), read on ${fetchedOn}, joined to each class's Jetpack reference page. Class name, category, record shape, unit class, mandatory fields and the read/write permission strings are copied from Google's data-types table; the permission evidence column keeps the table text the strings were read from. Aggregate metrics, availability, feature flags and the description are copied from the Jetpack reference. Nothing is inferred: a field Google's pages do not state is null. Where Google's own pages disagree (the data-types table and the HealthPermissions reference spell one exercise-route permission differently), the record page shows both readings; this dataset carries the data-types table's string.`,
      generatedFrom: `${HC_REL} (generated by scripts/fetch-health-connect-records.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: dataTypesUrl,
      sourceReadOn: fetchedOn,
      fields: {
        className: "Jetpack record class name",
        category: "Google's category for the data type, as printed on the data-types page",
        recordShape: "Interval, Instantaneous or Series, per Google's table",
        unitClass: "Unit class Google's table names; null where none",
        mandatoryFields: "Fields Google's table lists as mandatory, semicolon-separated",
        readPermissions: "android.permission.health read strings for the class, semicolon-separated",
        writePermissions: "android.permission.health write strings for the class, semicolon-separated",
        permissionEvidence: "The table text the permission strings were read from",
        aggregateMetrics: "AggregateMetric constants on the class, semicolon-separated; null where none",
        addedIn: "Availability as the Jetpack reference prints it",
        description: "The first paragraph of Google's class description, verbatim",
        googleDocs: "Google's Jetpack reference page the row was read from",
        sourceUpdated: "That page's \"Last updated\" date",
        page: "This site's page for the record",
      },
      items,
    },
  };
}

function buildHealthConnectPermissionsDataset() {
  const src = read(HC_REL);
  const { rows, slice } = hcJsonArray(src, HC_REL, "HC_FRAMEWORK_PERMISSIONS");
  const declared = countOf(slice, /^\s{4}"constant":\s*"/gm);
  if (rows.length !== declared) fail(`Health Connect permission parse yielded ${rows.length} rows but ${HC_REL} declares ${declared}`);
  if (rows.length < HC_MIN_PERMISSIONS) fail(`Health Connect permissions: ${rows.length}, expected at least ${HC_MIN_PERMISSIONS}`);
  const fetchedOn = hcConst(src, HC_REL, "HC_FETCHED_ON");
  const url = hcConst(src, HC_REL, "HC_FW_PERMISSIONS_URL");

  const { rows: records } = hcJsonArray(src, HC_REL, "HC_RECORDS");
  const recordsFor = (value) =>
    records.filter((r) => r.readPermissions.includes(value) || r.writePermissions.includes(value)).map((r) => r.className);

  const items = rows.map((p) => {
    if (!p.value || !p.value.startsWith("android.permission.health.")) fail(`permission row ${p.constant} has no android.permission.health value`);
    const recs = recordsFor(p.value);
    return {
      constant: p.constant,
      permission: p.value,
      description: p.description,
      protectionLevel: p.protectionLevel,
      added: p.added,
      records: recs.length ? recs.join("; ") : null,
    };
  });

  return {
    slug: "health-connect-permissions-2026",
    declared,
    columns: ["constant", "permission", "description", "protectionLevel", "added", "records"],
    doc: {
      name: "Health Connect Permission Strings 2026",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology:
        `Every constant on Android's framework HealthPermissions reference (${url}), read on ${fetchedOn}. Constant, manifest string, description, protection level and the availability line are copied from Google's page. The records column joins each string to the Health Connect record classes whose data-types-table row names it, and is null where no record class does (background, history, medical and symptom permissions).`,
      generatedFrom: `${HC_REL} (generated by scripts/fetch-health-connect-records.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: url,
      sourceReadOn: fetchedOn,
      fields: {
        constant: "Constant on android.health.connect.HealthPermissions",
        permission: "The manifest string",
        description: "Google's description, verbatim",
        protectionLevel: "Protection level as Google prints it",
        added: "Availability line as Google prints it",
        records: "Record classes whose data-types row names this string, semicolon-separated; null where none",
      },
      items,
    },
  };
}

/**
 * HealthKit metadata keys and Wear OS Health Services data types.
 *
 * Both source modules are generated (scripts/fetch-healthkit-metadata-keys.mjs
 * and scripts/fetch-health-services-data-types.mjs) and hold plain JSON array
 * literals, so they are read with JSON.parse like the Health Connect modules.
 * The floors are the generators' own (67 keys, 65 data types, 26 data types
 * with a permission on Google's pages read 2026-10-04); move them only with a
 * regeneration that changes them. The derived columns keep their evidence:
 * a valueType without the sentence it came from, or a permission without the
 * table row it was read from, fails the build rather than publishing.
 */
const HK_META_REL = "src/data/healthkitMetadataKeys.ts";
const HK_META_MIN_KEYS = 67;
const HS_REL = "src/data/healthServicesDataTypes.ts";
const HS_MIN_TYPES = 65;
const HS_MIN_WITH_PERMISSION = 26;

function buildHealthKitMetadataKeysDataset() {
  const src = read(HK_META_REL);
  const { rows, slice } = hcJsonArray(src, HK_META_REL, "HK_METADATA_KEYS");
  const declared = countOf(slice, /^\s{4}"swiftName":\s*"/gm);
  if (rows.length !== declared) fail(`HealthKit metadata-key parse yielded ${rows.length} rows but ${HK_META_REL} declares ${declared}`);
  if (rows.length < HK_META_MIN_KEYS) fail(`HealthKit metadata keys: ${rows.length}, expected at least ${HK_META_MIN_KEYS}`);
  const fetchedOn = hcConst(src, HK_META_REL, "HK_METADATA_KEYS_FETCHED_ON");
  const url = hcConst(src, HK_META_REL, "HK_METADATA_KEYS_SOURCE");

  for (const k of rows) {
    if (!k.swiftName || !k.group) fail(`metadata-key row without swiftName/group in ${HK_META_REL}`);
    if (typeof k.docUrl !== "string" || !k.docUrl.startsWith("https://developer.apple.com/documentation/healthkit/")) {
      fail(`metadata key ${k.swiftName} has no Apple documentation URL — regenerate ${HK_META_REL}`);
    }
    if (!!k.valueType !== !!k.valueTypeEvidence) fail(`metadata key ${k.swiftName}: valueType and valueTypeEvidence must be both set or both null`);
    if (k.valueTypeEvidence && !`${k.abstract ?? ""} ${k.discussion ?? ""}`.includes(k.valueTypeEvidence)) {
      fail(`metadata key ${k.swiftName}: valueTypeEvidence is not a sentence from Apple's abstract or discussion`);
    }
  }

  const ver = (k, name) => k.platforms.find((p) => p.name === name)?.introducedAt ?? null;
  const items = rows.map((k) => ({
    swiftName: k.swiftName,
    objcName: k.objcName,
    group: k.group,
    subgroup: k.subgroup,
    valueType: k.valueType,
    valueTypeEvidence: k.valueTypeEvidence,
    iosIntroduced: ver(k, "iOS"),
    watchosIntroduced: ver(k, "watchOS"),
    deprecated: k.deprecated ? "yes" : "no",
    abstract: k.abstract,
    appleDocs: k.docUrl,
    page: abs(`/healthkit-metadata-keys#key-${k.swiftName.toLowerCase()}`),
  }));

  return {
    slug: "healthkit-metadata-keys-2026",
    declared,
    columns: [
      "swiftName", "objcName", "group", "subgroup", "valueType", "valueTypeEvidence", "iosIntroduced",
      "watchosIntroduced", "deprecated", "abstract", "appleDocs", "page",
    ],
    doc: {
      name: "HealthKit Metadata Keys 2026",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology:
        `Every HKMetadataKey constant on Apple's Metadata Keys collection (${url}) and its Workout Metadata Keys sub-collection, read on ${fetchedOn} from the JSON Apple serves to render developer.apple.com, one key page each. Names, topic group, abstract, platform versions and deprecation are copied from Apple's payload unchanged. One column is DERIVED: valueType, read from the sentence in Apple's own text that names what the key's value is; that sentence is published beside it in valueTypeEvidence, and both are null where Apple's text does not say. Apple's abstracts are reproduced for identification of the API surface.`,
      generatedFrom: `${HK_META_REL} (generated by scripts/fetch-healthkit-metadata-keys.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: url,
      sourceReadOn: fetchedOn,
      fields: {
        swiftName: "The Swift constant name",
        objcName: "The Objective-C constant name; null where Apple gives none",
        group: "Apple's topic group on the Metadata Keys page",
        subgroup: "The section inside the Workout Metadata Keys sub-collection; null elsewhere",
        valueType: "DERIVED: the value type valueTypeEvidence names; null where Apple does not state it",
        valueTypeEvidence: "Apple's sentence valueType was read from, verbatim",
        iosIntroduced: "iOS version the key was introduced in, per Apple's availability data",
        watchosIntroduced: "watchOS version the key was introduced in, per Apple's availability data",
        deprecated: "yes when Apple's payload marks the key deprecated",
        abstract: "Apple's abstract, verbatim; null where Apple publishes none",
        appleDocs: "Apple's documentation page for the key",
        page: "This site's row for the key",
      },
      items,
    },
  };
}

function buildWearOsDataTypesDataset() {
  const src = read(HS_REL);
  const { rows, slice } = hcJsonArray(src, HS_REL, "HS_DATA_TYPES");
  const declared = countOf(slice, /^\s{4}"name":\s*"/gm);
  if (rows.length !== declared) fail(`Health Services parse yielded ${rows.length} rows but ${HS_REL} declares ${declared}`);
  if (rows.length < HS_MIN_TYPES) fail(`Health Services data types: ${rows.length}, expected at least ${HS_MIN_TYPES}`);
  const fetchedOn = hcConst(src, HS_REL, "HS_DATA_TYPES_FETCHED_ON");
  const dataTypeUrl = /"dataType":\s*"(https:[^"]+)"/.exec(src)?.[1];
  const permissionsUrl = /"permissions":\s*"(https:[^"]+)"/.exec(src)?.[1];
  if (!dataTypeUrl || !permissionsUrl) fail(`could not read HS_DATA_TYPES_SOURCES from ${HS_REL}`);
  const { rows: permissionRows } = hcJsonArray(src, HS_REL, "HS_PERMISSION_ROWS");

  for (const t of rows) {
    if (!t.name || !t.kotlinType) fail(`Health Services row without name/kotlinType in ${HS_REL}`);
    if (!!t.permission !== !!t.permissionEvidence) fail(`data type ${t.name}: permission and permissionEvidence must be both set or both null`);
    if (t.permission) {
      const row = permissionRows.find((r) => r.text === t.permissionEvidence);
      if (!row || row.permission !== t.permission || !row.dataTypes.includes(t.name)) {
        fail(`data type ${t.name}: permissionEvidence is not a row of Google's permissions table naming ${t.name} under ${t.permission}`);
      }
    }
  }
  const withPermission = rows.filter((t) => t.permission).length;
  if (withPermission < HS_MIN_WITH_PERMISSION) fail(`Health Services data types with a permission: ${withPermission}, expected at least ${HS_MIN_WITH_PERMISSION}`);

  const items = rows.map((t) => ({
    name: t.name,
    kotlinType: t.kotlinType,
    dataTypeClass: t.dataTypeClass,
    valueType: t.valueType,
    dataPointClass: t.dataPointClass,
    permission: t.permission,
    permissionEvidence: t.permissionEvidence,
    addedIn: t.addedIn,
    deprecated: t.deprecated ? "yes" : "no",
    description: t.description,
    googleDocs: t.docUrl,
    page: abs(`/wear-os-data-types#type-${t.name.toLowerCase()}`),
  }));

  return {
    slug: "wear-os-health-services-data-types-2026",
    declared,
    columns: [
      "name", "kotlinType", "dataTypeClass", "valueType", "dataPointClass", "permission", "permissionEvidence",
      "addedIn", "deprecated", "description", "googleDocs", "page",
    ],
    doc: {
      name: "Wear OS Health Services Data Types 2026",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology:
        `Every DataType companion constant on Google's Jetpack reference for androidx.health.services.client.data.DataType (${dataTypeUrl}), read on ${fetchedOn}, joined to the permissions table in Google's Health Services permissions guide (${permissionsUrl}). Name, declared Kotlin type, description and the "Added in" label are copied from the reference; dataTypeClass, valueType and dataPointClass are read from the declared type printed in kotlinType. The permission column is set only where Google's permissions table names the constant, and that table row is published beside it in permissionEvidence; both are null otherwise, never inferred from a similar name.`,
      generatedFrom: `${HS_REL} (generated by scripts/fetch-health-services-data-types.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: dataTypeUrl,
      sourceReadOn: fetchedOn,
      fields: {
        name: "The DataType companion constant",
        kotlinType: "The declared type exactly as Google prints it",
        dataTypeClass: "DeltaDataType or AggregateDataType, read from kotlinType",
        valueType: "The first type argument of kotlinType",
        dataPointClass: "The data point class kotlinType names",
        permission: "The permission Google's permissions table lists the constant under; null where the table does not name it",
        permissionEvidence: "The permissions-table row the permission was read from",
        addedIn: "The constant's own \"Added in\" label; null where its block prints none",
        deprecated: "yes when the reference marks the constant deprecated",
        description: "Google's first description paragraph, verbatim",
        googleDocs: "Google's reference anchor for the constant",
        page: "This site's row for the data type",
      },
      items,
    },
  };
}

/**
 * Pose keypoint maps — src/data/poseKeypoints.ts (generated by
 * scripts/fetch-pose-keypoints.mjs from each model's own source). One row per
 * scheme and point. The scheme counts are the generator's own exact
 * expectations (read 2026-10-17); a row whose crosswalk key is not its name
 * lowercased with separators removed, or whose sharedWith disagrees with the
 * other schemes' keys, fails the build — the crosswalk is name identity and
 * nothing else. The one exception is an OpenPose part with a keyProof: the
 * COCO 17 position OpenPose's own COCO JSON exporter writes it into. Its key
 * reads a leading L or R as left or right, and must equal that COCO point's
 * key and sit at that position of the scheme's quoted vector, or the build
 * fails.
 */
const POSE_REL = "src/data/poseKeypoints.ts";
const POSE_EXPECTED = {
  "blazepose-33": 33,
  "ml-kit": 33,
  "coco-17": 17,
  "halpe-26": 26,
  "coco-wholebody-133": 133,
  "openpose-body-25": 25,
  "openpose-coco-18": 18,
  "apple-vision-2d": 19,
  "apple-vision-3d": 17,
};

function buildPoseKeypointsDataset() {
  const src = read(POSE_REL);
  const { rows: schemes } = hcJsonArray(src, POSE_REL, "POSE_SCHEMES");
  const { rows: sources } = hcJsonArray(src, POSE_REL, "POSE_SOURCES");
  const fetchedOn = hcConst(src, POSE_REL, "POSE_KEYPOINTS_FETCHED_ON");
  const keyOf = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, "");
  const lrKey = (n) => {
    const m = /^([LR])([A-Z][a-z].*)$/.exec(n);
    return m ? `${m[1] === "L" ? "left" : "right"}${keyOf(m[2])}` : keyOf(n);
  };
  for (const [slug, n] of Object.entries(POSE_EXPECTED)) {
    const s = schemes.find((x) => x.slug === slug);
    if (!s) fail(`pose keypoints: scheme ${slug} missing from ${POSE_REL}`);
    if (s.points.length !== n) fail(`pose keypoints: ${slug} has ${s.points.length} points, expected ${n}`);
  }
  if (schemes.length !== Object.keys(POSE_EXPECTED).length) fail(`pose keypoints: ${schemes.length} schemes, expected ${Object.keys(POSE_EXPECTED).length}`);
  const byKey = new Map();
  for (const s of schemes) for (const p of s.points) (byKey.get(p.key) ?? byKey.set(p.key, new Set()).get(p.key)).add(s.slug);
  const declared = countOf(src, /^\s{8}"key":\s*"/gm);
  const cocoScheme = schemes.find((x) => x.slug === "coco-17");
  const keyRuleSource = sources.find((x) => schemes.some((s) => s.keyRule?.sourceId === x.id)) ?? null;
  /** The key a point must carry: the plain key, or the side-letter key its keyProof proves. */
  const expectedKey = (s, p) => {
    if (!p.keyProof) return keyOf(p.name);
    const coco = cocoScheme?.points[p.keyProof.cocoIndex];
    if (!s.keyRule || s.keyRule.cocoOrder[p.keyProof.cocoIndex] !== p.index) fail(`pose keypoints: ${s.slug} ${p.name} claims COCO position ${p.keyProof.cocoIndex}, which the scheme's quoted vector does not give it`);
    if (!coco || coco.name !== p.keyProof.cocoName || coco.key !== lrKey(p.name)) fail(`pose keypoints: ${s.slug} ${p.name} read as ${lrKey(p.name)} is not COCO ${p.keyProof.cocoIndex} ${coco?.name}`);
    const quoted = s.keyRule.evidence.map((e) => /indexesInCocoOrder = std::vector<int>\{([^}]*)\}/.exec(e)?.[1]).find(Boolean);
    if (quoted?.split(",").map((x) => Number(x.trim())).join(",") !== s.keyRule.cocoOrder.join(",")) fail(`pose keypoints: ${s.slug} key rule's quoted vector is not its cocoOrder`);
    return lrKey(p.name);
  };
  const items = [];
  for (const s of schemes) {
    const source = sources.find((x) => x.id === s.sourceId);
    if (!source) fail(`pose keypoints: ${s.slug} names unknown source ${s.sourceId}`);
    for (const p of s.points) {
      if (p.key !== expectedKey(s, p)) fail(`pose keypoints: ${s.slug} ${p.name} carries key ${p.key}`);
      const others = [...byKey.get(p.key)].filter((x) => x !== s.slug);
      if (others.join(",") !== p.sharedWith.join(",")) fail(`pose keypoints: ${s.slug} ${p.name} sharedWith disagrees with the other schemes' keys`);
      items.push({
        scheme: s.slug,
        schemeName: s.name,
        index: p.index,
        name: p.name,
        altNames: p.altNames.length ? p.altNames.map((a) => a.name).join("; ") : null,
        description: p.description,
        group: p.group,
        crosswalkKey: p.key,
        crosswalkKeyProof: p.keyProof ? `${keyRuleSource?.title ?? s.keyRule.sourceId} writes ${p.name} into COCO 17 position ${p.keyProof.cocoIndex}, ${p.keyProof.cocoName}` : null,
        sharedWith: p.sharedWith.length ? p.sharedWith.join("; ") : null,
        usedBy: s.usedBy.map((u) => u.model).join("; "),
        source: source.page,
        sourceBranch: source.branch,
        sourceSha256: source.sha256,
        page: abs(`/pose-keypoints/${s.slug}#${p.index !== null ? `kp-${p.index}` : `kp-${p.key}`}`),
      });
    }
  }
  if (items.length !== declared) fail(`pose keypoints parse yielded ${items.length} rows but ${POSE_REL} declares ${declared}`);

  return {
    slug: "pose-keypoint-maps-2026",
    declared,
    columns: [
      "scheme", "schemeName", "index", "name", "altNames", "description", "group", "crosswalkKey", "crosswalkKeyProof", "sharedWith",
      "usedBy", "source", "sourceBranch", "sourceSha256", "page",
    ],
    doc: {
      name: "Pose Keypoint Maps 2026",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology:
        `Every point of ${schemes.length} pose-estimation keypoint schemes (${schemes.map((s) => s.shortName).join(", ")}), read on ${fetchedOn} from each model's own source: Python and C++ source files, configs and READMEs on raw.githubusercontent.com (branch and SHA-256 of the bytes recorded per row), Google's ML Kit reference, and the JSON Apple serves for its Vision documentation. Index and name are copied exactly as the source spells them; Apple's joint names have no numeric index and carry a null one. usedBy lists only models a fetched source ties to the scheme. One column is DERIVED: crosswalkKey, the name lowercased with every character outside a-z0-9 removed; sharedWith lists the other schemes with a point of the same key. Points are joined on that key and nothing else, so names that differ (MOUTH_LEFT and LEFT_MOUTH) are not joined. The one exception is OpenPose, which writes sides as L and R: for the body parts its own COCO JSON exporter${keyRuleSource ? ` (${keyRuleSource.page})` : ""} writes into COCO 17's positions, the L or R is read as left or right (RShoulder becomes rightshoulder, as right_shoulder does), and only after the generator checked all 17 positions against COCO 17's names. crosswalkKeyProof names that position; it is null everywhere else, and OpenPose parts the exporter does not list keep the plain key.`,
      generatedFrom: `${POSE_REL} (generated by scripts/fetch-pose-keypoints.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: sources.map((x) => x.page),
      sourceReadOn: fetchedOn,
      fields: {
        scheme: "The scheme's slug on this site",
        schemeName: "The scheme's name",
        index: "The integer index the source assigns; null for Apple Vision's named joint constants",
        name: "The point's name exactly as the source spells it",
        altNames: "Other spellings of the same index in the cross-checked sources, where they differ",
        description: "The source's own description of the point, verbatim (ML Kit, Apple); null elsewhere",
        group: "Apple's documentation topic group; null elsewhere",
        crosswalkKey: "DERIVED: name lowercased, characters outside a-z0-9 removed; for a row with crosswalkKeyProof, a leading L or R read as left or right first",
        crosswalkKeyProof: "OpenPose only: the COCO 17 position OpenPose's COCO JSON exporter writes this body part into, which is why its L or R is read as left or right; null elsewhere",
        sharedWith: "Other schemes with a point of the same crosswalkKey; null when none (unmapped)",
        usedBy: "Models a fetched source ties to the scheme",
        source: "The file or page the names and indices were copied from",
        sourceBranch: "The GitHub branch read; null for documentation pages",
        sourceSha256: "SHA-256 of the source bytes as served",
        page: "This site's row for the point",
      },
      items,
    },
  };
}

/**
 * Google Health API data types.
 *
 * src/data/googleHealthApi.ts is generated (scripts/fetch-google-health-api.mjs)
 * and holds plain JSON literals, so it is read with JSON.parse like the other
 * generated modules. The floor is the generator's own (44 data types in
 * Google's data-types table read 2026-10-17); move it only with a
 * regeneration that changes it. The derived columns keep their evidence: a
 * DataPoint field without the description it was matched by, or a scope that
 * is not the documented prefix plus Google's printed suffix, fails the build.
 */
const GHAPI_REL = "src/data/googleHealthApi.ts";
const GHAPI_MIN_TYPES = 44;

function ghapiJsonObject(src, rel, name) {
  const m = new RegExp(`export const ${name}: [^=]+= `).exec(src);
  if (!m) fail(`could not find ${name} in ${rel}`);
  const open = m.index + m[0].length;
  const end = src.indexOf("\n};", open);
  if (end === -1) fail(`could not find the end of ${name} in ${rel}`);
  try {
    return JSON.parse(src.slice(open, end + 2));
  } catch (e) {
    fail(`${name} in ${rel} is not parseable JSON: ${e.message}`);
  }
  return null;
}

function buildGoogleHealthApiDataset() {
  const src = read(GHAPI_REL);
  const { rows, slice } = hcJsonArray(src, GHAPI_REL, "GHAPI_DATA_TYPES");
  const declared = countOf(slice, /^\s{4}"dataType":\s*"/gm);
  if (rows.length !== declared) fail(`Google Health API parse yielded ${rows.length} data types but ${GHAPI_REL} declares ${declared}`);
  if (rows.length < GHAPI_MIN_TYPES) fail(`Google Health API data types: ${rows.length}, expected at least ${GHAPI_MIN_TYPES}`);
  const fetchedOn = hcConst(src, GHAPI_REL, "GHAPI_FETCHED_ON");
  const prefix = hcConst(src, GHAPI_REL, "GHAPI_SCOPE_PREFIX");
  const { rows: sources } = hcJsonArray(src, GHAPI_REL, "GHAPI_SOURCES");
  const dataTypesUrl = sources.find((s) => s.key === "dataTypes")?.url;
  const discovery = sources.find((s) => s.key === "discoveryV4");
  if (!dataTypesUrl || !discovery) fail(`could not read the data-types and discovery sources from ${GHAPI_REL}`);
  const schemas = ghapiJsonObject(src, GHAPI_REL, "GHAPI_SCHEMAS");

  for (const t of rows) {
    if (!t.dataType || !t.name || !t.recordType) fail(`Google Health API row without dataType/name/recordType in ${GHAPI_REL}`);
    if (!!t.dataPointProperty !== !!t.dataPointMatch) fail(`${t.dataType}: dataPointProperty and dataPointMatch must be both set or both null`);
    if (t.dataPointMatch === "description" && !(t.dataPointEvidence ?? "").includes(`\`${t.dataType}\``)) {
      fail(`${t.dataType}: dataPointEvidence does not name the type it was matched by`);
    }
    for (const s of t.scopes) {
      if (s.url !== `${prefix}${s.shorthand}`) fail(`${t.dataType}: scope ${s.url} is not the documented prefix plus ${s.shorthand}`);
    }
    if (t.schema && !schemas[t.schema.id]) fail(`${t.dataType}: schema ${t.schema.id} is missing from GHAPI_SCHEMAS`);
    for (const o of t.operations) if (o.method && !o.path) fail(`${t.dataType}: operation ${o.op} has a method but no path`);
  }

  const join = (a) => (Array.isArray(a) && a.length ? a.join("; ") : null);
  const fieldsOf = (id) => (id && schemas[id] ? schemas[id].fields : []);
  const items = rows.map((t) => {
    const roll = t.rollup ?? t.dailyRollup;
    return {
      dataType: t.dataType,
      name: t.name,
      filterParam: t.filterParam,
      recordType: t.recordType,
      storageResolution: t.storageResolution,
      channel: t.channel,
      webhookSupport: t.webhookSupport ? "yes" : "no",
      trueZerosSupport: t.trueZerosSupport ? "yes" : "no",
      operations: join(t.operations.map((o) => o.op)),
      methods: join(t.operations.map((o) => o.method).filter(Boolean)),
      scopes: join(t.scopes.map((s) => s.url)),
      dataPointProperty: t.dataPointProperty,
      dataPointMatch: t.dataPointMatch,
      dataPointEvidence: t.dataPointEvidence,
      schema: t.schema?.id ?? null,
      requiredFields: join(fieldsOf(t.schema?.id).filter((f) => f.required).map((f) => f.name)),
      fields: join(fieldsOf(t.schema?.id).map((f) => f.name)),
      rollupSchema: roll?.schema?.id ?? null,
      rollupFields: join(fieldsOf(roll?.schema?.id).map((f) => f.name)),
      fitbitPredecessor: t.fitbit?.fitbitDataType ?? null,
      fitbitDescription: t.fitbit?.description ?? null,
      compatibleDevices: join(t.compatibleDevices.map((d) => d.name)),
      flags: join([...new Set(t.flags.map((f) => f.kind))]),
      googleDocs: t.referenceUrl,
      page: abs(`/google-health-api/${t.dataType}`),
    };
  });

  return {
    slug: "google-health-api-data-types-2026",
    declared,
    columns: [
      "dataType", "name", "filterParam", "recordType", "storageResolution", "channel", "webhookSupport",
      "trueZerosSupport", "operations", "methods", "scopes", "dataPointProperty", "dataPointMatch",
      "dataPointEvidence", "schema", "requiredFields", "fields", "rollupSchema", "rollupFields",
      "fitbitPredecessor", "fitbitDescription", "compatibleDevices", "flags", "googleDocs", "page",
    ],
    doc: {
      name: "Google Health API Data Types 2026",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology:
        `Every data type in Google's Google Health API data-types table (${dataTypesUrl}), read on ${fetchedOn}, joined to the v4 discovery document (${discovery.url}, revision ${discovery.revision}). Name, dataType id, filter parameter, record type, storage resolution, the webhook and true-zeros badges, the v4beta tag, operations, scopes and compatible devices are copied from Google's table; field names and rollup fields from the discovery document's schemas; the Fitbit Web API predecessor from Google's migration mapping table. Three columns are DERIVED and keep their evidence: scopes are the prefix Google's Scopes page states plus the suffix the table prints; methods pair each table operation with the discovery document's method (case-insensitively, and "update" with patch only because Google's endpoint-mapping table maps updates to patch); dataPointProperty is the DataPoint field whose description names the type (dataPointEvidence, verbatim) or, where that description names none, the field DataPoint.name's kebab-case rule picks (dataPointMatch says which). flags lists the kinds of disagreement found between Google's own pages for the type; the pages show each one with the texts that disagree.`,
      generatedFrom: `${GHAPI_REL} (generated by scripts/fetch-google-health-api.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: dataTypesUrl,
      sourceReadOn: fetchedOn,
      fields: {
        dataType: "The hyphenated id Google uses in endpoint URLs",
        filterParam: "The underscored id Google uses as the dataType filter value",
        recordType: "Interval, Sample, Daily, Session or Food, as Google's table prints it",
        storageResolution: "Google's storage resolution; null where the table states none",
        channel: "v4, or v4beta where Google's table tags the row",
        webhookSupport: "yes where Google's table shows the Webhook support badge",
        trueZerosSupport: "yes where Google's table shows the True zeros support badge",
        operations: "The operations Google's table lists, semicolon-separated",
        methods: "DERIVED: the users.dataTypes.dataPoints methods those operations map to",
        scopes: "DERIVED: full scope URLs (Google's documented prefix + the printed suffix)",
        dataPointProperty: "DERIVED: the DataPoint field for the type; null where neither discovery document has one",
        dataPointMatch: "How dataPointProperty was matched: description or kebab-case rule",
        dataPointEvidence: "That field's description in the discovery document, verbatim",
        schema: "The discovery document schema the DataPoint field refers to",
        requiredFields: "Fields whose description opens \"Required.\"",
        rollupSchema: "The *RollupValue schema a rollup of the type returns, where the table lists rollup or dailyRollup",
        fitbitPredecessor: "The Fitbit Web API data type Google's mapping table maps to this type; null where it has no row",
        flags: "Kinds of disagreement between Google's own pages for this type",
        googleDocs: "Google's REST reference anchor for the type",
        page: "This site's page for the data type",
      },
      items,
    },
  };
}

/**
 * MCP servers for health and fitness data (EXPANSION-3 2.5).
 *
 * src/data/mcpHealthServers.ts is generated by
 * scripts/fetch-mcp-health-servers.mjs from every page of the official MCP
 * Registry's listing plus npm and PyPI, so this reads its JSON literals the
 * way the other generated modules are read. The generator's own floor
 * (MCP_SERVERS_EXPECTED_MIN) is the short-parse guard; the evidence rules are
 * re-checked here so a dataset row can never claim a match its text does not
 * carry, or an official publisher the namespace does not show.
 */
const MCP_REL = "src/data/mcpHealthServers.ts";

function buildMcpHealthServersDataset() {
  const src = read(MCP_REL);
  const { rows, slice } = hcJsonArray(src, MCP_REL, "MCP_HEALTH_SERVERS");
  const declared = countOf(slice, /^\s{4}"slug":\s*"/gm);
  if (rows.length !== declared) fail(`MCP server parse yielded ${rows.length} rows but ${MCP_REL} declares ${declared}`);
  const floor = Number(/export const MCP_SERVERS_EXPECTED_MIN\s*=\s*(\d+)/.exec(src)?.[1] ?? NaN);
  if (!Number.isFinite(floor) || floor <= 0) fail(`could not read MCP_SERVERS_EXPECTED_MIN from ${MCP_REL}`);
  if (rows.length < floor) fail(`MCP servers: ${rows.length}, expected at least ${floor}`);
  const fetchedOn = hcConst(src, MCP_REL, "MCP_SERVERS_FETCHED_ON");
  const registryApi = /"registryApi":\s*"(https:[^"]+)"/.exec(src)?.[1];
  if (!registryApi) fail(`could not read MCP_SERVERS_SOURCES.registryApi from ${MCP_REL}`);
  const { rows: groups } = hcJsonArray(src, MCP_REL, "MCP_SERVER_GROUPS");
  const { rows: terms } = hcJsonArray(src, MCP_REL, "MCP_SERVER_TERMS");
  const label = new Map(groups.map((g) => [g.key, g.label]));
  const domainsOf = new Map(terms.map((t) => [t.source, t.domains]));
  const reverseDns = (d) => d.split(".").reverse().join(".");

  for (const s of rows) {
    if (!s.name || !s.slug || typeof s.description !== "string") fail(`MCP server row without name/slug/description in ${MCP_REL}`);
    if (!Array.isArray(s.matches) || s.matches.length === 0) fail(`MCP server ${s.name} has no matched term`);
    const fields = { name: s.name.replace(/[/._-]+/g, " "), title: s.title ?? "", description: s.description };
    for (const m of s.matches) {
      if (!fields[m.field]?.includes(m.text)) fail(`MCP server ${s.name}: match "${m.term}" is not in its ${m.field}`);
      if (m.context && !fields[m.context.field]?.includes(m.context.text)) fail(`MCP server ${s.name}: context word for "${m.term}" is not in its ${m.context.field}`);
    }
    if (s.publisherIsVendor) {
      const ns = s.namespace.toLowerCase();
      const ok = s.sources.some((k) => (domainsOf.get(k) ?? []).some((d) => ns === reverseDns(d) || ns.startsWith(`${reverseDns(d)}.`)));
      if (!ok || !s.publisherEvidence) fail(`MCP server ${s.name}: publisherIsVendor without a vendor-domain namespace`);
    }
  }

  const join = (a) => (a.length ? a.join("; ") : null);
  const facts = (s, key) =>
    join(s.packages.filter((p) => p.facts?.found && p.facts[key]).map((p) => `${p.identifier}: ${p.facts[key]}`));
  const items = rows.map((s) => ({
    name: s.name,
    title: s.title,
    description: s.description,
    version: s.version,
    status: s.status,
    registryPublishedOn: s.publishedOn,
    registryUpdatedOn: s.updatedOn,
    group: label.get(s.group) ?? s.group,
    dataSources: join(s.sources.map((k) => label.get(k) ?? k)),
    matchedTerms: join(s.matches.map((m) => `${m.term} (${m.field})`)),
    publisherIsVendor: s.publisherIsVendor ? "yes" : "no",
    publisherEvidence: s.publisherEvidence,
    packages: join(s.packages.map((p) => [p.registryType, p.identifier, p.version, p.transport].filter(Boolean).join(" "))),
    remotes: join(s.remotes.map((r) => `${r.type} ${r.url}`)),
    secretInputs: join([
      ...s.packages.flatMap((p) => p.secretEnvironmentVariables.map((v) => `env ${v}`)),
      ...s.remotes.flatMap((r) => r.secretHeaders.map((h) => `header ${h}`)),
      ...s.remotes.flatMap((r) => r.secretUrlVariables.map((v) => `url ${v}`)),
    ]),
    packageLatestVersion: facts(s, "latestVersion"),
    packageLastPublished: facts(s, "lastPublished"),
    packageLicense: facts(s, "license"),
    packageNotFound: join(s.packages.filter((p) => p.facts && !p.facts.found).map((p) => `${p.registryType} ${p.identifier}`)),
    repositoryUrl: s.repositoryUrl,
    websiteUrl: s.websiteUrl,
    registryRecord: s.registryEntryUrl,
    page: abs(`/health-mcp-servers#server-${s.slug}`),
  }));

  return {
    slug: "health-mcp-servers-2026",
    declared,
    columns: [
      "name", "title", "description", "version", "status", "registryPublishedOn", "registryUpdatedOn", "group",
      "dataSources", "matchedTerms", "publisherIsVendor", "publisherEvidence", "packages", "remotes", "secretInputs",
      "packageLatestVersion", "packageLastPublished", "packageLicense", "packageNotFound", "repositoryUrl",
      "websiteUrl", "registryRecord", "page",
    ],
    doc: {
      name: "Health and Fitness MCP Servers 2026",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology:
        `Every latest-version entry in the official MCP Registry (${registryApi}, read page by page on ${fetchedOn}) whose registry name, title or description matches a health or fitness data-source term on a word boundary; the terms, and the four vendor names that also need a health or fitness word in the entry, are listed in ${MCP_REL}. Name, title, description, version, status, dates, packages, remotes, repository and website are copied from the registry entry unchanged; registry descriptions are the publishers' words. Two columns are DERIVED and keep their evidence: matchedTerms (the term and the field it matched in) and publisherIsVendor, which is yes only when the registry namespace is the reverse-DNS form of a domain this site cites for that vendor's developer documentation, with the reasoning in publisherEvidence. Package version, licence and publish date come from npm and PyPI for npm and PyPI packages only; packageNotFound lists package names those registries answered 404 for. Repositories were not read and no server was run.`,
      generatedFrom: `${MCP_REL} (generated by scripts/fetch-mcp-health-servers.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: registryApi,
      sourceReadOn: fetchedOn,
      fields: {
        name: "The registry name, namespace/server",
        title: "The registry title; null where the entry has none",
        description: "The registry description, verbatim",
        version: "The latest version the registry lists",
        status: "The registry's status for that version: active, deprecated or deleted",
        registryPublishedOn: "The registry's publishedAt for that version's record, YYYY-MM-DD",
        registryUpdatedOn: "The registry's updatedAt for that version's record, YYYY-MM-DD",
        group: "The one group the server is listed under on the page",
        dataSources: "Every data source a matched term names",
        matchedTerms: "DERIVED: each matched term and the field it matched in",
        publisherIsVendor: "DERIVED: yes only when the namespace is the vendor's own domain in reverse-DNS form",
        publisherEvidence: "Why publisherIsVendor is yes; null otherwise",
        packages: "Each package as listed: registry type, identifier, pinned version, transport",
        remotes: "Each remote as listed: transport type and URL",
        secretInputs: "Names (never values) of the environment variables, headers and URL placeholders the entry marks isSecret",
        packageLatestVersion: "npm or PyPI latest version per package",
        packageLastPublished: "npm or PyPI publish date of that version per package",
        packageLicense: "The licence the npm or PyPI metadata states, per package",
        packageNotFound: "Packages npm or PyPI answered 404 for",
        repositoryUrl: "The repository URL as the entry lists it (not read)",
        websiteUrl: "The website URL as the entry lists it",
        registryRecord: "The registry API record the row was read from",
        page: "This site's row for the server",
      },
      items,
    },
  };
}

/**
 * Bluetooth GATT characteristics for fitness and health devices —
 * src/data/bluetoothGatt.ts (generated by scripts/fetch-bluetooth-gatt.mjs from
 * the Bluetooth SIG's public repository).
 *
 * One row per field of each in-scope characteristic's gss structure, with a
 * struct's own fields as rows under it ("3.1"), plus one row for each in-scope
 * characteristic the repository has no structure for. Every SIG file carries a
 * notice that it is proprietary to Bluetooth SIG and that furnishing it grants
 * no licence, so this dataset carries the structural facts — identifiers,
 * names, types, sizes — and only the short lines the derived columns were read
 * from (presentIf, unitEvidence), not the SIG's descriptions; the pages quote
 * those with attribution. The derived columns keep their evidence: a flag bit
 * without its "Present if" line, or a unit without the line it was read from,
 * fails the build.
 */
const BT_REL = "src/data/bluetoothGatt.ts";
const BT_MIN_CHARACTERISTICS = 97;
const BT_MIN_WITH_STRUCTURE = 90;

function buildBluetoothGattDataset() {
  const src = read(BT_REL);
  const { rows, slice } = hcJsonArray(src, BT_REL, "BT_CHARACTERISTICS");
  const declared = countOf(slice, /^ {4}"id":\s*"/gm);
  if (rows.length !== declared) fail(`Bluetooth GATT parse yielded ${rows.length} characteristics but ${BT_REL} declares ${declared}`);
  if (rows.length < BT_MIN_CHARACTERISTICS) fail(`Bluetooth GATT characteristics: ${rows.length}, expected at least ${BT_MIN_CHARACTERISTICS}`);
  const withStructure = rows.filter((c) => c.gss).length;
  if (withStructure < BT_MIN_WITH_STRUCTURE) fail(`Bluetooth GATT characteristics with a structure: ${withStructure}, expected at least ${BT_MIN_WITH_STRUCTURE}`);
  const fetchedOn = hcConst(src, BT_REL, "BT_GATT_FETCHED_ON");
  const terms = hcConst(src, BT_REL, "BT_GATT_TERMS");
  const repository = /"repository":\s*"(https:[^"]+)"/.exec(src)?.[1];
  const commit = /"commit":\s*"([0-9a-f]{40})"/.exec(src)?.[1];
  const commitDate = /"commitDate":\s*"(\d{4}-\d{2}-\d{2})"/.exec(src)?.[1];
  if (!repository || !commit || !commitDate) fail(`could not read BT_GATT_SOURCE from ${BT_REL}`);
  const fileUrl = (path) => `${repository}/src/${commit}/${path}`;

  const norm = (s) => String(s).replace(/\s+/g, " ").trim();
  const checkEvidence = (where, f, description) => {
    for (const u of f.units) {
      if (!u.evidence.includes(u.id) || !norm(description).includes(norm(u.evidence))) fail(`${where}: unit ${u.id} without the line it was read from`);
    }
    if (f.presence && !String(description).split("\n").map((l) => l.trim()).includes(f.presence.evidence)) {
      fail(`${where}: flag condition without its "Present if" line`);
    }
  };
  /** The struct a structure field's own description points to (same rule as src/data/btPages.ts structOf). */
  const structOf = (c, f) => {
    const all = [];
    const walk = (defs) => defs.forEach((d) => (all.push(d), walk(d.subfields)));
    walk(c.gss.definitions);
    for (const m of String(f.description ?? "").matchAll(/\\autoref\{sec:([^}]+)\}/g)) {
      const [charId, part, key] = m[1].split("/");
      if (charId !== c.id || part !== "field" || !key) continue;
      const d = all.find((x) => x.key === key);
      if (d?.kind === "struct" && d.layout) return d;
    }
    return null;
  };

  const items = [];
  for (const c of rows) {
    const base = {
      characteristicUuid: c.uuid,
      characteristicName: c.name,
      characteristicId: c.id,
      sigService: c.services.length ? c.services.map((s) => `${s.name} (${s.uuid})`).join("; ") : null,
      structurePublished: c.gss ? "yes" : "no",
    };
    const pageOf = (anchor) => abs(c.hasPage ? `/bluetooth-fitness/${c.slug}${anchor ? `#${anchor}` : ""}` : `/bluetooth-fitness#char-${c.slug}`);
    if (!c.gss) {
      items.push({
        ...base, order: null, field: null, parentField: null, type: null, size: null, sizeUnit: null, offset: null,
        offsetVariesWith: null, presentIf: null, flagsField: null, flagBit: null, flagValue: null, units: null,
        unitEvidence: null, gssFile: null, page: pageOf(null),
      });
      continue;
    }
    const row = (f, order, parentField, sizeUnit) => ({
      ...base,
      order,
      field: f.name,
      parentField,
      type: f.type,
      size: f.size,
      sizeUnit,
      offset: f.offset,
      offsetVariesWith: f.offsetVariesWith.length ? f.offsetVariesWith.join("; ") : null,
      presentIf: f.presenceText,
      flagsField: f.presence?.field ?? null,
      flagBit: f.presence?.bit ?? null,
      flagValue: f.presence?.value ?? null,
      units: f.units.length ? f.units.map((u) => u.id).join("; ") : null,
      unitEvidence: f.units.length ? f.units.map((u) => u.evidence).join(" | ") : null,
      gssFile: fileUrl(c.gss.file),
      page: pageOf(f.anchor),
    });
    c.gss.structure.forEach((f, i) => {
      checkEvidence(`${c.id} ${f.name}`, f, f.description);
      items.push(row(f, String(i + 1), null, "octets"));
      const struct = structOf(c, f);
      struct?.layout.forEach((s, j) => {
        checkEvidence(`${c.id} ${struct.name} › ${s.name}`, s, struct.rows[j].description ?? "");
        items.push(row(s, `${i + 1}.${j + 1}`, f.name, struct.sizeInBits ? "bits" : "octets"));
      });
    });
  }

  // A line break inside a cell would split a CSV row for every line-counting
  // reader (qa's DATASET-CSV-ROWS among them); refuse rather than rewrite the SIG's value.
  for (const it of items) {
    for (const [k, v] of Object.entries(it)) {
      if (typeof v === "string" && /[\r\n]/.test(v)) fail(`${it.characteristicId} ${it.field ?? ""}: column ${k} holds a line break`);
    }
  }
  const fieldRows = items.filter((i) => i.field && !i.parentField).length;
  return {
    slug: "bluetooth-fitness-gatt-2026",
    declared: items.length,
    columns: [
      "characteristicUuid", "characteristicName", "characteristicId", "sigService", "structurePublished", "order", "field",
      "parentField", "type", "size", "sizeUnit", "offset", "offsetVariesWith", "presentIf", "flagsField", "flagBit",
      "flagValue", "units", "unitEvidence", "gssFile", "page",
    ],
    doc: {
      name: "Bluetooth Fitness GATT Characteristics 2026",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      licenseNote:
        "CC BY 4.0 covers this compilation and its derived columns (offset, offsetVariesWith, flagsField, flagBit, flagValue, page). The UUIDs, identifiers, names, types and sizes are the Bluetooth SIG's, restated as facts from its public repository, and presentIf and unitEvidence quote the SIG's lines they were read from; the SIG's files carry the notice in sourceTerms, and this dataset does not relicense them. The SIG's descriptions are not included.",
      sourceTerms: terms,
      methodology: `Read on ${fetchedOn} from the Bluetooth SIG's public repository (${repository}), branch main at commit ${commit} (committed ${commitDate}), as one archive of that commit: service and characteristic UUIDs from assigned_numbers/uuids, unit names from units.yaml, service ties from the permitted-characteristics files, and each characteristic's structure from its GATT Specification Supplement file in gss/. The ${rows.length} characteristics are an allow-list chosen for fitness and health devices, the SIG's User Data list and the characteristics those structures refer to (see scripts/fetch-bluetooth-gatt.mjs). One row per structure field, a struct's fields as rows under it, and one row per characteristic with no structure in the repository. Derived columns keep their evidence: flagBit and flagValue are parsed only from a "Present if bit N of … field is set to V" line, which is published in presentIf; units are the org.bluetooth.unit ids in the field's text, with the line in unitEvidence; an offset is set only where every earlier size is a plain number, else null with the varying fields in offsetVariesWith. sigService is set only where a permitted-characteristics file names the characteristic; no other file in the repository ties characteristics to services.`,
      generatedFrom: `${BT_REL} (generated by scripts/fetch-bluetooth-gatt.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: repository,
      sourceReadOn: fetchedOn,
      fields: {
        characteristicUuid: "The 16-bit UUID as characteristic_uuids.yaml writes it",
        characteristicName: "The characteristic's name in characteristic_uuids.yaml",
        characteristicId: "The characteristic's identifier, e.g. org.bluetooth.characteristic.heart_rate_measurement",
        sigService: "The service a permitted-characteristics file lists it under; null where no file does",
        structurePublished: "yes when the repository has a gss file for the characteristic",
        order: "Position in the structure; \"3.1\" is the first field of the struct at position 3; null where no structure is published",
        field: "The field name, verbatim",
        parentField: "For a struct's field, the structure field it belongs to",
        type: "The gss type (or a struct row's data_type), verbatim",
        size: "The size as published: \"1\", \"0 or 2\", \"variable\", \"0–18\"…",
        sizeUnit: "octets, or bits where the struct is marked size_in_bits",
        offset: "DERIVED: the sum of the earlier sizes, only where every one is a plain number; relative to the struct for a struct's field",
        offsetVariesWith: "The earlier fields whose size is not a plain number, when offset is null",
        presentIf: "The field's \"Present if …\" line(s), verbatim; null where it has none",
        flagsField: "DERIVED: the flags field presentIf names, when it parses as one flag bit",
        flagBit: "DERIVED: the bit presentIf names",
        flagValue: "DERIVED: the value (0 or 1) presentIf requires",
        units: "DERIVED: the org.bluetooth.unit ids in the field's text",
        unitEvidence: "The line each unit id was read from, verbatim",
        gssFile: "The SIG's gss file at the commit read",
        page: "This site's row for the field (or the hub row where the characteristic has no page)",
      },
      stats: {
        characteristics: rows.length,
        withStructure,
        withoutStructure: rows.length - withStructure,
        structureFieldRows: fieldRows,
        structFieldRows: items.filter((i) => i.parentField).length,
        rowsWithFlagCondition: items.filter((i) => i.flagBit !== null).length,
        rowsWithUnits: items.filter((i) => i.units).length,
      },
      items,
    },
  };
}

/**
 * The API access-structure dataset.
 *
 * This one was hand-published before the generator existed, which made it the
 * only dataset that could drift from the module it describes: every other file
 * in public/datasets is rebuilt from source, but this one sat frozen while
 * src/data/costModel.ts moved underneath it. Nothing would have reported the
 * divergence. Generating it closes that gap.
 *
 * The output shape, slug and column order are preserved exactly, because the
 * file is already published under a CC-BY licence and cited by URL — a
 * citation to fitness-apis-2026 must keep resolving to the same columns.
 */
function buildApisDataset() {
  const rel = "src/data/costModel.ts";
  const src = read(rel);
  const declared = countOf(src, /^\s{2}\{\s*$/gm);
  const objs = objectsIn(arrayLiteral(src, "COST_ITEMS"));

  const items = objs.map((o) => {
    const id = strProp(o, "id", { where: `${rel} COST_ITEMS` });
    return {
      id,
      label: strProp(o, "label", { where: `${rel} ${id}` }),
      category: strProp(o, "category", { where: `${rel} ${id}` }),
      devCost: strProp(o, "devCost", { where: `${rel} ${id}` }),
      // Nullable by design: the provenance rule says an unsourced field is
      // null, never guessed. strProp with allowNull preserves that.
      userSideCost: strProp(o, "userSideCost", { where: `${rel} ${id}`, required: false }),
      approvalGate: strProp(o, "approvalGate", { where: `${rel} ${id}`, required: false }),
      source: abs(strProp(o, "sourceHref", { where: `${rel} ${id}` })),
    };
  });

  if (items.length !== declared) {
    fail(`costModel parse yielded ${items.length} items but ${rel} declares ${declared}`);
  }

  const byDevCost = {};
  const byCategory = {};
  for (const it of items) {
    byDevCost[it.devCost] = (byDevCost[it.devCost] ?? 0) + 1;
    byCategory[it.category] = (byCategory[it.category] ?? 0) + 1;
  }

  const withApprovalGate = items.filter((i) => i.approvalGate).length;
  const withUserSideCost = items.filter((i) => i.userSideCost).length;
  const share = (n) => Math.round((n / items.length) * 100);

  // refreshTokenRotators was hand-curated when this dataset was hand-built,
  // and is the one stat not derivable from COST_ITEMS. Rather than freeze it
  // as a constant — which is how it would quietly go wrong — it is read from
  // the sentence that already publishes the claim in the cookbook. If that
  // wording changes the parse fails loudly, which is the point: the dataset
  // should never state something the site no longer says.
  const cookbookSrc = read("src/data/cookbook.entries.ts");
  const rotatorMatch = /Providers that rotate refresh tokens \(([^)]+)\)/.exec(cookbookSrc);
  if (!rotatorMatch) {
    fail(
      "could not find the 'Providers that rotate refresh tokens (...)' sentence in " +
        "src/data/cookbook.entries.ts — refreshTokenRotators is derived from it and must not be guessed",
    );
  }
  const refreshTokenRotators = rotatorMatch[1].split(",").map((x) => x.trim()).filter(Boolean);
  if (refreshTokenRotators.length === 0) fail("parsed an empty refreshTokenRotators list");

  return {
    slug: "fitness-apis-2026",
    declared,
    columns: ["id", "label", "category", "devCost", "userSideCost", "approvalGate", "source"],
    doc: {
      name: "State of Fitness APIs 2026",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology: "Every field verified against vendor primary sources (developer docs, public repos, registries) by aifitnessapi.com during 2026 and published with per-item provenance on the linked pages. Fields that could not be verified are null \u2014 never guessed. No dollar figures by design: prices are volatile; structures are stable.",
      generatedFrom: `${rel} (generated by scripts/build-datasets.mjs)`,
      fields: {
        "devCost": "How the vendor bills developers: free | free-tier-then-paid | usage-based | contact-sales",
        "userSideCost": "What each end user must own or pay for before data flows (null = none documented)",
        "approvalGate": "Review/approval gating launch (null = none documented)",
        "sourceHref": "aifitnessapi.com page carrying the verified claims"
},
      stats: {
        totalItems: items.length,
        byDevCost,
        byCategory,
        withApprovalGate,
        withUserSideCost,
        contactSalesShare: share(byDevCost["contact-sales"] ?? 0),
        freeShare: share(byDevCost.free ?? 0),
        gatedShare: share(withApprovalGate),
        refreshTokenRotators,
      },
      items,
    },
  };
}

/**
 * Workout types across four platforms — src/data/workoutTypes.ts (generated
 * by scripts/fetch-workout-types.mjs from Apple's HealthKit docs JSON, Google's
 * Health Connect, Wear OS and Google Health API references, and the androidx
 * source those references link). One row per constant per platform. The
 * counts are the generator's own exact expectations (read 2026-10-18); a row
 * whose crosswalk key is not its name normalised by the stated rule, or whose
 * sameNameOn disagrees with the other platforms' keys, fails the build — the
 * crosswalk is name identity and nothing else.
 */
const WT_REL = "src/data/workoutTypes.ts";
const WT_EXPECTED = { healthkit: 84, "health-connect": 61, "wear-os": 85, "google-health-api": 182 };

function buildWorkoutTypesDataset() {
  const src = read(WT_REL);
  const fetchedOn = hcConst(src, WT_REL, "WT_FETCHED_ON");
  const normalisation = hcConst(src, WT_REL, "WT_NORMALISATION");
  const { rows: platforms } = hcJsonArray(src, WT_REL, "WT_PLATFORMS");
  const { rows: sources } = hcJsonArray(src, WT_REL, "WT_SOURCES");
  const lists = {
    healthkit: hcJsonArray(src, WT_REL, "WT_HEALTHKIT").rows,
    "health-connect": hcJsonArray(src, WT_REL, "WT_HEALTH_CONNECT").rows,
    "wear-os": hcJsonArray(src, WT_REL, "WT_WEAR_OS").rows,
    "google-health-api": hcJsonArray(src, WT_REL, "WT_GOOGLE_HEALTH_API").rows,
  };
  const nameOf = { healthkit: (r) => r.case, "health-connect": (r) => r.name, "wear-os": (r) => r.name, "google-health-api": (r) => r.value };
  const keyOf = (n) => n.replace(/^EXERCISE_TYPE_/, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  for (const [p, n] of Object.entries(WT_EXPECTED)) {
    if (lists[p].length !== n) fail(`workout types: ${p} has ${lists[p].length} constants in ${WT_REL}, expected ${n}`);
  }
  const owners = new Map();
  for (const [p, rows] of Object.entries(lists)) for (const r of rows) (owners.get(r.key) ?? owners.set(r.key, []).get(r.key)).push(`${p}:${nameOf[p](r)}`);
  const page = (p, name) => abs(`/workout-types/${p}#t-${name.toLowerCase()}`);
  const items = [];
  for (const [p, rows] of Object.entries(lists)) {
    const plat = platforms.find((x) => x.slug === p);
    if (!plat) fail(`workout types: no platform ${p} in WT_PLATFORMS`);
    for (const r of rows) {
      const name = nameOf[p](r);
      if (r.key !== keyOf(name)) fail(`workout types: ${p} ${name} carries the key ${r.key}, not ${keyOf(name)}`);
      const expected = owners.get(r.key).filter((x) => !x.startsWith(`${p}:`)).sort().join("; ");
      const got = r.counterparts.map((c) => `${c.platform}:${c.name}`).sort().join("; ");
      if (expected !== got) fail(`workout types: ${p} ${name} lists counterparts [${got}] but the keys give [${expected}]`);
      const hc = p === "health-connect" ? r : null;
      items.push({
        platform: p,
        enumeration: plat.enumeration,
        constant: name,
        qualified: r.qualified ?? name,
        value: p === "health-connect" ? r.value : p === "wear-os" ? r.id : null,
        description: p === "healthkit" ? r.abstract : r.description,
        discussion: p === "healthkit" && r.discussion.length ? r.discussion.join(" ") : null,
        group: p === "healthkit" ? r.group : null,
        iosIntroduced: p === "healthkit" ? (r.platforms.find((x) => x.name === "iOS")?.introducedAt ?? null) : null,
        deprecated: r.deprecated === undefined ? null : r.deprecated ? "yes" : "no",
        platformApiConstant: hc?.platform?.name ?? null,
        platformApiValue: hc?.platform?.value ?? null,
        platformApiLevel: hc?.platform?.apiLevel ?? null,
        platformApiDeprecatedIn: hc?.platform?.deprecatedIn ?? null,
        segmentRule: hc ? hc.segments.rule : null,
        segments: hc && hc.segments.segments.length ? hc.segments.segments.join("; ") : null,
        crosswalkKey: r.key,
        sameNameOn: got || null,
        source: r.docUrl ?? (p === "google-health-api" ? sources.find((x) => x.id === "ghapiModule")?.url ?? null : null),
        page: page(p, name),
      });
    }
  }
  const declared = Object.values(WT_EXPECTED).reduce((a, b) => a + b, 0);
  if (items.length !== declared) fail(`workout types parse yielded ${items.length} rows, expected ${declared}`);

  return {
    slug: "workout-types-crosswalk-2026",
    declared,
    columns: [
      "platform", "enumeration", "constant", "qualified", "value", "description", "discussion", "group", "iosIntroduced", "deprecated",
      "platformApiConstant", "platformApiValue", "platformApiLevel", "platformApiDeprecatedIn", "segmentRule", "segments",
      "crosswalkKey", "sameNameOn", "source", "page",
    ],
    doc: {
      name: "Workout Types Crosswalk 2026 (HealthKit, Health Connect, Wear OS, Google Health API)",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology: `Every workout or exercise type constant on four platforms, read up to ${fetchedOn}: Apple's HKWorkoutActivityType cases (names, abstracts, groups and availability from Apple's documentation JSON, discussions from each case's own page), Health Connect's ExerciseSessionRecord.EXERCISE_TYPE_* constants (values from Google's Jetpack reference; the platform API's ExerciseSessionType constant, value and API level each converts to, from IntDefMappings.kt in the androidx source and Google's platform reference; the segment types each accepts, from the table behind ExerciseSegment.isSegmentTypeCompatibleWithSessionType in ExerciseSegment.kt), Wear OS Health Services' ExerciseType constants (names and descriptions from Google's reference, ids from the androidx ExerciseType.kt it links) and the Google Health API's exerciseType enum (the v4 discovery document). Names, values and descriptions are copied exactly. HealthKit values are null because Apple prints none; Google Health API values are null because the enum value is the string itself. One column is DERIVED: crosswalkKey. ${normalisation} sameNameOn lists the constants of the other platforms with the same key. No Apple or Google page read for this dataset maps one list onto another, so nothing is joined by meaning.`,
      generatedFrom: `${WT_REL} (generated by scripts/fetch-workout-types.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: sources.filter((x) => x.role !== "search").map((x) => x.page),
      sourceReadOn: fetchedOn,
      fields: {
        platform: "healthkit, health-connect, wear-os or google-health-api",
        enumeration: "The platform's enumeration",
        constant: "The constant exactly as the source spells it",
        qualified: "How code writes it",
        value: "Health Connect: the Jetpack value. Wear OS: the id ExerciseType.kt passes. Null for HealthKit (Apple prints none) and the Google Health API (string enum)",
        description: "HealthKit: Apple's abstract. Others: the source's description; null where it gives none",
        discussion: "HealthKit: Apple's discussion paragraphs, verbatim; null where Apple gives none",
        group: "HealthKit: Apple's topic group",
        iosIntroduced: "HealthKit: the iOS version Apple lists",
        deprecated: "yes when the source marks the constant deprecated; null where the source has no such field",
        platformApiConstant: "Health Connect: the platform ExerciseSessionType constant the Jetpack library converts to",
        platformApiValue: "Health Connect: that constant's value on the platform reference",
        platformApiLevel: "Health Connect: the API level the platform reference gives it",
        platformApiDeprecatedIn: "Health Connect: the API level the platform reference deprecates it in",
        segmentRule: "Health Connect: any, listed or universal-only (see the hub's segment section)",
        segments: "Health Connect: the segment types the library's table names for the session type, beyond the universal ones",
        crosswalkKey: "DERIVED: the name with a leading EXERCISE_TYPE_ removed, lowercased, characters outside a-z0-9 removed",
        sameNameOn: "Constants of other platforms with the same crosswalkKey; null when none",
        source: "The source page the constant was read from",
        page: "This site's row for the constant",
      },
      stats: {
        totalItems: items.length,
        byPlatform: Object.fromEntries(Object.entries(lists).map(([p, rows]) => [p, rows.length])),
        withCounterpart: items.filter((i) => i.sameNameOn).length,
        withoutCounterpart: items.filter((i) => !i.sameNameOn).length,
      },
      items,
    },
  };
}

/* ─────────────────────────── dataset cards + CITATION.cff ─────────────────
 *
 * ops/MORE-30-2026-11-05.md item 17. Every dataset gets a card next to its
 * files (public/datasets/<slug>.md): what a row is, every column with the
 * dataset's own description and the JSON types its values take, where the
 * data was read from, the license, how and when it is regenerated, and how to
 * cite it. The repository root gets CITATION.cff, listing every dataset. Both
 * are written from the same doc objects as the JSON and CSV, in the same run,
 * so a card cannot describe a column the file does not have; and both follow
 * the generator's rules: no generation date, byte-identical on a re-run.
 *
 * Update cadence is read, not stated: the module and fetch script come from
 * the dataset's own generatedFrom, and the schedule from the workflow files
 * that run that script (a commented-out cron is reported as paused).
 */

const LICENSE_URL = "https://creativecommons.org/licenses/by/4.0/";
const REPO_URL = "https://github.com/nikitastarovzz/aifitnessapi";
const WORKFLOW_DIR = path.join(ROOT, ".github", "workflows");

function workflowsRunning(script) {
  if (!fs.existsSync(WORKFLOW_DIR)) return [];
  return fs
    .readdirSync(WORKFLOW_DIR)
    .filter((f) => /\.ya?ml$/.test(f))
    .sort()
    .flatMap((f) => {
      const src = fs.readFileSync(path.join(WORKFLOW_DIR, f), "utf8");
      if (!src.includes(script)) return [];
      const crons = [...src.matchAll(/^[ \t]*-[ \t]*cron:[ \t]*["']([^"']+)["']/gm)].map((m) => m[1]);
      return [{ file: `.github/workflows/${f}`, crons }];
    });
}

function cadenceLines(doc) {
  const module = /^(src\/data\/[\w.]+\.ts)/.exec(doc.generatedFrom)?.[1];
  if (!module) fail(`${doc.name}: generatedFrom does not start with a src/data module: ${doc.generatedFrom}`);
  const fetchScript = /generated by (scripts\/[\w-]+\.mjs), then/.exec(doc.generatedFrom)?.[1] ?? null;
  const out = [];
  if (!fetchScript) {
    out.push(
      `- \`${module}\` is maintained by hand alongside the pages it feeds; this dataset is regenerated from it with \`npm run datasets\` in the change that edits it, so it moves when the site's pages move.`,
    );
  } else {
    out.push(
      `- \`${module}\` is generated by \`${fetchScript}\` from the sources above${doc.sourceReadOn ? `, last read ${doc.sourceReadOn}` : ""}.`,
    );
    const wfs = workflowsRunning(fetchScript);
    if (wfs.length === 0) out.push("- No workflow runs that script: it is run by hand when the sources are re-read.");
    for (const wf of wfs) {
      out.push(
        wf.crons.length
          ? `- \`${wf.file}\` runs it on the schedule ${wf.crons.map((c) => `\`${c}\``).join(", ")} (cron, UTC).`
          : `- \`${wf.file}\` runs it on manual dispatch; its schedule is commented out (paused), so the dataset is refreshed only when someone runs it.`,
      );
    }
  }
  out.push(
    "- The files are rebuilt by `npm run datasets` (scripts/build-datasets.mjs); a run with no source change writes byte-identical files. The edition stays 2026.1, and a new edition ships under a new file name rather than overwriting this one.",
  );
  return out;
}

const jsonType = (v) => (v === null || v === undefined ? "null" : Array.isArray(v) ? "array" : typeof v === "number" ? (Number.isInteger(v) ? "integer" : "number") : typeof v);
const mdCell = (s) => String(s).replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");
const bibEscape = (s) => s.replace(/([&%$#_{}])/g, "\\$1");

function citeAs(doc, slug) {
  return `AIFitnessAPI, "${doc.name}," version ${doc.version}, aifitnessapi.com, ${abs(`/datasets/${slug}.json`)}`;
}

function bibtex(doc, slug) {
  return [
    `@misc{aifitnessapi-${slug},`,
    `  author = {{AIFitnessAPI}},`,
    `  title = {${bibEscape(doc.name)}},`,
    `  version = {${doc.version}},`,
    `  year = {${doc.version.slice(0, 4)}},`,
    `  publisher = {aifitnessapi.com},`,
    `  url = {${abs(`/datasets/${slug}.json`)}},`,
    `  note = {${bibEscape(`Dataset, ${doc.license}`)}}`,
    `}`,
  ].join("\n");
}

function datasetCard(ds) {
  const { slug, doc, columns } = ds;
  const sources = Array.isArray(doc.isBasedOn) ? doc.isBasedOn : doc.isBasedOn ? [doc.isBasedOn] : [];
  const lines = [
    `# ${doc.name}`,
    "",
    `<!-- Generated by scripts/build-datasets.mjs with ${slug}.json and ${slug}.csv. Do not edit by hand: the next \`npm run datasets\` rewrites it. -->`,
    "",
    "| | |",
    "|---|---|",
    `| Version | ${doc.version} |`,
    `| Rows | ${doc.items.length} |`,
    `| Columns | ${columns.length} |`,
    `| Publisher | ${mdCell(doc.publisher)} |`,
    `| License | [${doc.license}](${LICENSE_URL}) |`,
    `| Files | [${slug}.json](${abs(`/datasets/${slug}.json`)}), [${slug}.csv](${abs(`/datasets/${slug}.csv`)}) |`,
    `| Generated from | \`${mdCell(doc.generatedFrom)}\` |`,
    `| Sources read on | ${doc.sourceReadOn ?? "not applicable: built from this site's own pages, each row linking the page that carries its sourced claim"} |`,
    "",
    "## License",
    "",
    `${doc.license} (${LICENSE_URL}): reuse and redistribute, including commercially, with attribution to aifitnessapi.com.`,
    ...(doc.licenseNote ? ["", `What the license covers: ${doc.licenseNote}`] : []),
    ...(doc.sourceTerms ? ["", "The source's own notice, verbatim:", "", ...String(doc.sourceTerms).split("\n").map((l) => `> ${l}`)] : []),
    "",
    "## Source and method",
    "",
    ...(sources.length ? [...sources.map((s) => `- ${s}`), ""] : []),
    doc.methodology,
    "",
    "## Fields",
    "",
    "| Field | Description | JSON types | Null in |",
    "|---|---|---|---|",
    ...columns.map((c) => {
      const types = [...new Set(doc.items.map((it) => jsonType(it[c])))].sort().join(", ");
      const nulls = doc.items.filter((it) => it[c] === null || it[c] === undefined).length;
      const desc = doc.fields?.[c] ?? "Not described in the dataset's fields dictionary.";
      return `| \`${c}\` | ${mdCell(desc)} | ${types} | ${nulls} of ${doc.items.length} rows |`;
    }),
    "",
    "A null means the source does not state the value or it could not be verified. It never means zero, and it is never a guess. In the CSV a null is an empty unquoted field.",
    "",
    "## Update cadence",
    "",
    ...cadenceLines(doc),
    "",
    "## Cite as",
    "",
    citeAs(doc, slug),
    "",
    "```bibtex",
    bibtex(doc, slug),
    "```",
    "",
    `Every dataset this site publishes: ${abs("/datasets")}`,
    "",
  ];
  return lines.join("\n");
}

const yamlStr = (s) => JSON.stringify(String(s));

function citationCff(all) {
  const versions = [...new Set(all.map((d) => d.doc.version))].sort();
  const lines = [
    "# Generated by scripts/build-datasets.mjs from the published datasets in public/datasets.",
    "# Do not edit by hand: the next `npm run datasets` rewrites it.",
    "cff-version: 1.2.0",
    'message: "If you use these datasets, please cite them as below. They are licensed CC BY 4.0, and attribution to aifitnessapi.com is the only condition. This citation covers the datasets in public/datasets, not the site\'s source code."',
    "type: dataset",
    'title: "AIFitnessAPI Open Datasets"',
    `version: ${yamlStr(versions.at(-1))}`,
    "license: CC-BY-4.0",
    `url: ${yamlStr(abs("/datasets"))}`,
    `repository-code: ${yamlStr(REPO_URL)}`,
    "authors:",
    '  - name: "AIFitnessAPI"',
    `    website: ${yamlStr(SITE_URL)}`,
    `abstract: ${yamlStr(`${all.length} open datasets about fitness and health APIs, each in JSON and CSV, built from the data modules that render aifitnessapi.com: ${all.map((d) => d.doc.name).join("; ")}.`)}`,
    "keywords:",
    '  - "fitness API"',
    '  - "health data"',
    '  - "HealthKit"',
    '  - "Health Connect"',
    '  - "wearables"',
    '  - "open data"',
    "references:",
    ...all.flatMap(({ slug, doc }) => [
      "  - type: dataset",
      `    title: ${yamlStr(doc.name)}`,
      `    version: ${yamlStr(doc.version)}`,
      "    authors:",
      '      - name: "AIFitnessAPI"',
      "    license: CC-BY-4.0",
      `    url: ${yamlStr(abs(`/datasets/${slug}.json`))}`,
      `    notes: ${yamlStr(`${doc.items.length} rows; card at ${abs(`/datasets/${slug}.md`)}`)}`,
    ]),
    "",
  ];
  return lines.join("\n");
}

/** Write only when the bytes differ, as writeDataset does. */
function writeIfChanged(file, text, label) {
  const before = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  if (before !== text) fs.writeFileSync(file, text);
  console.log(`${label}${before === text ? " (unchanged)" : ""}`);
}

/**
 * Exercise form rules — src/data/formRules.ts (generated by
 * scripts/fetch-form-rules.mjs from the code of licensed open-source exercise
 * trackers). One row per threshold. The floor is the generator's own
 * (16 rows, 5 of them null, read 2026-11-14, after the thphuc05 repository
 * answered 404 and its 11 rows were dropped); a value without its quoted
 * line, or a null without its reason, fails here as well as there.
 */
const FR_REL = "src/data/formRules.ts";
const FR_EXPECTED = 16;

function buildFormRulesDataset() {
  const src = read(FR_REL);
  const { rows } = hcJsonArray(src, FR_REL, "FORM_RULES");
  const { rows: sources } = hcJsonArray(src, FR_REL, "FORM_RULE_SOURCES");
  const fetchedOn = hcConst(src, FR_REL, "FORM_RULES_FETCHED_ON");
  if (rows.length !== FR_EXPECTED) fail(`form rules: ${rows.length} rows, expected ${FR_EXPECTED}`);
  const items = rows.map((r) => {
    const s = sources.find((x) => x.id === r.sourceId) ?? null;
    if (r.sourceId && !s) fail(`form rules: ${r.id} names unknown source ${r.sourceId}`);
    if (r.value !== null && !(r.quote && r.usage && r.measureQuote && r.source)) fail(`form rules: ${r.id} has a value without its evidence`);
    if (r.value === null && !r.nullReason) fail(`form rules: ${r.id} is null without a reason`);
    return {
      id: r.id,
      exercise: r.exercise,
      exerciseName: r.exerciseName,
      purpose: r.purpose,
      role: r.role,
      measure: r.measure,
      joint: r.joint,
      points: r.points ? r.points.join("; ") : null,
      keypointIndices: r.keypointIndices ? r.keypointIndices.join("; ") : null,
      comparison: r.comparison,
      value: r.value,
      value2: r.value2,
      unit: r.unit,
      meaning: r.meaning,
      sourceProject: s ? s.name : null,
      sourceRepo: s ? s.repoUrl : null,
      license: s ? s.license : null,
      source: r.source,
      quote: r.quote,
      usage: r.usage,
      measureQuote: r.measureQuote,
      reasonQuote: r.reasonQuote,
      nullReason: r.nullReason,
      page: abs(`/tools/exercise-form-rules#rule-${r.id}`),
    };
  });

  return {
    slug: "exercise-form-rules-2026",
    declared: FR_EXPECTED,
    columns: [
      "id", "exercise", "exerciseName", "purpose", "role", "measure", "joint", "points", "keypointIndices", "comparison",
      "value", "value2", "unit", "meaning", "sourceProject", "sourceRepo", "license", "source", "quote", "usage",
      "measureQuote", "reasonQuote", "nullReason", "page",
    ],
    doc: {
      name: "Exercise Form Rules 2026 (joint-angle thresholds from open-source trackers)",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology: `The joint-angle and ratio thresholds that ${sources.length} licensed open-source exercise trackers (${sources.map((s) => `${s.name}, ${s.license}`).join("; ")}) use to count reps and check form, read from their code on ${fetchedOn}. Every value was captured by the generator from the verbatim line in "quote", after that line was found in the fetched file; "usage" is the line that applies it and "measureQuote" the line that computes what it is compared with, both checked the same way. Values are null where no source read states a number, with the reason in nullReason. These are the projects' own choices for their own camera setups and models, measured as 2D angles in the image; they are not biomechanical standards, coaching or medical advice. The sources' own code is under their licenses; this dataset quotes single lines of it as evidence.`,
      generatedFrom: `${FR_REL} (generated by scripts/fetch-form-rules.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: sources.map((s) => s.repoUrl),
      sourceReadOn: fetchedOn,
      fields: {
        id: "Stable row id",
        exercise: "Exercise slug",
        exerciseName: "Exercise name",
        purpose: "rep-count (a phase boundary), form-check (an error rule) or hold (an isometric rule)",
        role: "top, bottom, depth, range, minimum, maximum, lockout, frames, or top-and-bottom for a null rep-count row",
        measure: "joint-angle, segment-angle, range-of-motion, ratio or frames",
        joint: "The joint or quantity measured",
        points: "The points as the source names them, vertex in the middle for a three-point angle",
        keypointIndices: "COCO 17 indices where the source names indices; resolved to names through this site's keypoint dataset",
        comparison: "How the source compares the measured value with the threshold (>, <, >=, <=, within)",
        value: "The threshold, captured from quote; null where no source states one",
        value2: "Upper bound of a within range",
        unit: "degrees, ratio or frames",
        meaning: "What crossing the value does in the source (this site's wording; usage is the evidence)",
        sourceProject: "The project the value was read from",
        sourceRepo: "Its repository",
        license: "Its license, as its LICENSE file states",
        source: "The file and line on GitHub",
        quote: "The verbatim line the value was captured from",
        usage: "The verbatim line that applies the value",
        measureQuote: "The verbatim line that computes the measured quantity",
        reasonQuote: "For a null row: the verbatim line that shows why the source states no number",
        nullReason: "Why the value is null",
        page: "This site's row",
      },
      stats: {
        totalItems: items.length,
        withValue: items.filter((i) => i.value !== null).length,
        null: items.filter((i) => i.value === null).length,
        exercises: [...new Set(items.map((i) => i.exercise))].length,
      },
      items,
    },
  };
}

/**
 * Wrapper-library data types — src/data/healthLibrarySupport.ts (generated by
 * scripts/fetch-health-library-support.mjs from each mobile wrapper library's
 * source at a pinned commit). One row per identifier a library's read files
 * name: match "exact" when it is an identifier in this site's HealthKit or
 * Health Connect list, "unmatched" otherwise. The floor is the generator's
 * own (924 exact rows across 11 libraries, read 2026-11-19); a row without its
 * source line, or a library whose rows disagree with its counts, fails here.
 */
const HLS_REL = "src/data/healthLibrarySupport.ts";
const HLS_MIN_EXACT = 924;
const HLS_LIBRARIES = 11;

function buildHealthLibrarySupportDataset() {
  const src = read(HLS_REL);
  const { rows: libs } = hcJsonArray(src, HLS_REL, "HEALTH_LIBRARY_SUPPORT");
  const { rows: excluded } = hcJsonArray(src, HLS_REL, "HEALTH_LIBRARY_SUPPORT_EXCLUDED");
  const fetchedOn = hcConst(src, HLS_REL, "HEALTH_LIBRARY_SUPPORT_FETCHED_ON");
  if (libs.length !== HLS_LIBRARIES) fail(`library support: ${libs.length} libraries, expected ${HLS_LIBRARIES}`);
  const items = [];
  for (const l of libs) {
    if (l.healthkit.length !== l.counts.healthkit || l.healthConnect.length !== l.counts.healthConnect || l.unmatched.length !== l.counts.unmatched) {
      fail(`library support: ${l.slug} rows disagree with its counts`);
    }
    if (!/^[0-9a-f]{40}$/.test(l.ref.sha)) fail(`library support: ${l.slug} has no pinned commit`);
    const base = {
      library: l.slug,
      libraryName: l.name,
      group: l.group,
      repo: l.repoUrl,
      refKind: l.ref.kind,
      tag: l.ref.tag,
      commit: l.ref.sha,
      registryVersion: l.registryVersion,
      sourceVersion: l.sourceVersion,
    };
    const row = (i, match) => {
      if (!i.quote || !i.url || !i.path || !i.line) fail(`library support: ${l.slug} ${i.token} has no source line`);
      if (!i.url.includes(`/blob/${l.ref.sha}/`)) fail(`library support: ${l.slug} ${i.token} is not linked at the pinned commit`);
      return {
        ...base,
        store: i.store === "healthkit" ? "HealthKit" : "Health Connect",
        match,
        id: match === "exact" ? i.id : null,
        name: match === "exact" ? i.name : null,
        family: match === "exact" ? (i.family ?? "record") : null,
        token: i.token,
        path: i.path,
        line: i.line,
        quote: i.quote,
        source: i.url,
        occurrences: i.occurrences,
        page: abs(`/libraries/${l.slug}#data-types`),
      };
    };
    for (const i of [...l.healthkit, ...l.healthConnect]) items.push(row(i, "exact"));
    for (const i of l.unmatched) items.push(row(i, "unmatched"));
  }
  const exact = items.filter((i) => i.match === "exact").length;
  if (exact < HLS_MIN_EXACT) fail(`library support: ${exact} exact rows, expected at least ${HLS_MIN_EXACT}`);

  return {
    slug: "health-library-support-2026",
    declared: items.length,
    columns: [
      "library", "libraryName", "group", "repo", "refKind", "tag", "commit", "registryVersion", "sourceVersion", "store", "match",
      "id", "name", "family", "token", "path", "line", "quote", "source", "occurrences", "page",
    ],
    doc: {
      name: "Health Library Support 2026 (HealthKit and Health Connect types each wrapper library maps)",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology: `For each of ${libs.length} React Native, Capacitor, Cordova and Flutter wrappers of HealthKit and Health Connect tracked on this site, the files that map the library's own data-type names onto the platform's (a permission switch, a type dictionary, a TypeScript union of identifier strings, an import list; named per library in the library's page) were read from raw.githubusercontent.com on ${fetchedOn}, at the commit of the release tag that names the registry's latest version, or at the default branch head where no tag does (refKind). Every HealthKit identifier (HKQuantityTypeIdentifier, HKCategoryTypeIdentifier, HKCharacteristicTypeIdentifier or HKCorrelationTypeIdentifier, as an Objective-C constant, a string or a Swift case) and every Health Connect record class those files name outside a comment is one row, with the file, line and verbatim line. match is exact when the token is, character for character, an identifier in this site's HealthKit identifier dataset or a class in its Health Connect records dataset, and unmatched otherwise (correlation types, which those datasets do not cover, and types newer than them); nothing is matched by similarity. A row says the library's mapping files name the type; it is not a test of the call at runtime. ${excluded.length ? `Left out: ${excluded.map((e) => `${e.name} (${e.reason})`).join("; ")}.` : ""}`,
      generatedFrom: `${HLS_REL} (generated by scripts/fetch-health-library-support.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: libs.map((l) => l.repoUrl),
      sourceReadOn: fetchedOn,
      fields: {
        library: "The library's slug on this site (/libraries/<slug>)",
        libraryName: "The registry name",
        group: "react-native, capacitor-cordova or flutter",
        repo: "The repository read",
        refKind: "tag when a release tag names the registry's latest version, head when none does and the default branch was read",
        tag: "That tag; null for a head read",
        commit: "The commit read",
        registryVersion: "The registry's latest version when this site last read the registry",
        sourceVersion: "The version the package manifest states at that commit",
        store: "HealthKit or Health Connect",
        match: "exact when the token is an identifier in this site's lists, unmatched otherwise",
        id: "HealthKit: the Objective-C constant; Health Connect: the record class (exact rows only)",
        name: "HealthKit: the Swift case; Health Connect: the record class (exact rows only)",
        family: "quantity, category or characteristic for HealthKit; record for Health Connect (exact rows only)",
        token: "The text the pattern matched on the line",
        path: "The file in the repository",
        line: "The first line in the read files that names it",
        quote: "That line, verbatim",
        source: "That line on GitHub at the commit read",
        occurrences: "How many lines in the read files name it",
        page: "The library's page on this site",
      },
      stats: {
        totalItems: items.length,
        libraries: libs.length,
        exact,
        unmatched: items.length - exact,
        healthkitExact: items.filter((i) => i.match === "exact" && i.store === "HealthKit").length,
        healthConnectExact: items.filter((i) => i.match === "exact" && i.store === "Health Connect").length,
      },
      items,
    },
  };
}

const ET_REL = "src/data/exerciseTaxonomy.ts";
const ET_EXPECTED_TERMS = 149;

function buildExerciseTaxonomyDataset() {
  const src = read(ET_REL);
  const fetchedOn = hcConst(src, ET_REL, "ET_FETCHED_ON");
  const rule = hcConst(src, ET_REL, "ET_RULE");
  const { rows: terms } = hcJsonArray(src, ET_REL, "ET_TERMS");
  const { rows: dbs } = hcJsonArray(src, ET_REL, "ET_DATABASES");
  const { rows: sources } = hcJsonArray(src, ET_REL, "ET_SOURCES");
  const { rows: exercises } = hcJsonArray(src, ET_REL, "ET_EXERCISE_MATCHES");
  const exerciseCount = Number((src.match(/export const ET_EXERCISE_COUNT = (\d+);/) ?? [])[1]);
  if (terms.length !== ET_EXPECTED_TERMS) fail(`exercise taxonomy: ${terms.length} terms, expected ${ET_EXPECTED_TERMS}`);
  if (!exerciseCount) fail("exercise taxonomy: no ET_EXERCISE_COUNT");
  const dbName = (id) => dbs.find((d) => d.id === id)?.name ?? fail(`exercise taxonomy: unknown database ${id}`);
  const srcUrl = (id) => sources.find((x) => x.id === id)?.page ?? fail(`exercise taxonomy: unknown source ${id}`);
  const list = (a) => (a.length ? a.join("; ") : null);
  const items = [
    ...terms.map((t) => ({
      database: dbName(t.database),
      facet: t.facet,
      term: t.term,
      databaseId: t.dbId,
      englishName: t.alias,
      key: t.key,
      status: t.status,
      healthkit: list(t.healthkit.exact),
      healthConnect: list(t.healthConnect.exact),
      healthConnectSegment: list(t.hcSegment.exact),
      nameContainsHealthkit: list(t.healthkit.nameContains),
      nameContainsHealthConnect: list(t.healthConnect.nameContains),
      nameContainsSegment: list(t.hcSegment.nameContains),
      reason: t.reason,
      source: srcUrl(t.sourceId),
      page: abs(`/tools/exercise-taxonomy-crosswalk#${t.id}`),
    })),
    ...exercises.map((e) => ({
      database: dbName(e.database),
      facet: "exercise",
      term: e.name,
      databaseId: null,
      englishName: null,
      key: e.key,
      status: "mapped",
      healthkit: list(e.healthkit),
      healthConnect: list(e.healthConnect),
      healthConnectSegment: list(e.hcSegment),
      nameContainsHealthkit: null,
      nameContainsHealthConnect: null,
      nameContainsSegment: null,
      reason: "Same name after normalization.",
      source: srcUrl("fedb-exercises"),
      page: abs("/tools/exercise-taxonomy-crosswalk#exercises"),
    })),
  ];
  for (const i of items) if (i.status === "mapped" && !(i.healthkit || i.healthConnect || i.healthConnectSegment)) fail(`exercise taxonomy: ${i.term} is mapped to nothing`);
  const declared = ET_EXPECTED_TERMS + exercises.length;

  return {
    slug: "exercise-taxonomy-crosswalk-2026",
    declared,
    columns: [
      "database", "facet", "term", "databaseId", "englishName", "key", "status", "healthkit", "healthConnect", "healthConnectSegment",
      "nameContainsHealthkit", "nameContainsHealthConnect", "nameContainsSegment", "reason", "source", "page",
    ],
    doc: {
      name: "Exercise Taxonomy Crosswalk 2026 (free-exercise-db, wger, ExerciseDB v1 to HealthKit and Health Connect)",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology: `Every category, equipment, muscle and body-part term three open exercise databases publish, read up to ${fetchedOn}: free-exercise-db's JSON Schema enums, the wger REST API v2 lists, and the ExerciseDB v1 open API lists, each term spelled as its source spells it. Plus the ${exercises.length} of free-exercise-db's ${exerciseCount} exercise names that share a key with a constant. Set against HealthKit's HKWorkoutActivityType cases and Health Connect's ExerciseSessionRecord and ExerciseSegment constants from this site's workout-types crosswalk. ${rule} The databases' own licenses apply to their content (${dbs.map((d) => `${d.name}: ${d.license}`).join("; ")}); this dataset republishes only the term names and the derived match columns.`,
      generatedFrom: `${ET_REL} (generated by scripts/fetch-exercise-taxonomy.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: sources.filter((x) => x.database).map((x) => x.page),
      sourceReadOn: fetchedOn,
      fields: {
        database: "free-exercise-db, wger or ExerciseDB v1",
        facet: "category, equipment, muscle, body-part, or exercise (an exercise name that matched)",
        term: "The term exactly as the database spells it",
        databaseId: "wger's numeric id; null where the database gives none",
        englishName: "wger's English name for a muscle; null where it gives none",
        key: "DERIVED: lowercased, a leading EXERCISE_TYPE_ or EXERCISE_SEGMENT_TYPE_ removed, characters outside a-z0-9 removed",
        status: "DERIVED: mapped when a category or exercise name has the same key as a constant; otherwise unmapped",
        healthkit: "DERIVED: HKWorkoutActivityType cases with the same key (mapped rows only)",
        healthConnect: "DERIVED: ExerciseSessionRecord.EXERCISE_TYPE_* constants with the same key",
        healthConnectSegment: "DERIVED: ExerciseSegment.EXERCISE_SEGMENT_TYPE_* constants with the same key",
        nameContainsHealthkit: "DERIVED: HealthKit cases whose name contains the term as whole words. A text coincidence, not a mapping",
        nameContainsHealthConnect: "DERIVED: Health Connect exercise types whose name contains the term as whole words. Not a mapping",
        nameContainsSegment: "DERIVED: Health Connect segment types whose name contains the term as whole words. Not a mapping",
        reason: "Why the row is mapped or unmapped",
        source: "The source the term was read from",
        page: "This site's row",
      },
      stats: {
        totalItems: items.length,
        terms: terms.length,
        mappedTerms: terms.filter((t) => t.status === "mapped").length,
        exerciseNamesRead: exerciseCount,
        exerciseNamesMatched: exercises.length,
        byDatabase: Object.fromEntries(dbs.map((d) => [d.name, terms.filter((t) => t.database === d.id).length])),
      },
      items,
    },
  };
}

/**
 * Open exercises — src/data/openExercises.ts (generated by
 * scripts/fetch-open-exercises.mjs from free-exercise-db at a pinned commit).
 * One row per exercise, the upstream fields copied, the HealthKit and Health
 * Connect types copied from the taxonomy crosswalk. The floor is the
 * generator's own (876 exercises at f00c92c, read 2026-11-24). Lists become
 * "; "-joined strings and steps " | "-joined, so the CSV holds one line per
 * row; the generator refuses a step that contains "|".
 */
const OE_REL = "src/data/openExercises.ts";
const OE_MIN = 876;

function buildOpenExercisesDataset() {
  const src = read(OE_REL);
  const { rows } = hcJsonArray(src, OE_REL, "OE_EXERCISES");
  const { rows: sources } = hcJsonArray(src, OE_REL, "OE_SOURCES");
  const fetchedOn = hcConst(src, OE_REL, "OE_FETCHED_ON");
  const commit = hcConst(src, OE_REL, "OE_COMMIT");
  const repo = hcConst(src, OE_REL, "OE_REPO");
  const licenseText = hcConst(src, OE_REL, "OE_LICENSE_TEXT");
  const rule = hcConst(src, OE_REL, "OE_CROSSWALK_RULE");
  const imageQuote = hcConst(src, OE_REL, "OE_IMAGE_PATH_QUOTE");
  const prov = JSON.parse((src.match(/export const OE_PROVENANCE = (\{.*\});/) ?? fail("open exercises: no OE_PROVENANCE"))[1]);
  if (!/^[0-9a-f]{40}$/.test(commit)) fail("open exercises: OE_COMMIT is not a commit");
  if (rows.length < OE_MIN) fail(`open exercises: ${rows.length} exercises, expected at least ${OE_MIN}`);
  const list = (a) => (a.length ? a.join("; ") : null);
  const items = rows.map((r) => {
    if (!r.source.includes(`/blob/${commit}/`) || r.images.some((u) => !u.includes(`/${commit}/`))) fail(`open exercises: ${r.id} is not pinned to ${commit}`);
    if (r.instructions.some((s) => s.includes("|"))) fail(`open exercises: ${r.id} has a step containing "|"`);
    return {
      id: r.id,
      name: r.name,
      category: r.category,
      equipment: r.equipment,
      level: r.level,
      mechanic: r.mechanic,
      force: r.force,
      primaryMuscles: list(r.primaryMuscles),
      secondaryMuscles: list(r.secondaryMuscles),
      steps: r.instructions.length,
      instructions: r.instructions.length ? r.instructions.map((s) => s.replace(/\s*\n\s*/g, " ")).join(" | ") : null,
      imageCount: r.images.length,
      images: list(r.images),
      healthkitWorkoutType: list(r.healthkit),
      healthConnectExerciseType: list(r.healthConnect),
      healthConnectSegmentType: list(r.hcSegment),
      crosswalkBasis: r.crosswalkBasis,
      source: r.source,
    };
  });
  const typed = items.filter((i) => i.crosswalkBasis).length;
  return {
    slug: "open-exercises-2026",
    declared: rows.length,
    columns: [
      "id", "name", "category", "equipment", "level", "mechanic", "force", "primaryMuscles", "secondaryMuscles", "steps", "instructions",
      "imageCount", "images", "healthkitWorkoutType", "healthConnectExerciseType", "healthConnectSegmentType", "crosswalkBasis", "source",
    ],
    doc: {
      name: "Open Exercises 2026 (free-exercise-db, public domain, with HealthKit and Health Connect types)",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      licenseNote: `The exercise records (every column except steps, imageCount, healthkitWorkoutType, healthConnectExerciseType, healthConnectSegmentType and crosswalkBasis) are free-exercise-db's, copied with lists joined and image paths made absolute as the method below says, and free-exercise-db's LICENSE.md is the Unlicense, quoted whole below: "${licenseText.split("\n")[0]}" They may be used under that notice without this site's license. CC BY 4.0 covers only this compilation's own columns. The images stay on GitHub at the pinned commit; this file links them and copies none. free-exercise-db's README says it restructured the data of ${prov.upstream}, whose LICENSE.md at ${prov.upstreamCommit.slice(0, 7)} opens: "${prov.upstreamLicenseFirstLine}"`,
      sourceTerms: licenseText,
      methodology: `Every exercise in free-exercise-db's dist/exercises.json, read from raw.githubusercontent.com on ${fetchedOn} at commit ${commit} (git ls-remote HEAD), not at main, so a row and its image URLs keep pointing at the bytes read. Each image path is made absolute under exercises/ at that commit, as the README describes for main: "${imageQuote}" Lists are joined with "; ", and instruction steps with " | " (a line break inside a step becomes a space; no step contains "|"). ${rule} ${typed} of ${items.length} exercises carry a type${items.some((i) => i.healthkitWorkoutType) ? "" : "; none carries a HealthKit type, because the crosswalk matched no free-exercise-db name or category to an HKWorkoutActivityType case"}.`,
      generatedFrom: `${OE_REL} (generated by scripts/fetch-open-exercises.mjs, then by scripts/build-datasets.mjs)`,
      isBasedOn: [repo, ...sources.filter((s) => s.url).map((s) => s.page)],
      sourceReadOn: fetchedOn,
      fields: {
        id: "free-exercise-db's id, which is also the name of its folder and JSON file",
        name: "The exercise name as free-exercise-db spells it",
        category: "strength, stretching, plyometrics, strongman, powerlifting, cardio or olympic weightlifting",
        equipment: "The equipment as free-exercise-db names it; null where its file gives none",
        level: "beginner, intermediate or expert",
        mechanic: "compound or isolation; null where its file gives none",
        force: "push, pull or static; null where its file gives none",
        primaryMuscles: "Primary muscles, \"; \"-joined",
        secondaryMuscles: "Secondary muscles, \"; \"-joined; null where it lists none",
        steps: "DERIVED: the number of instruction steps",
        instructions: "The instruction steps, verbatim, \" | \"-joined; null where it gives none",
        imageCount: "DERIVED: the number of images",
        images: "The image URLs on raw.githubusercontent.com at the pinned commit, \"; \"-joined; null where it has none",
        healthkitWorkoutType: "From the crosswalk: HKWorkoutActivityType cases with the same normalized name; null where it has none",
        healthConnectExerciseType: "From the crosswalk: ExerciseSessionRecord.EXERCISE_TYPE_* constants with the same normalized name; null where it has none",
        healthConnectSegmentType: "From the crosswalk: ExerciseSegment.EXERCISE_SEGMENT_TYPE_* constants with the same normalized name; null where it has none",
        crosswalkBasis: "exercise-name when the crosswalk matched the exercise's own name, category when it matched its category, null when it matched neither",
        source: "The exercise's JSON file on GitHub at the pinned commit",
      },
      stats: {
        totalItems: items.length,
        commit,
        withCrosswalkType: typed,
        withHealthkitType: items.filter((i) => i.healthkitWorkoutType).length,
        byExerciseName: items.filter((i) => i.crosswalkBasis === "exercise-name").length,
        byCategory: items.filter((i) => i.crosswalkBasis === "category").length,
        withImages: items.filter((i) => i.imageCount > 0).length,
      },
      items,
    },
  };
}

/* ─────────────────────────── research studies ────────────────────────────
 *
 * ops/VIRAL-20-2026-11-06.md items 1-3: the rows behind /research/docs-drift,
 * /research/shutdown-notice and /research/pricing-transparency, read from
 * src/data/researchStudies.ts (generated by scripts/build-research.mjs). The
 * pages compute their figures from these rows with src/lib/researchStats.mjs,
 * and qa recomputes them from the files written here (RESEARCH-DRIFT).
 * Declared counts: the module's own row totals and the graveyard's length.
 */
const RS_REL = "src/data/researchStudies.ts";

function researchConst(src, name) {
  const m = new RegExp(`export const ${name} = (\\d+);`).exec(src);
  if (!m) fail(`could not read ${name} from ${RS_REL}`);
  return Number(m[1]);
}

function buildDocsDriftDataset() {
  const src = read(RS_REL);
  const { rows: items } = hcJsonArray(src, RS_REL, "DRIFT_GROUPS");
  const from = hcConst(src, RS_REL, "DRIFT_HISTORY_FROM");
  const through = hcConst(src, RS_REL, "DRIFT_HISTORY_THROUGH");
  const commit = hcConst(src, RS_REL, "DRIFT_HISTORY_COMMIT");
  const commits = researchConst(src, "DRIFT_COMMITS_READ");
  const declared = researchConst(src, "DRIFT_ROWS_READ");
  const total = items.reduce((n, i) => n + i.rows, 0);
  if (total !== declared) fail(`docs drift: groups hold ${total} evidence rows, the module declares ${declared}`);
  const byCause = {};
  for (const i of items) if (i.cause) byCause[i.cause] = (byCause[i.cause] ?? 0) + i.rows;
  return {
    slug: "fitness-api-docs-drift-2026",
    declared: items.length,
    columns: ["file", "source", "writtenOn", "writtenCommit", "endedOn", "endedCommit", "endKind", "cause", "kind", "statement", "rows"],
    doc: {
      name: "Fitness API Docs Drift 2026 (how often the sources behind this site's quotes changed)",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      historyFrom: from,
      historyThrough: through,
      historyCommit: commit,
      methodology: `Every evidence row (a claim, a source URL and a verbatim quote) in ops/sources/evidence/*.json of the aifitnessapi repository, followed through the ${commits} commits that touched those files from ${from} to ${through} (main at ${commit}). A row is written by the commit that first holds it and ends at the commit after which the file no longer holds it. endKind says how: quote or url when the same claim survives with a different quote or URL, url-and-quote for both, claim-reworded when the same URL and quote survive under a new claim, removed otherwise. cause and kind come only from the ending commit's own message, through ops/research/docs-drift-annotations.json, whose every statement is checked against that message; statement is that text. source-changed means the message says the vendor's page changed; our-change that this site changed the quote or URL and the source did not; source-unreachable that the page stopped answering; not-stated that the message does not say. Rows that share every column are one line, and rows counts them. Dates are merge dates on main, so a row written in a branch days earlier carries the merge date. The method sees only what was committed: a source that changed and changed back between reads, a page no row quotes, or a change the weekly quote check did not catch is invisible to it.`,
      generatedFrom: `${RS_REL} DRIFT_GROUPS (generated by scripts/build-research.mjs from the git history, then by scripts/build-datasets.mjs)`,
      isBasedOn: ["https://github.com/nikitastarovzz/aifitnessapi/commits/main/ops/sources/evidence"],
      sourceReadOn: through,
      fields: {
        file: "The evidence file under ops/sources/evidence",
        source: "The source's host, or host/owner for raw.githubusercontent.com and github.com",
        writtenOn: "Merge date of the commit that first held the row",
        writtenCommit: "That commit, abbreviated",
        endedOn: "Merge date of the commit after which the file no longer held the row; null while it still does",
        endedCommit: "That commit, abbreviated; null while the row is live",
        endKind: "quote, url, url-and-quote, claim-reworded or removed (see methodology); null while live",
        cause: "source-changed, our-change, source-unreachable or not-stated, from the ending commit's message; null while live",
        kind: "fact, wording or mixed, where the ending commit's message says which; null otherwise",
        statement: "The text of the ending commit's message the cause and kind come from",
        rows: "How many evidence rows share every other column",
      },
      stats: {
        totalItems: items.length,
        evidenceRows: total,
        commitsRead: commits,
        byCause,
      },
      items,
    },
  };
}

function buildShutdownNoticeDataset() {
  const src = read(RS_REL);
  const { rows: items } = hcJsonArray(src, RS_REL, "NOTICE_ROWS");
  const readOn = hcConst(src, RS_REL, "NOTICE_READ_ON");
  // Entries sit at four spaces of indent; the file's comments carry
  // apostrophes, so it is counted by line rather than bracket-scanned.
  const graves = countOf(read("src/data/graveyard.ts"), /^ {4}id: "/gm);
  if (items.length !== graves) fail(`shutdown notice: ${items.length} rows, the graveyard has ${graves} entries`);
  return {
    slug: "fitness-api-shutdown-notice-2026",
    declared: graves,
    columns: [
      "id", "name", "vendor", "status", "end", "endPrecision", "endLabel", "announced", "noticeDays", "exclusion", "note", "how",
      "announcementUrl", "announcementQuote", "endUrl", "endQuote", "changesEntries", "page",
    ],
    doc: {
      name: "Fitness API Shutdown Notice 2026 (announcement to end date, per graveyard entry)",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology: `One row per entry of the Fitness API Graveyard (src/data/graveyard.ts). end, its precision and the end quote are the graveyard's, copied. announced is the day the vendor published the notice, only where a vendor page read on ${readOn} dates it (a changelog entry or a timestamped post), with the quote; changes.ts was searched too and its entries date the events themselves, not their announcement (changesEntries lists the tracked changes on the same day as the end). noticeDays is the whole days from announced to end, and is computed only when both are dates to the day. Every other row carries the exclusion that stops it and a note on what the pages read do say. No date is inferred from press coverage, a capture date or a sign-up cut-off.`,
      generatedFrom: `${RS_REL} NOTICE_ROWS (generated by scripts/build-research.mjs from src/data/graveyard.ts, src/data/changes.ts and ops/research/shutdown-announcements.json, then by scripts/build-datasets.mjs)`,
      isBasedOn: [...new Set(items.flatMap((i) => [i.announcementUrl, i.endUrl]).filter(Boolean))],
      sourceReadOn: readOn,
      fields: {
        id: "The graveyard entry's id (/graveyard#<id>)",
        name: "What was shut down or deprecated",
        vendor: "Who did it",
        status: "dead, dying or deprecated, as the graveyard records it",
        end: "The end date at the source's precision; null where the vendor gives none",
        endPrecision: "day, month or year; null with no end date",
        endLabel: "What happens on the end date, in the vendor's terms",
        announced: "The day the vendor published the notice, where a page read dates it; null otherwise",
        noticeDays: "Whole days from announced to end; null unless both are dates to the day",
        exclusion: "Why noticeDays is null; null when it is computed",
        note: "What the pages read say instead of an announcement date",
        how: "How the page read dates the announcement",
        announcementUrl: "The page that dates the announcement",
        announcementQuote: "Verbatim from that page",
        endUrl: "The graveyard's source for the end",
        endQuote: "The graveyard's quote for the end",
        changesEntries: "Titles of changes-tracker entries on the same page and the same date as the end",
        page: "This site's row",
      },
      stats: {
        totalItems: items.length,
        measured: items.filter((i) => i.noticeDays !== null).length,
        excluded: items.filter((i) => i.noticeDays === null).length,
      },
      items,
    },
  };
}

function buildPricingTransparencyDataset() {
  const src = read(RS_REL);
  const { rows: items } = hcJsonArray(src, RS_REL, "PRICING_ROWS");
  const declared = 32;
  if (items.length !== declared) fail(`pricing transparency: ${items.length} rows, expected ${declared}`);
  const byClass = {};
  for (const i of items) byClass[i.class ?? "excluded"] = (byClass[i.class ?? "excluded"] ?? 0) + 1;
  return {
    slug: "fitness-api-pricing-transparency-2026",
    declared,
    columns: ["vendor", "category", "categoryLabel", "class", "classLabel", "line", "url", "evidenceFile", "freeEntry", "unpricedTier", "excluded", "pricingPage"],
    doc: {
      name: "Fitness API Pricing Transparency 2026 (who publishes a price, per vendor)",
      version: VERSION,
      publisher: PUBLISHER,
      license: LICENSE,
      methodology:
        "One row per vendor named on this site's /pricing pages, classified from the vendor's own lines as the pages' evidence files quote them (ops/sources/evidence/pricing-*.json, re-read weekly by the repository's source-quotes workflow). Rule, applied in order: published-price when the vendor lists a price for any paid developer plan; no-published-price when it names a paid plan or commercial terms without a price; free when it says developer access costs nothing and names no paid plan. line is the vendor's sentence the class rests on and url its page; freeEntry is a line showing a free plan, trial or sandbox; unpricedTier a line naming a paid tier without a price. The generator fails unless each line is a substring of a quote in the named evidence file. The class describes what the vendor's page states on the evidence files' read dates, not what a customer pays. A vendor whose lines state no price either way, or KinesteX, which funds this site, is listed with the reason in excluded and left out of the counts.",
      generatedFrom: `${RS_REL} PRICING_ROWS (generated by scripts/build-research.mjs from ops/research/pricing-transparency.json and the evidence files, then by scripts/build-datasets.mjs)`,
      isBasedOn: [...new Set(items.map((i) => i.url).filter(Boolean))],
      fields: {
        vendor: "The vendor",
        category: "wearable, aggregator, nutrition, exercise, motion or gym",
        categoryLabel: "The category's name",
        class: "published-price, no-published-price or free (see methodology); null when excluded",
        classLabel: "The class's name",
        line: "The vendor's line the class rests on, verbatim from the evidence file",
        url: "The vendor page the line is quoted from",
        evidenceFile: "The evidence file holding the quote",
        freeEntry: "A vendor line showing a free plan, trial or sandbox; null where none is quoted",
        unpricedTier: "A vendor line naming a paid tier without a price; null where none is quoted",
        excluded: "Why the vendor is left out of the counts; null when counted",
        pricingPage: "This site's pricing page for the vendor",
      },
      stats: { totalItems: items.length, byClass },
      items,
    },
  };
}

const built = [
  buildApisDataset(),
  buildMatrixDataset(),
  buildChangesDataset(),
  buildGlossaryDataset(),
  buildHealthKitDataset(),
  buildHealthConnectRecordsDataset(),
  buildHealthConnectPermissionsDataset(),
  buildHealthKitMetadataKeysDataset(),
  buildWearOsDataTypesDataset(),
  buildPoseKeypointsDataset(),
  buildGoogleHealthApiDataset(),
  buildMcpHealthServersDataset(),
  buildBluetoothGattDataset(),
  buildWorkoutTypesDataset(),
  buildFormRulesDataset(),
  buildHealthLibrarySupportDataset(),
  buildExerciseTaxonomyDataset(),
  buildOpenExercisesDataset(),
  buildDocsDriftDataset(),
  buildShutdownNoticeDataset(),
  buildPricingTransparencyDataset(),
].map(writeDataset);

for (const { slug, ds } of built) {
  writeIfChanged(path.join(OUT_DIR, `${slug}.md`), datasetCard(ds), `${slug}.md: dataset card`);
}
writeIfChanged(path.join(ROOT, "CITATION.cff"), citationCff(built.map((b) => b.ds)), `CITATION.cff: ${built.length} datasets`);

console.log(
  `\n✓ ${built.length} datasets written to public/datasets/ ` +
    `(${built.reduce((n, b) => n + b.rows, 0)} rows total, version ${VERSION}, ${LICENSE}).`,
);
