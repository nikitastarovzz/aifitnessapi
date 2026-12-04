import type { Metadata } from "next";
import Link from "next/link";
import { pageMirrorAlternates } from "@/lib/pageMirrors/alternates";
import Container from "@/components/Container";
import Breadcrumbs from "@/components/Breadcrumbs";
import ClusterHero from "@/components/ClusterHero";
import ToolNextStep from "@/components/ToolNextStep";
import OneHeartbeat from "@/components/play/OneHeartbeat";
import { StateIcon } from "@/components/play/heartbeat/StateIcon";
import { PAGE_H1 } from "@/data/pageTitles";
import { HEARTBEAT_FACTS } from "@/lib/heartbeatFacts";
import { DESCRIPTION, LIMITS, PATH, PRIVACY, TITLE, UPDATED, capsule, faqs, stateSentence } from "@/lib/oneHeartbeatPage";
import {
  FAQ_HEADING,
  LIMITS_HEADING,
  MATRIX_HEADING,
  PRIVACY_SUMMARY,
  cellSourceText,
  matrixIntro,
  readRangeLine,
  stateLabel,
  stationOf,
} from "@/lib/pageMirrors/oneHeartbeat";
import { absoluteUrl, site } from "@/lib/site";
import { publishedDate, toolGraph } from "@/lib/schema";
import { Parts } from "./parts";

/**
 * /one-heartbeat: one heartbeat followed from the sensor to a database row.
 *
 * Every fact is compiled from the generated data modules into HEARTBEAT_FACTS
 * (src/lib/heartbeatFacts.ts) and every sentence is built from those facts in
 * src/lib/oneHeartbeatPage.ts. This file writes only headings and labels.
 * The interactive journey is the client component; the matrix below it is
 * the crawlable, no-JavaScript record of the same ledger. UPDATED is imported
 * from src/lib/oneHeartbeatPage.ts, which the sitemap reads directly.
 */

const H1 = PAGE_H1[PATH];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: pageMirrorAlternates(PATH),
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: PATH,
  },
};

const linkCls = "font-medium text-brand-600 hover:text-brand-500";
const h2Cls = "text-2xl font-bold tracking-tight text-[var(--fg)]";

