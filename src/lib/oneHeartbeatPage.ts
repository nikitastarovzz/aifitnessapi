/**
 * Constants and copy for /one-heartbeat, shared by the page, its markdown
 * mirror and qa. Every number, bit index, UUID, quote and vendor sentence is
 * interpolated from HeartbeatFacts (src/lib/heartbeatFacts.ts), so a moved
 * fact moves the sentence; a fact the copy relies on that the data no longer
 * supports throws.
 *
 * Rich text is `Part[]` so it renders both as JSX and as markdown:
 *   string                    plain text
 *   { q, url }                a verbatim source quote (rendered in quotation marks, linked)
 *   { a, href }               an internal link
 *   { code }                  inline code
 *
 * No `@/` imports: scripts/one-heartbeat.test.mjs imports this file by
 * relative path under plain node.
 */
import type { Beat, FormatId, HeartbeatFacts, LedgerCell, PropId, StateId, StationId } from "./heartbeatJourney.mjs";
import { beatsPerValue, rrMsFromUnits, rrTo1024, survival } from "./heartbeatJourney.mjs";

export const PATH = "/one-heartbeat";
export const UPDATED = "2026-11-30";
export const TITLE = "One Heartbeat: How a Beat Becomes JSON";
export const H1 = "One heartbeat: how a beat becomes JSON";
export const DESCRIPTION =
  "Follow one heartbeat from a Bluetooth packet to a database row, through HealthKit, Health Connect, a cloud API and a webhook, and see what each drops.";

/** Heading of the cloud station's resolution ladder (the component and the mirror both print it). */
export const LADDER_HEADING = "The ladder";

export type Part = string | { q: string; url: string } | { a: string; href: string } | { code: string };
export type Paragraph = Part[];
/**
 * What stationCopy prints the beat from. `rr` says where the gap between beats
 * came from: `derived` (60,000 ÷ bpm: synthetic, tap, camera), `packet` (a
 * strap's last RR-interval, in units of 1/1024 s) or `absent` (a strap whose
 * packets carry none). A bare { bpm, rrMs } is read as `derived`.
 */
export type RrSource = { kind: "derived" } | { kind: "packet"; units: number } | { kind: "absent" };
export type BeatView = { bpm: number; rrMs: number; rr?: RrSource };

export type StationCopy = {
  title: string;
  /** Before the station's output (or its tabs). */
  paragraphs: Paragraph[];
  /** After the output. */
  after: Paragraph[];
};

