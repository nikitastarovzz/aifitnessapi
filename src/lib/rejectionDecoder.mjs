/**
 * The store rejection decoder on /compliance (2026-12-04): reads a pasted App
 * Review or Google Play message and lists the guideline numbers and policy
 * titles in it that this site covers.
 *
 * Plain ESM with no DOM, imported by the client component and by
 * scripts/rejection-decoder.test.mjs, so the tests run the parser the
 * reader's browser runs. It is deterministic and reads nothing but the text:
 *
 *  - Apple: a number shaped like a guideline (section 1 to 5, "5.1.1",
 *    "3.1.3(d)", "5.1.1 (iv)"). Three-level numbers count anywhere except
 *    right after a version word ("iOS 17.4.1", "version 2.5.1"); two-level
 *    numbers ("5.1", "2.1") count only after "Guideline", "Guidelines" or
 *    "Section", or in a list that starts there ("Guidelines 2.1 and 5.1").
 *  - Google Play: the exact title of a policy in src/data/rejectionDecoder.mjs.
 *    Prose is never pattern-matched for meaning.
 *
 * The pasted text never leaves this module's caller: nothing here stores or
 * sends it, and the share hash carries only recognized ids.
 */
import { APPLE_GUIDELINES, APPLE_GUIDELINES_URL, GOOGLE_POLICIES } from "../data/rejectionDecoder.mjs";

/** Quote marks and spaces as one form, so a pasted message matches a title. */
export function normalizeText(s) {
  return String(s ?? "")
    .normalize("NFKC")
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[–—−]/g, "-")
    .replace(/\s+/g, " ");
}

