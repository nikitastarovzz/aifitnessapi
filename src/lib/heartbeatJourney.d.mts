import type { HrmDecoded, HrmLayout, SpanKind } from "./hrMeasurement.mjs";

export type PropId = "interval" | "rate" | "time" | "offset" | "contact" | "location";
export type StateId = "kept" | "optional" | "elsewhere" | "reduced" | "gone" | "unread";
export type StationId = "beat" | "radio" | "phone" | "cloud" | "database" | "webhook";
export type FormatId =
  | "gatt"
  | "healthkit"
  | "health-connect"
  | "google-health-api"
  | "oura"
  | "polar"
  | "whoop"
  | "polar-webhook"
  | "unified";

/** A verbatim source sentence. `url` is the external primary source; `readOn` the data module's read date (or 2026-11-30 for session evidence). */
export type Evidence = { quote: string; url: string; label: string; readOn: string };

/**
 * One property of the beat in one format. `note` is the sentence a reader
 * sees. `derived` (always present on `gone`) names the complete field list
 * that was checked and lists its field names. `evidence` is empty only on
 * `unread` cells (Oura, Polar and WHOOP API responses). Nine formats × six
 * properties = 54 cells.
 */
export type LedgerCell = { prop: PropId; state: StateId; note: string; derived?: string; evidence: Evidence[] };

/** A documented time step. `seconds` is null where the source states no fixed step (WHOOP: per cycle). */
export type Resolution = { text: string; seconds: number | null; quote: string; url: string; label?: string };

export type FormatFacts = {
  id: FormatId;
  station: StationId;
  name: string;
  vendor: string;
  /** This site's page for the format. */
  href: string;
  source: { label: string; url: string; readOn: string };
  /** Six cells, in PROPS order. */
  ledger: LedgerCell[];
  /** google-health-api, oura, polar, whoop. */
  resolution?: Resolution;
  /** polar-webhook: Polar's documented example, verbatim, and its documented field names. */
  example?: {
    /** The vendor payload id in src/data/webhookPayloads.ts (Polar: CONTINUOUS_HEART_RATE). */
    payload: string;
    text: string;
    fields: string[];
    /** Fields whose type the vendor's example gives, not a field table (none for Polar). */
    fieldsFromExample: string[];
    timeFields: { name: string; description: string | null }[];
    trigger: string;
    guide: string;
    verifier: string | null;
  };
};