export default function OneHeartbeatPage() {
  const facts = HEARTBEAT_FACTS;
  const url = absoluteUrl(PATH);
  const FAQS = faqs(facts);
  const jsonLd = toolGraph({
    path: PATH,
    name: H1,
    alternativeHeadline: "how heart rate data gets from a sensor to an API",
    description: DESCRIPTION,
    datePublished: publishedDate("one-heartbeat", UPDATED),
    dateModified: UPDATED,
    webPage: { lastReviewed: UPDATED },
  });
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f, i) => ({
      "@type": "Question",
      "@id": `${url}#faq-${i + 1}`,
      url: `${url}#faq-${i + 1}`,
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a, url: `${url}#faq-${i + 1}` },
    })),
  };
  const propLabel = (id: string) => facts.props.find((p) => p.id === id)!.label;

  return (
    <Container className="py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="mx-auto max-w-3xl">
        <Breadcrumbs
          trail={[
            { name: "Home", path: "/" },
            { name: "One heartbeat", path: PATH },
          ]}
        />
        <ClusterHero label="Interactive" seed={13} />

        <h1 className="text-4xl font-bold leading-tight tracking-tight text-[var(--fg)] sm:text-5xl">{H1}</h1>

        <p id="answer" className="speakable mt-4 leading-relaxed text-[var(--muted)]">
          {capsule(facts)}
        </p>
      </div>

      <OneHeartbeat facts={facts} />

      <div className="mx-auto max-w-3xl">
        <section className="mt-14">
          <h2 className={h2Cls}>{MATRIX_HEADING}</h2>
          <p className="mt-4 leading-relaxed text-[var(--muted)]">{matrixIntro(facts)}</p>
          <p className="mt-2 text-sm text-[var(--muted)]">{readRangeLine(facts)}</p>
          <div className="relative mt-6 overflow-x-auto rounded-xl border border-[var(--border)]">
            <table className="w-full min-w-[40rem] text-left text-sm" data-ledger-matrix>
              <thead className="bg-[var(--surface)] text-[var(--muted)]">
                <tr>
                  <th scope="col" className="p-3 font-semibold">
                    Format
                  </th>
                  {facts.props.map((p) => (
                    <th key={p.id} scope="col" className="p-3 font-semibold">
                      {p.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {facts.formatIds.map((id) => {
                  const f = facts.formats[id];
                  return (
                    <tr key={id} className="border-t border-[var(--border)] align-top">
                      <th scope="row" className="p-3 font-normal">
                        <Link href={f.href} className={linkCls}>
                          {f.name}
                        </Link>
                        <span className="text-[var(--muted)]"> · {stationOf(facts, id)}</span>
                      </th>
                      {f.ledger.map((c) => {
                        const sentence = stateSentence(propLabel(c.prop), c, f.name);
                        return (
                          <td key={c.prop} className="p-3 text-[var(--fg)]" data-prop={c.prop} data-format={id} data-state={c.state} title={sentence}>
                            <span aria-hidden="true" className="inline-flex items-center gap-1.5 whitespace-nowrap">
                              <StateIcon state={c.state} /> {stateLabel(facts, c.state)}
                            </span>
                            <span className="sr-only">{sentence}</span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <dl className="mt-6 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[max-content_1fr]">
            {facts.states.map((s) => (
              <div key={s.id} className="contents">
                <dt className="flex items-center gap-1.5 font-semibold text-[var(--fg)]">
                  <StateIcon state={s.id} /> {s.label}
                </dt>
                <dd className="text-[var(--muted)]">{s.meaning}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 space-y-3">
            {facts.formatIds.map((id) => {
              const f = facts.formats[id];
              return (
                <details key={id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <summary className="cursor-pointer font-semibold text-[var(--fg)]">Sources for {f.name}</summary>
                  <ul className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--muted)]">
                    {f.ledger.map((c) => (
                      <li key={c.prop}>
                        <span className="font-semibold text-[var(--fg)]">{propLabel(c.prop)}</span>
                        {cellSourceText(facts, c)}
                        {c.evidence.length > 0 && (
                          <ul className="mt-1 list-disc space-y-1 pl-5">
                            {c.evidence.map((e, i) => (
                              <li key={i}>
                                <a href={e.url} rel="noopener" className={linkCls}>
                                  <q>{e.quote}</q>
                                </a>
                                , {e.label}, read {e.readOn}
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </div>
        </section>

        <section className="mt-14">
          <h2 className={h2Cls}>{LIMITS_HEADING}</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-[var(--muted)]">
            {LIMITS(facts).map((p, i) => (
              <li key={i}>
                <Parts parts={p} />
              </li>
            ))}
          </ul>
        </section>

        <details className="mt-14 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <summary className="cursor-pointer font-semibold text-[var(--fg)]">{PRIVACY_SUMMARY}</summary>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--muted)]">
            {PRIVACY.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </details>

        <section className="mt-14">
          <h2 className={h2Cls}>{FAQ_HEADING}</h2>
          <div className="mt-6 space-y-6">
            {FAQS.map((f, i) => (
              <div key={f.q} id={`faq-${i + 1}`} className="scroll-mt-24">
                <h3 className="font-semibold text-[var(--fg)]">{f.q}</h3>
                <p className="mt-2 leading-relaxed text-[var(--muted)]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-10 text-sm text-[var(--muted)]">
          A free interactive from {site.name}. More at{" "}
          <Link href="/tools" className={linkCls}>
            free tools for health-app builders
          </Link>
          .
        </p>

        <ToolNextStep path={PATH} />
      </div>
    </Container>
  );
}
