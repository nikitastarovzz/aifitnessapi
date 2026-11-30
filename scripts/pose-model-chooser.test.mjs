/**
 * "Which pose model fits?" (src/data/poseModelChooser.ts): every cited
 * evidence row exists, its verbatim quote contains the cell's key wording and
 * comes from the model's own sources; every generated-data reference holds
 * against src/data/poseKeypoints.ts and poseModelFiles.ts; "unknown" never
 * carries an unsourced reason; and the filtering, ordering and share-hash
 * logic in src/lib/poseModelChooserCore.mjs behaves.
 *
 *   npm run test:pose-model-chooser   (also part of npm test)
 *
 * Runs on the real data and the real evidence files (Node strips the data
 * modules' types).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const src = new URL("../src/", import.meta.url);
const core = await import(new URL("lib/poseModelChooserCore.mjs", src).href);
const { POSE_CHOOSER } = await import(new URL("data/poseModelChooser.ts", src).href);
const { POSE_SCHEMES } = await import(new URL("data/poseKeypoints.ts", src).href);
const { POSE_MODEL_FILES, POSE_MODEL_FILES_FETCHED_ON } = await import(new URL("data/poseModelFiles.ts", src).href);
const { loadEnglishEntries } = await import(new URL("lib/translationStore.mjs", src).href);

const evidence = (file) => JSON.parse(fs.readFileSync(new URL(`../ops/sources/evidence/${file}.json`, import.meta.url), "utf8"));
const files = Object.fromEntries(core.filesCited(POSE_CHOOSER).map((f) => [f, evidence(f)]));
const gen = { schemes: POSE_SCHEMES, files: POSE_MODEL_FILES, filesFetchedOn: POSE_MODEL_FILES_FETCHED_ON };
const resolved = core.resolveChooser(POSE_CHOOSER, files, gen);

const allRefs = () => {
  const out = [];
  for (const m of POSE_CHOOSER.models) {
    for (const [k, c] of Object.entries(m.cells)) for (const r of c.ev) out.push({ at: `${m.id}.${k}`, r, m });
    for (const s of m.schemes) for (const r of s.ev) out.push({ at: `${m.id}.scheme:${s.slug}`, r, m });
    for (const r of m.schemesComplete?.ev ?? []) out.push({ at: `${m.id}.schemesComplete`, r, m });
    for (const n of m.notes ?? []) for (const r of n.ev ?? []) out.push({ at: `${m.id}.note`, r, m });
  }
  return out;
};

test("every cell is present and valid, and every reference holds", () => {
  assert.deepEqual(core.chooserProblems(POSE_CHOOSER, files, gen), []);
});

test("every cited evidence row exists, contains its key wording and comes from the model's own sources", () => {
  let n = 0;
  for (const { at, r, m } of allRefs()) {
    if (String(r[0]).startsWith("@")) continue;
    n++;
    const [file, i, key] = r;
    const row = files[file]?.[i];
    assert.ok(row, `${at}: ${file}#${i} does not exist`);
    assert.ok(core.fold(row.quote).includes(core.fold(key)), `${at}: ${file}#${i} lacks ${JSON.stringify(key)}`);
    assert.ok(m.sources.some((p) => row.url.startsWith(p)), `${at}: ${file}#${i} is from ${row.url}`);
  }
  assert.ok(n >= 150, `only ${n} evidence citations`);
});

test("the chooser's own evidence rows all have a claim, an https url and a quote", () => {
  const rows = evidence("motion-pose-model-chooser");
  assert.ok(rows.length >= 30);
  for (const [i, r] of rows.entries()) {
    assert.ok(r.claim?.trim() && r.quote?.trim().length >= 12, `row ${i}`);
    assert.match(r.url, /^https:\/\//, `row ${i}`);
  }
  // Every row of it is cited by some cell, so none is dead weight.
  const cited = new Set(allRefs().filter(({ r }) => r[0] === "motion-pose-model-chooser").map(({ r }) => r[1]));
  for (let i = 0; i < rows.length; i++) assert.ok(cited.has(i), `motion-pose-model-chooser#${i} is not cited`);
});

test("every model family the /motion pages cover is a row, and each links a released page", () => {
  const ids = new Set(POSE_CHOOSER.models.map((m) => m.id));
  for (const id of [
    "mediapipe-lite",
    "mediapipe-full",
    "mediapipe-heavy",
    "movenet-lightning",
    "movenet-thunder",
    "movenet-multipose",
    "posenet",
    "yolo-pose",
    "rtmpose",
    "openpose",
    "alphapose",
    "apple-vision-2d",
    "apple-vision-3d",
    "ml-kit",
  ])
    assert.ok(ids.has(id), id);
  const pages = loadEnglishEntries(["/motion", "/alternatives", "/fitness-apis"], new URL("..", import.meta.url).pathname);
  for (const m of POSE_CHOOSER.models) {
    const [p, anchor] = m.page.href.split("#");
    const entry = pages.get(p);
    assert.ok(entry, `${m.id}: ${p} is not a released page`);
    if (anchor) {
      const ids = [...entry.body.matchAll(/^#{2,3} (.+)$/gm)].map((h) => h[1].toLowerCase().replace(/[^a-z0-9 -]/g, "").replace(/ /g, "-"));
      assert.ok(ids.includes(anchor), `${m.id}: no heading #${anchor} on ${p}`);
    }
  }
  assert.ok(pages.get(POSE_CHOOSER.sdk.href), "the SDK row's page");
});

test("the scheme options are the generated schemes, less the one folded into BlazePose 33", () => {
  const opts = resolved.criteria.find((c) => c.id === "scheme").options.map((o) => o.id);
  assert.deepEqual(opts, POSE_SCHEMES.map((s) => s.slug).filter((s) => s !== "ml-kit"));
  for (const m of resolved.models) for (const o of opts) assert.ok(m.cells[`scheme:${o}`], `${m.id} scheme:${o}`);
});

test("no cell ranks or crowns, and the SDK row discloses the funder without ranking", () => {
  for (const m of POSE_CHOOSER.models)
    for (const [k, c] of Object.entries(m.cells)) {
      assert.doesNotMatch(c.text ?? "", /\bbest\b|\brecommend/i, `${m.id}.${k}`);
      assert.doesNotMatch(c.text ?? "", /KinesteX/, `${m.id}.${k}`);
      assert.doesNotMatch(c.text ?? "", /licence/i, `${m.id}.${k}: US spelling`);
    }
  const sdk = POSE_CHOOSER.sdk;
  assert.equal(sdk.href, "/fitness-apis/ai-workout-tracking-apis");
  assert.match(sdk.disclosure, /KinesteX, which funds this site/);
  assert.doesNotMatch(`${sdk.title} ${sdk.text} ${sdk.label} ${sdk.disclosure}`, /\bbest\b/i);
  assert.doesNotMatch(`${sdk.title} ${sdk.text} ${sdk.label}`, /KinesteX/, "the funder is named only in the disclosure");
});

test("an unknown cell without its own reason shows the standard wording", () => {
  const u = resolved.models.flatMap((m) => Object.values(m.cells)).filter((c) => c.v === core.UNKNOWN);
  assert.ok(u.length > 0);
  for (const c of u) assert.ok(c.text === core.UNKNOWN_TEXT || c.s.length > 0, c.text);
});

test("sources are listed once and cells point at them", () => {
  const refs = resolved.models.flatMap((m) => Object.values(m.cells).flatMap((c) => c.s));
  assert.ok(resolved.sources.length < refs.length);
  for (const i of refs) assert.ok(resolved.sources[i], `source ${i}`);
  assert.equal(new Set(resolved.sources.map((s) => JSON.stringify(s))).size, resolved.sources.length);
});

test("the checker catches a missing row, a quote without the key, a foreign source, an unsourced reason and bad generated-data claims", () => {
  const f = { e: [{ url: "https://a.test/x", quote: "Runs on Android and iOS" }] };
  const keys = core.handCellKeys();
  const base = (over) => ({
    id: "m",
    name: "M",
    family: "F",
    page: { href: "/motion/x", label: "x" },
    sources: ["https://a.test/"],
    schemes: [{ slug: "coco-17", ev: [["@kp-n", "coco-17", "ankle", 2, "ankles"]] }],
    schemesComplete: null,
    cells: Object.fromEntries(keys.map((k) => [k, over[k] ?? { v: core.UNKNOWN, ev: [] }])),
  });
  const p = (over) => core.chooserProblems({ models: [base(over)], sdk: { href: "/x" } }, f, gen).join("\n");
  assert.equal(p({ "platform:ios": { v: "fits", text: "t", ev: [["e", 0, "android and ios"]] } }), "");
  assert.match(p({ "platform:ios": { v: "fits", text: "t", ev: [["e", 0, "Windows"]] } }), /quote does not contain "Windows"/);
  assert.match(p({ "platform:ios": { v: "fits", text: "t", ev: [["e", 4, "x"]] } }), /the file has no row 4/);
  assert.match(p({ "platform:ios": { v: "fits", text: "t", ev: [["gone", 0, "x"]] } }), /no evidence file/);
  assert.match(p({ "platform:ios": { v: "fits", text: "t", ev: [] } }), /says fits with no evidence/);
  assert.match(p({ "platform:ios": { v: "no", ev: [["e", 0, "iOS"]] } }), /says no with no reason/);
  assert.match(p({ "platform:ios": { v: "unknown", text: "a guess", ev: [] } }), /carries a reason only together/);
  assert.match(p({ "platform:ios": { v: "maybe", text: "t", ev: [["e", 0, "iOS"]] } }), /value "maybe"/);
  assert.match(p({ "keypoints:feet": { v: "no", text: "t", ev: [["@kp-n", "coco-17", "ankle", 3, "ankles"]] } }), /2 points match, the cell says 3/);
  assert.match(p({ "keypoints:feet": { v: "no", text: "t", ev: [["@kp-n", "nope", "x", 0, "x"]] } }), /no generated scheme nope/);
  assert.match(p({ "people:one": { v: "fits", text: "t", ev: [["@kp-used", "coco-17", "movenet", "Used in OpenPose"]] } }), /evidence does not contain/);
  assert.match(p({ "people:one": { v: "fits", text: "t", ev: [["@kp-used", "coco-17", "nobody", "x"]] } }), /no usedBy row for nobody/);
  assert.match(p({ "platform:ios": { v: "fits", text: "t", ev: [["@kp-platforms", "apple-vision-2d", "iOS"]] } }), /generated list is/);
  assert.match(p({ "keypoints:feet": { v: "fits", text: "t", ev: [["@kp-same", "coco-17", "halpe-26"]] } }), /17 vs 26 points/);
  assert.match(p({ "keypoints:feet": { v: "fits", text: "t", ev: [["@files", "ultra"]] } }), /no generated Pose Landmarker variant ultra/);
  const extra = base({});
  extra.cells.bogus = { v: "fits", text: "t", ev: [["e", 0, "iOS"]] };
  assert.match(core.chooserProblems({ models: [extra], sdk: { href: "/x" } }, f, gen).join("\n"), /cell for unknown option bogus/);
  const missing = base({});
  delete missing.cells["realtime:batch"];
  assert.match(core.chooserProblems({ models: [missing], sdk: { href: "/x" } }, f, gen).join("\n"), /m\.realtime:batch: missing/);
  const foreign = core.chooserProblems(
    { models: [{ ...base({ "platform:ios": { v: "fits", text: "t", ev: [["e", 0, "iOS"]] } }), sources: ["https://b.test/"] }], sdk: { href: "/x" } },
    f,
    gen,
  ).join("\n");
  assert.match(foreign, /a quote from https:\/\/a\.test\/x, not from https:\/\/b\.test\//);
});

test("@kp-same holds for ML Kit and BlazePose 33, and only the mouth names differ", () => {
  assert.deepEqual(core.refProblems(["@kp-same", "ml-kit", "blazepose-33"], {}, gen), []);
  const s = core.refSource(["@kp-same", "ml-kit", "blazepose-33"], {}, gen);
  assert.match(s.text, /LEFT_MOUTH \/ MOUTH_LEFT/);
  assert.match(s.text, /RIGHT_MOUTH \/ MOUTH_RIGHT/);
});

test("schemeCell: fits when documented, doesn't fit when the list is complete, else unknown", () => {
  const m = { schemes: [{ slug: "coco-17", ev: [["x", 0, "k"]] }], schemesComplete: null };
  assert.equal(core.schemeCell(m, "coco-17", gen).v, core.FITS);
  assert.equal(core.schemeCell(m, "halpe-26", gen).v, core.UNKNOWN);
  assert.equal(core.schemeCell({ ...m, schemesComplete: { text: "only 17", ev: [["x", 0, "k"]] } }, "halpe-26", gen).v, core.NO_FIT);
});

test("the share hash round-trips and drops anything it does not know", () => {
  const criteria = resolved.criteria;
  const choice = { platform: "ios", people: "several", keypoints: ["world3d", "feet"], scheme: "coco-17", license: "closed", realtime: "phone" };
  const enc = core.encodeChoice(choice);
  assert.equal(enc, "pose-model-chooser?platform=ios&people=several&keypoints=feet,world3d&scheme=coco-17&license=closed&realtime=phone");
  assert.deepEqual(core.decodeChoice(`#${enc}`, criteria), { ...choice, keypoints: ["feet", "world3d"] });
  assert.equal(core.encodeChoice(core.emptyChoice()), "");
  assert.deepEqual(core.decodeChoice("#pose-model-chooser?platform=windows-phone&keypoints=tail,face&scheme=nope&x=1", criteria), {
    ...core.emptyChoice(),
    keypoints: ["face"],
  });
  assert.deepEqual(core.decodeChoice("#answer", criteria), core.emptyChoice());
  assert.deepEqual(core.decodeChoice("", criteria), core.emptyChoice());
});

test("evaluate orders by constraints met, then by name, and lists full fits alphabetically", () => {
  const cell = (v) => ({ v, text: "t", s: [] });
  const models = [
    { id: "b", name: "Beta", cells: { "platform:ios": cell("fits"), "people:one": cell("fits") } },
    { id: "a", name: "Alpha", cells: { "platform:ios": cell("fits"), "people:one": cell("unknown") } },
    { id: "c", name: "Ceta", cells: { "platform:ios": cell("fits"), "people:one": cell("fits") } },
    { id: "d", name: "Delta", cells: { "platform:ios": cell("no"), "people:one": cell("no") } },
  ];
  const e = core.evaluate(models, { ...core.emptyChoice(), platform: "ios", people: "one" });
  assert.deepEqual(e.keys, ["platform:ios", "people:one"]);
  assert.deepEqual(e.results.map((r) => r.model.name), ["Beta", "Ceta", "Alpha", "Delta"]);
  assert.deepEqual(e.results.map((r) => [r.met, r.failed, r.unknown]), [[2, 0, 0], [2, 0, 0], [1, 0, 1], [0, 2, 0]]);
  assert.deepEqual(e.fitsAll.map((m) => m.name), ["Beta", "Ceta"]);
  const none = core.evaluate(models, core.emptyChoice());
  assert.deepEqual(none.fitsAll, []);
  assert.deepEqual(none.results.map((r) => r.model.name), ["Alpha", "Beta", "Ceta", "Delta"]);
});

test("on the real data, a few constraint sets give the answers their sources support", () => {
  const fit = (choice) => core.evaluate(resolved.models, { ...core.emptyChoice(), ...choice }).fitsAll.map((m) => m.id);
  // Several people on iOS: YOLO (Core ML export) and Apple's 2D request; ML Kit is one person only.
  const several = fit({ platform: "ios", people: "several" });
  assert.ok(several.includes("yolo-pose") && several.includes("apple-vision-2d") && several.includes("movenet-multipose"));
  assert.ok(!several.includes("ml-kit") && !several.includes("apple-vision-3d"));
  // A closed-source commercial app rules out the AGPL and noncommercial licenses.
  const closed = fit({ license: "closed" });
  for (const id of ["yolo-pose", "openpose", "alphapose"]) assert.ok(!closed.includes(id), id);
  assert.ok(closed.includes("mediapipe-full") && closed.includes("movenet-lightning"));
  // Halpe 26 is RTMPose's and AlphaPose's.
  assert.deepEqual(fit({ scheme: "halpe-26" }), ["alphapose", "rtmpose"]);
  // 3D from one camera: MediaPipe's world landmarks and Apple's 3D request.
  assert.deepEqual(fit({ keypoints: ["world3d"] }).sort(), ["apple-vision-3d", "mediapipe-full", "mediapipe-heavy", "mediapipe-lite"]);
  const n = resolved.models.length * Object.keys(resolved.models[0].cells).length;
  const unknown = resolved.models.flatMap((m) => Object.values(m.cells)).filter((c) => c.v === core.UNKNOWN).length;
  console.log(`# ${resolved.models.length} models, ${n} cells, ${unknown} unknown, ${resolved.sources.length} distinct sources`);
});
