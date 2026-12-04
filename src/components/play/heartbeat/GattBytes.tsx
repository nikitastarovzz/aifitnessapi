import type { HeartbeatFacts } from "@/lib/heartbeatJourney.mjs";
import type { GattView } from "./model";

const hex2 = (b: number) => b.toString(16).toUpperCase().padStart(2, "0");

/** The SIG's own line for a one-bit flag's value ("0 = Heart Rate Value Format is set to uint8"), else its description. */
function bitText(description: string, value: number): string {
  const lines = description.split("\n").map((l) => l.trim());
  const hit = lines.find((l) => l.startsWith(`${value} = `));
  return hit ? hit.slice(`${value} = `.length) : lines[0];
}

/**
 * The bytes as boxes, one per byte, coloured by field, with a legend that
 * names each field and its decoded value. Presentational: the `pre` under it
 * is the accessible text.
 */
export function GattBytes({ facts, view }: { facts: HeartbeatFacts; view: GattView }) {
  const layout = facts.gatt.layout;
  const kindAt = (i: number) => view.spans.find((s) => i >= s.start && i < s.end)?.kind ?? "trailing";
  const flags = view.decoded.flags;
  const setBits = view.decoded.bits.filter((b) => !b.reserved && b.values.length === 1 && b.values[0] === 1);
  const fmtBit = view.decoded.bits.find((b) => b.values.length === 1 && b.description.includes("\n"));
  const field = (name: string) => layout.fields.find((f) => f.name === name || name.startsWith(f.name));
  const divisor = facts.gatt.rrScale.divisor;
  const rrSpans = view.spans.filter((s) => s.kind === "rr");
  const rrName = layout.fields.find((f) => f.kind === "rr")?.name ?? "RR-interval";
  const label = (s: (typeof view.spans)[number]) =>
    s.kind !== "rr" ? s.name : rrSpans.length === 1 ? rrName : `${rrName} ${rrSpans.indexOf(s) + 1} of ${rrSpans.length}`;

  return (
    <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex flex-wrap gap-2" aria-hidden="true">
        {view.bytes.map((b, i) => (
          <span
            key={`${i}-${b}`}
            data-field={kindAt(i)}
            className="ohb-byte inline-flex h-14 w-12 flex-col items-center justify-center rounded-lg border-2 font-mono sm:h-16 sm:w-14"
          >
            <span className="text-lg font-semibold text-[var(--fg)] sm:text-xl">{hex2(b)}</span>
            <span className="text-[10px] text-[var(--muted)]">{i}</span>
          </span>
        ))}
      </div>
      <ul className="mt-4 space-y-2 text-sm" aria-label="The bytes, field by field">
        {view.spans.map((s) => {
          const f = field(s.name);
          let value = "";
          if (s.kind === "flags" && flags != null) {
            value = `${flags.toString(2).padStart(8, "0")} · ${[
              ...(fmtBit ? [`bit ${fmtBit.label}: ${bitText(fmtBit.description, fmtBit.values[0])}`] : []),
              ...setBits.filter((b) => b !== fmtBit).map((b) => `bit ${b.label}: ${b.description}`),
            ].join("; ")}`;
          } else if (s.kind === "hr") {
            value = `${view.decoded.heartRate ?? "?"} bpm`;
          } else if (s.kind === "rr") {
            const units = view.bytes[s.start] | ((view.bytes[s.start + 1] ?? 0) << 8);
            value = `${units} × 1/${divisor} s = ${((units * 1000) / divisor).toFixed(1)} ms`;
          } else if (s.kind === "energy") {
            value = `${view.decoded.energyExpended ?? "?"} ${f?.unit?.name ?? ""}`;
          }
          return (
            <li key={s.start} data-field={s.kind} className="flex items-baseline gap-2.5">
              <span aria-hidden="true" className="ohb-swatch mt-0.5 inline-block h-3 w-3 shrink-0 self-start rounded-sm" />
              <span className="min-w-0">
                <span className="font-medium text-[var(--fg)]">{label(s)}</span>
                <span className="font-mono text-xs text-[var(--muted)]"> {s.text}</span>
                <span className="sr-only">: </span>
                {value ? <span className="block text-[13px] text-[var(--muted)]">{value}</span> : null}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
