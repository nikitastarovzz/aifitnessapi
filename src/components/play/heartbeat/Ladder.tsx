import Link from "next/link";
import { beatsPerValue, type FormatId, type HeartbeatFacts } from "@/lib/heartbeatJourney.mjs";
import { LADDER_HEADING } from "@/lib/oneHeartbeatPage";

/**
 * The resolution ladder: one row per cloud format with a documented step, and
 * a strip of how many beats stand behind one stored value at the reader's rate.
 */
export function Ladder({ facts, formats, bpm }: { facts: HeartbeatFacts; formats: FormatId[]; bpm: number }) {
  const rows = formats.map((id) => facts.formats[id]).filter((f) => f?.resolution);
  return (
    <div className="mt-8">
      <h3 className="text-lg font-bold tracking-tight text-[var(--fg)]">{LADDER_HEADING}</h3>
      <ol className="mt-4 space-y-3">
        {rows.map((f) => {
          const r = f.resolution!;
          const n = r.seconds == null ? null : Math.max(1, beatsPerValue(bpm, r.seconds));
          return (
            <li key={f.id} data-ladder={f.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <Link href={f.href} className="font-semibold">
                  {f.vendor}
                </Link>
                <span className="text-sm text-[var(--muted)]">{r.text}</span>
              </div>
              {n == null ? (
                <div className="mt-3">
                  <div className="ohb-hatch h-9 rounded-md border border-[var(--border)]" aria-hidden="true" />
                  <p className="mt-1.5 text-sm text-[var(--fg)]">one value per cycle; cycle length not stated here</p>
                </div>
              ) : (
                <div className="mt-3">
                  <div
                    className="ohb-ticks relative h-9 overflow-hidden rounded-md border border-[var(--border)] bg-[var(--bg)]"
                    style={{ ["--n" as string]: n }}
                    aria-hidden="true"
                  >
                    <span
                      className="absolute inset-y-0 left-0 bg-[var(--ohb-beat)]"
                      style={{ width: 3 }}
                    />
                  </div>
                  <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3 text-sm text-[var(--fg)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span aria-hidden="true" className="inline-block h-3 w-[3px] rounded-sm bg-[var(--ohb-beat)]" />
                      your beat
                    </span>
                    <span className="ohb-tnum font-semibold">
                      ≈ {n} beat{n === 1 ? "" : "s"} per value at {bpm} bpm
                    </span>
                  </p>
                </div>
              )}
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                <a href={r.url} rel="noopener">
                  <q>{r.quote}</q>
                </a>
                {r.label ? ` ${r.label}` : ""}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
