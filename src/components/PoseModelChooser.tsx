"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ShareRow from "@/components/ShareRow";
import { HASH_PREFIX, VALUE_LABEL, decodeChoice, emptyChoice, encodeChoice, evaluate } from "@/lib/poseModelChooserCore.mjs";
import type { ChooserCriterion, ChooserSource, ResolvedChooser, ResolvedChooserCell, ResolvedChooserModel } from "@/lib/poseModelChooser";

/**
 * "Which pose model fits?" on /motion/pose-estimation-models-compared. The
 * reader picks constraints; every model family the /motion pages cover is
 * answered per constraint as fits / doesn't fit / unknown, with the reason and
 * the passage or generated data behind it (src/data/poseModelChooser.ts, logic
 * in src/lib/poseModelChooserCore.mjs). Models are ordered by how many picked
 * constraints they meet, then alphabetically; nothing is ranked by preference.
 *
 * Everything runs here: the picks live in this component and the address hash
 * (#pose-model-chooser?…), which never reaches a server. The share row's ids
 * are fixed in code, so no event carries the picks (ops/MEASUREMENT.md).
 */

type Choice = { platform: string; people: string; keypoints: string[]; scheme: string; license: string; realtime: string };

const LINK = "font-medium text-brand-600 hover:text-brand-500";
const TONE: Record<string, string> = {
  fits: "border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",
  no: "border-amber-600/40 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
  unknown: "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]",
};

