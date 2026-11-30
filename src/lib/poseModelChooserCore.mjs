/**
 * The logic behind "Which pose model fits?" (src/data/poseModelChooser.ts,
 * src/components/PoseModelChooser.tsx) on /motion/pose-estimation-models-compared.
 * Plain JavaScript so the unit test (scripts/pose-model-chooser.test.mjs), the
 * build-time resolver (src/lib/poseModelChooser.ts) and the client component
 * run the same code.
 *
 * A cell is { v, text, ev }: `v` is "fits", "no" (doesn't fit) or "unknown";
 * `ev` lists the references that support it. A reference is one of
 *
 *   [file, row, key]                  row `row` of ops/sources/evidence/<file>.json,
 *                                      whose verbatim quote must contain `key`
 *                                      (compared after folding case, curly quotes
 *                                      and whitespace, as contentLicencesCore does);
 *   ["@kp-n", scheme, regex, n, label] exactly `n` points of that scheme in
 *                                      src/data/poseKeypoints.ts (generated) have a
 *                                      name matching `regex` (case-insensitive);
 *   ["@kp-used", scheme, modelId, key] that scheme's `usedBy` row for `modelId`
 *                                      carries evidence text containing `key`;
 *   ["@kp-platforms", scheme, list]    Apple's availability for that scheme is
 *                                      exactly the comma-separated platform names;
 *   ["@kp-same", a, b]                 schemes a and b have the same number of
 *                                      points and, index by index, the same name
 *                                      words in some order;
 *   ["@files", variant]                src/data/poseModelFiles.ts (generated) has
 *                                      that Pose Landmarker variant.
 *
 * "unknown" means the sources this site read do not say. It carries no text of
 * its own unless it also cites the passages the text describes, and it is
 * never a guess at "no". A "no" needs evidence exactly as a "fits" does: a
 * source that says so, or a source's own list (of platforms, keypoints or
 * licenses) that leaves the option out, with the list cited.
 */

import { fold } from "./contentLicencesCore.mjs";

export { fold };

export const FITS = "fits";
export const NO_FIT = "no";
export const UNKNOWN = "unknown";
export const VALUES = [FITS, NO_FIT, UNKNOWN];
export const VALUE_LABEL = { fits: "Fits", no: "Doesn't fit", unknown: "Unknown" };
export const UNKNOWN_TEXT = "Unknown: not stated in the sources this site read.";

/** "Live" means a source reports at least this many frames per second (66 ms per frame or less). */
export const LIVE_FPS = 15;

/** The scheme this chooser folds into BlazePose 33 (same points, same order) instead of offering. */
export const FOLDED_SCHEMES = ["ml-kit"];

/**
 * The questions, in display order. `kind` "one" is a radio group with an
 * "Any" choice; "many" is a set of checkboxes. The scheme criterion's options
 * are the generated keypoint schemes (schemeOptions) and are filled in by the
 * data module.
 */
export const BASE_CRITERIA = [
  {
    id: "platform",
    label: "Target platform",
    kind: "one",
    options: [
      { id: "browser", label: "Browser (web app)" },
      { id: "ios", label: "iOS app" },
      { id: "android", label: "Android app" },
      { id: "python", label: "Python on a Linux server or desktop" },
      { id: "edge", label: "Edge device (embedded board or NPU)" },
    ],
  },
  {
    id: "people",
    label: "People in frame",
    kind: "one",
    options: [
      { id: "one", label: "One person" },
      { id: "several", label: "Several people at once" },
    ],
  },
  {
    id: "keypoints",
    label: "Keypoints beyond the body",
    kind: "many",
    options: [
      { id: "hands", label: "Hands: finger joints, not just wrists" },
      { id: "feet", label: "Feet: heel or toe points, not just ankles" },
      { id: "face", label: "Face: more than nose, eyes, ears and mouth corners" },
      { id: "world3d", label: "3D or world coordinates from one camera" },
    ],
  },
  { id: "scheme", label: "A specific keypoint scheme", kind: "one", options: [] },
  {
    id: "license",
    label: "License need",
    kind: "one",
    options: [
      { id: "closed", label: "Closed-source commercial app" },
      { id: "open", label: "Open-source app (you publish your code)" },
      { id: "research", label: "Research only" },
    ],
  },
  {
    id: "realtime",
    label: "Speed",
    kind: "one",
    options: [
      { id: "phone", label: "Live on a phone" },
      { id: "desktop", label: "Live on a desktop or laptop" },
      { id: "batch", label: "Offline batch (images or recorded video)" },
    ],
  },
];

