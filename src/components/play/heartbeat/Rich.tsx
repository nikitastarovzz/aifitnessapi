import Link from "next/link";
import type { Paragraph } from "@/lib/oneHeartbeatPage";

/** A copy paragraph, rendered faithfully: text, quoted source (linked `<q>`), internal link, inline code. */
export function Rich({ p }: { p: Paragraph }) {
  return (
    <>
      {p.map((x, i) =>
        typeof x === "string" ? (
          x
        ) : "q" in x ? (
          <a key={i} href={x.url} rel="noopener">
            <q>{x.q}</q>
          </a>
        ) : "a" in x ? (
          <Link key={i} href={x.href}>
            {x.a}
          </Link>
        ) : (
          <code key={i} className="rounded bg-[var(--surface)] px-1 py-0.5 font-mono text-[0.9em]">
            {x.code}
          </code>
        ),
      )}
    </>
  );
}

export function Paragraphs({ ps, className = "" }: { ps: Paragraph[]; className?: string }) {
  if (!ps.length) return null;
  return (
    <div className={`space-y-3 text-[15px] leading-relaxed text-[var(--fg)] sm:text-base ${className}`}>
      {ps.map((p, i) => (
        <p key={i}>
          <Rich p={p} />
        </p>
      ))}
    </div>
  );
}