export type HeartbeatFacts = {
  props: { id: PropId; label: string }[];
  states: { id: StateId; label: string; meaning: string }[];
  stations: { id: StationId; n: number; title: string; formats: FormatId[] }[];
  formatIds: FormatId[];
  formats: Record<FormatId, FormatFacts>;
  links: typeof SITE_LINKS;
  gatt: {
    /** What encodeHrm / decodeHrm / renderGatt / spansForBytes need. */
    layout: HrmLayout;
    uuid: string;
    name: string;
    /** "The Heart Rate Measurement characteristic is used to represent data related to a heart rate measurement." */
    description: string;
    bsl: { uuid: string; name: string; sentence: string; url: string };
    /** The SIG structure's field names, Flags first. */
    fieldNames: string[];
    rrBit: number;
    rrPresenceEvidence: string;
    rrScale: { divisor: number; label: string; evidence: string };
    /** "The RR-Interval value represents the time between two R-Wave detections." */
    rrMeaning: string;
    contactSupportedBit: number;
    contactDetectedBit: number;
    file: string;
    fileUrl: string;
    commit: string;
    readOn: string;
  };
  healthkit: {
    objc: string;
    case: string;
    abstract: string;
    aggregation: string;
    aggregationEvidence: string;
    unitFamily: string;
    valueUnit: "count/min";
    docUrl: string;
    readOn: string;
    metadataKeyCount: number;
    metadataReadOn: string;
    sensorLocationKey: { name: string; abstract: string; discussion: string; url: string };
    timeZoneKey: { name: string; abstract: string; valueTypeEvidence: string; url: string };
    startDate: { quote: string; url: string };
    utcOffsetReason: string;
    /** HKDiscreteQuantitySample, HKQuantitySample, HKSample, HKObject: every instance property in each docs page's topicSections (read 2026-11-30). */
    classes: { name: string; properties: string[]; url: string }[];
    /** "These samples use count/time units": the clean literal run of aggregationEvidence that the ledger quotes. */
    unitQuote: string;
    /** "Sample data may be condensed and/or coalesced by HealthKit." (the heart-rate type's discussion). */
    condensed: { quote: string; url: string; docUrl: string };
    /** HKSample: start and end can be the same for data at one instant. */
    sameTimes: { quote: string; url: string };
    /** HKQuantitySample: "A quantity sample contains one or more" (plain run before a linked class name). */
    quantities: { quote: string; url: string };
    /** HKObject.device's class. */
    device: { name: string; properties: string[]; url: string };
    heartbeatSeries: { name: string; abstract: string; query: string; introducedIn: string; url: string; docUrl: string; readOn: string };
  };
  healthConnect: {
    className: string;
    description: string;
    sourceUrl: string;
    readOn: string;
    properties: string[];
    startZoneOffset: { type: string; description: string; firstSentence: string };
    sample: { name: string; properties: string[]; time: string; beatsPerMinute: string; url: string; readOn: string };
    metadata: { properties: string[]; summary: string; device: string; recordingMethod: string; url: string; readOn: string };
    device: { properties: string[]; type: string; url: string; readOn: string };
    hrv: { className: string; description: string; url: string; href: string };
  };
  googleHealth: {
    dataType: string;
    dataPointProperty: string;
    referenceUrl: string;
    readOn: string;
    storageResolution: string;
    /** Google's definition of "Storage resolution" from its data-types table key: the literal run before its parenthetical (which has backticks). */
    storageResolutionDefinition: string;
    bpmRange: { min: number; max: number };
    /** "The heart rate value in beats per minute.": the clean literal run of the description (which has backticks around the range). */
    bpmQuote: string;
    fields: { HeartRate: string[]; ObservationSampleTime: string[]; HeartRateMetadata: string[] };
    /** beatsPerMinute holds bpmQuote when the full description has backticks. */
    descriptions: { heartRate: string; beatsPerMinute: string; physicalTime: string; utcOffset: string; sensorLocation: string; metadata: string };
    sensorLocations: string[];
    /** The envelope a heart-rate value travels in, from the discovery document read 2026-11-30: each schema's complete property keys. */
    envelope: { url: string; revision: string; readOn: string; DataPoint: string[]; DataSource: string[]; Device: string[]; Application: string[] };
  };
  unified: {
    /** The slice of public/schema/v1/mappings.json that convert() needs for a Google heart-rate data point. */
    spec: unknown;
    /** The heartRate record's properties in public/schema/v1/unified-health-data.schema.json: type, source, time, utcOffset, beatsPerMinute. */
    fields: string[];
    /** $defs.Source's properties: platform, nativeType, sourceName. */
    sourceFields: string[];
    descriptions: Record<string, string>;
    readOn: string;
    schemaId: string;
  };
  /** A documented webhook payload that carries heart rate itself, for the webhook station's contrast (Wahoo's workout_summary). */
  webhookCounterExample: {
    vendor: string;
    payload: string;
    /** The heart-rate field's name in the documented example (heart_rate_avg). */
    field: string;
    /** Its path in the payload (workout_summary.heart_rate_avg). */
    path: string;
    guide: string;
    source: { label: string; url: string; readOn: string; quote: string };
  };
  /** Oldest and newest read date across every evidence item and source. */
  readRange: { oldest: string; newest: string };
  synthetic: typeof SYNTHETIC;
};

/** The raw generated data compileHeartbeatFacts reads (see src/lib/heartbeatFacts.ts for the wiring). */
export type HeartbeatInputs = {
  compileHrmLayout: (c: unknown) => HrmLayout;
  compileBodySensorLocation: (c: unknown) => unknown;
  /** src/data/bluetoothGatt.ts: the 0x2A37 and 0x2A38 records, BT_GATT_SOURCE, BT_GATT_FETCHED_ON. */
  bluetooth: { hrm: unknown; bsl: unknown; source: { repository: string; commit: string }; fetchedOn: string };
  /** healthkitIdentifiers.ts, healthkitMetadataKeys.ts. */
  healthkit: { identifiers: readonly unknown[]; fetchedOn: string; metadataKeys: readonly unknown[]; metadataFetchedOn: string };
  /** healthConnectRecords.ts. */
  healthConnect: { records: readonly unknown[]; fetchedOn: string };
  /** googleHealthApi.ts. */
  google: { dataTypes: readonly unknown[]; schemas: Record<string, unknown>; tableKey: readonly unknown[]; sources: readonly unknown[]; fetchedOn: string };
  /** unifiedSchema.ts. */
  /** unifiedSchema.ts, plus the published JSON Schema (public/schema/v1/unified-health-data.schema.json). */
  unified: { records: readonly unknown[]; timeFields: Record<string, unknown>; converter: unknown; readOn: string; schemaId: string; schema: unknown };
  /** vendorCoverage.mjs COVERAGE_VENDORS, and each vendor's sources-read date (coverageView COVERAGE_CHECKED). */
  coverage: { vendors: readonly unknown[]; checked: Record<string, string> };
  /** webhookPayloads.ts. */
  webhooks: { vendors: readonly unknown[]; sources: Record<string, unknown>; fetchedOn: string };
};

/** The beat every renderer takes. */
export type Beat = { bpm: number; rrMs: number; instantMs: number; utcOffsetMin: number };

export type GattSpan = { name: string; kind: SpanKind; start: number; end: number; text: string };
export type GattRender = { bytes: number[]; hex: string; spans: GattSpan[]; decoded: HrmDecoded; rrUnits: number; rrBackMs: number };