function Badge({ v }: { v: string }) {
  return (
    <span data-value={v} className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${TONE[v]}`}>
      {VALUE_LABEL[v as keyof typeof VALUE_LABEL]}
    </span>
  );
}

function Sources({ ids, sources }: { ids: number[]; sources: ChooserSource[] }) {
  if (!ids.length) return null;
  const list = ids.map((i) => sources[i]);
  return (
    <details className="mt-1 text-xs text-[var(--muted)]">
      <summary className="cursor-pointer select-none text-brand-600 hover:text-brand-500">
        {list.length === 1 ? "Source" : `${list.length} sources`}
        {": "}
        {list.map((s) => (s.kind === "quote" ? s.host : "this site's generated data")).filter((x, i, a) => a.indexOf(x) === i).join(", ")}
      </summary>
      <ul className="mt-1 space-y-1.5">
        {list.map((s, i) => (
          <li key={i} className="border-l-2 border-brand-400 pl-2">
            {s.kind === "quote" ? (
              <>
                <q className="break-words">{s.quote}</q>{" "}
                <a href={s.url} rel="nofollow noreferrer" className={`${LINK} break-all`}>
                  {s.host}
                </a>
              </>
            ) : (
              <>
                {s.text}{" "}
                <Link href={s.href} className={LINK}>
                  (data)
                </Link>
              </>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

function optionLabel(criteria: ChooserCriterion[], key: string): string {
  const [cid, oid] = key.split(":");
  const c = criteria.find((x) => x.id === cid);
  const o = c?.options.find((x) => x.id === oid);
  return c && o ? (c.id === "keypoints" ? o.label.replace(/:.*$/, "") : c.id === "scheme" ? `Scheme ${o.label}` : o.label) : key;
}

export default function PoseModelChooser({ data, checkedLabel }: { data: ResolvedChooser; checkedLabel: string }) {
  const [choice, setChoice] = useState<Choice>(emptyChoice() as Choice);
  const touched = useRef(false);

  useEffect(() => {
    const load = () => {
      const h = window.location.hash.replace(/^#/, "");
      if (!h.startsWith(`${HASH_PREFIX}?`)) return;
      setChoice(decodeChoice(h, data.criteria) as Choice);
    };
    load();
    if (window.location.hash.startsWith(`#${HASH_PREFIX}?`)) document.getElementById(HASH_PREFIX)?.scrollIntoView();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, [data.criteria]);

  useEffect(() => {
    if (!touched.current) return;
    const enc = encodeChoice(choice);
    const next = enc ? `#${enc}` : "";
    if (window.location.hash !== next) window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${next}`);
  }, [choice]);

  const set = (patch: Partial<Choice>) => {
    touched.current = true;
    setChoice((c) => ({ ...c, ...patch }));
  };

  const { keys, results, fitsAll } = useMemo(() => evaluate(data.models, choice), [data.models, choice]) as {
    keys: string[];
    results: { model: ResolvedChooserModel; cells: { key: string; cell: ResolvedChooserCell }[]; met: number; failed: number; unknown: number }[];
    fitsAll: ResolvedChooserModel[];
  };
  const n = keys.length;

  return (
    <section
      id={HASH_PREFIX}
      aria-labelledby="pose-model-chooser-title"
      data-pose-model-chooser
      className="mt-12 scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6"
    >
      <h2 id="pose-model-chooser-title" className="text-xl font-bold tracking-tight text-[var(--fg)]">
        Which pose model fits? Pick your constraints
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
        Pick only what you need. Each answer is what a project&apos;s own docs, license file or this site&apos;s generated keypoint reference says, with
        the passage behind it; &ldquo;Unknown&rdquo; means the sources this site read do not say, not that the answer is no. Models are listed by how
        many of your constraints they meet, then alphabetically: an order of documented fit, not a ranking of quality. Nothing you pick leaves this
        browser; the share link carries your picks in the address.
      </p>

      <form onSubmit={(e) => e.preventDefault()} className="mt-4 grid gap-4 sm:grid-cols-2" aria-describedby="pose-model-chooser-live">
        {data.criteria.map((c) => {
          if (c.id === "scheme")
            return (
              <div key={c.id}>
                <label htmlFor="pmc-scheme" className="block text-sm font-semibold text-[var(--fg)]">
                  {c.label}
                </label>
                <select
                  id="pmc-scheme"
                  value={choice.scheme}
                  onChange={(e) => set({ scheme: e.target.value })}
                  className="mt-1.5 min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 text-sm text-[var(--fg)]"
                >
                  <option value="">Any scheme</option>
                  {c.options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            );
          if (c.kind === "many")
            return (
              <fieldset key={c.id}>
                <legend className="text-sm font-semibold text-[var(--fg)]">{c.label}</legend>
                <p className="text-xs text-[var(--muted)]">Body points are a given; tick any extra you need.</p>
                <div className="mt-1.5 space-y-1">
                  {c.options.map((o) => {
                    const id = `pmc-${c.id}-${o.id}`;
                    const on = choice.keypoints.includes(o.id);
                    return (
                      <label key={o.id} htmlFor={id} className="flex min-h-[32px] cursor-pointer items-start gap-2 text-sm text-[var(--fg)]">
                        <input
                          id={id}
                          type="checkbox"
                          checked={on}
                          onChange={() => set({ keypoints: on ? choice.keypoints.filter((x) => x !== o.id) : [...choice.keypoints, o.id].sort() })}
                          className="mt-1"
                        />
                        <span>{o.label}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          const cur = choice[c.id as "platform" | "people" | "license" | "realtime"];
          return (
            <fieldset key={c.id}>
              <legend className="text-sm font-semibold text-[var(--fg)]">{c.label}</legend>
              <div className="mt-1.5 space-y-1">
                {[{ id: "", label: "Any" }, ...c.options].map((o) => {
                  const id = `pmc-${c.id}-${o.id || "any"}`;
                  return (
                    <label key={o.id || "any"} htmlFor={id} className="flex min-h-[32px] cursor-pointer items-start gap-2 text-sm text-[var(--fg)]">
                      <input id={id} type="radio" name={`pmc-${c.id}`} checked={cur === o.id} onChange={() => set({ [c.id]: o.id } as Partial<Choice>)} className="mt-1" />
                      <span>{o.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => set(emptyChoice() as Choice)}
          disabled={n === 0}
          className="inline-flex min-h-[36px] items-center rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm font-medium text-[var(--fg)] transition-colors hover:border-brand-400 disabled:opacity-50"
        >
          Clear picks
        </button>
        <p className="text-xs text-[var(--muted)]">
          &ldquo;Live&rdquo; means a cited source reports at least {data.liveFps} frames per second on that kind of device. The devices are the ones
          each project tested (Pixel 3, Pixel 3XL, Pixel 5, iPhone X and iPhone 12 phones, a Snapdragon 865 chip), none of them a current mid-range
          phone, so time yours with the{" "}
          <Link href="/tools/pose-benchmark" className={LINK}>
            pose benchmark
          </Link>
          .
        </p>
      </div>

      <div id="pose-model-chooser-live" role="status" aria-live="polite" className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
        {n === 0 ? (
          <p className="text-sm text-[var(--muted)]">Pick at least one constraint to see which of the {data.models.length} models below fit it.</p>
        ) : (
          <>
            <p className="text-sm font-semibold text-[var(--fg)]">
              {fitsAll.length === 0
                ? `No model is documented to meet all ${n} of your constraints.`
                : `Fits all ${n === 1 ? "your constraint" : `${n} of your constraints`} (alphabetical): ${fitsAll.length} of ${data.models.length} models`}
            </p>
            {fitsAll.length > 0 ? (
              <ul data-pose-fits-all className="mt-2 flex flex-wrap gap-2">
                {fitsAll.map((m) => (
                  <li key={m.id}>
                    <a href={`#pmc-model-${m.id}`} className="inline-flex min-h-[32px] items-center rounded-full border border-emerald-600/40 px-3 text-sm text-[var(--fg)] hover:border-brand-400">
                      {m.name}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-[var(--muted)]">The list below shows which constraint each model misses or leaves unknown.</p>
            )}
          </>
        )}
      </div>

      <ol data-pose-results className="mt-4 space-y-3">
        {results.map(({ model: m, cells, met, failed, unknown }) => (
          <li key={m.id} id={`pmc-model-${m.id}`} data-model={m.id} data-met={met} className="scroll-mt-24 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h3 className="text-base font-semibold text-[var(--fg)]">{m.name}</h3>
              {n > 0 && (
                <span className="text-xs text-[var(--muted)]">
                  {`Meets ${met} of ${n}`}
                  {failed ? `, misses ${failed}` : ""}
                  {unknown ? `, ${unknown} unknown` : ""}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              {m.family} ·{" "}
              <Link href={m.page.href} className={LINK}>
                {m.page.label}
              </Link>
            </p>
            {m.notes.map((note) => (
              <div key={note.text} className="mt-1 text-xs text-[var(--muted)]">
                {note.text}
                {note.href && (
                  <>
                    {" "}
                    <Link href={note.href} className={LINK}>
                      (licenses page)
                    </Link>
                  </>
                )}
                <Sources ids={note.s} sources={data.sources} />
              </div>
            ))}
            {cells.length > 0 && (
              <ul className="mt-3 space-y-2.5 border-t border-[var(--border)] pt-3">
                {cells.map(({ key, cell }) => (
                  <li key={key} data-cell={key} data-value={cell.v} className="text-sm">
                    <div className="flex flex-wrap items-start gap-x-2 gap-y-1">
                      <Badge v={cell.v} />
                      <span className="min-w-0 flex-1 text-[var(--muted)]">
                        <span className="font-medium text-[var(--fg)]">{optionLabel(data.criteria, key)}:</span> {cell.text}
                      </span>
                    </div>
                    <Sources ids={cell.s} sources={data.sources} />
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
        <li data-pose-sdk-row className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-4">
          <h3 className="text-base font-semibold text-[var(--fg)]">{data.sdk.title}</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {data.sdk.text}{" "}
            <Link href={data.sdk.href} data-cta="pose-chooser-sdk-roundup" data-cta-source="pose-model-chooser" className={LINK}>
              {data.sdk.label}
            </Link>
            .
          </p>
          <p className="mt-2 text-xs text-[var(--muted)]">{data.sdk.disclosure}</p>
        </li>
      </ol>

      <ShareRow place="pose-model-chooser" text="Which pose model fits my constraints: every answer with its source" />

      <p className="mt-4 text-xs text-[var(--muted)]">
        Every quoted passage was re-found in its live source on {checkedLabel}. Licenses are as published, not legal advice; the{" "}
        <Link href="/motion/pose-estimation-model-licenses" className={LINK}>
          pose model licenses
        </Link>{" "}
        page reads each one in full, and{" "}
        <Link href="/pose-keypoints" className={LINK}>
          every keypoint scheme
        </Link>{" "}
        is listed index by index.
      </p>
    </section>
  );
}
