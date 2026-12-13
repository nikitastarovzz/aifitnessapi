/**
 * The data converter of /tools/keypoint-playground#convert.
 *
 * Reorders pasted keypoint data from one scheme's order into another's. The
 * joint correspondences are exactly the playground's name-match pairs:
 * mappingBetween() in ./keypointMapping.mjs, which emits a pair only where the
 * dataset's crosswalk row holds both schemes. Nothing here matches names
 * itself, and nothing is synthesized: a target joint with no pair is left
 * empty (null, or 0, 0, 0 in a COCO annotation's [x, y, v] array), never a
 * midpoint, an average or a nearby joint.
 *
 * A point's position is its place in the scheme's list in
 * src/data/poseKeypoints.ts. For every indexed scheme that is the source's own
 * index (scripts/keypoint-convert.test.mjs checks it); Apple Vision's joints
 * have no index, so for them it is the order Apple's documentation lists them.
 *
 * The page converts in the browser with convertValue(); the Python and
 * JavaScript it hands out (pythonCode / jsCode) implement the same index map
 * and the same fill rule, and the tests run both against convertValue() on
 * the same fixtures. Plain .mjs (with keypointConvert.d.mts beside it) so
 * `node --test` runs it without a build step.
 */

import { keyRuleLines, mappingBetween, schemeOf } from "./keypointMapping.mjs";

/** @typedef {import("./keypointMapping.mjs").KScheme} KScheme */
/** @typedef {import("./keypointMapping.mjs").KRow} KRow */

export const MIN_STRIDE = 2;
export const MAX_STRIDE = 4;

/**
 * Target position -> source position (or null), from the playground's pairs.
 *
 * @param {KScheme[]} schemes @param {KRow[]} crosswalk @param {string} fromSlug @param {string} toSlug
 */
export function indexMap(schemes, crosswalk, fromSlug, toSlug) {
  const m = mappingBetween(schemes, crosswalk, fromSlug, toSlug);
  if (!m) return null;
  const fromPos = new Map(m.from.points.map((p, i) => [p.key, i]));
  const pairByKey = new Map(m.pairs.map((x) => [x.key, x]));
  const map = m.to.points.map((p) => {
    const pair = pairByKey.get(p.key);
    return pair ? fromPos.get(pair.from.key) : null;
  });
  return {
    from: m.from,
    to: m.to,
    map,
    pairs: m.pairs.length,
    /** Target joints that stay empty: no source joint of the same name. */
    emptyTargets: m.to.points.filter((_, j) => map[j] === null),
    /** Source joints the target has no slot for; their values are dropped. */
    droppedSources: m.unmappedFrom,
  };
}

/**
 * The target a "convert from this scheme" link presets: COCO 17 when the two
 * share more than one name, else the scheme sharing the most names with it.
 *
 * @param {KScheme[]} schemes @param {KRow[]} crosswalk @param {string} fromSlug
 */
export function defaultTarget(schemes, crosswalk, fromSlug) {
  const count = (to) => mappingBetween(schemes, crosswalk, fromSlug, to)?.pairs.length ?? -1;
  if (fromSlug !== "coco-17" && count("coco-17") > 1) return "coco-17";
  let best = null;
  let n = -1;
  for (const s of schemes) {
    if (s.slug === fromSlug) continue;
    const c = count(s.slug);
    if (c > n) {
      best = s.slug;
      n = c;
    }
  }
  return best;
}

export class ConvertError extends Error {}

const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const isNumOrNull = (v) => v === null || isNum(v);
const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const isNumArray = (v) => Array.isArray(v) && v.length > 0 && v.every(isNumOrNull);
const hasKeypoints = (v) => isPlainObject(v) && Array.isArray(v.keypoints);

/* ── The three operations the generated code also implements ─────────────── */

/** One person as a list of per-joint values (arrays, objects or null). */
export function applyPoints(conv, points) {
  const n = conv.from.points.length;
  if (points.length !== n)
    throw new ConvertError(`${conv.from.shortName} has ${n} points, so a list of points needs ${n} entries; this one has ${points.length}.`);
  return conv.map.map((i) => (i === null ? null : points[i]));
}

/** One person as a flat [x0, y0, (z0|score0), x1, ...] list; empty joints get `fill`. */
export function applyFlat(conv, values, fill = null) {
  const n = conv.from.points.length;
  const k = values.length / n;
  if (!Number.isInteger(k) || k < MIN_STRIDE || k > MAX_STRIDE)
    throw new ConvertError(
      `A flat ${conv.from.shortName} array holds 2, 3 or 4 values per point: ${n * 2}, ${n * 3} or ${n * 4} numbers. This one has ${values.length}.`,
    );
  const out = [];
  for (const i of conv.map) {
    if (i === null) for (let c = 0; c < k; c++) out.push(fill);
    else out.push(...values.slice(i * k, (i + 1) * k));
  }
  return out;
}

