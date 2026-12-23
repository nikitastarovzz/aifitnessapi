"use client";

import { useEffect, useMemo, useState } from "react";
import { DAILY_METRICS, DISPLAY_UNITS, resolveUnit } from "@/lib/appleHealthDaily.mjs";
import {
  PALETTES,
  POSTER_SIZE,
  SUBSTANTIAL_DAYS,
  buildPosterModel,
  defaultYear,
  formatNumber,
  posterAltText,
  posterMetrics,
  posterTable,
  renderPosterSvg,
  yearsOf,
} from "@/lib/appleHealthPoster.mjs";
import { buildAiSummary } from "@/lib/appleHealthSummaryMd.mjs";

/**
 * The two things a reader takes away from /tools/apple-health-explorer: a
 * poster of their year and a Markdown summary for an AI assistant. Both are
 * built in this tab from the daily values the worker returned; neither makes a
 * network request. The drawing and the text come from pure modules
 * (src/lib/appleHealthPoster.mjs, src/lib/appleHealthSummaryMd.mjs).
 */

type DailyRow = [day: string, value: number, lo: number | null, hi: number | null, sources: number, allSources: number | null];
export type DailyData = {
  exportDay: string | null;
  metrics: Record<string, { preferred: string; sources: number; skipped: number; days: DailyRow[] }>;
  workouts: [day: string, label: string, count: number, minutes: number][];
};
type MetricDef = (typeof DAILY_METRICS)[number];
type PaletteId = keyof typeof PALETTES;

const selectCls = "mt-1 block w-full rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-[var(--fg)]";
const primaryBtn = "rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60";
const plainBtn = "rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold text-[var(--fg)] hover:border-brand-400 disabled:opacity-60";

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/** Rasterize at one size. Resolves to null when the browser gives back no canvas or a blank one (phones cap canvas area). */
async function rasterize(svgAt: (px: number) => string, w: number, h: number): Promise<Blob | null> {
  const url = URL.createObjectURL(new Blob([svgAt(w)], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("This browser could not draw the poster."));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);
    // The background is opaque, so a transparent corner means nothing was drawn.
    if (ctx.getImageData(w - 1, h - 1, 1, 1).data[3] !== 255) return null;
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
    canvas.width = canvas.height = 0;
    return blob;
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("This browser")) throw e;
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Poster widths to try, largest first; 5400 × 7200 is 18 × 24 in at 300 dpi. */
const PRINT_WIDTHS = [5400, 3450, 1800];
const CARD_WIDTHS = [2400, 1200];

export default function AppleHealthOutputs({ daily, synthetic }: { daily: DailyData; synthetic: boolean }) {
  const available = useMemo(() => posterMetrics(daily) as MetricDef[], [daily]);
  const anyData = DAILY_METRICS.some((m) => daily.metrics[m.id]) || daily.workouts.length > 0;
  if (!anyData) {
    return (
      <p className="text-sm text-[var(--muted)]" data-poster-empty>
        This file has none of the types the poster and the assistant file use (steps, distance, energy, exercise,
        sleep, heart rate or workouts). Everything it does hold is listed below.
      </p>
    );
  }
  return (
    <>
      {available.length > 0 && <Poster daily={daily} available={available} synthetic={synthetic} />}
      <AiFile daily={daily} synthetic={synthetic} />
    </>
  );
}

function firstMetric(daily: DailyData, available: MetricDef[]): string {
  const n = (m: MetricDef) => daily.metrics[m.id].days.length;
  return (available.find((m) => n(m) >= SUBSTANTIAL_DAYS) ?? available.reduce((a, b) => (n(b) > n(a) ? b : a))).id;
}

