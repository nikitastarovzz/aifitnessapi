import type { KPoint, KRow, KScheme } from "./keypointMapping.mjs";

export type Conversion = {
  from: KScheme;
  to: KScheme;
  /** Target position -> source position, or null where the target joint stays empty. */
  map: (number | null)[];
  pairs: number;
  emptyTargets: KPoint[];
  droppedSources: KPoint[];
};

export type ConvertShape = "flat" | "annotation" | "rows" | "objects";

export type ConvertResult = {
  multi: boolean;
  people: number;
  shape: ConvertShape;
  /** Values per point for flat and COCO arrays; null for lists of points. */
  stride: number | null;
  output: unknown;
};

export type SchemeMeta = { name: string; nameSource: string; url: string; read: string };
export type CodeMeta = { url: string; rule: string; meta: Record<string, SchemeMeta> };

export const MIN_STRIDE: number;
export const MAX_STRIDE: number;
export const HASH_PREFIX: string;

export class ConvertError extends Error {}

export function indexMap(schemes: KScheme[], crosswalk: KRow[], fromSlug: string, toSlug: string): Conversion | null;
export function defaultTarget(schemes: KScheme[], crosswalk: KRow[], fromSlug: string): string | null;
export function applyPoints(conv: Conversion, points: unknown[]): unknown[];
export function applyFlat(conv: Conversion, values: (number | null)[], fill?: number | null): (number | null)[];
export function applyAnnotation(conv: Conversion, ann: { keypoints: unknown[] } & Record<string, unknown>): Record<string, unknown>;
export function parseInput(text: string): unknown;
export function looksLikeCocoFlat(values: unknown[], n: number): boolean;
export function convertValue(conv: Conversion | null, value: unknown, opts?: { cocoFlat?: boolean }): ConvertResult;
export function formatJson(value: unknown, perLine?: number, indent?: string): string;
export function pythonCode(conv: Conversion | null, meta: CodeMeta): string;
export function jsCode(conv: Conversion | null, meta: CodeMeta): string;
export function mappingJson(conv: Conversion | null, meta: CodeMeta): string;
export function convertHash(from: string, to: string): string;
export function convertQuery(from: string, to: string): string;
export function parseConvertHash(
  schemes: KScheme[],
  crosswalk: KRow[],
  hash: string,
  defaults: { from: string },
): { from: string; to: string } | null;
