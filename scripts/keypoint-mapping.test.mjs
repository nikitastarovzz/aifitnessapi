/**
 * Tests for src/lib/keypointMapping.mjs, the core of /tools/keypoint-playground.
 *
 * Run: npm run test:keypoints   (node --test; Node strips the data module's types)
 *
 * It runs on the real generated dataset, so a regeneration that changes the
 * crosswalk is checked here as well as in the build: every pair the tool can
 * emit must be a crosswalk row of the dataset, and A -> B -> A must return
 * every point it started from.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const src = new URL("../src/", import.meta.url);
const data = await import(new URL("data/poseKeypoints.ts", src).href);
const lib = await import(new URL("lib/keypointMapping.mjs", src).href);
const layout = await import(new URL("lib/keypointLayout.mjs", src).href);
const rule = await import(new URL("../scripts/lib/openposeKeyRule.mjs", import.meta.url).href);

const SCHEMES = data.POSE_SCHEMES;
const XW = data.POSE_CROSSWALK;
const SLUGS = SCHEMES.map((s) => s.slug);
const META = { fetchedOn: data.POSE_KEYPOINTS_FETCHED_ON, url: "https://example.test/" };

const allPairs = () => {
  const out = [];
  for (const a of SLUGS) for (const b of SLUGS) if (a !== b) out.push([a, b]);
  return out;
};

test("keys are unique inside each scheme (the tool selects a joint by key)", () => {
  for (const s of SCHEMES) {
    const keys = s.points.map((p) => p.key);
    assert.equal(new Set(keys).size, keys.length, s.slug);
  }
});

test("a crosswalk row has at most one cell per scheme, and every cell is a real point", () => {
  for (const r of XW) {
    const seen = new Set();
    for (const c of r.cells) {
      assert.ok(!seen.has(c.scheme), `${r.key} has two ${c.scheme} cells`);
      seen.add(c.scheme);
      const s = SCHEMES.find((x) => x.slug === c.scheme);
      assert.ok(s, c.scheme);
      assert.ok(s.points.some((p) => p.key === r.key && p.name === c.name && p.index === c.index), `${r.key} ${c.scheme}`);
    }
  }
});

test("every emitted pair exists in the dataset's crosswalk", () => {
  let n = 0;
  for (const [a, b] of allPairs()) {
    const m = lib.mappingBetween(SCHEMES, XW, a, b);
    for (const x of m.pairs) {
      const row = XW.find((r) => r.key === x.key);
      assert.ok(row, `${a}->${b} ${x.key} has no crosswalk row`);
      assert.ok(row.cells.some((c) => c.scheme === a && c.name === x.from.name && c.index === x.from.index), `${a} cell ${x.key}`);
      assert.ok(row.cells.some((c) => c.scheme === b && c.name === x.to.name && c.index === x.to.index), `${b} cell ${x.key}`);
      n++;
    }
    // Nothing is both mapped and unmapped, and nothing is lost.
    assert.equal(m.pairs.length + m.unmappedFrom.length, m.from.points.length, `${a}->${b}`);
  }
  assert.ok(n > 0);
});

test("pairs are exactly the crosswalk rows both schemes appear in (none missed, none added)", () => {
  for (const [a, b] of allPairs()) {
    const expected = XW.filter((r) => r.cells.some((c) => c.scheme === a) && r.cells.some((c) => c.scheme === b)).map((r) => r.key).sort();
    const got = lib.mappingBetween(SCHEMES, XW, a, b).pairs.map((x) => x.key).sort();
    assert.deepEqual(got, expected, `${a}->${b}`);
  }
});

test("round trips are consistent: A -> B -> A returns the starting point, and B -> A is A -> B reversed", () => {
  for (const [a, b] of allPairs()) {
    const ab = lib.mappingBetween(SCHEMES, XW, a, b);
    const ba = lib.mappingBetween(SCHEMES, XW, b, a);
    assert.equal(ab.pairs.length, ba.pairs.length, `${a}<->${b}`);
    const back = new Map(ba.pairs.map((x) => [`${x.from.index}|${x.from.name}`, x.to]));
    for (const x of ab.pairs) {
      const r = back.get(`${x.to.index}|${x.to.name}`);
      assert.ok(r, `${a}->${b}->${a} lost ${x.from.name}`);
      assert.equal(r.index, x.from.index);
      assert.equal(r.name, x.from.name);
    }
    // Injective both ways: no two from-points land on one to-point.
    assert.equal(new Set(ab.pairs.map((x) => `${x.to.index}|${x.to.name}`)).size, ab.pairs.length);
    assert.deepEqual(ab.unmappedTo.map((p) => p.key).sort(), ba.unmappedFrom.map((p) => p.key).sort());
  }
});

test("a key without a crosswalk row is in no other scheme, and the dataset's own unmapped flag agrees", () => {
  for (const s of SCHEMES) {
    for (const p of s.points) {
      const j = lib.jointAcross(SCHEMES, XW, s.slug, p.key);
      const others = j.cells.filter((c) => c.scheme !== s.slug && c.point);
      assert.deepEqual(others.map((c) => c.scheme).sort(), [...p.sharedWith].sort(), `${s.slug} ${p.name}`);
    }
  }
});

test("same scheme or unknown scheme gives no mapping rather than an invented one", () => {
  assert.equal(lib.mappingBetween(SCHEMES, XW, "coco-17", "coco-17"), null);
  assert.equal(lib.mappingBetween(SCHEMES, XW, "coco-17", "nope"), null);
  assert.equal(lib.snippet(null, "ts", META), "");
});

test("TypeScript snippets evaluate to exactly the pairs (Node strips the types)", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kp-ts-"));
  try {
    for (const [a, b] of allPairs()) {
      const m = lib.mappingBetween(SCHEMES, XW, a, b);
      const code = lib.snippet(m, "ts", META);
      const file = path.join(dir, `${a}__${b}.ts`);
      fs.writeFileSync(file, code);
      const mod = await import(new URL(`file://${file}`).href);
      const obj = Object.values(mod)[0];
      const want = Object.fromEntries(m.pairs.map((x) => [x.from.index ?? x.from.name, x.to.index ?? x.to.name]));
      assert.deepEqual({ ...obj }, want, `${a}->${b}`);
      if (m.pairs.length === 0) assert.match(code, /no name equivalence/);
      for (const p of m.unmappedFrom) assert.ok(code.includes(lib.label(p)), `${a}->${b} omits unmapped ${p.name}`);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("Python snippets evaluate to exactly the pairs", (t) => {
  let py = "python3";
  try {
    execFileSync(py, ["--version"]);
  } catch {
    t.skip("python3 not available");
    return;
  }
  const cases = allPairs().map(([a, b]) => {
    const m = lib.mappingBetween(SCHEMES, XW, a, b);
    return { id: `${a}->${b}`, code: lib.snippet(m, "py", META), want: m.pairs.map((x) => [x.from.index ?? x.from.name, x.to.index ?? x.to.name]) };
  });
  const runner = `
import json, sys
cases = json.load(sys.stdin)
bad = []
for c in cases:
    ns = {}
    exec(c["code"], ns)
    d = [v for k, v in ns.items() if not k.startswith("__")][0]
    if sorted(map(list, d.items()), key=str) != sorted(c["want"], key=str):
        bad.append(c["id"])
print(json.dumps(bad))
`;
  const out = execFileSync(py, ["-I", "-c", runner], { input: JSON.stringify(cases) }).toString();
  assert.deepEqual(JSON.parse(out), []);
});

test("URL state: only values the dataset holds are accepted", () => {
  const d = { from: "coco-17", to: "blazepose-33", joint: "leftknee" };
  assert.deepEqual(lib.parseState(SCHEMES, "?from=openpose-body-25&to=coco-17&joint=leftshoulder", d), {
    from: "openpose-body-25",
    to: "coco-17",
    joint: "leftshoulder",
  });
  // A link from before OpenPose's side letters were read through its exporter still selects the same joint.
  assert.equal(lib.parseState(SCHEMES, "?from=openpose-body-25&to=coco-17&joint=lshoulder", d).joint, "leftshoulder");
  assert.equal(lib.parseState(SCHEMES, "?from=openpose-body-25&joint=lbigtoe", d).joint, "lbigtoe");
  // A joint the from-scheme lacks still falls back (COCO 18 has no feet).
  assert.equal(lib.parseState(SCHEMES, "?from=openpose-coco-18&joint=lbigtoe", d).joint, "leftknee");
  assert.deepEqual(lib.parseState(SCHEMES, "?from=bogus&to=coco-17&joint=zzz", d).from, "coco-17");
  const same = lib.parseState(SCHEMES, "?from=coco-17&to=coco-17", d);
  assert.notEqual(same.to, same.from);
  // A joint the from-scheme lacks falls back to one it has.
  const s = lib.parseState(SCHEMES, "?from=openpose-coco-18&joint=leftknee", d);
  assert.ok(SCHEMES.find((x) => x.slug === "openpose-coco-18").points.some((p) => p.key === s.joint));
});

test("layout positions are drawn only for keys some scheme has", () => {
  const keys = new Set(SCHEMES.flatMap((s) => s.points.map((p) => p.key)));
  for (const k of Object.keys(layout.LAYOUT)) assert.ok(keys.has(k), `layout key ${k} is in no scheme`);
  // Every point outside COCO-WholeBody's face and hand blocks has a drawn position.
  for (const s of SCHEMES) {
    for (const p of s.points) {
      if (s.slug === "coco-wholebody-133" && /^(face|lefthand|righthand|left(thumb|forefinger|middlefinger|ringfinger|pinkyfinger)|right(thumb|forefinger|middlefinger|ringfinger|pinkyfinger))/.test(p.key) && !layout.LAYOUT[p.key]) continue;
      assert.ok(layout.LAYOUT[p.key], `${s.slug} ${p.name} has no drawn position`);
    }
  }
});

// ── OpenPose's side letters, proved from its COCO JSON exporter ────────────
const OPENPOSE = SCHEMES.filter((s) => s.keyRule);
const COCO = SCHEMES.find((s) => s.slug === "coco-17");
/** The exporter's body branch rebuilt from the lines the dataset quotes (whitespace collapsed). */
const quotedCpp = (mutate = (q) => q) =>
  `if (cocoJsonFormat == CocoJsonFormat::Body)\n{\n${OPENPOSE.map((s) => mutate(s.keyRule.evidence.at(-1), s)).join("\n")}\n}\nelse if (cocoJsonFormat == CocoJsonFormat::Foot)\n{}\n`;
