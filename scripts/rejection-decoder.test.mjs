/**
 * The store rejection decoder on /compliance (src/lib/rejectionDecoder.mjs,
 * src/data/rejectionDecoder.mjs).
 *
 *   node --test scripts/rejection-decoder.test.mjs   (npm run test:rejection-decoder)
 *
 * The messages below are written for this test: guideline numbers, policy
 * titles and generic wording, shaped like an App Review message and a Google
 * Play notice. None is a real rejection.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PLANNER_SOURCES, STORE_ITEMS } from "../src/data/plannerSources.mjs";
import { APPLE_GUIDELINES, APPLE_REPLY, GOOGLE_POLICIES, GOOGLE_REPLY } from "../src/data/rejectionDecoder.mjs";
import {
  appleGuidelineFor,
  decodeDecoderHash,
  decoderCards,
  encodeDecoderHash,
  parseRejection,
  storesOf,
} from "../src/lib/rejectionDecoder.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const evidence = (f) => JSON.parse(read(`ops/sources/evidence/${f}`));
const qnorm = (s) => String(s).normalize("NFKC").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();

const APPLE_MESSAGE = `Hello,

Thank you for your submission. Upon review we found the following issues.

Guideline 5.1.1(i) - Legal - Privacy - Data Collection and Storage

Issue description: the privacy policy link could not be found inside the app.

Guideline 2.5.1 - Performance - Software Requirements

Issue description: the app description does not mention the integration.

Guideline 5.1.3 (ii) - Legal - Privacy - Health and Health Research

We tested on an iPhone running iOS 17.4.1 with version 2.5.1 (build 1.4.1) of the app.

Best regards,
App Review`;

const GOOGLE_MESSAGE = `Hi Developers,

We reviewed your app and found that it does not comply with Google Play policy.

Issue found: Violation of Health Connect by Android Permissions policy
The app requests data types its features do not use.

Issue found: Health apps declaration
The declaration in Play Console does not match the app.

Also review the Data safety section and the User Data policy. Collected user data must be disclosed.`;

test("an App Review message: every guideline with its sub-item, no version numbers", () => {
  const r = parseRejection(APPLE_MESSAGE);
  assert.deepEqual(r.found, ["5.1.1(i)", "2.5.1", "5.1.3(ii)"]);
  assert.deepEqual(r.unknown, []);
});

test("a Google Play notice: exact policy titles, in order, prose 'user data' ignored", () => {
  const r = parseRejection(GOOGLE_MESSAGE);
  assert.deepEqual(r.found, ["gp-health-connect", "gp-health-apps-declaration", "gp-data-safety", "gp-user-data"]);
  assert.deepEqual(r.unknown, []);
  assert.deepEqual(parseRejection("Collected user data must be disclosed.").found, []);
});

test("guideline numbers with and without the word Guideline, and lists", () => {
  assert.deepEqual(parseRejection("See 5.1.2 and 1.4.1.").found, ["5.1.2", "1.4.1"]);
  assert.deepEqual(parseRejection("Guidelines 5.1, 2.1 and 4.3 apply.").found, ["5.1"]);
  assert.deepEqual(parseRejection("Guidelines 5.1, 2.1 and 4.3 apply.").unknown, ["2.1", "4.3"]);
  // Two-part numbers without "Guideline" are not read at all.
  assert.deepEqual(parseRejection("It took 5.1 seconds, and 2.1 MB."), { found: [], unknown: [] });
  assert.deepEqual(parseRejection("Section 5.1.1: data").found, ["5.1.1"]);
  assert.deepEqual(parseRejection("guideline 3.1.3(d).").found, ["3.1.3(d)"]);
});

test("sub-items: roman and letter, spaced or not, upper or lower case", () => {
  assert.deepEqual(parseRejection("Guideline 5.1.1 (V) and 5.1.1(ix)").found, ["5.1.1(v)", "5.1.1(ix)"]);
  assert.deepEqual(parseRejection("Guideline 3.1.3( d )").found, ["3.1.3(d)"]);
  // A covered sub-item, a covered parent with an unquoted sub-item, an uncovered sibling.
  assert.equal(appleGuidelineFor("3.1.3(d)").viaParent, false);
  assert.equal(appleGuidelineFor("5.1.1(iv)").guideline.ref, "5.1.1");
  assert.equal(appleGuidelineFor("5.1.1(iv)").viaParent, true);
  assert.equal(appleGuidelineFor("3.1.3(e)"), null);
  assert.deepEqual(parseRejection("Guideline 3.1.3(e)").unknown, ["3.1.3(e)"]);
});

test("version numbers, dates and longer numbers are not guidelines", () => {
  for (const s of ["iOS 17.4.1", "Version 2.5.1", "v2.5.1", "build 1.4.1", "Xcode 16.1.1", "on 5.12.2026", "IP 10.1.1.5", "5.1.1.2", "version: 1.4.1"]) {
    assert.deepEqual(parseRejection(s), { found: [], unknown: [] }, s);
  }
});

test("unknown references are listed once, recognized ones are not", () => {
  const r = parseRejection("Guideline 4.3.0, Guideline 2.3.10, guideline 2.3.10 and 5.1.1");
  assert.deepEqual(r.found, ["5.1.1"]);
  assert.deepEqual(r.unknown, ["4.3.0", "2.3.10"]);
  assert.deepEqual(storesOf(r.found, r.unknown), ["apple"]);
  assert.deepEqual(storesOf(["gp-data-safety"], []), ["google"]);
});

test("Google titles: a longer title owns its words; case only matters for User Data", () => {
  assert.deepEqual(parseRejection("the Personal and Sensitive User Data policy").found, ["gp-personal-sensitive"]);
  assert.deepEqual(parseRejection("PERSONAL AND SENSITIVE USER DATA").found, ["gp-personal-sensitive"]);
  assert.deepEqual(parseRejection("health apps declaration").found, ["gp-health-apps-declaration"]);
  assert.deepEqual(parseRejection("user data").found, []);
  assert.deepEqual(parseRejection("Prominent Disclosure & Consent Requirement").found, ["gp-prominent-disclosure"]);
  // Curly quotes and line breaks inside a title are normalized.
  assert.deepEqual(parseRejection("“Health Content\nand Services”").found, ["gp-health-content"]);
  // Part of a longer word is not a title.
  assert.deepEqual(parseRejection("Data safety sectional").found, []);
});

test("the share hash carries recognized ids only, never text, and round-trips", () => {
  const ids = [...parseRejection(APPLE_MESSAGE).found, ...parseRejection(GOOGLE_MESSAGE).found];
  const h = encodeDecoderHash([...ids, "4.3", "hello"]);
  assert.equal(h, `#decode=${ids.join(",")}`);
  assert.deepEqual(decodeDecoderHash(h), ids);
  assert.deepEqual(decodeDecoderHash(encodeURI(h)), ids);
  assert.equal(encodeDecoderHash([]), "");
  assert.deepEqual(decodeDecoderHash("#decode=5.1.1(I),<script>,9.9.9,gp-nope,gp-user-data,5.1.1(i)"), ["5.1.1(i)", "gp-user-data"]);
  assert.deepEqual(decodeDecoderHash("#rejection-decoder"), []);
  assert.deepEqual(decodeDecoderHash("#decode=%E0%A4%A"), []);
  assert.ok(!h.includes(" "));
});

test("cards: exact quotes, parent quotes for an unquoted sub-item, none where nothing is quoted", () => {
  const [exact, parent, none, gp] = decoderCards(["5.1.1(i)", "5.1.1(iv)", "2.5.4", "gp-account-deletion"], STORE_ITEMS);
  assert.equal(exact.scope, "exact");
  assert.ok(exact.quotes.length > 0 && exact.quotes.every((i) => i.section === "5.1.1(i)"));
  assert.equal(parent.scope, "parent");
  assert.ok(parent.quotes.length > 0 && parent.quotes.every((i) => i.section.startsWith("5.1.1(")));
  assert.equal(none.scope, "none");
  assert.equal(none.quotes.length, 0);
  assert.equal(none.officialUrl, "https://developer.apple.com/app-store/review/guidelines/#2.5.4");
  assert.equal(gp.store, "google");
  assert.deepEqual(gp.quotes.map((i) => i.id), ["google-account-deletion"]);
  const whole = decoderCards(["5.1"], STORE_ITEMS)[0];
  assert.ok(whole.quotes.some((i) => i.section.startsWith("5.1.1")) && whole.quotes.some((i) => i.section.startsWith("5.1.3")));
  assert.ok(whole.quotes.every((i) => i.store === "apple"));
});

test("every rule quote a card can show is a verbatim row of the checklist's evidence", () => {
  const rows = new Set(evidence("tools-store-submission-checklist.json").map((r) => `${r.url}\n${qnorm(r.quote)}`));
  const ids = [...APPLE_GUIDELINES.map((g) => g.ref), ...APPLE_GUIDELINES.map((g) => `${g.ref.replace(/\(.\)$/, "")}(xx)`), ...GOOGLE_POLICIES.map((p) => p.id)];
  let n = 0;
  for (const c of decoderCards(ids.filter((x) => appleGuidelineFor(x) || x.startsWith("gp-")), STORE_ITEMS)) {
    for (const i of c.quotes) {
      n++;
      assert.ok(rows.has(`${PLANNER_SOURCES[i.source].url}\n${qnorm(i.quote)}`), `${c.id}: ${i.id}`);
    }
  }
  assert.ok(n > 40, `only ${n} quotes checked`);
});

test("every Google title and every send-back quote is in the decoder's own evidence, under its url", () => {
  const ev = evidence("tools-store-rejection-decoder.json");
  for (const p of GOOGLE_POLICIES) {
    for (const t of p.titles) {
      assert.ok(ev.some((r) => r.url === p.url && qnorm(r.quote).includes(qnorm(t))), `${p.id}: "${t}"`);
    }
  }
  const rows = new Set(ev.map((r) => `${r.url}\n${qnorm(r.quote)}`));
  for (const g of [...APPLE_REPLY, ...GOOGLE_REPLY]) {
    for (const q of g.quotes) assert.ok(rows.has(`${q.url}\n${qnorm(q.quote)}`), q.quote);
  }
});

test("the data points at released pages and existing checklist items", () => {
  const block = /RELEASED_COMPLIANCE = new Set<string>\(\[([\s\S]*?)\]\)/.exec(read("src/data/compliance.ts"))[1];
  const RELEASED_COMPLIANCE = new Set([...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]));
  assert.ok(RELEASED_COMPLIANCE.size > 20);
  const itemIds = new Set(STORE_ITEMS.map((i) => i.id));
  for (const x of [...APPLE_GUIDELINES, ...GOOGLE_POLICIES]) {
    assert.ok(RELEASED_COMPLIANCE.has(x.page.replace("/compliance/", "")), x.page);
  }
  for (const p of GOOGLE_POLICIES) for (const i of p.items) assert.ok(itemIds.has(i), `${p.id}: ${i}`);
  assert.equal(new Set(GOOGLE_POLICIES.map((p) => p.id)).size, GOOGLE_POLICIES.length);
  // Every anchor named exists on Apple's page as read: digits, dots and an optional letter.
  for (const g of APPLE_GUIDELINES) assert.match(g.anchor, /^[1-5](\.\d{1,2}){1,2}[a-z]?$/);
});

test("a one-reference share hash is the id of an element the hub renders (qa's FRAGMENT-DEAD)", () => {
  // RecognizedLinks renders id="decode=<id>" for every recognized reference;
  // RejectionDecoderLink links /compliance + encodeDecoderHash([id]).
  const src = read("src/components/RejectionDecoder.tsx");
  assert.match(src, /id=\{`decode=\$\{id\}`\}/);
  assert.match(src, /APPLE_GUIDELINES\.map\(\(g\) => \[g\.ref, g\.ref\]\)/);
  assert.match(src, /GOOGLE_POLICIES\.map\(\(p\) => \[p\.id, /);
  for (const id of [...APPLE_GUIDELINES.map((g) => g.ref), ...GOOGLE_POLICIES.map((p) => p.id)]) {
    assert.equal(encodeDecoderHash([id]), `#decode=${id}`);
  }
});

test("every data-cta id the decoder uses is documented in ops/MEASUREMENT.md", () => {
  const m = read("ops/MEASUREMENT.md");
  const src = ["src/components/RejectionDecoder.tsx", "src/components/RejectionDecoderLink.tsx", "src/app/compliance/page.tsx", "src/app/tools/store-submission-checklist/page.tsx", "src/data/rejectionDecoder.mjs"].map(read).join("\n");
  const ids = new Set([...src.matchAll(/data-cta="(rejection-[a-z-]+)"/g), ...src.matchAll(/cta: "(rejection-[a-z-]+)"/g)].map((x) => x[1]));
  assert.ok(ids.size >= 8, [...ids].join(","));
  for (const id of ids) assert.ok(m.includes(`\`${id}\``), `${id} is not in ops/MEASUREMENT.md`);
});
