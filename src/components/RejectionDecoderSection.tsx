import RejectionDecoder, { type DecoderPage } from "@/components/RejectionDecoder";
import { PLANNER_SOURCES, STORE_ITEMS } from "@/data/plannerSources.mjs";
import { decoderPagePaths } from "@/lib/rejectionDecoderLinks";
import { getCompliance, COMPLIANCE_PATH } from "@/data/compliance";

/**
 * The store rejection decoder on /compliance, with the props assembled on the
 * server: the checklist's quoted items and sources, and for each compliance
 * page a decoded reference points to, that page's H1 and answer capsule (the
 * "what it usually means" text is the page's own, never written here).
 */
export default function RejectionDecoderSection() {
  const pages: Record<string, DecoderPage> = {};
  for (const path of decoderPagePaths()) {
    const e = getCompliance(path.slice(COMPLIANCE_PATH.length + 1));
    if (e) pages[path] = { h1: e.h1, answer: e.answer };
  }
  return <RejectionDecoder items={STORE_ITEMS} sources={PLANNER_SOURCES} pages={pages} />;
}