const cached = path.join(new URL("..", import.meta.url).pathname, ".cache/pose-keypoints/openposeCocoJson.txt");

test("OpenPose: both schemes carry the exporter's rule, and only they do", () => {
  assert.deepEqual(OPENPOSE.map((s) => s.slug), ["openpose-body-25", "openpose-coco-18"]);
  for (const s of SCHEMES) if (!s.keyRule) assert.ok(s.points.every((p) => p.keyProof === null && p.key === rule.keyOf(p.name)), `${s.slug} keeps the plain key`);
  for (const s of OPENPOSE) {
    assert.equal(s.points.filter((p) => p.keyProof).length, 17, s.slug);
    assert.equal(s.keyRule.evidence[0], "if (cocoJsonFormat == CocoJsonFormat::Body)");
    for (const p of s.points) {
      // Names are copied as OpenPose spells them; only the key changes.
      assert.match(p.name, /^[A-Z][A-Za-z]+$/);
      assert.equal(p.key, p.keyProof ? rule.lrKey(p.name) : rule.keyOf(p.name), `${s.slug} ${p.name}`);
    }
    // The parts the exporter does not list keep their plain key and join nothing they do not spell.
    const midHip = s.points.find((p) => p.name === "MidHip");
    if (midHip) assert.deepEqual([midHip.key, midHip.keyProof, midHip.sharedWith], ["midhip", null, []]);
    for (const p of s.points.filter((x) => /Toe|Heel/.test(x.name))) assert.equal(p.keyProof, null, `${p.name} has no COCO position`);
  }
});