/* ── helpers ── */

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = (n: number) => WORDS[n] ?? String(n);
const list = (xs: string[]) => (xs.length <= 1 ? xs.join("") : xs.length === 2 ? `${xs[0]} and ${xs[1]}` : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const firstSentence = (s: string) => s.split(/(?<=\.)\s+/)[0];

function fail(msg: string): never {
  throw new Error(`one-heartbeat copy: ${msg}`);
}

/** Oura's and Polar's step, which the copy calls "five minutes": throws unless both are 300 s. */
function vendorStep(facts: HeartbeatFacts): { seconds: number; minutes: string; adjective: string } {
  const a = facts.formats.oura.resolution?.seconds;
  const b = facts.formats.polar.resolution?.seconds;
  if (!a || a !== b || a % 60) fail(`Oura and Polar no longer share a whole-minute step (${a}, ${b})`);
  const m = a / 60;
  return { seconds: a, minutes: `${word(m)} minute${m === 1 ? "" : "s"}`, adjective: `${word(m)}-minute` };
}

const scaleText = (facts: HeartbeatFacts) => `1/${facts.gatt.rrScale.divisor} second`;

/** Plain text of a paragraph (quotes in double quotation marks). */
export function partsToText(p: Paragraph): string {
  return p.map((x) => (typeof x === "string" ? x : "q" in x ? `“${x.q}”` : "a" in x ? x.a : x.code)).join("");
}

/** Markdown of a paragraph: quotes linked to their source, internal links absolute to the site. */
export function partsToMarkdown(p: Paragraph, origin = "https://aifitnessapi.com"): string {
  return p
    .map((x) => (typeof x === "string" ? x : "q" in x ? `[“${x.q}”](${x.url})` : "a" in x ? `[${x.a}](${origin}${x.href})` : `\`${x.code}\``))
    .join("");
}

/* ── capsule ── */

export function capsule(facts: HeartbeatFacts): string {
  const { uuid, rrBit } = facts.gatt;
  const step = vendorStep(facts);
  const L = (f: FormatId, p: string) => facts.formats[f].ledger.find((c) => c.prop === p)!.state;
  for (const f of ["healthkit", "health-connect"] as FormatId[]) {
    if (L(f, "rate") !== "kept" || L(f, "time") !== "kept") fail(`${f} no longer keeps the rate and a time`);
  }
  const pw = facts.formats["polar-webhook"];
  if (!pw.example?.fields.includes("date") || !pw.example.fields.includes("url") || L("polar-webhook", "rate") !== "gone") fail("Polar's webhook no longer carries a date and a URL with no heart rate");
  return (
    "A heartbeat reaches a database as a rate and a time, and the beat itself is gone before it gets there. " +
    `A Bluetooth Heart Rate Measurement (${uuid}) packet can still carry the gap between two beats, in units of ${scaleText(facts)}, when bit ${rrBit} of its flags is set. ` +
    "A HealthKit heart-rate sample and a Health Connect HeartRateRecord keep beats per minute and a time. " +
    `Oura's and Polar's APIs give heart rate in ${step.adjective} steps, and Polar's heart-rate webhook carries a date and a URL with no heart rate in it. ` +
    "This page sends one beat through each of those formats, yours if you tap it or pair a strap, and shows which of six properties each format keeps, in the source's own words."
  );
}

/* ── stations ── */

export function stationCopy(facts: HeartbeatFacts, beat: BeatView | Pick<Beat, "bpm" | "rrMs">): Record<StationId, StationCopy> {
  const { gatt: g, googleHealth: gh, links } = facts;
  const title = (id: StationId) => facts.stations.find((s) => s.id === id)!.title;
  const rr: RrSource = ("rr" in beat && beat.rr) || { kind: "derived" };
  const div = g.rrScale.divisor;
  // From a packet the units are the strap's; the ms shown is those units, rounded as the legend rounds them.
  const rrUnits = rr.kind === "packet" ? rr.units : rrTo1024(beat.rrMs);
  const rrMs = rr.kind === "packet" ? rrMsFromUnits(rr.units) : beat.rrMs;
  const beatLine =
    rr.kind === "packet"
      ? `This strap reports ${beat.bpm} beats per minute, and its last RR-interval puts ${rrMs} ms between two beats.`
      : rr.kind === "absent"
        ? `This strap reports ${beat.bpm} beats per minute. Its packet carries no RR-interval, so the gap shown, ${rrMs} ms, is only 60,000 ÷ ${beat.bpm}.`
        : `At ${beat.bpm} beats per minute, the gap between one beat and the next is ${rrMs} ms (60,000 ÷ ${beat.bpm}).`;
  const airLine =
    rr.kind === "packet"
      ? ` This packet's last RR-interval is ${rrUnits}, and ${rrUnits} ÷ ${div} s is ${rrMs} ms.`
      : rr.kind === "absent"
        ? " This packet does not set that bit, so it says nothing about the gap between beats."
        : ` So ${rrMs} ms goes on the air as ${rrUnits} (${rrUnits} ÷ ${div} s).`;
  const cx = facts.webhookCounterExample;
  if (!facts.unified.fields.includes("utcOffset")) fail("the unified heartRate record no longer has utcOffset");
  const step = vendorStep(facts);
  for (const id of ["oura", "polar", "whoop"] as const) if (!facts.formats[id].resolution) fail(`${id} has no resolution`);
  const unifiedFields = facts.unified.fields;
  const u = survival(facts.formats.unified.ledger);
  return {
    beat: {
      title: title("beat"),
      paragraphs: [
        [beatLine],
        [
          "That gap is the beat-to-beat interval. ",
          { a: "Heart rate variability", href: links.hrv },
          " is a statistic over these gaps, and the interval is the first thing the formats below stop carrying. The trace above is an illustration drawn at this rate, not an ECG.",
        ],
      ],
      after: [],
    },
    radio: {
      title: title("radio"),
      paragraphs: [
        [
          `The Bluetooth SIG defines a characteristic for this, Heart Rate Measurement (${g.uuid}): `,
          { q: g.description, url: g.fileUrl },
          " These are the bytes for this beat, built from the SIG's published structure and decoded again by the same code as the ",
          { a: "heart-rate lab", href: links.heartRateLab },
          ".",
        ],
      ],
      after: [
        [
          `The first byte is Flags and the rate follows. The RR-interval is there only when bit ${g.rrBit} is set: `,
          { q: g.rrPresenceEvidence, url: g.fileUrl },
          " Its unit: ",
          { q: g.rrScale.evidence, url: g.fileUrl },
          airLine,
        ],
        [
          `No field in the structure holds a time, so any timestamp a later format carries was added by whatever received the packet. Where the sensor sits is a separate characteristic, Body Sensor Location (${g.bsl.uuid}). The field-by-field reference is `,
          { a: `Heart Rate Measurement (${g.uuid})`, href: links.hrm },
          ".",
        ],
      ],
    },
    phone: {
      title: title("phone"),
      paragraphs: [
        [
          "The next format is the phone's health store. HealthKit and Health Connect each define a heart-rate type, and neither has a wire format, so what you see is this page's encoding of the fields each one defines.",
        ],
      ],
      after: [],
    },
    cloud: {
      title: title("cloud"),
      paragraphs: [
        [
          "From here on the formats are web APIs, read from a vendor's servers. This page does not claim one beat visits every station: the stations are ordered by distance from the heart.",
        ],
        [
          "Google's Health API returns a ",
          { a: "heart-rate data point", href: links.googleHeartRate },
          ` as JSON. beatsPerMinute is an int64, which arrives as a string, in the range ${gh.bpmRange.min} to ${gh.bpmRange.max}: `,
          { q: gh.bpmQuote, url: gh.referenceUrl },
          " The time carries a UTC offset: ",
          { q: gh.descriptions.utcOffset, url: gh.referenceUrl },
          ` Google lists the type's storage resolution as ${gh.storageResolution}.`,
        ],
      ],
      after: [
        [
          `Other clouds publish a coarser step, and the ladder below draws each one beside the vendor's own sentence. At ${beat.bpm} beats per minute, ${step.minutes} is about ${beatsPerValue(beat.bpm, step.seconds)} beats behind one value. Every vendor's documented resolution is in the `,
          { a: "coverage matrix", href: links.coverage },
          ".",
        ],
      ],
    },
    webhook: {
      title: title("webhook"),
      paragraphs: [],
      after: [
        [
          `Not every vendor works this way: ${cx.vendor}'s documented ${cx.payload} payload has a heart-rate field, `,
          { code: cx.field },
          ". Checking that a notification is real is its own step: ",
          { a: "webhook verifier", href: links.verifier },
          ", with every documented payload on ",
          { a: "webhooks", href: links.webhooks },
          ". Other vendors' documented payloads are there too.",
        ],
      ],
    },
    database: {
      title: title("database"),
      paragraphs: [
        [
          "The code behind the ",
          { a: "schema converter", href: links.converter },
          " turns the Google Health API data point above into this site's ",
          { a: "unified schema", href: links.schema },
          `. The heartRate record has ${word(unifiedFields.length)} fields: ${list(unifiedFields)}. utcOffset is null when the source carries none.`,
        ],
      ],
      after: [
        [
          `Of the six properties of the original beat, this row keeps ${word(u.kept)}${u.optional ? `, and ${word(u.optional)} more ${u.optional === 1 ? "is" : "are"} optional` : ""}.`,
        ],
      ],
    },
  };
}

/** Per-format paragraphs: the phone station's two tabs (healthkit, health-connect) and the webhook station's one format (polar-webhook). */
export function formatCopy(facts: HeartbeatFacts, _beat?: Pick<Beat, "bpm" | "rrMs">): Partial<Record<FormatId, Paragraph[]>> {
  const { healthkit: hk, healthConnect: hc, links } = facts;
  const S = hk.heartbeatSeries;
  if (!hk.unitFamily || !hk.aggregation) fail("HealthKit's unit family or aggregation is not stated");
  if (hc.sample.properties.length !== 2) fail("HeartRateRecord.Sample no longer has two properties");
  if (facts.formats["health-connect"].ledger.find((c) => c.prop === "location")!.state !== "gone") fail("Health Connect's ledger no longer says location is not carried");
  const out: Partial<Record<FormatId, Paragraph[]>> = {
    healthkit: [
      [
        "HealthKit's type is ",
        { a: hk.objc, href: links.healthkitHeartRate },
        ": ",
        { q: hk.abstract, url: hk.docUrl },
        ` Apple gives its unit family as ${hk.unitFamily} and its values as ${hk.aggregation}. The sample has a start date, an end date and a quantity, and Apple adds: `,
        { q: hk.condensed.quote, url: hk.condensed.docUrl },
        ` The gap between beats is not part of this type. Apple has a separate object for beats, ${S.name}: `,
        { q: S.abstract, url: S.docUrl },
        ` Sensor location is optional metadata (${hk.sensorLocationKey.name}), and a sample has no UTC offset property; a time-zone name can ride along in ${hk.timeZoneKey.name}.`,
      ],
    ],
    "health-connect": [
      [
        "Health Connect's record is ",
        { a: hc.className, href: links.hcHeartRate },
        ": ",
        { q: hc.description, url: hc.sourceUrl },
        ` Each Sample has ${word(hc.sample.properties.length)} properties, time (`,
        { q: hc.sample.time, url: hc.sample.url },
        ") and beatsPerMinute (",
        { q: hc.sample.beatsPerMinute, url: hc.sample.url },
        "). The record, not the sample, carries the zone offset, and it can be null: ",
        { q: hc.startZoneOffset.firstSentence, url: hc.sourceUrl },
        ` Its Metadata has ${word(hc.metadata.properties.length)} properties, and none is a sensor location.`,
      ],
    ],
  };
  const pw = facts.formats["polar-webhook"];
  const ex = pw.example ?? fail("polar-webhook has no example");
  if (pw.ledger.find((c) => c.prop === "rate")!.state !== "gone") fail("Polar's webhook now carries a rate");
  if (!ex.fields.includes("url")) fail("Polar's webhook no longer has a url field");
  out["polar-webhook"] = [
    [`Polar tells your server that new continuous heart-rate data exists with a notification. This is its documented ${ex.payload} example, verbatim. The ids and dates are Polar's, not yours.`],
    [`Its fields: ${list(ex.fields)}. None is a heart rate, so your server calls back for the data. The samples are behind the URL.`],
  ];
  return out;
}

/* ── states, for the UI, the mirror and the static matrix ── */

/** A text glyph per state that reads without color. */
export const STATE_GLYPH: Record<StateId, string> = {
  kept: "●",
  optional: "◐",
  elsewhere: "↗",
  reduced: "≈",
  gone: "○",
  unread: "?",
};

/**
 * One plain sentence for screen readers and the mirror:
 * stateSentence({ label: "Beat-to-beat interval" }, cell, "the Bluetooth packet")
 *   → "Beat-to-beat interval: optional in the Bluetooth packet."
 * `prop` is a PROPS entry (or its label); the state words are STATES' labels.
 */
export function stateSentence(prop: { id?: PropId; label: string } | string, cell: Pick<LedgerCell, "state">, formatName: string): string {
  const label = typeof prop === "string" ? prop : prop.label;
  const words: Record<StateId, string> = {
    kept: "kept",
    optional: "optional",
    elsewhere: "kept elsewhere",
    reduced: "coarser step",
    gone: "not carried",
    unread: "not read here",
  };
  const w = words[cell.state] ?? fail(`unknown state ${cell.state}`);
  return `${label}: ${w} in ${formatName}.`;
}

/* ── limits, privacy, FAQs ── */

export function LIMITS(_facts: HeartbeatFacts): Paragraph[] {
  return [
    ["How a sensor gets from light or voltage to a rate. Nothing here describes it, and the trace at the top is an illustration."],
    ["Accuracy. No device, strap or camera is compared with a reference here. The tap, camera and synthetic sources are demos, not measurements, and nothing on this page is medical advice."],
    [
      "How often a strap notifies, how long a WHOOP cycle is, or any vendor response field beyond the sentence quoted. Where this site has not read a format's full field list, the property is marked not read here.",
    ],
    ["One beat taking every road. A strap's packet and a ring's cloud are different routes; the stations are ordered by distance from the heart."],
  ];
}

export const PRIVACY: string[] = [
  "Nothing about your pulse leaves this tab. Taps and strap readings are processed in the page and held in memory until you leave it. A camera frame is reduced to one brightness number and discarded; the page keeps only the last few seconds of those numbers.",
  "The pulse code makes no network request and stores nothing. The site's ordinary analytics run here as on every page: a page view, once per session a landing event with the kind of referrer and the landing path, clicks on links, and for a small sample of visits the path, three page-speed numbers and a coarse connection type. None of them carries your pulse, your taps, a strap's bytes or a camera frame. The share card is drawn in the tab and goes only where you save or paste it.",
  "The camera turns on only after you press its button, together with the phone's light where the device allows it, and turns off when you stop it, leave the tab or after a minute.",
];

export function faqs(facts: HeartbeatFacts): { q: string; a: string }[] {
  const { gatt: g, healthkit: hk, googleHealth: gh } = facts;
  const oura = facts.formats.oura.resolution ?? fail("oura has no resolution");
  const polar = facts.formats.polar.resolution ?? fail("polar has no resolution");
  const pw = facts.formats["polar-webhook"].example ?? fail("polar webhook has no example");
  const cx = facts.webhookCounterExample;
  const def = gh.storageResolutionDefinition;
  return [
    {
      q: "Does a heart-rate API give you individual heartbeats?",
      a: `Not in the Google Health API heart-rate type, the one cloud format this page reads field by field: a data point holds ${list(gh.fields.HeartRate)}. For Oura, Polar and WHOOP this page has read only the documented step, for example Oura's "${oura.quote}" The gap between beats is carried by a Bluetooth Heart Rate Measurement packet when bit ${g.rrBit} is set, where "${g.rrScale.evidence}", and Apple has a separate object for beats, ${hk.heartbeatSeries.name}: "${hk.heartbeatSeries.abstract}"`,
    },
    {
      q: "Why does a Bluetooth heart-rate packet have no timestamp?",
      a: `Because the Heart Rate Measurement (${g.uuid}) structure defines no time field: its fields are ${list(g.fieldNames)}. Whatever receives the notification adds the time. The one timing value in the packet is the optional RR-interval, and the Bluetooth SIG says "${g.rrMeaning}"`,
    },
    {
      q: "What resolution is heart rate in the Google Health, Oura and Polar APIs?",
      a: `Google lists heart rate's storage resolution as ${gh.storageResolution} and defines storage resolution as "${def}". Oura says "${oura.quote}" Polar says "${firstSentence(polar.quote)}"`,
    },
    {
      q: "Does a heart-rate webhook contain the heart rate?",
      a: `Polar's documented one does not. Its ${pw.payload} notification has ${list(pw.fields)}, and no heart rate: the url points at the data, which Polar describes as "${firstSentence(polar.quote)}" Your server fetches the samples after the notification arrives. ${cx.vendor}'s documented ${cx.payload} payload does have a heart-rate field, ${cx.field}, so it depends on the vendor.`,
    },
    {
      q: "Does this page record my pulse or my camera?",
      a: "No. Taps and strap readings are processed in this tab and held in memory until you leave it; a camera frame is reduced to one brightness number and discarded, and only the last few seconds of those numbers are kept. The pulse code sends nothing over the network and stores nothing. The site's ordinary analytics (a page view, a landing event, clicks on links and, for a small sample of visits, page-speed numbers and a coarse connection type) carry none of it. The camera turns on only after you press its button and turns off when you stop it, leave the tab or after a minute.",
    },
  ];
}
