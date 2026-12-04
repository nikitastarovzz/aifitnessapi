import Link from "next/link";
import { decoderLinkFor } from "@/lib/rejectionDecoderLinks";
import { encodeDecoderHash } from "@/lib/rejectionDecoder.mjs";

/**
 * One line on each App Store and Google Play rule page in /compliance,
 * pointing a rejected developer at the decoder on the hub, opened on this
 * page's guideline where it has one. English only (ClusterPage renders it outside the
 * translatable body); renders nothing on any other page.
 */
export default function RejectionDecoderLink({ path }: { path: string }) {
  const l = decoderLinkFor(path);
  if (!l) return null;
  const lead =
    l.names.length <= 2
      ? `Rejected under ${l.names.join(" or ")}?`
      : l.ids.every((id) => id.startsWith("gp-"))
        ? "Rejected by Google Play?"
        : "Rejected by App Review or Google Play?";
  // One reference: open the decoder on it (the hub renders an element with
  // that "decode=…" id). Several: open the decoder itself.
  const href = l.ids.length === 1 ? `/compliance${encodeDecoderHash(l.ids)}` : "/compliance#rejection-decoder";
  return (
    <aside
      data-rejection-decoder-link
      aria-label="Store rejection decoder"
      className="mt-10 rounded-xl border border-[var(--border)] px-4 py-3 text-sm text-[var(--muted)]"
    >
      <span className="font-semibold text-[var(--fg)]">{lead}</span> Paste the reviewer’s message into the{" "}
      <Link
        href={href}
        data-cta="rejection-decoder-open"
        data-cta-source="compliance-spoke"
        className="font-medium text-brand-600 hover:text-brand-500"
      >
        store rejection decoder
      </Link>
      . It lists every guideline and policy the message cites, each in the store’s own words, with the checklist items
      and what Apple and Google document you can send back. What you paste stays in your browser.
    </aside>
  );
}