test("OpenPose: the proof passes on the quoted vectors and reproduces every keyProof", () => {
  const parsed = rule.parseCocoJsonOrders(quotedCpp());
  assert.deepEqual(parsed.problems, []);
  for (const s of OPENPOSE) {
    const r = rule.proveOpenposeKeys(s.points, COCO.points, parsed.orders);
    assert.deepEqual(r.problems, [], s.slug);
    assert.deepEqual(r.order.indexes, s.keyRule.cocoOrder);
    for (const p of s.points) assert.deepEqual(r.proofs.get(p.index) ?? null, p.keyProof, `${s.slug} ${p.name}`);
  }
});

test("OpenPose: the proof fails on a corrupted, short, missing or commented-out vector", () => {
  const prove = (cpp) => {
    const parsed = rule.parseCocoJsonOrders(cpp);
    return [...parsed.problems, ...OPENPOSE.flatMap((s) => rule.proveOpenposeKeys(s.points, COCO.points, parsed.orders).problems)];
  };
  // Swap the two eyes of BODY_25's vector: left_eye would get REye.
  const swapped = prove(quotedCpp((q, s) => (s.slug === "openpose-body-25" ? q.replace("{ 0, 16,15,", "{ 0, 15,16,") : q)));
  assert.ok(swapped.some((p) => /position 1: OpenPose 15 REye \(righteye\) is not COCO 1 left_eye/.test(p)), swapped.join("\n"));
  // Drop the last entry: 16 positions for 17 COCO points.
  const short = prove(quotedCpp((q, s) => (s.slug === "openpose-coco-18" ? q.replace(/,\s*10\};$/, "};") : q)));
  assert.ok(short.some((p) => /16 entries, COCO 17 has 17/.test(p)), short.join("\n"));
  // An index the scheme does not have.
  const beyond = prove(quotedCpp((q, s) => (s.slug === "openpose-coco-18" ? q.replace("{ 0,", "{ 30,") : q)));
  assert.ok(beyond.some((p) => /body part 30, which the 18-part scheme does not have/.test(p)), beyond.join("\n"));
  // No vector for 25 body parts, or the vector only in a comment, or no body branch at all.
  const missing = prove(quotedCpp((q, s) => (s.slug === "openpose-body-25" ? "" : q)));
  assert.ok(missing.some((p) => /0 body vectors in cocoJsonSaver\.cpp name numberBodyParts == 25/.test(p)), missing.join("\n"));
  const commented = prove(quotedCpp((q) => `// ${q}`));
  assert.ok(commented.some((p) => /no literal indexesInCocoOrder vector/.test(p)), commented.join("\n"));
  assert.ok(prove("int main() {}").some((p) => /body branch .* was not found/.test(p)));
  // A non-integer cell is refused, not read as NaN.
  const junk = prove(quotedCpp((q, s) => (s.slug === "openpose-body-25" ? q.replace("14,11}", "14,x}") : q)));
  assert.ok(junk.some((p) => /something other than integers/.test(p)), junk.join("\n"));
});

