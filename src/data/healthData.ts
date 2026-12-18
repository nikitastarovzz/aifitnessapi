/**
 * Cluster 12 — "[metric] API" pages (data-acquisition / high-intent). Organized
 * by the DATA a builder needs — heart rate, steps, sleep, calories, VO2 max, … —
 * not by provider (that's /fitness-apis) or concept (that's /learn). For each
 * metric: which sources expose it via API, measured vs estimated, gotchas, and
 * the best pick. Reuses the shared cluster template; Article + FAQPage.
 */
import { dataEntries } from "./data.entries";
import type { ClusterEntry } from "@/lib/cluster";

export type { ClusterEntry } from "@/lib/cluster";
export { clampTitle, clampDescription } from "@/lib/cluster";

export const DATA_PATH = "/data";
export const DATA_CONFIG = { basePath: DATA_PATH, hubLabel: "Health Data" };

/** Release gate — only these slugs are built + revealed. */
export const RELEASED_DATA = new Set<string>([
  "heart-rate-api",
  "hrv-api",
  "vo2-max-api",
  "blood-oxygen-api",
  "sleep-tracking-api",
  "step-counting-api",
  "workout-detection-api",
  "gps-activity-api",
  "calorie-tracking-api",
  "body-composition-api",
  "menstrual-cycle-api",
  "blood-glucose-api",
  "blood-pressure-api",
  "respiratory-rate-api",
  "resting-heart-rate-api",
  "state-of-mind-api",
  "medications-api",
  "mental-health-assessments-api",
  "clinical-records-api",
  "health-connect-medical-records-api",
  // One metric across platforms (EXPANSION-3 1.8, 2026-10-18): metrics two or
  // more platforms expose as a type, written from the generated references.
  "body-temperature-api",
  "ecg-api",
  "distance-tracking-api",
  "floors-elevation-api",
  "active-minutes-api",
  "heart-rate-zones-api",
  "cycling-power-api",
  "running-metrics-api",
  "swimming-data-api",
  // ops/EXPANSION-MAP.md Tier 1 /data, daily search loop 2026-12-11.
  "hydration-api",
  "mindfulness-sessions-api",
]);

export const allData: ClusterEntry[] = dataEntries;

export function releasedData(): ClusterEntry[] {
  return allData.filter((e) => RELEASED_DATA.has(e.slug));
}

export function getDataPage(slug: string): ClusterEntry | undefined {
  return releasedData().find((e) => e.slug === slug);
}
