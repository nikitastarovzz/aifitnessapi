import fs from "node:fs";
import path from "node:path";
import { POSE_CHOOSER } from "@/data/poseModelChooser";
import { POSE_SCHEMES } from "@/data/poseKeypoints";
import { POSE_MODEL_FILES, POSE_MODEL_FILES_FETCHED_ON } from "@/data/poseModelFiles";
import { filesCited, resolveChooser } from "@/lib/poseModelChooserCore.mjs";

/**
 * Resolves "Which pose model fits?" (src/data/poseModelChooser.ts) for
 * rendering. Build-time only: reads ops/sources/evidence/ with fs, as
 * src/lib/contentLicences.ts does, and throws on any problem chooserProblems
 * finds, so a bad citation fails the build as well as the unit test.
 */

/** The one English page that renders the chooser. */
export const POSE_CHOOSER_PATH = "/motion/pose-estimation-models-compared";

export type ChooserSource =
  | { kind: "quote"; url: string; host: string; quote: string }
  | { kind: "data"; href: string; text: string };
export type ResolvedChooserCell = { v: "fits" | "no" | "unknown"; text: string; s: number[] };
export type ResolvedChooserModel = {
  id: string;
  name: string;
  family: string;
  page: { href: string; label: string };
  notes: { text: string; href: string | null; s: number[] }[];
  cells: Record<string, ResolvedChooserCell>;
};
export type ChooserCriterion = { id: string; label: string; kind: "one" | "many"; options: { id: string; label: string }[] };
export type ResolvedChooser = {
  checkedOn: string;
  liveFps: number;
  criteria: ChooserCriterion[];
  sdk: { title: string; text: string; href: string; label: string; disclosure: string };
  sources: ChooserSource[];
  models: ResolvedChooserModel[];
};

const EVIDENCE_DIR = path.join(process.cwd(), "ops/sources/evidence");
let cached: ResolvedChooser | null = null;

export function resolvedPoseChooser(): ResolvedChooser {
  if (cached) return cached;
  const files: Record<string, { claim: string; url: string; quote: string }[]> = {};
  for (const f of filesCited(POSE_CHOOSER)) files[f] = JSON.parse(fs.readFileSync(path.join(EVIDENCE_DIR, `${f}.json`), "utf8"));
  cached = resolveChooser(POSE_CHOOSER, files, {
    schemes: POSE_SCHEMES,
    files: POSE_MODEL_FILES,
    filesFetchedOn: POSE_MODEL_FILES_FETCHED_ON,
  }) as ResolvedChooser;
  return cached;
}
