/**
 * Tests for src/lib/keypointConvert.mjs, the data converter on
 * /tools/keypoint-playground#convert.
 *
 * Run: npm run test:keypoint-convert   (node --test; Node strips the data module's types)
 *
 * It runs on the real generated dataset (src/data/poseKeypoints.ts) for every
 * ordered pair of schemes: the converter fills a target joint only from a
 * pair mappingBetween() emits, round trips keep exactly the shared joints,
 * every accepted shape converts (one person and several), malformed input
 * fails with a message, and the Python and JavaScript the page hands out give
 * the same output as the page's own converter on the same input.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const src = new URL("../src/", import.meta.url);
const data = await import(new URL("data/poseKeypoints.ts", src).href);
const mapping = await import(new URL("lib/keypointMapping.mjs", src).href);
const lib = await import(new URL("lib/keypointConvert.mjs", src).href);

const SCHEMES = data.POSE_SCHEMES;
const XW = data.POSE_CROSSWALK;
const SLUGS = SCHEMES.map((s) => s.slug);
const META = {
  url: "https://aifitnessapi.com/tools/keypoint-playground#convert?from=a&to=b",
  rule: "Two points share a crosswalk row only when their names are identical after lowercasing.",
  meta: Object.fromEntries(
    SCHEMES.map((s) => {
      // As the page builds it: the scheme's own source (sourceById in poseKeypointPages.ts).
      const source = data.POSE_SOURCES.find((x) => x.id === s.sourceId);
      return [s.slug, { name: s.name, nameSource: s.nameSource, url: source.page, read: source.fetchedOn }];
    }),
  ),
};
const allPairs = () => SLUGS.flatMap((a) => SLUGS.filter((b) => b !== a).map((b) => [a, b]));
const conv = (a, b) => lib.indexMap(SCHEMES, XW, a, b);
const n = (slug) => SCHEMES.find((s) => s.slug === slug).points.length;

// Made-up values that identify the source position: x = i, y = i + 0.5.
const rows = (k, off = 0) => Array.from({ length: k }, (_, i) => [i + off, i + off + 0.5, 0.9]);
const objects = (k) => Array.from({ length: k }, (_, i) => ({ x: i, y: i + 0.5, z: -0.25, visibility: 0.75 }));
const flat = (k, stride) => Array.from({ length: k }, (_, i) => [i, i + 0.5, 0.9, -1].slice(0, stride)).flat();
const cocoKp = (k) => Array.from({ length: k }, (_, i) => [i, i + 0.5, i % 3]).flat();

test("a scheme's list position is its source index wherever the source gives one", () => {
  for (const s of SCHEMES) {
    if (!s.indexed) continue;
    s.points.forEach((p, i) => assert.equal(p.index, i, `${s.slug} ${p.name}`));
  }
});

test("every filled target joint comes from a pair mappingBetween emits, and nothing else is filled", () => {
  for (const [a, b] of allPairs()) {
    const c = conv(a, b);
    const m = mapping.mappingBetween(SCHEMES, XW, a, b);
    const pairs = new Map(m.pairs.map((x) => [`${x.to.index}|${x.to.name}`, x.from]));
    let filled = 0;
    c.map.forEach((i, j) => {
      const t = c.to.points[j];
      const want = pairs.get(`${t.index}|${t.name}`);
      if (i === null) {
        assert.equal(want, undefined, `${a}->${b} leaves ${t.name} empty but a pair exists`);
        return;
      }
      filled++;
      const f = c.from.points[i];
      assert.ok(want, `${a}->${b} fills ${t.name} without a pair`);
      assert.equal(f.name, want.name);
      assert.equal(f.index, want.index);
    });
    assert.equal(filled, m.pairs.length, `${a}->${b}`);
    assert.equal(c.pairs, m.pairs.length);
    assert.equal(c.emptyTargets.length, c.to.points.length - filled);
    assert.deepEqual(c.droppedSources, m.unmappedFrom);
  }
  assert.equal(conv("coco-17", "coco-17"), null);
  assert.equal(conv("coco-17", "nope"), null);
});

test("round trip BlazePose 33 -> COCO 17 -> BlazePose 33 keeps the 17 shared joints and nulls the other 16", () => {
  const pts = objects(33);
  const there = lib.convertValue(conv("blazepose-33", "coco-17"), pts).output;
  assert.equal(there.length, 17);
  assert.ok(there.every((p) => p !== null), "every COCO 17 name is in BlazePose 33");
  const back = lib.convertValue(conv("coco-17", "blazepose-33"), there).output;
  assert.equal(back.length, 33);
  const kept = back.flatMap((p, i) => (p === null ? [] : [i]));
  assert.equal(kept.length, 17);
  for (const i of kept) assert.deepEqual(back[i], pts[i]);
  const nulled = SCHEMES.find((s) => s.slug === "blazepose-33").points.filter((_, i) => back[i] === null).map((p) => p.name);
  assert.ok(nulled.includes("LEFT_EYE_INNER") && nulled.includes("LEFT_HEEL") && nulled.includes("RIGHT_FOOT_INDEX"));
});

test("for every pair, A -> B -> A returns each shared joint unchanged and nulls the rest", () => {
  for (const [a, b] of allPairs()) {
    const pts = rows(n(a));
    const back = lib.convertValue(conv(b, a), lib.convertValue(conv(a, b), pts).output).output;
    const shared = new Set(conv(a, b).map.filter((i) => i !== null));
    back.forEach((p, i) => assert.deepEqual(p, shared.has(i) ? pts[i] : null, `${a}->${b}->${a} at ${i}`));
  }
});

test("each input shape converts into the same shape family", () => {
  const c = conv("coco-17", "blazepose-33");
  // Flat arrays with 2, 3 and 4 values per point; empty joints are null per value.
  for (const k of [2, 3, 4]) {
    const r = lib.convertValue(c, flat(17, k));
    assert.equal(r.shape, "flat");
    assert.equal(r.stride, k);
    assert.equal(r.output.length, 33 * k);
    assert.deepEqual(r.output.slice(0, k), flat(17, k).slice(0, k)); // NOSE <- nose
    assert.deepEqual(r.output.slice(k, 2 * k), Array(k).fill(null)); // LEFT_EYE_INNER
    assert.deepEqual(r.output.slice(25 * k, 26 * k), flat(17, k).slice(13 * k, 14 * k)); // LEFT_KNEE <- left_knee
  }
  // The same flat [x, y, v] array, read as COCO: empty joints are 0, 0, 0.
  const asCoco = lib.convertValue(c, cocoKp(17), { cocoFlat: true });
  assert.deepEqual(asCoco.output.slice(3, 6), [0, 0, 0]);
  assert.ok(lib.looksLikeCocoFlat(cocoKp(17), 17));
  assert.ok(!lib.looksLikeCocoFlat(flat(17, 3), 17));

  const r = lib.convertValue(c, rows(17));
  assert.equal(r.shape, "rows");
  assert.deepEqual(r.output[25], [13, 13.5, 0.9]);
  assert.equal(r.output[1], null);

  const o = lib.convertValue(c, objects(17));
  assert.equal(o.shape, "objects");
  assert.deepEqual(o.output[0], { x: 0, y: 0.5, z: -0.25, visibility: 0.75 });
  assert.equal(o.output[32], null);

  // A COCO annotation: other fields are kept, num_keypoints recounted as v > 0.
  const ann = { id: 7, image_id: 3, bbox: [1, 2, 3, 4], num_keypoints: 11, keypoints: cocoKp(17) };
  const a = lib.convertValue(conv("coco-17", "halpe-26"), ann);
  assert.equal(a.shape, "annotation");
  assert.equal(a.stride, 3);
  assert.equal(a.output.id, 7);
  assert.deepEqual(a.output.bbox, [1, 2, 3, 4]);
  assert.equal(a.output.keypoints.length, 26 * 3);
  const vs = a.output.keypoints.filter((_, i) => i % 3 === 2);
  assert.equal(a.output.num_keypoints, vs.filter((v) => v > 0).length);
  assert.deepEqual(a.output.keypoints.slice(17 * 3), Array(9 * 3).fill(0)); // Halpe's extra 9 stay 0, 0, 0
  // Without num_keypoints in the input, none is added.
  assert.ok(!("num_keypoints" in lib.convertValue(conv("coco-17", "halpe-26"), { keypoints: cocoKp(17) }).output));

  // An object whose keypoints are a list of points (TF.js pose-detection style).
  const pose = { score: 0.8, keypoints: objects(17) };
  const p = lib.convertValue(c, pose);
  assert.equal(p.shape, "annotation");
  assert.equal(p.stride, null);
  assert.equal(p.output.score, 0.8);
  assert.equal(p.output.keypoints[1], null);

  // Nulls in the input (a converted result pasted back) pass through.
  const withNull = rows(17);
  withNull[5] = null;
  assert.equal(lib.convertValue(c, withNull).output[11], null);
});

test("several people are converted person by person, in order", () => {
  const c = conv("coco-17", "blazepose-33");
  const one = lib.convertValue(c, rows(17)).output;
  const two = lib.convertValue(c, rows(17, 100)).output;
  const r = lib.convertValue(c, [rows(17), rows(17, 100)]);
  assert.equal(r.multi, true);
  assert.equal(r.people, 2);
  assert.equal(r.shape, "rows");
  assert.deepEqual(r.output, [one, two]);

  const f = lib.convertValue(c, [flat(17, 3), flat(17, 3)]);
  assert.equal(f.multi, true);
  assert.equal(f.shape, "flat");
  assert.equal(f.output[1].length, 99);

  const o = lib.convertValue(c, [objects(17), objects(17), objects(17)]);
  assert.equal(o.people, 3);
  assert.equal(o.shape, "objects");

  const anns = lib.convertValue(c, [{ keypoints: cocoKp(17) }, { keypoints: cocoKp(17) }]);
  assert.equal(anns.shape, "annotation");
  assert.equal(anns.output[1].keypoints.length, 99);

  // 17 people of flat COCO arrays is still 17 people, not one person's rows.
  const many = lib.convertValue(c, Array.from({ length: 17 }, () => flat(17, 2)));
  assert.equal(many.multi, true);
  assert.equal(many.people, 17);
});

test("malformed input fails with a message, never a partial result", () => {
  const c = conv("coco-17", "blazepose-33");
  const bad = (fn, re) => assert.throws(fn, (e) => e instanceof lib.ConvertError && re.test(e.message));
  bad(() => lib.parseInput(""), /Paste/);
  bad(() => lib.parseInput("[1, 2,"), /not valid JSON/);
  bad(() => lib.parseInput("[None, 1]"), /not valid JSON.*None/);
  bad(() => lib.convertValue(c, flat(17, 3).slice(0, 50)), /34, 51 or 68 numbers\. This one has 50/);
  bad(() => lib.convertValue(c, Array(17 * 5).fill(0.5)), /2, 3 or 4 values per point/);
  bad(() => lib.convertValue(c, rows(16)), /17 points/);
  bad(() => lib.convertValue(c, objects(33)), /17 points/);
  bad(() => lib.convertValue(c, { keypoints: cocoKp(16) }), /51 numbers/);
  bad(() => lib.convertValue(c, { keypoints: objects(5) }), /17 entries; this one has 5/);
  bad(() => lib.convertValue(c, 42), /Not a shape/);
  bad(() => lib.convertValue(c, "x"), /Not a shape/);
  bad(() => lib.convertValue(c, { landmarks: [] }), /Not a shape/);
  bad(() => lib.convertValue(c, []), /Not a shape/);
  bad(() => lib.convertValue(c, [rows(17), objects(17)]), /different shapes/);
  bad(() => lib.convertValue(c, [rows(17), rows(16)]), /Person 2 is not/);
  bad(() => lib.convertValue(c, [flat(17, 3), flat(17, 3).slice(0, 3)]), /Person 2: /);
  bad(() => lib.convertValue(c, [rows(17), "x"]), /Not a shape/);
  bad(() => lib.convertValue(null, rows(17)), /two different schemes/);
  bad(() => lib.convertValue(c, [[1, 2], { x: 1 }]), /list of 17 entries; this list has 2/);
});

test("the address holds only the two schemes, and bad values fall back", () => {
  const D = { from: "blazepose-33" };
  assert.equal(lib.parseConvertHash(SCHEMES, XW, "", D), null);
  assert.equal(lib.parseConvertHash(SCHEMES, XW, "#convert", D), null, "a bare anchor is not state");
  assert.equal(lib.parseConvertHash(SCHEMES, XW, "#other?from=coco-17", D), null);
  assert.deepEqual(lib.parseConvertHash(SCHEMES, XW, lib.convertHash("halpe-26", "coco-17"), D), { from: "halpe-26", to: "coco-17" });
  assert.deepEqual(lib.parseConvertHash(SCHEMES, XW, "#convert?from=nope&to=zzz", D), { from: "blazepose-33", to: "coco-17" });
  assert.deepEqual(lib.parseConvertHash(SCHEMES, XW, "#convert?from=coco-17&to=coco-17", D), { from: "coco-17", to: "blazepose-33" });
  // A source-only link (the scheme pages' pointer) gets defaultTarget().
  for (const s of SLUGS) {
    const st = lib.parseConvertHash(SCHEMES, XW, `#convert?from=${s}`, D);
    assert.equal(st.from, s);
    assert.notEqual(st.to, s);
    assert.equal(st.to, lib.defaultTarget(SCHEMES, XW, s));
  }
  // OpenPose's side letters reach COCO 17 through its own COCO exporter, so its preset is COCO 17.
  assert.equal(lib.defaultTarget(SCHEMES, XW, "openpose-body-25"), "coco-17");
  assert.equal(lib.defaultTarget(SCHEMES, XW, "openpose-coco-18"), "coco-17");
  assert.equal(lib.defaultTarget(SCHEMES, XW, "halpe-26"), "coco-17");
});

/** The vector quoted in a scheme's keyRule evidence, parsed from the quote itself. */
const quotedVector = (s) => {
  const q = s.keyRule.evidence.map((e) => /indexesInCocoOrder = std::vector<int>\{([^}]*)\}/.exec(e)?.[1]).find(Boolean);
  assert.ok(q, `${s.slug} keyRule quotes no vector`);
  return q.split(",").map((x) => Number(x.trim()));
};

