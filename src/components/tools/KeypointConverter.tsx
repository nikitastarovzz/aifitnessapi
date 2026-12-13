"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ConvertError,
  HASH_PREFIX,
  convertHash,
  convertValue,
  formatJson,
  indexMap,
  jsCode,
  looksLikeCocoFlat,
  mappingJson,
  parseConvertHash,
  parseInput,
  pythonCode,
  type CodeMeta,
  type ConvertResult,
} from "@/lib/keypointConvert.mjs";
import { label, type KPoint, type KRow, type KScheme } from "@/lib/keypointMapping.mjs";

/**
 * The data converter on /tools/keypoint-playground (#convert).
 *
 * Reorders pasted keypoints from one scheme into another with the
 * playground's own name-match pairs (src/lib/keypointConvert.mjs, which calls
 * mappingBetween()); target joints without a pair stay empty. Everything runs
 * here: the pasted text is never sent, stored or put in the address. The
 * address hash holds only the two scheme slugs (#convert?from=&to=), written
 * with history.replaceState as on /motion/pose-estimation-models-compared.
 */

export const CONVERT_DEFAULTS = { from: "blazepose-33" };
const SECTION_ID = HASH_PREFIX.slice(1);

type Props = {
  schemes: KScheme[];
  crosswalk: KRow[];
  meta: CodeMeta["meta"];
  rule: string;
  canonical: string;
  schemeHref: Record<string, string>;
  /** OpenPose's COCO JSON exporter, which the side-letter joins are read from; null when the dataset has none. */
  sideLetterSource: { url: string; file: string } | null;
};

type Example = "flat" | "rows" | "objects" | "coco" | "people";
const EXAMPLES: { id: Example; text: string }[] = [
  { id: "objects", text: "{x, y, z, visibility} objects" },
  { id: "rows", text: "[x, y, score] arrays" },
  { id: "flat", text: "flat [x, y, score, …]" },
  { id: "coco", text: "COCO annotation" },
  { id: "people", text: "two people" },
];

/** Made-up values that show where each point lands: x is the source position. */
function example(s: KScheme, kind: Example): string {
  const n = s.points.length;
  const r = (v: number) => Math.round(v * 1000) / 1000;
  const pt = (i: number) => ({ x: i, y: r(i + 0.5), z: 0, visibility: 0.9 });
  switch (kind) {
    case "objects":
      return formatJson(Array.from({ length: n }, (_, i) => pt(i)));
    case "rows":
      return formatJson(Array.from({ length: n }, (_, i) => [i, r(i + 0.5), 0.9]));
    case "flat":
      return formatJson(Array.from({ length: n }, (_, i) => [i, r(i + 0.5), 0.9]).flat(), 3);
    case "coco":
      return formatJson({ num_keypoints: n, keypoints: Array.from({ length: n }, (_, i) => [i, r(i + 0.5), 2]).flat() }, 3);
    case "people":
      return formatJson([
        Array.from({ length: n }, (_, i) => [i, r(i + 0.5), 0.9]),
        Array.from({ length: n }, (_, i) => [i + 100, r(i + 100.5), 0.8]),
      ]);
  }
}

function shapeText(res: ConvertResult): string {
  const what =
    res.shape === "flat"
      ? `a flat array, ${res.stride} values per point`
      : res.shape === "annotation"
        ? res.stride === 3
          ? "a COCO annotation, keypoints as x, y, v"
          : "an object whose keypoints are a list of points"
        : res.shape === "rows"
          ? "a list of [x, y, …] arrays"
          : "a list of point objects";
  return res.multi ? `${res.people} people, each ${what}` : `one person, ${what}`;
}

function NameList({ points, max = 40 }: { points: KPoint[]; max?: number }) {
  if (points.length === 0) return <>none</>;
  const shown = points.slice(0, max).map(label).join(", ");
  return (
    <span className="font-mono text-xs">
      {shown}
      {points.length > max ? `, and ${points.length - max} more` : ""}
    </span>
  );
}

