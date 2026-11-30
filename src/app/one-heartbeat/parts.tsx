import Link from "next/link";
import type { Paragraph } from "@/lib/oneHeartbeatPage";

/**
 * Server renderer for the copy's `Part[]` (src/lib/oneHeartbeatPage.ts) on
 * /one-heartbeat. The client component has its own; this one is for the
 * page's static sections. The markdown mirror renders the same parts with
 * `partsToMarkdown`, so the words match.
 */

const linkCls = "font-medium text-brand-600 hover:text-brand-500";

export function Parts({ parts }: { parts: Paragraph }) {
  return (
    <>
      {parts.map((x, i) => {
        if (typeof x === "string") return <span key={i}>{x}</span>;
        if ("q" in x)
          return (
            <a key={i} href={x.url} rel="noopener" className={linkCls}>
              <q>{x.q}</q>
            </a>
          );
        if ("a" in x)
          return (
            <Link key={i} href={x.href} className={linkCls}>
              {x.a}
            </Link>
          );
        return <code key={i}>{x.code}</code>;
      })}
    </>
  );
}