/** The scheme options, from the generated schemes, less the folded ones. */
export function schemeOptions(schemes) {
  return schemes
    .filter((s) => !FOLDED_SCHEMES.includes(s.slug))
    .map((s) => ({ id: s.slug, label: `${s.shortName} (${s.points.length} points)` }));
}

/** The criteria with the scheme options filled in. */
export function criteriaWith(schemes) {
  return BASE_CRITERIA.map((c) => (c.id === "scheme" ? { ...c, options: schemeOptions(schemes) } : c));
}

/** Every hand-written cell key a model must carry: every option of every criterion but the scheme one. */
export function handCellKeys(criteria = BASE_CRITERIA) {
  return criteria.filter((c) => c.id !== "scheme").flatMap((c) => c.options.map((o) => `${c.id}:${o.id}`));
}

const isEvRef = (r) => Array.isArray(r) && typeof r[0] === "string" && !r[0].startsWith("@");

/** Every evidence file a chooser cites. */
export function filesCited(data) {
  const out = new Set();
  const add = (ev) => {
    for (const r of ev ?? []) if (isEvRef(r)) out.add(r[0]);
  };
  for (const m of data.models) {
    for (const c of Object.values(m.cells)) add(c.ev);
    for (const s of m.schemes) add(s.ev);
    if (m.schemesComplete) add(m.schemesComplete.ev);
    for (const n of m.notes ?? []) add(n.ev);
  }
  return [...out].sort();
}

const schemeBy = (gen, slug) => gen.schemes.find((s) => s.slug === slug);
const words = (name) => String(name).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).sort().join(" ");

/**
 * Every problem with one reference, or [] when it holds.
 * @param {any[]} ref
 * @param {Record<string, { quote: string, url: string }[]>} files
 * @param {{ schemes: any[], files: any[] }} gen
 * @param {string[]} [prefixes] URL prefixes an evidence row must start with
 */