export const PROPS: { id: PropId; label: string }[];
export const STATES: { id: StateId; label: string; meaning: string }[];
export const STATIONS: { id: StationId; n: number; title: string; formats: FormatId[] }[];
export const FORMAT_IDS: FormatId[];
export const UNREAD_FORMATS: FormatId[];
export const SITE_LINKS: {
  heartRateLab: string;
  hrm: string;
  healthkitHeartRate: string;
  hcHeartRate: string;
  hcHrv: string;
  googleHeartRate: string;
  coverage: string;
  webhooks: string;
  converter: string;
  schema: string;
  hrv: string;
  heartRateApi: string;
  hrvApi: string;
  verifier: string;
  oura: string;
  polar: string;
  whoop: string;
};
export const SYNTHETIC: { bpm: number; rrMs: number; instant: string; utcOffset: string; utcOffsetMin: number };
export const SESSION_SOURCES: {
  readOn: string;
  heartbeatSeries: { name: string; label: string; url: string; docUrl: string; abstract: string; query: string; introducedQuote: string; introducedIn: string };
  hkClasses: {
    name: string;
    label: string;
    url: string;
    abstract: string;
    properties: string[];
    oneOrMore?: string;
    eachQuantity?: string;
    abstractSince?: string;
    abstractSuperclass?: string;
    sameTimes?: string;
  }[];
  heartRateType: { label: string; url: string; docUrl: string; condensed: string; condensedRaw: string };
  google: {
    url: string;
    label: string;
    revision: string;
    dataPoint: { name: string; description: string; properties: string[]; dataTypeProperties: number };
    dataSource: { name: string; description: string; properties: string[] };
    device: { name: string; description: string; properties: string[]; formFactor: string };
    application: { name: string; description: string; properties: string[] };
  };
  hkDevice: { name: string; label: string; url: string; abstract: string; properties: string[] };
  hcSample: { name: string; label: string; url: string; properties: string[]; time: string; beatsPerMinute: string };
  hcMetadata: { name: string; label: string; url: string; properties: string[]; summary: string; device: string; recordingMethod: string };
  hcDevice: { name: string; label: string; url: string; properties: string[]; type: string };
};
export const BPM_MIN: number;
export const BPM_MAX: number;

/** bpm rounded and clamped to 30–240; rrMs = round(60000 / bpm). Throws on NaN, null, undefined or "". */
export function beatFromBpm(bpm: number): { bpm: number; rrMs: number };
/** Median of the last 8 in-range gaps of the current run; null under 4 taps. */
export function tapTempo(timestampsMs: number[]): { bpm: number; rrMs: number; taps: number; steady: boolean } | null;
/** Camera brightness series → pulse (42–210 bpm) from the first strong autocorrelation peak, with a multi-period confidence; null under 6 s or flat. */
export function estimatePulse(samples: ArrayLike<number>, sampleRateHz: number): { bpm: number; confidence: number } | null;
/** False when the median frame interval exceeds 70 ms (or fewer than two frames): the UI refuses such a camera. */
export function frameRateOk(timestampsMs: number[]): boolean;
/** RR units of 1/1024 s → whole ms, Math.round(units × 1000 / 1024), as the legend shows it. */
export function rrMsFromUnits(units: number): number;
export function rrTo1024(rrMs: number): number;
export function rrFrom1024(units: number): number;
/** decodeHrm's spans for any 0x2A37 value, with names and hex text. */
export function spansForBytes(layout: HrmLayout, bytes: Uint8Array | number[]): GattSpan[];
/** encodeHrm (contact detected, one RR) → decodeHrm; throws if they disagree. */
export function renderGatt(layout: HrmLayout, beat: Pick<Beat, "bpm" | "rrMs">): GattRender;
export function renderHealthKit(beat: Beat, facts: HeartbeatFacts): { text: string; json: Record<string, unknown> };
export function renderHealthConnect(beat: Beat, facts: HeartbeatFacts): { text: string; json: Record<string, unknown> };
export function renderGoogleHealth(beat: Beat, facts: HeartbeatFacts): { text: string; json: Record<string, unknown> };
/** Runs the schema converter's convert() on the Google data point text. */
export function renderUnified(googleText: string, spec: unknown): { text: string; record: Record<string, unknown>; steps: unknown[] };
export function beatsPerValue(bpm: number, seconds: number): number;
export function survival(cells: Pick<LedgerCell, "state">[]): Record<StateId, number>;
/** `source` is the kind of source (synthetic, tap, strap, camera), never a device name. */
export function shareText(o: { bpm: number; hex: string; source: string; kept: number; optional: number; total: number; url: string }): string;
/** "5-minute increments" → 300; null when no step is stated. */
export function resolutionSeconds(text: string): number | null;
export function compileHeartbeatFacts(inputs: HeartbeatInputs): HeartbeatFacts;
/** SYNTHETIC as a Beat (instant 2026-11-30T09:00:00Z, offset 0). */
export function syntheticBeat(): Beat;