test("OpenPose: the side-letter reading is not a rule for any other name", () => {
  assert.equal(rule.lrKey("LShoulder"), "leftshoulder");
  assert.equal(rule.lrKey("RBigToe"), "rightbigtoe");
  assert.equal(rule.lrKey("Nose"), "nose");
  assert.equal(rule.lrKey("MidHip"), "midhip");
  assert.equal(rule.lrKey("LEFT_MOUTH"), "leftmouth"); // LEFT is spelled out, not a side letter: the plain key
  assert.equal(rule.lrKey("leftKnee"), "leftknee");
});

test("OpenPose: on the cached exporter file, when this checkout has one, the proof gives the same keys", (t) => {
  if (!fs.existsSync(cached)) return t.skip("no .cache/pose-keypoints/openposeCocoJson.txt (run the generator to fetch it)");
  const parsed = rule.parseCocoJsonOrders(fs.readFileSync(cached, "utf8"));
  assert.deepEqual(parsed.problems, []);
  for (const s of OPENPOSE) {
    const r = rule.proveOpenposeKeys(s.points, COCO.points, parsed.orders);
    assert.deepEqual(r.problems, []);
    assert.equal(r.order.quote, s.keyRule.evidence.at(-1));
  }
});

test("headline count of supported pairs", () => {
  const t = lib.totalPairs(SCHEMES, XW);
  assert.equal(t.ordered, t.unordered * 2);
  console.log(`  ${SCHEMES.length} schemes, ${XW.length} crosswalk rows, ${t.unordered} supported pairs over ${t.schemePairsWithAny} scheme pairs (${t.ordered} directed)`);
});