export function refProblems(ref, files, gen, prefixes) {
  if (!Array.isArray(ref) || typeof ref[0] !== "string") return [`not a reference: ${JSON.stringify(ref)}`];
  const kind = ref[0];
  if (!kind.startsWith("@")) {
    const [file, i, key] = ref;
    const where = `${file}#${i}`;
    const rows = files[file];
    if (!rows) return [`${where}: no evidence file ops/sources/evidence/${file}.json`];
    const row = Number.isInteger(i) && i >= 0 ? rows[i] : undefined;
    if (!row) return [`${where}: the file has no row ${i}`];
    const out = [];
    if (typeof key !== "string" || !fold(key)) out.push(`${where}: no key wording given`);
    else if (!fold(row.quote).includes(fold(key))) out.push(`${where}: quote does not contain ${JSON.stringify(key)}`);
    if (!/^https:\/\//.test(row.url)) out.push(`${where}: url ${row.url} is not https`);
    if (prefixes?.length && !prefixes.some((p) => row.url.startsWith(p)))
      out.push(`${where}: a quote from ${row.url}, not from ${prefixes.join(" or ")}`);
    return out;
  }
  const s = schemeBy(gen, ref[1]);
  if (kind !== "@files" && !s) return [`${kind}: no generated scheme ${ref[1]}`];
  switch (kind) {
    case "@kp-n": {
      const [, , re, n, label] = ref;
      if (typeof label !== "string" || !label) return [`@kp-n ${ref[1]}: no label`];
      let rx;
      try {
        rx = new RegExp(re, "i");
      } catch {
        return [`@kp-n ${ref[1]}: bad regex ${re}`];
      }
      const got = s.points.filter((p) => rx.test(p.name)).length;
      return got === n ? [] : [`@kp-n ${ref[1]} /${re}/: ${got} points match, the cell says ${n}`];
    }
    case "@kp-used": {
      const [, , modelId, key] = ref;
      const u = s.usedBy.find((x) => x.modelId === modelId);
      if (!u) return [`@kp-used ${ref[1]}: no usedBy row for ${modelId}`];
      return fold(u.evidence).includes(fold(key)) ? [] : [`@kp-used ${ref[1]}/${modelId}: evidence does not contain ${JSON.stringify(key)}`];
    }
    case "@kp-platforms": {
      const want = String(ref[2]).split(",").map((x) => x.trim()).sort();
      const have = (s.platforms ?? []).map((p) => p.name).sort();
      return JSON.stringify(want) === JSON.stringify(have) ? [] : [`@kp-platforms ${ref[1]}: generated list is ${have.join(", ") || "empty"}`];
    }
    case "@kp-same": {
      const b = schemeBy(gen, ref[2]);
      if (!b) return [`@kp-same: no generated scheme ${ref[2]}`];
      if (s.points.length !== b.points.length) return [`@kp-same ${ref[1]}/${ref[2]}: ${s.points.length} vs ${b.points.length} points`];
      const bad = s.points.filter((p, i) => p.index !== b.points[i].index || words(p.name) !== words(b.points[i].name));
      return bad.length ? [`@kp-same ${ref[1]}/${ref[2]}: ${bad.length} points differ`] : [];
    }
    case "@files":
      return gen.files.some((f) => f.variant === ref[1]) ? [] : [`@files: no generated Pose Landmarker variant ${ref[1]}`];
    default:
      return [`unknown reference kind ${kind}`];
  }
}

function cellProblems(at, cell, files, gen, prefixes) {
  const out = [];
  if (!cell) return [`${at}: missing`];
  if (!VALUES.includes(cell.v)) out.push(`${at}: value ${JSON.stringify(cell.v)}`);
  const ev = cell.ev ?? [];
  const hasText = typeof cell.text === "string" && cell.text.trim().length > 0;
  if (cell.v !== UNKNOWN && ev.length === 0) out.push(`${at}: says ${cell.v} with no evidence`);
  if (cell.v !== UNKNOWN && !hasText) out.push(`${at}: says ${cell.v} with no reason`);
  if (cell.v === UNKNOWN && hasText !== ev.length > 0) out.push(`${at}: an unknown cell carries a reason only together with the passages it describes`);
  for (const r of ev) for (const p of refProblems(r, files, gen, prefixes)) out.push(`${at}: ${p}`);
  return out;
}

/**
 * Every problem with the chooser: missing or unknown cells, a stated value
 * with no evidence or reason, an unsourced "unknown" reason, a scheme the
 * generated data does not hold, and every problem with each reference.
 * @param {{ models: any[], sdk: any }} data
 * @param {Record<string, { quote: string, url: string }[]>} files
 * @param {{ schemes: any[], files: any[] }} gen
 */
export function chooserProblems(data, files, gen) {
  const out = [];
  const keys = handCellKeys();
  const ids = new Set();
  const validSchemes = new Set(gen.schemes.map((s) => s.slug));
  for (const m of data.models) {
    if (ids.has(m.id)) out.push(`${m.id}: duplicate model`);
    ids.add(m.id);
    if (!m.name) out.push(`${m.id}: no name`);
    if (!m.page?.href?.startsWith("/")) out.push(`${m.id}: no page on this site`);
    if (!m.sources?.length) out.push(`${m.id}: no source prefixes`);
    for (const k of keys) for (const p of cellProblems(`${m.id}.${k}`, m.cells[k], files, gen, m.sources)) out.push(p);
    for (const k of Object.keys(m.cells)) if (!keys.includes(k)) out.push(`${m.id}: cell for unknown option ${k}`);
    if (!m.schemes.length) out.push(`${m.id}: no keypoint scheme`);
    for (const s of m.schemes) {
      if (!validSchemes.has(s.slug)) out.push(`${m.id}: scheme ${s.slug} is not in src/data/poseKeypoints.ts`);
      if (!s.ev?.length) out.push(`${m.id}: scheme ${s.slug} has no evidence`);
      for (const r of s.ev ?? []) for (const p of refProblems(r, files, gen, m.sources)) out.push(`${m.id}.scheme:${s.slug}: ${p}`);
    }
    if (m.schemesComplete) {
      if (!m.schemesComplete.text?.trim() || !m.schemesComplete.ev?.length) out.push(`${m.id}: schemesComplete needs text and evidence`);
      for (const r of m.schemesComplete.ev ?? []) for (const p of refProblems(r, files, gen, m.sources)) out.push(`${m.id}.schemesComplete: ${p}`);
    }
    for (const n of m.notes ?? []) {
      if (!n.text?.trim()) out.push(`${m.id}: empty note`);
      if (!n.ev?.length && !n.href?.startsWith("/")) out.push(`${m.id}: note "${String(n.text).slice(0, 40)}" cites nothing`);
      for (const r of n.ev ?? []) for (const p of refProblems(r, files, gen, m.sources)) out.push(`${m.id}.note: ${p}`);
    }
  }
  if (!data.sdk?.href?.startsWith("/")) out.push("sdk: no link");
  return out;
}

const schemeName = (gen, slug) => schemeBy(gen, slug)?.shortName ?? slug;

/**
 * A model's cell for one scheme: "fits" when the model is documented to
 * output it, "no" when the model's sources list every scheme it outputs and
 * this one is not among them, else "unknown".
 */
export function schemeCell(m, slug, gen) {
  const hit = m.schemes.find((s) => s.slug === slug);
  if (hit) return { v: FITS, text: hit.text ?? `Outputs ${schemeName(gen, slug)}.`, ev: hit.ev };
  if (m.schemesComplete) return { v: NO_FIT, text: m.schemesComplete.text, ev: m.schemesComplete.ev };
  return { v: UNKNOWN, ev: [] };
}

const host = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};
const listNames = (names) => (names.length > 8 ? `${names.slice(0, 6).join(", ")} and ${names.length - 6} more` : names.join(", "));