function Poster({ daily, available, synthetic }: { daily: DailyData; available: MetricDef[]; synthetic: boolean }) {
  const [metricId, setMetricId] = useState(() => firstMetric(daily, available));
  const [period, setPeriod] = useState<number | "all">(() => defaultYear(daily, firstMetric(daily, available)) as number);
  const [layout, setLayout] = useState("rays");
  const [palette, setPalette] = useState<PaletteId>("night");
  const [units, setUnits] = useState<Record<string, string>>({});
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const metric = available.find((m) => m.id === metricId) ?? available[0];
  const years = useMemo(() => (yearsOf(daily, metric.id) as [number, number][]).slice().reverse(), [daily, metric.id]);
  const shown = period === "all" ? (years.length > 1 ? "all" : years[0][0]) : years.some(([y]) => y === period) ? period : (defaultYear(daily, metric.id) as number);
  const unitChoices = Object.keys((DISPLAY_UNITS as Record<string, Record<string, number>>)[metric.family] ?? {});
  const unit = resolveUnit(metric, daily.metrics[metric.id], units[metric.family]) as string;

  const model = useMemo(
    () => buildPosterModel(daily, { metric: metric.id, period: shown, unit, layout, title, synthetic }),
    [daily, metric.id, shown, unit, layout, title, synthetic],
  );
  const svg = useMemo(() => renderPosterSvg(model, { palette }) as string, [model, palette]);
  const alt = posterAltText(model) as string;
  const rows = posterTable(model);
  const [src, setSrc] = useState("");
  useEffect(() => {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [svg]);

  const base = `${shown === "all" ? "all-years" : shown}-${metric.id.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}${synthetic ? "-synthetic" : ""}`;
  const png = async (format: "poster" | "card") => {
    setBusy(true);
    setNote("Drawing the PNG…");
    try {
      const [vw, vh] = POSTER_SIZE[format];
      const widths = format === "poster" ? PRINT_WIDTHS : CARD_WIDTHS;
      for (const w of widths) {
        const h = Math.round((w * vh) / vw);
        const blob = await rasterize((px) => renderPosterSvg(model, { palette, format, pixelWidth: px }) as string, w, h);
        if (!blob) continue;
        save(blob, `${base}-${format}.png`);
        setNote(`Saved ${base}-${format}.png, ${w} × ${h} pixels${w < widths[0] ? " (the largest this browser would draw)" : ""}.`);
        return;
      }
      setNote("This browser could not make the PNG. The SVG download has no size limit.");
    } catch (e) {
      setNote((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const periodText = shown === "all" ? "in this period" : `in ${shown}`;
  const removed = model.allSourcesTotal !== null && model.allSourcesTotal - model.sum > model.sum * 0.0005 ? model.allSourcesTotal : null;

  return (
    <section aria-labelledby="poster-h" data-poster>
      <h3 id="poster-h" className="text-xl font-bold text-[var(--fg)]">
        Your year poster
      </h3>
      <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {src && <img src={src} alt={alt} width={1800} height={2400} className="h-auto w-full rounded-lg shadow-lg" data-poster-img />}
        </div>
        <div className="space-y-4 text-sm text-[var(--muted)]">
          <div className="grid grid-cols-2 gap-3">
            <label className="col-span-2">
              Measure
              <select value={metric.id} onChange={(e) => setMetricId(e.target.value)} className={selectCls} data-poster-metric>
                {available.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Year
              <select
                value={String(shown)}
                onChange={(e) => setPeriod(e.target.value === "all" ? "all" : Number(e.target.value))}
                className={selectCls}
                data-poster-year
              >
                {years.map(([y, n]) => (
                  <option key={y} value={y}>
                    {y} ({n} {metric.how === "sleep" ? "night" : "day"}
                    {n === 1 ? "" : "s"})
                  </option>
                ))}
                {years.length > 1 && <option value="all">All years</option>}
              </select>
            </label>
            {shown !== "all" && (
              <label>
                Style
                <select value={layout} onChange={(e) => setLayout(e.target.value)} className={selectCls} data-poster-layout>
                  <option value="rays">Rays</option>
                  <option value="calendar">Calendar</option>
                </select>
              </label>
            )}
            {unitChoices.length > 1 && (
              <label>
                Unit
                <select value={unit} onChange={(e) => setUnits({ ...units, [metric.family]: e.target.value })} className={selectCls} data-poster-unit>
                  {unitChoices.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <fieldset>
            <legend>Colors</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {(Object.keys(PALETTES) as PaletteId[]).map((id) => (
                <label
                  key={id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[var(--fg)] focus-within:ring-2 focus-within:ring-brand-500 has-[:checked]:border-brand-500"
                >
                  <input type="radio" name="poster-palette" value={id} checked={palette === id} onChange={() => setPalette(id)} className="sr-only" />
                  <span aria-hidden="true" className="flex overflow-hidden rounded-sm border border-[var(--border)]">
                    {[PALETTES[id].bg, PALETTES[id].ramp[1], PALETTES[id].ramp[3], PALETTES[id].workout].map((c) => (
                      <span key={c} className="h-4 w-2.5" style={{ background: c }} />
                    ))}
                  </span>
                  {PALETTES[id].name}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block">
            Title (optional)
            <input type="text" value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} className={selectCls} data-poster-title />
            <span className="mt-1 block text-xs">Left empty, the poster shows the year and the measure and nothing that names you or your devices.</span>
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => png("poster")} disabled={busy} className={primaryBtn} data-poster-png>
              Download poster (PNG)
            </button>
            <button type="button" onClick={() => png("card")} disabled={busy} className={plainBtn} data-poster-card>
              Social card (PNG)
            </button>
            <button
              type="button"
              onClick={() => {
                save(new Blob([svg], { type: "image/svg+xml" }), `${base}-poster.svg`);
                setNote(`Saved ${base}-poster.svg.`);
              }}
              className={plainBtn}
              data-poster-svg
            >
              SVG
            </button>
          </div>
          <p role="status" aria-live="polite" className="min-h-5 text-xs" data-poster-note>
            {note}
          </p>
          <p className="text-xs leading-relaxed" data-poster-rule>
            {model.how === "total" ? (
              <>
                <strong className="text-[var(--fg)]">One source per day.</strong>{" "}
                For each day the poster keeps the single source with the
                highest total, so a phone and a watch that counted the same walk are not added together.{" "}
                {removed !== null
                  ? `${formatNumber(model.multiSourceDays)} days ${periodText} had more than one source; adding them all would have given ${model.show(removed)} instead of ${model.show(model.sum)}. `
                  : model.multiSourceDays === 0
                    ? `No day ${periodText} had more than one source. `
                    : ""}
                The Health app combines sources its own way, so its number can differ.
              </>
            ) : model.how === "sleep" ? (
              <>
                <strong className="text-[var(--fg)]">One source per night.</strong>{" "}
                Time asleep only (In Bed and Awake are left out), with
                overlapping stretches merged. A night runs from noon to noon and carries the date it ends, so a nap after
                noon counts toward the next date. The Health app&rsquo;s number can differ.
              </>
            ) : (
              <>
                <strong className="text-[var(--fg)]">Daily mean.</strong>{" "}
                The mean of the readings from the source with the most readings that
                day. The scale does not start at zero; the poster prints where it starts.
              </>
            )}
          </p>
        </div>
      </div>
      <details className="mt-4 text-sm text-[var(--muted)]" data-poster-table>
        <summary className="cursor-pointer font-medium text-[var(--fg)]">The poster as a table</summary>
        <p className="mt-2">{alt}</p>
        <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label="Poster data as a table">
          <table className="w-full min-w-[30rem] text-left">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th scope="col" className="py-1.5 pr-3 font-medium">{shown === "all" ? "Year" : "Month"}</th>
                <th scope="col" className="py-1.5 pr-3 text-right font-medium">Days with data</th>
                {model.how === "total" && <th scope="col" className="py-1.5 pr-3 text-right font-medium">Total</th>}
                <th scope="col" className="py-1.5 pr-3 text-right font-medium">Average</th>
                <th scope="col" className="py-1.5 pr-3 text-right font-medium">Highest</th>
                <th scope="col" className="py-1.5 text-right font-medium">Workout days</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r: ReturnType<typeof posterTable>[number]) => (
                <tr key={r.label} className="border-b border-[var(--border)]">
                  <th scope="row" className="py-1.5 pr-3 font-normal text-[var(--fg)]">{r.label}</th>
                  <td className="py-1.5 pr-3 text-right">{r.days || "no data"}</td>
                  {model.how === "total" && <td className="py-1.5 pr-3 text-right">{r.total ?? "–"}</td>}
                  <td className="py-1.5 pr-3 text-right">{r.mean ?? "–"}</td>
                  <td className="py-1.5 pr-3 text-right">{r.max ?? "–"}</td>
                  <td className="py-1.5 text-right">{r.workoutDays || "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

function AiFile({ daily, synthetic }: { daily: DailyData; synthetic: boolean }) {
  const present = useMemo(() => DAILY_METRICS.filter((m) => daily.metrics[m.id]?.days.length), [daily]);
  const [off, setOff] = useState<Set<string>>(new Set());
  const [note, setNote] = useState("");
  const toggle = (id: string) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const choices = [...present.map((m) => ({ id: m.id, label: m.label })), ...(daily.workouts.length ? [{ id: "workouts", label: "Workouts" }] : [])];
  const none = choices.every((c) => off.has(c.id));

  const download = () => {
    try {
      const r = buildAiSummary(daily, { include: present.filter((m) => !off.has(m.id)).map((m) => m.id), workouts: !off.has("workouts"), synthetic });
      const name = `apple-health-summary${synthetic ? "-synthetic" : ""}.md`;
      save(new Blob([r.text], { type: "text/markdown" }), name);
      setNote(`Saved ${name}, ${Math.max(1, Math.round(r.bytes / 1000))} KB. It is on this computer only.`);
    } catch (e) {
      setNote((e as Error).message);
    }
  };

  return (
    <section aria-labelledby="ai-h" className="mt-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5" data-ai-file>
      <h3 id="ai-h" className="text-xl font-bold text-[var(--fg)]">
        A summary for your AI assistant
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
        A full export is far too large to paste into a chat. This is one Markdown file of under 200 KB: daily rows for
        the last year of data, weekly and monthly averages before that, with the units, the one-source rule and the gaps
        written out, some questions to start with, and an instruction to the assistant not to diagnose.
      </p>
      <fieldset className="mt-4 text-sm">
        <legend className="text-[var(--muted)]">Include</legend>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1.5">
          {choices.map((c) => (
            <label key={c.id} className="flex items-center gap-1.5 text-[var(--fg)]">
              <input type="checkbox" checked={!off.has(c.id)} onChange={() => toggle(c.id)} className="accent-brand-600" />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm leading-relaxed text-[var(--fg)]" data-ai-privacy>
        Making this file sends nothing anywhere. Giving it to an assistant does: your health numbers then go to the company
        that runs it, under that company&rsquo;s own terms. Source and device names, date of birth and sex are not in the file.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={download} disabled={none} className={primaryBtn} data-ai-download>
          Download a summary for your AI assistant
        </button>
        <p role="status" aria-live="polite" className="text-xs text-[var(--muted)]" data-ai-note>
          {none ? "Choose at least one kind of data." : note}
        </p>
      </div>
    </section>
  );
}