/**
 * An object with a `keypoints` field: a COCO annotation's [x, y, v, ...]
 * array (empty joints become 0, 0, 0 and `num_keypoints`, when present, is
 * recounted as the joints with v > 0), or a list of points (empty joints
 * become null). Every other field is copied unchanged.
 */
export function applyAnnotation(conv, ann) {
  const kp = ann.keypoints;
  const n = conv.from.points.length;
  if (kp.length > 0 && kp.every(isNumOrNull)) {
    if (kp.length !== n * 3)
      throw new ConvertError(
        `A COCO annotation's keypoints hold x, y and v for each point: ${n * 3} numbers for ${conv.from.shortName}. This one has ${kp.length}.`,
      );
    const out = applyFlat(conv, kp, 0);
    const res = { ...ann, keypoints: out };
    if ("num_keypoints" in ann) res.num_keypoints = out.filter((v, i) => i % 3 === 2 && (v ?? 0) > 0).length;
    return res;
  }
  return { ...ann, keypoints: applyPoints(conv, kp) };
}

/* ── Reading what the reader pasted ─────────────────────────────────────── */

/** JSON.parse with a message a reader can act on. */
export function parseInput(text) {
  const t = String(text ?? "").trim();
  if (!t) throw new ConvertError("Paste some keypoint data first.");
  try {
    return JSON.parse(t);
  } catch (e) {
    throw new ConvertError(
      `That is not valid JSON (${e instanceof Error ? e.message : String(e)}). Python's None, True and False are written null, true and false in JSON, and NumPy arrays need .tolist() first.`,
    );
  }
}

/**
 * What one person's data looks like, or null when it is none of the shapes.
 * @returns {"flat" | "annotation" | "rows" | "objects" | null}
 */
function personShape(v, n) {
  if (hasKeypoints(v)) return "annotation";
  if (!Array.isArray(v) || v.length === 0) return null;
  if (v.every(isNumOrNull)) {
    // All null and one per point: a converted list of points with nothing
    // filled (two schemes that share no name), not a flat array.
    if (v.length === n && v.every((x) => x === null)) return "rows";
    return "flat";
  }
  if (v.length !== n) return null;
  if (v.every((p) => p === null || isNumArray(p))) return "rows";
  if (v.every((p) => p === null || (isPlainObject(p) && !hasKeypoints(p)))) return "objects";
  return null;
}

/** A flat array that reads as COCO's [x, y, v, ...]: 3 values a point, every v 0, 1 or 2. */
export function looksLikeCocoFlat(values, n) {
  return values.length === n * 3 && values.every((v, i) => i % 3 !== 2 || v === 0 || v === 1 || v === 2);
}

/**
 * Detect the shape and convert. One person is any of the shapes; an array of
 * them is converted person by person and must not mix shapes.
 *
 * @param {ReturnType<typeof indexMap>} conv
 * @param {unknown} value parsed JSON
 * @param {{ cocoFlat?: boolean }} [opts] treat a bare flat array as COCO [x, y, v] (fill 0)
 */