/** What one reference shows the reader: a quoted passage, or a line from the site's generated data. */
export function refSource(ref, files, gen) {
  const kind = ref[0];
  if (!kind.startsWith("@")) {
    const row = files[kind][ref[1]];
    return { kind: "quote", url: row.url, host: host(row.url), quote: row.quote };
  }
  if (kind === "@files") {
    const v = gen.files.find((f) => f.variant === ref[1]);
    return {
      kind: "data",
      href: "/motion/mediapipe-pose-landmarker-models",
      text: `${v.file}: ${(v.latest.bytes / 1e6).toFixed(2)} MB on the float16/latest path, as downloaded and measured on ${gen.filesFetchedOn}`,
    };
  }
  const s = schemeBy(gen, ref[1]);
  const href = `/pose-keypoints/${s.slug}`;
  switch (kind) {
    case "@kp-n": {
      const rx = new RegExp(ref[2], "i");
      const names = s.points.filter((p) => rx.test(p.name)).map((p) => p.name);
      return {
        kind: "data",
        href,
        text: names.length
          ? `${s.shortName}: ${names.length} ${ref[4]} (${listNames(names)})`
          : `${s.shortName}: no ${ref[4]} among its ${s.points.length} points`,
      };
    }
    case "@kp-used": {
      const u = s.usedBy.find((x) => x.modelId === ref[2]);
      return { kind: "data", href, text: `${s.shortName}, used by ${u.model}: "${u.evidence}"` };
    }
    case "@kp-platforms":
      return {
        kind: "data",
        href,
        text: `Apple's availability for ${s.shortName}: ${(s.platforms ?? []).map((p) => `${p.name}${p.introducedAt ? ` ${p.introducedAt}` : ""}`).join(", ")}`,
      };
    case "@kp-same": {
      const b = schemeBy(gen, ref[2]);
      const pairs = s.points.map((p, i) => [p.name, b.points[i].name]).filter(([x, y]) => x !== y).map(([x, y]) => `${x} / ${y}`);
      return {
        kind: "data",
        href: `/pose-keypoints/${b.slug}`,
        text: `${b.shortName} and ${s.shortName} list ${s.points.length} points in the same index order${pairs.length ? `; only the spelling differs for ${pairs.join(", ")}` : ""}`,
      };
    }
    default:
      throw new Error(`refSource: unknown reference kind ${kind}`);
  }
}

/**
 * The chooser as the page renders it: every cell (scheme cells included) with
 * its references resolved to what the reader sees. Sources are listed once in
 * `sources` and cells point at them by index (`s`), so a quote cited by many
 * cells travels to the browser once. Throws on any problem.
 */
