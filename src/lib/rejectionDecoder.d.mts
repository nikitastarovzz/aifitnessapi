import type { StoreItem } from "../data/plannerSources.mjs";

export type AppleRef = { base: string; sub: string | null; ref: string };
export type DecoderCard = {
  id: string;
  store: "apple" | "google";
  heading: string;
  page: string;
  officialUrl: string;
  quotes: StoreItem[];
  scope: "exact" | "parent" | "none";
  sub: string | null;
  base: string | null;
};

export function normalizeText(s: string): string;
export function splitRef(ref: string): AppleRef | null;
export function appleGuidelineFor(ref: string): (AppleRef & { guideline: import("../data/rejectionDecoder.mjs").AppleGuideline; viaParent: boolean }) | null;
export function isRecognizedId(id: string): boolean;
export function parseRejection(text: string): { found: string[]; unknown: string[] };
export function encodeDecoderHash(ids: string[]): string;
export function decodeDecoderHash(hash: string): string[];
export function sectionUnder(section: string, ref: string): boolean;
export function decoderCards(ids: string[], items: StoreItem[]): DecoderCard[];
export function storesOf(found: string[], unknown: string[]): ("apple" | "google")[];
