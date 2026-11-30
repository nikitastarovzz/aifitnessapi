/**
 * Shared types and pure helpers for the /one-heartbeat client component.
 * Nothing here holds a fact: every value comes from HeartbeatFacts or from
 * the pure core in src/lib/heartbeatJourney.mjs.
 */
import {
  renderGatt,
  renderGoogleHealth,
  renderHealthConnect,
  renderHealthKit,
  renderUnified,
  rrTo1024,
  spansForBytes,
  type Beat,
  type FormatId,
  type GattSpan,
  type HeartbeatFacts,
  type StationId,
} from "@/lib/heartbeatJourney.mjs";
import { decodeHrm, type HrmDecoded } from "@/lib/hrMeasurement.mjs";
import type { RrSource } from "@/lib/oneHeartbeatPage";

export type Source = "synthetic" | "tap" | "strap" | "camera";

export type Pulse = {
  source: Source;
  beat: Beat;
  /** Where the interval came from: the strap's packet, absent from it, or 60,000 ÷ bpm. */
  rr: RrSource;
  /** Only for source "strap": the device name (shown on the page, never put in the card or copied text). */
  strap?: { name: string };
};

/** The last 0x2A37 value a strap sent, shown in station 2 whether or not it set the beat. */
export type Packet = { name: string; bytes: number[] };

/** The badge text for a source ("strap: Polar H10"). */
export function sourceBadge(p: Pulse): string {
  switch (p.source) {
    case "synthetic":
      return "synthetic";
    case "tap":
      return "tapped";
    case "strap":
      return `strap: ${p.strap?.name ?? "unnamed"}`;
    case "camera":
      return "camera, experimental";
  }
}

/** The same, capitalised for the start of a line on the share card; never a device name. */
export function sourceLine(p: Pulse): string {
  switch (p.source) {
    case "synthetic":
      return "Synthetic beat";
    case "tap":
      return "Tapped";
    case "strap":
      return "Strap";
    case "camera":
      return "Camera, experimental";
  }
}

/** The formats this component can render as a `pre`; the cloud vendors are ladder rows. */
const RENDERED = new Set<string>(["gatt", "healthkit", "health-connect", "google-health-api", "unified"]);
export function renderable(facts: HeartbeatFacts, id: FormatId): boolean {
  return RENDERED.has(id) || Boolean(facts.formats[id]?.example);
}
export function stationFormats(facts: HeartbeatFacts, station: StationId): FormatId[] {
  const s = facts.stations.find((x) => x.id === station);
  return (s?.formats ?? []).filter((f) => renderable(facts, f));
}

export type GattView = {
  bytes: number[];
  hex: string;
  spans: GattSpan[];
  decoded: HrmDecoded;
  /** RR units of 1/1024 s in the packet, or null when it carries none. */
  rrUnits: number | null;
  own: boolean;
};

export function gattView(facts: HeartbeatFacts, p: Pulse, packet: Packet | null): GattView {
  const layout = facts.gatt.layout;
  if (packet) {
    const bytes = packet.bytes;
    const decoded = decodeHrm(Uint8Array.from(bytes), layout);
    return {
      bytes,
      hex: bytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" "),
      spans: spansForBytes(layout, bytes),
      decoded,
      rrUnits: decoded.rr.length ? decoded.rr[decoded.rr.length - 1] : null,
      own: true,
    };
  }
  const r = renderGatt(layout, p.beat);
  return { bytes: r.bytes, hex: r.hex, spans: r.spans, decoded: r.decoded, rrUnits: r.rrUnits, own: false };
}

export type Outputs = Partial<Record<FormatId, string>> & { unifiedRecord: Record<string, unknown> };

export function outputs(facts: HeartbeatFacts, beat: Beat, gattHex: string): Outputs {
  const g = renderGoogleHealth(beat, facts).text;
  const u = renderUnified(g, facts.unified.spec);
  const out: Outputs = {
    gatt: gattHex,
    healthkit: renderHealthKit(beat, facts).text,
    "health-connect": renderHealthConnect(beat, facts).text,
    "google-health-api": g,
    unified: u.text,
    unifiedRecord: u.record,
  };
  for (const id of facts.formatIds) {
    const ex = facts.formats[id]?.example;
    if (ex) out[id] = ex.text;
  }
  return out;
}

export const rr1024 = rrTo1024;

/** The beat the reader's clock gives a live reading. */
export function liveBeat(bpm: number, rrMs: number): Beat {
  return { bpm, rrMs, instantMs: Date.now(), utcOffsetMin: -new Date().getTimezoneOffset() };
}
