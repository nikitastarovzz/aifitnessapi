/** Types for vendorGlance.mjs (the per-vendor "at a glance" panel on the integration guides). */

import type { CoverageMetric, CoverageVendor, CoverageState, DeliveryMode, CoverageCell } from "./vendorCoverage.mjs";
import type { NotDocumented, RateLimitVendor } from "./rateLimitCalc.mjs";
import type { OpennessCheck, OpennessCheckId, OpennessStatus, OpennessVendor } from "./opennessIndex.mjs";

/** A quoted vendor sentence: the words, where they are published, and the evidence file that holds them. */
export type GlanceSrc = { quote: string; url: string; ev: string | null };

export type MetricState = "yes" | "no" | "unknown";

export type GlanceMetric = {
  id: string;
  label: string;
  state: MetricState;
  /** Our short paraphrase of the quote; null when unknown. */
  note: string | null;
  /** The resolution the vendor states, where it states one. */
  res: string | null;
  /** Null exactly when the state is "unknown". */
  src: GlanceSrc | null;
};

export type GlanceDelivery = { mode: DeliveryMode; label: string; note: string; src: GlanceSrc };
export type GlanceNote = { note: string; src: GlanceSrc };

/** One documented limit, printed as /tools/rate-limit-calculator prints it ("5,000 requests per 5 minutes"). */
export type GlanceRateRow = { tier: string; label: string; /** What the limit applies to, when the label names it ("non-upload"); else null. */ qualifier: string | null; allowed: string; scope: string; src: GlanceSrc };

export type GlanceRate =
  | { kind: "limits"; rows: GlanceRateRow[]; scopeNote?: { text: string; src: GlanceSrc } }
  | { kind: "unlimited"; text: string; src: GlanceSrc }
  /** `src` is null where the dataset gives only a reason (Samsung: an on-device SDK). */
  | { kind: "not-documented"; reason: string; src: GlanceSrc | null }
  /** The vendor is in neither rate list. The UI prints "No request limit is tracked for this vendor." */
  | { kind: "none" };

export type GlanceCheck = {
  id: OpennessCheckId;
  label: string;
  status: OpennessStatus;
  statusLabel: string;
  note: string;
  src: GlanceSrc | null;
  caveat: { text: string; src: GlanceSrc } | null;
};

export type GlanceToolId = "oauth" | "webhook-verifier" | "scaffold" | "webhook-payloads" | "coverage" | "rate-limits" | "openness";

/** An internal link into a tool opened on this vendor. `name` is the tool's registry name; `does` one plain clause. */
export type GlanceTool = { id: GlanceToolId; name: string; /** Short button label (TOOL_LABEL). */ label: string; href: string; does: string };

export type VendorGlance = {
  id: string;
  name: string;
  /** The guide path, e.g. "/integrate/oura-api". */
  path: string;
  kind: CoverageVendor["kind"];
  kindLabel: string;
  /** The dates each block's sources were read (null where the block has no data). */
  checked: { coverage: string; rate: string | null; openness: string | null };
  /** 13 entries, in COVERAGE_METRICS order. */
  metrics: GlanceMetric[];
  delivery: GlanceDelivery[];
  /** The vendor documents a webhook or push. */
  pushes: boolean;
  /** Possibly empty: no page read states how far back. */
  history: GlanceNote[];
  /** Present only where the dataset has vendor-level resolution notes (Terra, Samsung). */
  resolution?: GlanceNote[];
  rate: GlanceRate;
  /** The eight openness checks in OPENNESS_CHECKS order, or null when the vendor is not in the index. */
  access: GlanceCheck[] | null;
  /** When `access` is null: the reason from OPENNESS_NOT_SCORED whose entry names this vendor, else null. */
  accessNote: string | null;
  tools: GlanceTool[];
};

export type VendorGlances = {
  metrics: { id: string; label: string }[];
  checks: { id: OpennessCheckId; label: string; question: string }[];
  statusLabels: Record<OpennessStatus, string>;
  /** Keyed by guide path, in COVERAGE_VENDORS order. */
  glances: Record<string, VendorGlance>;
};

export type GlanceSummary = {
  documented: number;
  saysNo: number;
  unknown: number;
  total: number;
  pushes: boolean;
  accessDocumented: number | null;
  /** Checks that apply (not "n/a"); null when the vendor is not in the openness index. */
  accessApplicable: number | null;
};

type WithId = { id: string; guide?: string };

export type VendorGlanceInputs = {
  coverage: {
    metrics: CoverageMetric[];
    vendors: CoverageVendor[];
    deliveryLabels: Record<DeliveryMode, string>;
    kindLabels: Record<CoverageVendor["kind"], string>;
    cellState: (vendor: CoverageVendor, metricId: string) => { state: MetricState; cell: CoverageCell | null };
    pushes: (vendor: CoverageVendor) => boolean;
    stateToSearch: (state: Partial<CoverageState>) => string;
    /** COVERAGE_CHECKED from src/lib/coverageView.ts. */
    checked: Record<string, string>;
  };
  rate: {
    vendors: RateLimitVendor[];
    notDocumented: NotDocumented[];
    windowLabel: (seconds: number) => string;
    /** RATE_CHECKED from src/lib/coverageView.ts. */
    checked: Record<string, string>;
  };
  openness: {
    checks: OpennessCheck[];
    /** Already derived: `opennessVendors()` from src/lib/openness.ts. */
    vendors: OpennessVendor[];
    notScored: { name: string; href: string; reason: string }[];
    statusLabels: Record<OpennessStatus, string>;
    path: string;
    vendorAnchor: (id: string) => string;
    /** OPENNESS_UPDATED from src/lib/openness.ts. */
    updated: string;
  };
  tools: {
    /** Tool path → name: ALL_TOOLS from src/lib/toolRegistry.ts, plus PAGE_H1["/webhooks"]. */
    names: Record<string, string>;
    oauth: WithId[];
    verifier: WithId[];
    scaffold: WithId[];
    webhookPayloads: WithId[];
  };
};

export const GLANCE_VENDOR_COUNT: 13;
export const STATE_LABEL: Record<MetricState, string>;
export const TOOL_DOES: Record<GlanceToolId, string>;
export const TOOL_LABEL: Record<GlanceToolId, string>;
export const TOOL_IDS: GlanceToolId[];
export const TOOL_PATHS: Record<GlanceToolId, string>;
export const SCOPE_TEXT: Record<"app" | "user" | "unstated", string>;
export const RATE_NONE_ANCHOR: string;
export function rateLimitAnchor(id: string): string;
export function limitAllowed(limit: RateLimitVendor["tiers"][number]["limits"][number], windowLabel: (seconds: number) => string): string;

/** Throws, listing every problem, when the data is short or unsourced. */
export function compileVendorGlances(inputs: VendorGlanceInputs): VendorGlances;
export function glanceSummary(glance: VendorGlance): GlanceSummary;
/** "<name> at a glance". */
export function glanceHeading(glance: VendorGlance): string;
/** "Sleep: documented." */
export function stateSentence(metric: { label: string; state: MetricState }): string;
/** One plain sentence from the summary counts. */
export function summarySentence(glance: VendorGlance): string;
/** The id in `?vendor=` when it is exactly one of `allowedIds`, else null. */
export const rowQualifier: (label: string) => string | null;
export function parseVendorParam(search: string, allowedIds: readonly string[]): string | null;
/** Every quoted sentence a glance shows, once each, in panel order. */
export function glanceSources(glance: VendorGlance): GlanceSrc[];