test("OpenPose -> COCO 17 fills all 17 COCO points, in exactly the order OpenPose's cocoJsonSaver.cpp vector gives", () => {
  for (const slug of ["openpose-body-25", "openpose-coco-18"]) {
    const s = SCHEMES.find((x) => x.slug === slug);
    const vector = quotedVector(s);
    assert.deepEqual(s.keyRule.cocoOrder, vector, `${slug} cocoOrder is the quoted vector`);
    assert.match(s.keyRule.url, /^https:\/\/github\.com\/CMU-Perceptual-Computing-Lab\/openpose\/blob\/[0-9a-f]{40}\/src\/openpose\/filestream\/cocoJsonSaver\.cpp$/);
    const c = conv(slug, "coco-17");
    assert.equal(c.pairs, 17, `${slug} -> COCO 17 pairs`);
    assert.deepEqual(c.emptyTargets, [], `${slug} -> COCO 17 leaves no joint empty`);
    // Target position k comes from source position vector[k]: the exporter's own order.
    assert.deepEqual(c.map, vector, `${slug} -> COCO 17 index map`);
    // And on data: COCO position k receives the OpenPose point at index vector[k].
    const out = lib.convertValue(c, rows(n(slug))).output;
    assert.deepEqual(out.map((r) => r[0]), vector);
    // Back the other way, every one of those 17 OpenPose parts is filled from its COCO point.
    const back = conv("coco-17", slug);
    vector.forEach((opIndex, k) => assert.equal(back.map[opIndex], k, `${slug} ${opIndex} <- COCO ${k}`));
    // Parts the exporter does not list (the neck, BODY_25's mid hip and feet) stay empty from COCO.
    const listed = new Set(vector);
    for (const p of s.points) if (!listed.has(p.index)) assert.equal(back.map[p.index], null, `${slug} ${p.name} must not be filled from COCO`);
  }
});