export function resolveChooser(data, files, gen) {
  const problems = chooserProblems(data, files, gen);
  if (problems.length) throw new Error(`pose model chooser:\n${problems.join("\n")}`);
  const criteria = criteriaWith(gen.schemes);
  const sources = [];
  const index = new Map();
  const number = (ref) => {
    const src = refSource(ref, files, gen);
    const k = JSON.stringify(src);
    if (!index.has(k)) {
      index.set(k, sources.length);
      sources.push(src);
    }
    return index.get(k);
  };
  const refs = (ev) => [...new Set((ev ?? []).map(number))];
  const resolveCell = (c) => ({ v: c.v, text: c.v === UNKNOWN && !c.text ? UNKNOWN_TEXT : c.text, s: refs(c.ev) });
  const models = data.models.map((m) => {
    const cells = {};
    for (const k of handCellKeys(criteria)) cells[k] = resolveCell(m.cells[k]);
    for (const o of criteria.find((c) => c.id === "scheme").options) cells[`scheme:${o.id}`] = resolveCell(schemeCell(m, o.id, gen));
    return {
      id: m.id,
      name: m.name,
      family: m.family,
      page: m.page,
      notes: (m.notes ?? []).map((n) => ({ text: n.text, href: n.href ?? null, s: refs(n.ev) })),
      cells,
    };
  });
  return { checkedOn: data.checkedOn, liveFps: LIVE_FPS, criteria, sdk: data.sdk, sources, models };
}

// ── The reader's choice: state, address hash, filtering ─────────────────

export const HASH_PREFIX = "pose-model-chooser";

/** An empty choice: nothing picked. */
export const emptyChoice = () => ({ platform: "", people: "", keypoints: [], scheme: "", license: "", realtime: "" });

/**
 * The choice as the address hash carries it (without "#"), or "" when nothing
 * is picked: `pose-model-chooser?platform=ios&keypoints=feet,face`.
 */
export function encodeChoice(choice) {
  const parts = [];
  for (const c of BASE_CRITERIA) {
    const v = choice[c.id];
    if (c.kind === "many" ? v?.length : v) parts.push(`${c.id}=${c.kind === "many" ? [...v].sort().join(",") : v}`);
  }
  return parts.length ? `${HASH_PREFIX}?${parts.join("&")}` : "";
}

/**
 * The choice an address hash names, keeping only known criteria and the
 * options `criteria` offers (pass criteriaWith(schemes), or the resolved
 * chooser's criteria, so scheme options are known). Anything else is
 * dropped, never guessed at.
 */
export function decodeChoice(hash, criteria) {
  const out = emptyChoice();
  const h = String(hash ?? "").replace(/^#/, "");
  if (!h.startsWith(`${HASH_PREFIX}?`)) return out;
  const params = new URLSearchParams(h.slice(HASH_PREFIX.length + 1));
  for (const c of criteria) {
    const raw = params.get(c.id);
    if (!raw) continue;
    const ok = new Set(c.options.map((o) => o.id));
    if (c.kind === "many") out[c.id] = [...new Set(raw.split(",").filter((x) => ok.has(x)))].sort();
    else if (ok.has(raw)) out[c.id] = raw;
  }
  return out;
}

/** The cell keys a choice selects, in criterion order. */
export function selectedKeys(choice) {
  const out = [];
  for (const c of BASE_CRITERIA) {
    const v = choice[c.id];
    if (c.kind === "many") for (const x of v ?? []) out.push(`${c.id}:${x}`);
    else if (v) out.push(`${c.id}:${v}`);
  }
  return out;
}

/**
 * Every model against the choice: how many selected constraints it is
 * documented to meet, fail and leave unknown, ordered by constraints met
 * (most first), then by name. An order of documented fit, not of quality.
 * `fitsAll` lists, alphabetically, the models that meet every one.
 */
export function evaluate(models, choice) {
  const keys = selectedKeys(choice);
  const results = models
    .map((m) => {
      const cells = keys.map((k) => ({ key: k, cell: m.cells[k] }));
      const count = (v) => cells.filter((c) => c.cell?.v === v).length;
      return { model: m, cells, met: count(FITS), failed: count(NO_FIT), unknown: count(UNKNOWN) };
    })
    .sort((a, b) => b.met - a.met || a.model.name.localeCompare(b.model.name, "en"));
  const fitsAll = keys.length
    ? results
        .filter((r) => r.met === keys.length)
        .map((r) => r.model)
        .sort((a, b) => a.name.localeCompare(b.name, "en"))
    : [];
  return { keys, results, fitsAll };
}