export function convertValue(conv, value, opts = {}) {
  if (!conv) throw new ConvertError("Pick two different schemes.");
  const n = conv.from.points.length;
  const one = (v, shape) => {
    if (shape === "flat") return applyFlat(conv, v, opts.cocoFlat ? 0 : null);
    if (shape === "annotation") return applyAnnotation(conv, v);
    return applyPoints(conv, v);
  };
  const strideOf = (shape, v) =>
    shape === "flat" ? v.length / n : shape === "annotation" && v.keypoints.every(isNumOrNull) ? 3 : null;

  const single = personShape(value, n);
  // A list of n number arrays is one person's rows unless every inner array
  // is itself a whole flat person (2n to 4n numbers).
  const multiFlat =
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((p) => isNumArray(p) && [2, 3, 4].some((k) => p.length === n * k));
  if (single && !(single === "rows" && multiFlat)) {
    return { multi: false, people: 1, shape: single, stride: strideOf(single, value), output: one(value, single) };
  }
  if (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((p) => p === null || isNumArray(p)) &&
    value.every((p) => p === null || p.length < 2 * n)
  )
    throw new ConvertError(
      `${conv.from.shortName} has ${n} points, so a list of [x, y, …] arrays needs ${n} of them; this one has ${value.length}.`,
    );
  if (Array.isArray(value) && value.length > 0) {
    const shapes = value.map((p) => personShape(p, n));
    const bad = shapes.findIndex((s) => s === null);
    if (bad === -1) {
      if (new Set(shapes).size > 1)
        throw new ConvertError(`The people in this list are in different shapes (${[...new Set(shapes)].join(", ")}); paste one shape at a time.`);
      const output = value.map((p, i) => {
        try {
          return one(p, shapes[0]);
        } catch (e) {
          throw new ConvertError(`Person ${i + 1}: ${e instanceof Error ? e.message : String(e)}`);
        }
      });
      return { multi: true, people: value.length, shape: shapes[0], stride: strideOf(shapes[0], value[0]), output };
    }
    if (value.every((p) => Array.isArray(p) || hasKeypoints(p)))
      throw new ConvertError(
        `Person ${bad + 1} is not a ${conv.from.shortName} pose: expected a flat number array, ${n} [x, y, …] arrays, ${n} point objects, or an object with a keypoints field.`,
      );
    if (value.every((p) => p === null || Array.isArray(p) || isPlainObject(p)))
      throw new ConvertError(
        `${conv.from.shortName} has ${n} points, so one person is a list of ${n} entries; this list has ${value.length}. Check the source scheme, or that the list holds one person.`,
      );
  }
  throw new ConvertError(
    `Not a shape this converter reads. Paste a flat array [x, y, …], a list of ${n} [x, y, …] arrays, a list of ${n} {x, y, …} objects, an object with a keypoints field, or a list of any one of those for several people.`,
  );
}

/* ── Printing the result ────────────────────────────────────────────────── */

const scalar = (v) => JSON.stringify(v);
const isScalar = (v) => v === null || typeof v !== "object";

/**
 * JSON with one point per line: flat arrays wrap every `perLine` values,
 * short arrays and flat objects stay on one line.
 */
export function formatJson(value, perLine = 3, indent = "") {
  const next = indent + "  ";
  if (isScalar(value)) return scalar(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    if (value.every(isScalar)) {
      if (value.length <= 5) return `[${value.map(scalar).join(", ")}]`;
      const lines = [];
      for (let i = 0; i < value.length; i += perLine) lines.push(next + value.slice(i, i + perLine).map(scalar).join(", "));
      return `[\n${lines.join(",\n")}\n${indent}]`;
    }
    return `[\n${value.map((v) => next + formatJson(v, perLine, next)).join(",\n")}\n${indent}]`;
  }
  const entries = Object.entries(value);
  if (entries.length === 0) return "{}";
  if (entries.every(([, v]) => isScalar(v) || (Array.isArray(v) && v.length <= 5 && v.every(isScalar))))
    return `{ ${entries.map(([k, v]) => `${scalar(k)}: ${formatJson(v, perLine, next)}`).join(", ")} }`;
  return `{\n${entries.map(([k, v]) => `${next}${scalar(k)}: ${formatJson(v, perLine, next)}`).join(",\n")}\n${indent}}`;
}

/* ── The code a reader takes away ───────────────────────────────────────── */

const constName = (s) => s.shortName.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "");
const pos = (s, i) => (s.indexed ? `${s.points[i].index} ${s.points[i].name}` : `${s.points[i].name} (position ${i})`);

/**
 * @typedef {{ name: string; nameSource: string; url: string; read: string }} SchemeMeta
 * @typedef {{ url: string; rule: string; meta: Record<string, SchemeMeta> }} CodeMeta
 */

function header(conv, c, meta) {
  const f = meta.meta[conv.from.slug];
  const t = meta.meta[conv.to.slug];
  const n = conv.to.points.length;
  const head = [
    `${c} ${conv.from.shortName} -> ${conv.to.shortName} keypoint converter, generated by aifitnessapi.com`,
    `${c} ${meta.url}`,
    `${c}`,
    `${c} Source order: ${f.name}, from ${f.nameSource}`,
    `${c}   ${f.url} (read ${f.read})`,
    `${c} Target order: ${t.name}, from ${t.nameSource}`,
    `${c}   ${t.url} (read ${t.read})`,
  ];
  if (!conv.from.indexed || !conv.to.indexed)
    head.push(`${c} Apple Vision joints have no index; their position is the order Apple's documentation lists them.`);
  head.push(
    `${c}`,
    `${c} A target joint is filled only where both sources spell its name the same after`,
    `${c} lowercasing and dropping non-alphanumerics. ${conv.pairs} of ${n} target joints have one;`,
    `${c} the other ${n - conv.pairs} stay empty (None/null, or 0, 0, 0 in a COCO [x, y, v] array).`,
    ...keyRuleLines(c, conv.from, conv.to),
    `${c} Nothing is synthesized: no midpoint, average or nearest joint fills a gap.`,
    `${c} A name match does not guarantee two models place the point identically.`,
  );
  return head;
}

