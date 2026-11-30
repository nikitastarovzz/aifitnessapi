import type { FormatFacts, HeartbeatFacts, LedgerCell, PropId, StateId } from "@/lib/heartbeatJourney.mjs";
import { STATE_GLYPH, stateSentence } from "@/lib/oneHeartbeatPage";

export const stateLabel = (facts: HeartbeatFacts, s: StateId) => facts.states.find((x) => x.id === s)?.label ?? s;
export const propOf = (facts: HeartbeatFacts, id: PropId) => facts.props.find((p) => p.id === id) ?? { id, label: id };

/** Six chips for one format: glyph, property, state; colour is a second channel only. */
export function Chips({ facts, format }: { facts: HeartbeatFacts; format: FormatFacts }) {
  return (
    <ul className="mt-4 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 lg:grid-cols-3" aria-label={`What ${format.name} keeps`}>
      {format.ledger.map((c) => (
        <li
          key={c.prop}
          data-ledger-prop={c.prop}
          data-ledger-state={c.state}
          data-st={c.state}
          className="ohb-chip flex items-baseline gap-2 rounded-lg border bg-[var(--surface)] py-2 pl-3.5 pr-3 text-sm"
        >
          <span aria-hidden="true" className="flex min-w-0 flex-1 items-baseline gap-2">
            <span className="ohb-glyph w-4 shrink-0 text-center font-semibold">{STATE_GLYPH[c.state]}</span>
            <span className="min-w-0 flex-1 text-[var(--fg)]">{propOf(facts, c.prop).label}</span>
            <span className="shrink-0 font-semibold text-[var(--fg)]">{stateLabel(facts, c.state)}</span>
          </span>
          <span className="sr-only">{stateSentence(propOf(facts, c.prop), c, format.name)}</span>
        </li>
      ))}
    </ul>
  );
}

function Cell({ facts, c }: { facts: HeartbeatFacts; c: LedgerCell }) {
  return (
    <div className="border-t border-[var(--border)] py-3 first:border-t-0">
      <p className="text-sm font-semibold text-[var(--fg)]">
        <span data-st={c.state} className="ohb-glyph mr-1.5" aria-hidden="true">
          {STATE_GLYPH[c.state]}
        </span>
        {propOf(facts, c.prop).label}: {stateLabel(facts, c.state)}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-[var(--fg)]">{c.note}</p>
      {c.derived ? <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{c.derived}</p> : null}
      {c.evidence.length ? (
        <ul className="mt-2 space-y-1.5">
          {c.evidence.map((e, i) => (
            <li key={i} className="border-l-2 border-[var(--border)] pl-3 text-xs leading-relaxed text-[var(--muted)]">
              <a href={e.url} rel="noopener" className="text-sm">
                <q>{e.quote}</q>
              </a>{" "}
              {e.label}, read {e.readOn}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** "Where each of these comes from": the note, derivation and verbatim evidence behind every chip. */
export function Sources({ facts, format }: { facts: HeartbeatFacts; format: FormatFacts }) {
  return (
    <details className="group mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)]">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-4 text-sm font-medium text-[var(--fg)] [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="text-[var(--muted)] transition-transform group-open:rotate-90">
          ›
        </span>
        Where each of these comes from
      </summary>
      <div className="px-4 pb-2">
        {format.ledger.map((c) => (
          <Cell key={c.prop} facts={facts} c={c} />
        ))}
      </div>
    </details>
  );
}