test("generated code for an OpenPose pair says where its side letters come from", () => {
  const s = SCHEMES.find((x) => x.slug === "openpose-body-25");
  for (const code of [lib.pythonCode(conv("openpose-body-25", "coco-17"), META), lib.jsCode(conv("coco-17", "openpose-body-25"), META)]) {
    assert.ok(code.includes(s.keyRule.url), "exporter link in the header");
  }
  assert.ok(!lib.pythonCode(conv("blazepose-33", "coco-17"), META).includes("cocoJsonSaver"), "no OpenPose note on a pair without OpenPose");
});

test("generated code names both schemes, the page and each order's source", () => {
  for (const [a, b] of [["blazepose-33", "coco-17"], ["apple-vision-2d", "halpe-26"]]) {
    const c = conv(a, b);
    for (const code of [lib.pythonCode(c, META), lib.jsCode(c, META)]) {
      assert.ok(code.includes(META.url));
      for (const s of [a, b]) {
        assert.ok(code.includes(META.meta[s].name), `${s} name`);
        assert.ok(code.includes(META.meta[s].url), `${s} source url`);
        assert.ok(code.includes(META.meta[s].nameSource), `${s} order source`);
      }
      for (const p of c.emptyTargets) assert.ok(code.includes(p.name), `${a}->${b} does not name empty ${p.name}`);
    }
    const j = JSON.parse(lib.mappingJson(c, META));
    assert.equal(j.map.length, c.to.points.length);
    assert.deepEqual(j.map.map((x) => (x.from ? x.from.position : null)), c.map);
    assert.equal(j.matched, c.pairs);
    assert.equal(j.from.source, META.meta[a].url);
  }
  assert.equal(lib.pythonCode(null, META), "");
});