/** One line per target position: where it comes from, or that it stays empty. */
function mapLines(conv, c, none, comma) {
  return conv.map.map((i, j) => {
    const v = i === null ? none : String(i);
    const why = i === null ? "no match, stays empty" : `<- ${pos(conv.from, i)}`;
    return `    ${`${v}${comma}`.padEnd(6)}${c} ${pos(conv.to, j)} ${why}`;
  });
}

/** A Python module: the index map and the three conversions. */
export function pythonCode(conv, meta) {
  if (!conv) return "";
  const N = conv.from.points.length;
  const name = `${constName(conv.from)}_TO_${constName(conv.to)}`;
  return [
    ...header(conv, "#", meta),
    "",
    `# Target position -> source position, or None where ${conv.from.shortName} has no joint of that name.`,
    `${name} = [`,
    ...mapLines(conv, "#", "None", ","),
    "]",
    `SOURCE_POINTS = ${N}`,
    "",
    "",
    "def convert_points(points):",
    `    """One person as a list of ${N} per-joint values in ${conv.from.shortName} order`,
    "    ([x, y, ...] lists, dicts, anything). Returns them in target order, None where empty.",
    '    For several people, call it once per person."""',
    "    if len(points) != SOURCE_POINTS:",
    `        raise ValueError(f"expected {SOURCE_POINTS} points, got {len(points)}")`,
    `    return [None if i is None else points[i] for i in ${name}]`,
    "",
    "",
    "def convert_flat(values, fill=None):",
    '    """One person as a flat list [x0, y0, (z0 or score0), x1, ...] with 2, 3 or 4 values',
    "    per joint. Empty joints get `fill` for each value: None by default; pass fill=0 for",
    '    a COCO [x, y, v] array so they read 0, 0, 0 (v=0, not labeled)."""',
    "    k, rem = divmod(len(values), SOURCE_POINTS)",
    "    if rem or not 2 <= k <= 4:",
    `        raise ValueError(f"expected 2, 3 or 4 values per point ({SOURCE_POINTS} points), got {len(values)} values")`,
    "    out = []",
    `    for i in ${name}:`,
    "        out.extend([fill] * k if i is None else values[i * k:(i + 1) * k])",
    "    return out",
    "",
    "",
    "def convert_annotation(ann):",
    '    """A dict with a "keypoints" field: a COCO annotation\'s [x, y, v, ...] list (empty joints',
    '    become 0, 0, 0 and "num_keypoints", if present, is recounted as joints with v > 0), or a',
    '    list of points (empty joints become None). Every other field is copied unchanged."""',
    '    kp = ann["keypoints"]',
    "    res = dict(ann)",
    "    if kp and all(v is None or isinstance(v, (int, float)) for v in kp):",
    "        if len(kp) != SOURCE_POINTS * 3:",
    `            raise ValueError(f"expected {SOURCE_POINTS * 3} keypoint values, got {len(kp)}")`,
    '        res["keypoints"] = convert_flat(kp, fill=0)',
    '        if "num_keypoints" in ann:',
    '            res["num_keypoints"] = sum(1 for v in res["keypoints"][2::3] if (v or 0) > 0)',
    "    else:",
    '        res["keypoints"] = convert_points(kp)',
    "    return res",
    "",
  ].join("\n");
}