export default function KeypointConverter({ schemes, crosswalk, meta, rule, canonical, schemeHref, sideLetterSource }: Props) {
  const initial = parseConvertHash(schemes, crosswalk, `${HASH_PREFIX}?from=${CONVERT_DEFAULTS.from}`, CONVERT_DEFAULTS)!;
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);
  const [text, setText] = useState("");
  const [cocoFlat, setCocoFlat] = useState(false);
  const [lang, setLang] = useState<"py" | "js" | "json">("py");
  const [copied, setCopied] = useState("");
  const touched = useRef(false);

  useEffect(() => {
    const load = () => {
      let s = parseConvertHash(schemes, crosswalk, window.location.hash, CONVERT_DEFAULTS);
      // Links from other pages carry the pair as ?from=&to=#convert (so the
      // fragment is a real id); read it, then rewrite the address to the
      // hash form the share link uses.
      const q = new URLSearchParams(window.location.search);
      if (!s && q.has("from")) {
        s = parseConvertHash(schemes, crosswalk, `${HASH_PREFIX}?${q.toString()}`, CONVERT_DEFAULTS);
        if (s) window.history.replaceState(null, "", `${window.location.pathname}${convertHash(s.from, s.to)}`);
      }
      if (!s) return;
      setFrom(s.from);
      setTo(s.to);
    };
    load();
    if (window.location.hash.startsWith(`${HASH_PREFIX}?`)) document.getElementById(SECTION_ID)?.scrollIntoView();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, [schemes, crosswalk]);

  useEffect(() => {
    if (!touched.current) return;
    const next = convertHash(from, to);
    if (window.location.hash !== next) window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${next}`);
  }, [from, to]);

  const pick = (f: string, t: string) => {
    touched.current = true;
    setFrom(f);
    setTo(t);
  };
  const pickFrom = (slug: string) => (slug === to ? pick(slug, from) : pick(slug, to));
  const pickTo = (slug: string) => (slug === from ? pick(to, slug) : pick(from, slug));

  const conv = useMemo(() => indexMap(schemes, crosswalk, from, to), [schemes, crosswalk, from, to]);
  const fromScheme = conv?.from ?? schemes[0];
  const toScheme = conv?.to ?? schemes[1];
  const shareUrl = `${canonical}${convertHash(from, to)}`;
  const codeMeta: CodeMeta = useMemo(() => ({ url: shareUrl, rule, meta }), [shareUrl, rule, meta]);

  const parsed = useMemo(() => {
    if (!text.trim()) return { empty: true as const };
    try {
      const value = parseInput(text);
      const res = convertValue(conv, value, { cocoFlat });
      return { empty: false as const, value, res, error: null };
    } catch (e) {
      const msg = e instanceof ConvertError ? e.message : `Could not convert: ${e instanceof Error ? e.message : String(e)}`;
      return { empty: false as const, value: null, res: null, error: msg };
    }
  }, [text, conv, cocoFlat]);

  const res = parsed.empty ? null : parsed.res;
  const output = res ? formatJson(res.output, res.stride ?? 3) : "";
  // A bare flat array of x, y, v triples whose every v is 0, 1 or 2 is
  // offered the COCO fill; nothing is switched without the reader.
  const flatValue = !parsed.empty && res?.shape === "flat" && !res.multi ? (parsed.value as unknown[]) : null;
  const cocoHint = !!flatValue && looksLikeCocoFlat(flatValue, fromScheme.points.length);
  const showCocoToggle = !!res && res.shape === "flat" && res.stride === 3;

  const code = useMemo(
    () => (lang === "py" ? pythonCode(conv, codeMeta) : lang === "js" ? jsCode(conv, codeMeta) : mappingJson(conv, codeMeta)),
    [lang, conv, codeMeta],
  );
  const fileName = `${from}-to-${to}.${lang === "py" ? "py" : lang === "js" ? "mjs" : "json"}`;
  const langName = lang === "py" ? "Python" : lang === "js" ? "JavaScript" : "mapping JSON";

  const copy = async (value: string, what: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(what);
    } catch {
      setCopied("failed");
    }
    setTimeout(() => setCopied(""), 2000);
  };
  const download = () => {
    const type = lang === "json" ? "application/json" : lang === "js" ? "text/javascript" : "text/x-python";
    const url = URL.createObjectURL(new Blob([code], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const selectCls =
    "mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] focus:border-brand-400 focus:outline-none";
  const btnCls =
    "rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-brand-400";
  const onCls = "border-brand-500 bg-brand-600 text-white hover:border-brand-500";
  const preCls =
    "mt-3 max-h-[28rem] overflow-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs leading-relaxed text-[var(--fg)]";
  const linkCls = "font-medium text-brand-600 hover:text-brand-500";
  const nTo = toScheme.points.length;

  return (
    <section
      id={SECTION_ID}
      aria-labelledby="kp-convert-title"
      className="mt-16 scroll-mt-24 rounded-2xl border border-[var(--border)] p-4 sm:p-6"
      data-keypoint-converter
    >
      <h2 id="kp-convert-title" className="text-2xl font-bold tracking-tight text-[var(--fg)]">
        Convert keypoint data between schemes
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
        Paste one person&rsquo;s keypoints, or a list of people, in the source scheme&rsquo;s order and get them back in
        the target&rsquo;s order, in the same shape. The joints are matched with the playground&rsquo;s name pairs above
        and nothing else, so a target joint the source has no point of that name for stays empty: null, or 0, 0, 0 in a
        COCO annotation&rsquo;s x, y, v array. No joint is made up: no midpoint neck, no averaged pelvis. Nothing you
        paste leaves this browser; the link to this view holds only the two scheme names.
        {sideLetterSource && (
          <>
            {" "}
            OpenPose&rsquo;s L and R parts (LShoulder) are joined to left and right ones only as OpenPose&rsquo;s own COCO
            exporter,{" "}
            <a href={sideLetterSource.url} rel="nofollow" className={linkCls}>
              {sideLetterSource.file}
            </a>
            , maps them.
          </>
        )}
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <label className="block text-sm font-semibold text-[var(--fg)]">
          Source scheme (what you paste)
          <select value={from} onChange={(e) => pickFrom(e.target.value)} className={selectCls} data-kc-from>
            {schemes.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.shortName} ({s.points.length})
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => pick(to, from)}
          className={`${btnCls} h-10`}
          aria-label="Swap source and target"
        >
          ⇄ Swap
        </button>
        <label className="block text-sm font-semibold text-[var(--fg)]">
          Target scheme (what you get)
          <select value={to} onChange={(e) => pickTo(e.target.value)} className={selectCls} data-kc-to>
            {schemes.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.shortName} ({s.points.length})
              </option>
            ))}
          </select>
        </label>
      </div>

      {conv && (
        <div className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--muted)]" data-kc-summary>
          <p>
            <span className="font-semibold text-[var(--fg)]">
              {conv.pairs} of {nTo} {toScheme.shortName} joints
            </span>{" "}
            {conv.pairs === 1 ? "has" : "have"} {/^(?:[AEIOU]|ML\b)/.test(fromScheme.shortName) ? "an" : "a"} {fromScheme.shortName} point of the same name and{" "}
            {conv.pairs === 1 ? "is" : "are"} filled.
            {conv.pairs === 0
              ? ` The two schemes share no name, so every ${toScheme.shortName} joint stays empty.`
              : conv.pairs <= 2
                ? " That is all the name rule finds: different spellings of a joint, such as MOUTH_LEFT and LEFT_MOUTH, are never joined."
                : ""}
          </p>
          <details>
            <summary className="cursor-pointer">
              {conv.emptyTargets.length} {toScheme.shortName} joints stay empty
            </summary>
            <p className="mt-1">
              No {fromScheme.shortName} point carries their name, so there is nothing to copy into them:{" "}
              <NameList points={conv.emptyTargets} />
            </p>
          </details>
          <details>
            <summary className="cursor-pointer">
              {conv.droppedSources.length} {fromScheme.shortName} points have no {toScheme.shortName} slot
            </summary>
            <p className="mt-1">
              Their values are left out of the result: <NameList points={conv.droppedSources} />
            </p>
          </details>
          <p className="text-xs">
            Order is taken from{" "}
            <a href={schemeHref[from]} className={linkCls}>
              {fromScheme.shortName}
            </a>{" "}
            and{" "}
            <a href={schemeHref[to]} className={linkCls}>
              {toScheme.shortName}
            </a>{" "}
            as their sources list them.
            {!fromScheme.indexed || !toScheme.indexed
              ? " Apple Vision joints have no index, so their position here is the order Apple's documentation lists them, the order on the scheme page."
              : ""}
          </p>
        </div>
      )}

      <div className="mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor="kc-input" className="text-sm font-semibold text-[var(--fg)]">
            Keypoint data in {fromScheme.shortName} order (JSON)
          </label>
          <span className="text-xs text-[var(--muted)]">Stays in this browser.</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Load an example">
          <span className="text-xs text-[var(--muted)]">Example:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              className={btnCls}
              onClick={() => {
                setCocoFlat(false);
                setText(example(fromScheme, ex.id));
              }}
              data-kc-example={ex.id}
            >
              {ex.text}
            </button>
          ))}
        </div>
        <textarea
          id="kc-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          rows={8}
          placeholder={`[{"x": 0.51, "y": 0.22, "z": -0.1, "visibility": 0.99}, …]  or  [x0, y0, s0, x1, …]  or  {"keypoints": [x, y, v, …]}`}
          className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--fg)] focus:border-brand-400 focus:outline-none"
          data-kc-input
        />
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
          Accepted: a flat array of 2, 3 or 4 values per point; a list of [x, y, …] arrays; a list of point objects
          such as {"{x, y, z, visibility}"}; an object with a <code className="font-mono">keypoints</code>{" "}
          field (a COCO annotation&rsquo;s [x, y, v, …], or a list of points); or a list of any one of these, one per
          person. Example values are made up: x is the source position, so you can see where each point lands.
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
          COCO&rsquo;s{" "}
          <a href="https://cocodataset.org/#format-data" rel="nofollow" className={linkCls}>
            data format
          </a>{" "}
          defines v=0 as &ldquo;not labeled (in which case x=y=0)&rdquo; and num_keypoints as &ldquo;the number of
          labeled keypoints (v&gt;0)&rdquo;, so an annotation&rsquo;s empty joints are written 0, 0, 0 and its
          num_keypoints, when it has one, is counted again.
        </p>
      </div>

      {showCocoToggle && (
        <label className="mt-3 flex items-start gap-2 text-sm text-[var(--fg)]">
          <input
            type="checkbox"
            checked={cocoFlat}
            onChange={(e) => setCocoFlat(e.target.checked)}
            className="mt-1"
            data-kc-coco
          />
          <span>
            This is a COCO [x, y, v] array: write empty joints as 0, 0, 0 instead of null.
            {cocoHint && !cocoFlat ? (
              <span className="block text-xs text-[var(--muted)]">
                Every third value is 0, 1 or 2, which reads like COCO visibility flags.
              </span>
            ) : null}
          </span>
        </label>
      )}

      <div className="mt-6" aria-live="polite">
        {!parsed.empty && parsed.error && (
          <p className="rounded-xl border border-amber-400/50 bg-amber-500/10 p-3 text-sm text-[var(--fg)]" data-kc-error>
            {parsed.error}
          </p>
        )}
        {res && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold tracking-tight text-[var(--fg)]">In {toScheme.shortName} order</h3>
              <button
                type="button"
                onClick={() => copy(output, "output")}
                className={btnCls}
                data-cta="keypoint-convert-copy-output"
                data-cta-source="keypoint-converter"
              >
                {copied === "output" ? "Copied" : "Copy the result"}
              </button>
            </div>
            <p className="mt-1 text-xs text-[var(--muted)]" data-kc-shape>
              Read as {shapeText(res)}. {conv ? `${conv.pairs} of ${nTo} joints filled` : ""}
              {conv && conv.emptyTargets.length
                ? res.stride === 3 && (res.shape === "annotation" || cocoFlat)
                  ? `, ${conv.emptyTargets.length} written as 0, 0, 0 (v = 0).`
                  : `, ${conv.emptyTargets.length} null.`
                : "."}
            </p>
            <pre className={preCls} data-kc-output>
              <code>{output}</code>
            </pre>
          </>
        )}
      </div>

      <div className="mt-8" data-kc-code>
        <h3 className="text-lg font-bold tracking-tight text-[var(--fg)]">
          {fromScheme.shortName} → {toScheme.shortName} as code
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
          The same index map and empty-joint rule, as a Python or JavaScript function you can run on your own data
          (<code className="font-mono text-xs">convert_points</code>, <code className="font-mono text-xs">convert_flat</code>{" "}
          and <code className="font-mono text-xs">convert_annotation</code>, one person per call), or the map itself as
          JSON. The header names both schemes, where each order was read, and a link back here.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Format">
            {(["py", "js", "json"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`${btnCls} ${lang === l ? onCls : ""}`}
              >
                {l === "py" ? "Python" : l === "js" ? "JavaScript" : "Mapping JSON"}
              </button>
            ))}
          </div>
          <span className="mx-1 hidden h-5 w-px bg-[var(--border)] sm:inline-block" aria-hidden="true" />
          <button
            type="button"
            onClick={() => copy(code, "code")}
            className={btnCls}
            data-cta={`keypoint-convert-copy-${lang}`}
            data-cta-source="keypoint-converter"
          >
            {copied === "code" ? "Copied" : `Copy ${langName}`}
          </button>
          <button
            type="button"
            onClick={download}
            className={btnCls}
            data-cta={`keypoint-convert-download-${lang}`}
            data-cta-source="keypoint-converter"
          >
            Download {fileName}
          </button>
          <button
            type="button"
            onClick={() => copy(shareUrl, "link")}
            className={btnCls}
            data-cta="keypoint-convert-copy-link"
            data-cta-source="keypoint-converter"
          >
            {copied === "link" ? "Link copied" : "Copy link to this pair"}
          </button>
          {copied === "failed" && <span className="text-xs text-[var(--muted)]">Copy failed: select the text by hand.</span>}
        </div>
        <pre className={preCls} data-kc-code-text>
          <code>{code}</code>
        </pre>
      </div>
    </section>
  );
}