const APPLE_NUMBER = /(?<![\d.])([1-5])\.(\d{1,2})(?:\.(\d{1,2}))?(?:\s?\(\s?([ivx]{1,5}|[a-z])\s?\))?(?!\.?\d)/gi;
const ANCHOR_WORD = /\b(?:guidelines?|section)\s*[:#]?\s*$/i;
const VERSION_WORD = /\b(?:version|ver\.?|v|build|ios|ipados|macos|watchos|tvos|visionos|xcode|sdk|swift|android|os|api|level)\s*[:#]?\s*$/i;
const LIST_GAP = /^\s*(?:,|;|&|\/|and|or|,\s*and|,\s*or)\s*$/i;

/** "5.1.1(I)" → { base: "5.1.1", sub: "i", ref: "5.1.1(i)" }. */
export function splitRef(ref) {
  const m = /^([1-5]\.\d{1,2}(?:\.\d{1,2})?)(?:\(([ivx]{1,5}|[a-z])\))?$/i.exec(String(ref ?? "").trim());
  if (!m) return null;
  const base = m[1];
  const sub = m[2] ? m[2].toLowerCase() : null;
  return { base, sub, ref: sub ? `${base}(${sub})` : base };
}

/**
 * The covered guideline a reference falls under: the reference itself
 * ("3.1.3(d)"), else its number without the sub-item ("5.1.1(iv)" → 5.1.1).
 */
export function appleGuidelineFor(ref) {
  const r = splitRef(ref);
  if (!r) return null;
  const exact = APPLE_GUIDELINES.find((g) => g.ref === r.ref);
  if (exact) return { guideline: exact, ...r, viaParent: false };
  if (!r.sub) return null;
  const parent = APPLE_GUIDELINES.find((g) => g.ref === r.base);
  return parent ? { guideline: parent, ...r, viaParent: true } : null;
}

const GOOGLE_BY_ID = new Map(GOOGLE_POLICIES.map((p) => [p.id, p]));

export function isRecognizedId(id) {
  if (GOOGLE_BY_ID.has(id)) return true;
  return appleGuidelineFor(id) !== null && splitRef(id)?.ref === id;
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Google Play titles, longest first so a longer title owns its words. */
const GOOGLE_MATCHERS = GOOGLE_POLICIES.flatMap((p) =>
  p.titles.map((t) => ({
    id: p.id,
    length: t.length,
    re: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(normalizeText(t))}(?![\\p{L}\\p{N}])`, p.caseSensitive ? "gu" : "giu"),
  })),
).sort((a, b) => b.length - a.length);

/**
 * Every reference in a pasted message, in the order it first appears.
 * `found` holds recognized ids (Apple refs such as "5.1.1(i)", Google ids
 * such as "gp-data-safety"); `unknown` holds guideline-shaped numbers this
 * site does not cover.
 * @param {string} text
 * @returns {{ found: string[]; unknown: string[] }}
 */
export function parseRejection(text) {
  const t = normalizeText(text);
  /** @type {{ at: number; id: string; known: boolean }[]} */
  const hits = [];

  let prev = null;
  for (const m of t.matchAll(APPLE_NUMBER)) {
    const at = m.index;
    const before = t.slice(Math.max(0, at - 24), at);
    const gap = prev ? t.slice(prev.end, at) : null;
    const listed = prev?.anchored && gap !== null && LIST_GAP.test(gap);
    const anchored = ANCHOR_WORD.test(before) || listed;
    const threeLevel = m[3] !== undefined;
    const end = at + m[0].length;
    if (!anchored && (!threeLevel || VERSION_WORD.test(before))) {
      prev = { end, anchored: false };
      continue;
    }
    prev = { end, anchored };
    const base = threeLevel ? `${m[1]}.${m[2]}.${m[3]}` : `${m[1]}.${m[2]}`;
    const ref = m[4] ? `${base}(${m[4].toLowerCase()})` : base;
    hits.push({ at, id: ref, known: appleGuidelineFor(ref) !== null });
  }

  const taken = [];
  for (const g of GOOGLE_MATCHERS) {
    for (const m of t.matchAll(g.re)) {
      const s = m.index;
      const e = s + m[0].length;
      if (taken.some(([a, b]) => s < b && e > a)) continue;
      taken.push([s, e]);
      hits.push({ at: s, id: g.id, known: true });
    }
  }

  hits.sort((a, b) => a.at - b.at);
  const found = [];
  const unknown = [];
  for (const h of hits) {
    const list = h.known ? found : unknown;
    if (!list.includes(h.id)) list.push(h.id);
  }
  return { found, unknown };
}

// ── Share hash ──────────────────────────────────────────────────────────
// "#decode=5.1.1(i),gp-data-safety": recognized ids only, never the text.

const HASH_KEY = "decode=";
const MAX_IDS = 30;

export function encodeDecoderHash(ids) {
  const ok = [...new Set(ids)].filter(isRecognizedId).slice(0, MAX_IDS);
  return ok.length ? `#${HASH_KEY}${ok.join(",")}` : "";
}

export function decodeDecoderHash(hash) {
  let h = String(hash ?? "").replace(/^#/, "");
  try {
    h = decodeURIComponent(h);
  } catch {
    return [];
  }
  if (!h.startsWith(HASH_KEY)) return [];
  const out = [];
  for (const raw of h.slice(HASH_KEY.length).split(",")) {
    const id = GOOGLE_BY_ID.has(raw.trim()) ? raw.trim() : splitRef(raw)?.ref;
    if (id && isRecognizedId(id) && !out.includes(id)) out.push(id);
    if (out.length >= MAX_IDS) break;
  }
  return out;
}

// ── Cards ───────────────────────────────────────────────────────────────

/** A checklist item sits under a guideline when its section is it, or a sub-item or sub-guideline of it. */
export function sectionUnder(section, ref) {
  return section === ref || section.startsWith(`${ref}(`) || section.startsWith(`${ref}.`);
}

/**
 * One card per recognized id: what the reader sees. `quotes` are checklist
 * items (each quote a row of the checklist's evidence file); `scope` says
 * whether they are the referenced sub-item itself ("exact"), its parent
 * guideline because the site has not quoted the sub-item ("parent"), or
 * nothing at all ("none").
 * @param {string[]} ids
 * @param {import("../data/plannerSources.mjs").StoreItem[]} items
 */
export function decoderCards(ids, items) {
  const byId = new Map(items.map((i) => [i.id, i]));
  const cards = [];
  for (const id of ids) {
    const gp = GOOGLE_BY_ID.get(id);
    if (gp) {
      const quotes = gp.items.map((x) => byId.get(x)).filter(Boolean);
      cards.push({ id, store: "google", heading: gp.title, page: gp.page, officialUrl: gp.url, quotes, scope: quotes.length ? "exact" : "none", sub: null, base: null });
      continue;
    }
    const a = appleGuidelineFor(id);
    if (!a) continue;
    const apple = items.filter((i) => i.store === "apple");
    let quotes;
    let scope;
    if (a.viaParent) {
      const exact = apple.filter((i) => i.section === a.ref);
      const parent = apple.filter((i) => sectionUnder(i.section, a.guideline.ref));
      quotes = exact.length ? exact : parent;
      scope = exact.length ? "exact" : parent.length ? "parent" : "none";
    } else {
      quotes = apple.filter((i) => sectionUnder(i.section, a.guideline.ref));
      scope = quotes.length ? "exact" : "none";
    }
    cards.push({
      id,
      store: "apple",
      heading: `Guideline ${a.ref}`,
      page: a.guideline.page,
      officialUrl: `${APPLE_GUIDELINES_URL}#${a.guideline.anchor}`,
      quotes,
      scope,
      sub: a.viaParent ? a.sub : null,
      base: a.guideline.ref,
    });
  }
  return cards;
}

/** Stores the decoded references belong to, for the "what to send back" panels. */
export function storesOf(found, unknown) {
  const s = new Set();
  for (const id of found) s.add(GOOGLE_BY_ID.has(id) ? "google" : "apple");
  if (unknown.length) s.add("apple");
  return ["apple", "google"].filter((x) => s.has(x));
}