/** An ES module: the index map and the three conversions. */
export function jsCode(conv, meta) {
  if (!conv) return "";
  const N = conv.from.points.length;
  const name = `${constName(conv.from)}_TO_${constName(conv.to)}`;
  return [
    ...header(conv, "//", meta),
    "",
    `// Target position -> source position, or null where ${conv.from.shortName} has no joint of that name.`,
    `export const ${name} = [`,
    ...mapLines(conv, "//", "null", ","),
    "];",
    `const SOURCE_POINTS = ${N};`,
    "",
    `/** One person as an array of ${N} per-joint values in ${conv.from.shortName} order ([x, y, ...]`,
    " *  arrays, objects, anything). Returns them in target order, null where empty.",
    " *  For several people, call it once per person. */",
    "export function convertPoints(points) {",
    "  if (points.length !== SOURCE_POINTS) throw new Error(`expected ${SOURCE_POINTS} points, got ${points.length}`);",
    `  return ${name}.map((i) => (i === null ? null : points[i]));`,
    "}",
    "",
    "/** One person as a flat array [x0, y0, (z0 or score0), x1, ...] with 2, 3 or 4 values per",
    " *  joint. Empty joints get `fill` for each value: null by default; pass 0 for a COCO",
    " *  [x, y, v] array so they read 0, 0, 0 (v=0, not labeled). */",
    "export function convertFlat(values, fill = null) {",
    "  const k = values.length / SOURCE_POINTS;",
    "  if (!Number.isInteger(k) || k < 2 || k > 4)",
    "    throw new Error(`expected 2, 3 or 4 values per point (${SOURCE_POINTS} points), got ${values.length} values`);",
    "  const out = [];",
    `  for (const i of ${name}) {`,
    "    if (i === null) for (let c = 0; c < k; c++) out.push(fill);",
    "    else out.push(...values.slice(i * k, (i + 1) * k));",
    "  }",
    "  return out;",
    "}",
    "",
    "/** An object with a `keypoints` field: a COCO annotation's [x, y, v, ...] array (empty joints",
    " *  become 0, 0, 0 and `num_keypoints`, if present, is recounted as joints with v > 0), or an",
    " *  array of points (empty joints become null). Every other field is copied unchanged. */",
    "export function convertAnnotation(ann) {",
    "  const kp = ann.keypoints;",
    "  if (kp.length > 0 && kp.every((v) => v === null || typeof v === \"number\")) {",
    "    if (kp.length !== SOURCE_POINTS * 3) throw new Error(`expected ${SOURCE_POINTS * 3} keypoint values, got ${kp.length}`);",
    "    const res = { ...ann, keypoints: convertFlat(kp, 0) };",
    "    if (\"num_keypoints\" in ann) res.num_keypoints = res.keypoints.filter((v, i) => i % 3 === 2 && (v ?? 0) > 0).length;",
    "    return res;",
    "  }",
    "  return { ...ann, keypoints: convertPoints(kp) };",
    "}",
    "",
  ].join("\n");
}

/** The index map as data, with each side's source. */
export function mappingJson(conv, meta) {
  if (!conv) return "";
  const side = (s) => ({
    scheme: s.slug,
    name: meta.meta[s.slug].name,
    points: s.points.length,
    indexed: s.indexed,
    order_from: meta.meta[s.slug].nameSource,
    source: meta.meta[s.slug].url,
    read: meta.meta[s.slug].read,
  });
  const at = (s, i) => ({ position: i, index: s.points[i].index, name: s.points[i].name });
  const doc = {
    generated_by: meta.url,
    rule: meta.rule,
    from: side(conv.from),
    to: side(conv.to),
    matched: conv.pairs,
    empty_fill: { default: null, coco_xyv: [0, 0, 0] },
    map: conv.map.map((i, j) => ({ to: at(conv.to, j), from: i === null ? null : at(conv.from, i) })),
    empty_in_target: conv.emptyTargets.map((p) => p.name),
    dropped_from_source: conv.droppedSources.map((p) => p.name),
  };
  return JSON.stringify(doc, null, 2) + "\n";
}

/* ── Shareable state: #convert?from=&to= ─────────────────────────────────── */

export const HASH_PREFIX = "#convert";

/** `#convert?from=x&to=y` for a pair of schemes. */
export function convertHash(from, to) {
  return `${HASH_PREFIX}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;
}

/**
 * The link other pages use into the converter: the pair in the query string
 * and a plain #convert fragment, so the fragment names a real element (qa's
 * FRAGMENT-DEAD). The converter reads it and rewrites the address to
 * convertHash(), the form its own share link copies.
 *
 * @param {string} from @param {string} to
 */
export function convertQuery(from, to) {
  return `?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}${HASH_PREFIX}`;
}

/**
 * Read #convert?from=&to= against the data. Returns null when the hash holds
 * no converter state; an unknown source falls back to the default and a missing,
 * unknown or repeated target to defaultTarget().
 *
 * @param {KScheme[]} schemes @param {KRow[]} crosswalk @param {string} hash
 * @param {{ from: string }} defaults
 */
export function parseConvertHash(schemes, crosswalk, hash, defaults) {
  // A bare #convert is a plain anchor (the page's own link to the section).
  if (!hash || !hash.startsWith(`${HASH_PREFIX}?`)) return null;
  const q = new URLSearchParams(hash.slice(HASH_PREFIX.length + 1));
  const known = (v) => (v && schemeOf(schemes, v) ? v : null);
  const from = known(q.get("from")) ?? defaults.from;
  let to = known(q.get("to"));
  // A link that names only the source (the scheme pages' pointer) gets the
  // same preset target as an unknown or repeated one.
  if (!to || to === from) to = defaultTarget(schemes, crosswalk, from);
  return { from, to };
}
