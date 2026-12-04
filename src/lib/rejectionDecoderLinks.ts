import { APPLE_GUIDELINES, GOOGLE_POLICIES } from "@/data/rejectionDecoder.mjs";

/**
 * The line under the checklist on /tools/store-submission-checklist, shared
 * with its markdown mirror (src/lib/pageMirrors/plannerTools.ts) so the two
 * say the same words.
 */
export const CHECKLIST_DECODER_NOTE = {
  lead: "Already rejected?",
  before: "Paste the App Review or Google Play message into the",
  linkText: "store rejection decoder",
  href: "/compliance#rejection-decoder",
  after:
    "on the compliance hub. It lists each guideline and policy the message cites, in the store’s own words, with the matching items of this checklist. Nothing you paste leaves your browser.",
} as const;

/** Every compliance page a decoded reference points to. */
export function decoderPagePaths(): string[] {
  return [...new Set([...APPLE_GUIDELINES.map((g) => g.page), ...GOOGLE_POLICIES.map((p) => p.page)])];
}

/**
 * The per-guideline pages that link to the decoder, with the references the
 * link opens it on: every App Store and Google Play rule page a recognized
 * reference points to (the topic pages on consent and deletion, which two
 * Google policies also point to, carry no link).
 */
export function decoderLinkFor(path: string): { ids: string[]; names: string[] } | null {
  const slug = path.replace(/^\/compliance\//, "");
  if (slug === path || !/^(app-store-|google-play-)/.test(slug)) return null;
  const apple = APPLE_GUIDELINES.filter((g) => g.page === path);
  const google = GOOGLE_POLICIES.filter((p) => p.page === path);
  if (!apple.length && !google.length) return null;
  return {
    ids: [...apple.map((g) => g.ref), ...google.map((p) => p.id)],
    names: [...apple.map((g) => `Guideline ${g.ref}`), ...google.map((p) => p.title)],
  };
}