/** Every ordered pair, every shape: the input and the page's own output. */
function cases() {
  const out = [];
  for (const [a, b] of allPairs()) {
    const c = conv(a, b);
    const k = n(a);
    const add = (fn, args, value, opts) => out.push({ pair: `${a}__${b}`, fn, args, want: lib.convertValue(c, value, opts).output, multi: false });
    add("points", [rows(k)], rows(k));
    add("points", [objects(k)], objects(k));
    add("flat", [flat(k, 2)], flat(k, 2));
    add("flat", [flat(k, 4)], flat(k, 4));
    add("flat0", [cocoKp(k)], cocoKp(k), { cocoFlat: true });
    add("annotation", [{ id: 1, num_keypoints: k, keypoints: cocoKp(k) }], { id: 1, num_keypoints: k, keypoints: cocoKp(k) });
    add("annotation", [{ score: 0.5, keypoints: objects(k) }], { score: 0.5, keypoints: objects(k) });
    const people = [rows(k), rows(k, 100)];
    out.push({ pair: `${a}__${b}`, fn: "points", args: people, want: lib.convertValue(c, people).output, multi: true });
  }
  return out;
}

test("the generated JavaScript gives the page's output on every pair and shape", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kp-convert-js-"));
  try {
    const mods = {};
    for (const [a, b] of allPairs()) {
      const file = path.join(dir, `${a}__${b}.mjs`);
      fs.writeFileSync(file, lib.jsCode(conv(a, b), META));
      mods[`${a}__${b}`] = await import(new URL(`file://${file}`).href);
    }
    const call = (m, fn, x) =>
      fn === "points" ? m.convertPoints(x) : fn === "flat" ? m.convertFlat(x) : fn === "flat0" ? m.convertFlat(x, 0) : m.convertAnnotation(x);
    for (const t of cases()) {
      const m = mods[t.pair];
      const got = t.multi ? t.args.map((x) => call(m, t.fn, x)) : call(m, t.fn, t.args[0]);
      assert.deepEqual(got, t.want, `${t.pair} ${t.fn}`);
    }
    // And it refuses what the page refuses.
    const m = mods["coco-17__blazepose-33"];
    assert.throws(() => m.convertPoints(rows(16)));
    assert.throws(() => m.convertFlat(flat(17, 3).slice(1)));
    assert.throws(() => m.convertAnnotation({ keypoints: cocoKp(16) }));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("the generated Python gives the page's output on every pair and shape", (t) => {
  const py = "python3";
  try {
    execFileSync(py, ["--version"]);
  } catch {
    t.skip("python3 not available");
    return;
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kp-convert-py-"));
  try {
    for (const [a, b] of allPairs()) fs.writeFileSync(path.join(dir, `${a}__${b}.py`.replace(/-/g, "_")), lib.pythonCode(conv(a, b), META));
    const all = cases();
    const runner = `
import importlib.util, json, os, sys
d = sys.argv[1]
mods = {}
def mod(pair):
    name = pair.replace("-", "_")
    if name not in mods:
        spec = importlib.util.spec_from_file_location(name, os.path.join(d, name + ".py"))
        m = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(m)
        mods[name] = m
    return mods[name]
def call(m, fn, x):
    if fn == "points": return m.convert_points(x)
    if fn == "flat": return m.convert_flat(x)
    if fn == "flat0": return m.convert_flat(x, fill=0)
    return m.convert_annotation(x)
out = []
for c in json.load(sys.stdin):
    m = mod(c["pair"])
    out.append([call(m, c["fn"], x) for x in c["args"]] if c["multi"] else call(m, c["fn"], c["args"][0]))
m = mod("coco-17__blazepose-33")
for bad in (lambda: m.convert_points([[0, 0]] * 16), lambda: m.convert_flat([0] * 50), lambda: m.convert_annotation({"keypoints": [0] * 48})):
    try:
        bad()
        out.append("no error")
    except ValueError:
        pass
print(json.dumps(out))
`;
    const res = JSON.parse(execFileSync(py, ["-I", "-c", runner, dir], { input: JSON.stringify(all), maxBuffer: 1 << 28 }).toString());
    assert.equal(res.length, all.length, "a malformed call did not raise");
    all.forEach((c, i) => assert.deepEqual(res[i], c.want, `${c.pair} ${c.fn}`));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("formatted output parses back to the same value", () => {
  const c = conv("blazepose-33", "coco-17");
  for (const v of [flat(33, 3), rows(33), objects(33), { keypoints: cocoKp(33), num_keypoints: 3 }, [rows(33), rows(33)]]) {
    const r = lib.convertValue(c, v);
    assert.deepEqual(JSON.parse(lib.formatJson(r.output, r.stride ?? 3)), r.output);
  }
});

test("links from other pages put the pair in the query and keep #convert a real id", () => {
  assert.equal(lib.convertQuery("halpe-26", "coco-17"), "?from=halpe-26&to=coco-17#convert");
  const q = new URLSearchParams(lib.convertQuery("halpe-26", "coco-17").split("#")[0]);
  assert.deepEqual(lib.parseConvertHash(SCHEMES, XW, `#convert?${q}`, { from: "coco-17" }), { from: "halpe-26", to: "coco-17" });
});
