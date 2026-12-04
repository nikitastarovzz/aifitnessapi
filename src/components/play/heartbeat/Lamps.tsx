import type { FormatFacts, HeartbeatFacts } from "@/lib/heartbeatJourney.mjs";
import { stateSentence } from "@/lib/oneHeartbeatPage";
import { BeatIcon, StateIcon } from "./StateIcon";
import { propOf, stateLabel } from "./Ledger";

/**
 * The sticky strip: the pulse on the left and six lamps for the format of the
 * station in view. With no format (station 1, the beat itself) every property
 * is present and the lamps say so, claiming no format's state.
 */
export function LampBar({
  facts,
  bpm,
  source,
  format,
}: {
  facts: HeartbeatFacts;
  bpm: number;
  source: string;
  format: FormatFacts | null;
}) {
  return (
    <div className="ohb-bar sticky top-16 z-40 -mx-5 mt-6 border-y border-[var(--border)] bg-[var(--bg)] px-5 py-2.5 sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5 sm:gap-x-1.5 md:gap-x-4">
        <p className="mr-1.5 flex shrink-0 items-baseline gap-1.5 text-sm md:mr-0">
          <span aria-hidden="true" className="ohb-pulse text-[var(--ohb-beat)]">
            ♥
          </span>
          <span className="ohb-tnum text-base font-bold text-[var(--fg)]">{bpm}</span>
          <span className="text-[var(--muted)]">
            bpm<span className="hidden min-[400px]:inline"> · {source}</span>
          </span>
        </p>
        <p className="hidden min-w-0 flex-1 truncate text-xs text-[var(--muted)] md:block">{format ? format.name : "the beat"}</p>
        <div data-lamps role="group" className="contents md:ml-auto md:flex md:flex-wrap md:gap-1.5" aria-label={format ? `What ${format.name} keeps` : "The beat: all six properties present"}>
          {facts.props.map((p) => {
            const cell = format?.ledger.find((c) => c.prop === p.id);
            const st = cell?.state ?? "present";
            return (
              <span
                key={p.id}
                data-lamp-prop={p.id}
                data-lamp-state={st}
                data-st={st}
                title={cell ? `${p.label}: ${stateLabel(facts, cell.state)}` : `${p.label}: present`}
                className="ohb-lamp inline-flex items-center gap-1 rounded-full border bg-[var(--bg)] px-1.5 py-0.5 text-[11px] text-[var(--fg)] sm:px-2 sm:text-xs"
              >
                <span key={st} aria-hidden="true" className="ohb-lamp-glyph ohb-glyph inline-flex">
                  {cell ? <StateIcon state={cell.state} size={12} /> : <BeatIcon size={12} />}
                </span>
                <span aria-hidden="true">{p.id}</span>
                <span className="sr-only">{cell && format ? stateSentence(p, cell, format.name) : `${p.label}: present in the beat.`}</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** The ending: six large lamps for the database row. */
export function BigLamps({ facts, format }: { facts: HeartbeatFacts; format: FormatFacts }) {
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3" aria-label={`In the end, what ${format.name} keeps`}>
      {format.ledger.map((c) => (
        <li
          key={c.prop}
          data-ending-prop={c.prop}
          data-ending-state={c.state}
          data-st={c.state}
          className="ohb-lamp-big rounded-2xl border bg-[var(--surface)] px-4 py-3.5"
        >
          <span aria-hidden="true" className="block">
            <span className="ohb-glyph block"><StateIcon state={c.state} size={24} /></span>
            <span className="mt-2 block text-sm font-medium text-[var(--fg)]">{propOf(facts, c.prop).label}</span>
            <span className="block text-xs text-[var(--muted)]">{stateLabel(facts, c.state)}</span>
          </span>
          <span className="sr-only">{stateSentence(propOf(facts, c.prop), c, format.name)}</span>
        </li>
      ))}
    </ul>
  );
}
