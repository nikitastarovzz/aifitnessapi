import { PAGE_H1 } from "@/data/pageTitles";
import { HEARTBEAT_FACTS } from "@/lib/heartbeatFacts";
import { renderGatt, type FormatId, type HeartbeatFacts, type LedgerCell, type StateId } from "@/lib/heartbeatJourney.mjs";
import { DESCRIPTION, LIMITS, PATH, PRIVACY, STATE_GLYPH, UPDATED, capsule, faqs, formatCopy, partsToMarkdown, stationCopy, LADDER_HEADING } from "@/lib/oneHeartbeatPage";
import { site } from "@/lib/site";
import { faqSection, interactiveNote, link, table, type MirrorDoc } from "./core";

/* ── strings the page (src/app/one-heartbeat/page.tsx) and this mirror share ── */

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** The intro sentence above the matrix, from the counts in the facts. */
export function matrixIntro(facts: HeartbeatFacts): string {
  const n = facts.formatIds.length;
  const p = facts.props.length;
  return `${cap(WORDS[n] ?? String(n))} formats, ${WORDS[p] ?? String(p)} properties. Each mark is derived from the format's own field list or quoted from its source; the states are defined under the table.`;
}

/** The page's review date is newer than most of its quotes: say when the sources were read. */
export function readRangeLine(facts: HeartbeatFacts): string {
  return `Sources were read between ${facts.readRange.oldest} and ${facts.readRange.newest}; each line shows its own date.`;
}

/** A state's label (from facts.states). */
export function stateLabel(facts: HeartbeatFacts, state: StateId): string {
  const s = facts.states.find((x) => x.id === state);
  if (!s) throw new Error(`one-heartbeat: unknown state ${state}`);
  return s.label;
}

/** What a matrix cell shows: glyph and label, e.g. "● kept". */
export function cellText(facts: HeartbeatFacts, state: StateId): string {
  return `${STATE_GLYPH[state]} ${stateLabel(facts, state)}`;
}

/** "Station 3" for a format's row. */
export function stationOf(facts: HeartbeatFacts, id: FormatId): string {
  const st = facts.stations.find((s) => s.id === facts.formats[id].station);
  if (!st) throw new Error(`one-heartbeat: ${id} has no station`);
  return `Station ${st.n}`;
}

/** The line under a property in a format's sources: "(kept): note derived". */
export function cellSourceText(facts: HeartbeatFacts, c: LedgerCell): string {
  return ` (${stateLabel(facts, c.state)}): ${c.note}${c.derived ? ` ${c.derived}` : ""}`;
}

export const MATRIX_HEADING = "What each format keeps";
export const LIMITS_HEADING = "What this page cannot tell you";
export const PRIVACY_SUMMARY = "How this works, and what it sends";
export const FAQ_HEADING = "Questions";
export const INTERACTIVE_WHAT = "the heartbeat, live at your own rate";

/* ── the mirror ── */

/** /one-heartbeat.md — mirrors src/app/one-heartbeat/page.tsx and the server
 *  render of src/components/play/OneHeartbeat.tsx (synthetic beat): each
 *  station's title and copy, the default tab's copy, the GATT bytes, then the
 *  static matrix, the limits, the privacy text and the FAQs. */
export function oneHeartbeatMirror(): MirrorDoc {
  const facts = HEARTBEAT_FACTS;
  const beat = facts.synthetic;
  const copy = stationCopy(facts, beat);
  const perFormat = formatCopy(facts, beat);
  const md = (p: Parameters<typeof partsToMarkdown>[0]) => partsToMarkdown(p, site.url);

  const stations = facts.stations.flatMap((st) => {
    const c = copy[st.id];
    const out: string[] = [`## ${c.title}`, ""];
    for (const p of c.paragraphs) out.push(md(p), "");
    // Every format with copy; a station with several (the phone's tabs) server-renders
    // each panel under an <h3> with the format's name.
    const withCopy = st.formats.filter((id) => perFormat[id]?.length);
    for (const id of withCopy) {
      if (withCopy.length > 1) out.push(`### ${facts.formats[id].name}`, "");
      for (const p of perFormat[id]!) out.push(md(p), "");
    }
    if (st.id === "radio") out.push("```", renderGatt(facts.gatt.layout, beat).hex, "```", "");
    for (const p of c.after) out.push(md(p), "");
    // The cloud station's ladder: each format with a documented step, in the
    // words the component's ladder rows show (vendor, step, the vendor's sentence).
    const steps = st.formats.map((id) => facts.formats[id]).filter((f) => f.resolution);
    if (steps.length > 1) {
      out.push(
        `### ${LADDER_HEADING}`,
        "",
        ...table(
          ["Cloud", "Documented step", "In the source's words"],
          steps.map((f) => [link(f.vendor, f.href), f.resolution!.text, link(`“${f.resolution!.quote}”`, f.resolution!.url)]),
        ),
      );
    }
    return out;
  });

  const matrix = table(
    ["Format", ...facts.props.map((p) => p.label)],
    facts.formatIds.map((id) => {
      const f = facts.formats[id];
      return [`${link(f.name, f.href)} · ${stationOf(facts, id)}`, ...f.ledger.map((c) => cellText(facts, c.state))];
    }),
  );
  const legend = facts.states.map((s) => `- **${cellText(facts, s.id)}**: ${s.meaning}`);
  const sources = facts.formatIds.flatMap((id) => {
    const f = facts.formats[id];
    return [
      `### Sources for ${f.name}`,
      "",
      ...f.ledger.flatMap((c) => {
        const label = facts.props.find((p) => p.id === c.prop)!.label;
        return [
          `- **${label}**${cellSourceText(facts, c)}`,
          ...c.evidence.map((e) => `  - ${link(`“${e.quote}”`, e.url)}, ${e.label}, read ${e.readOn}`),
        ];
      }),
      "",
    ];
  });

  return {
    path: PATH,
    title: PAGE_H1[PATH],
    description: DESCRIPTION,
    updated: UPDATED,
    type: "tool",
    capsule: capsule(facts),
    body: [
      interactiveNote(PATH, INTERACTIVE_WHAT),
      "",
      ...stations,
      `## ${MATRIX_HEADING}`,
      "",
      matrixIntro(facts),
      "",
      readRangeLine(facts),
      "",
      ...matrix,
      ...legend,
      "",
      ...sources,
      `## ${LIMITS_HEADING}`,
      "",
      ...LIMITS(facts).map((p) => `- ${md(p)}`),
      "",
      `**${PRIVACY_SUMMARY}**`,
      "",
      ...PRIVACY.flatMap((p) => [p, ""]),
      ...faqSection(PATH, faqs(facts), FAQ_HEADING),
      `A free interactive from ${site.name}. More at ${link("free tools for health-app builders", "/tools")}.`,
    ],
  };
}
