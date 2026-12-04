"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { PlannerSource, StoreItem } from "@/data/plannerSources.mjs";
import {
  APPLE_GUIDELINES,
  APPLE_GUIDELINES_URL,
  APPLE_REPLY,
  GOOGLE_POLICIES,
  GOOGLE_POLICIES_URL,
  GOOGLE_REPLY,
  type ReplyGroup,
} from "@/data/rejectionDecoder.mjs";
import {
  decodeDecoderHash,
  decoderCards,
  encodeDecoderHash,
  parseRejection,
  storesOf,
  type DecoderCard,
} from "@/lib/rejectionDecoder.mjs";
import { encodeChecklist } from "@/lib/plannerLogic.mjs";

/**
 * The store rejection decoder (2026-12-04), on /compliance. The reader pastes
 * an App Review or Google Play message; src/lib/rejectionDecoder.mjs picks
 * out the guideline numbers and policy titles this site covers, and each
 * card shows the rule as the checklist quotes it, the explaining page's own
 * answer, and the checklist items. The text stays in this component's state:
 * it is never stored, sent or put in the address. The hash carries only the
 * recognized ids, so a shared link reproduces the cards without the message.
 */

export type DecoderPage = { h1: string; answer: string };

const SOURCE = "compliance-hub";

// Generic wording and guideline numbers only, not a real message.
const EXAMPLES = {
  apple: "Guideline 5.1.1(i)\nWe could not find a link to the privacy policy inside the app.\n\nGuideline 2.5.1\nThe app description does not say that the app integrates with the Health app.",
  google: "Policy: Health apps declaration\nThe declaration in Play Console does not match the health features of the app.\n\nPolicy: Health Connect by Android Permissions\nThe app requests data types its features do not use.",
};

const btn =
  "rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm font-medium text-[var(--fg)] transition-colors hover:border-brand-400 hover:bg-[var(--bg)]";
const btnPrimary = "rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-500";
const linkCls = "font-medium text-brand-600 hover:text-brand-500";

function checklistHref(i: StoreItem): string {
  return `/tools/store-submission-checklist${encodeChecklist({ stores: [i.store], traits: i.when ?? [] })}#item-${i.id}`;
}

export default function RejectionDecoder({
  items,
  sources,
  pages,
}: {
  items: StoreItem[];
  sources: Record<string, PlannerSource>;
  pages: Record<string, DecoderPage>;
}) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<{ found: string[]; unknown: string[]; fromLink: boolean } | null>(null);
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const sectionRef = useRef<HTMLElement>(null);

  const writeHash = useCallback((found: string[]) => {
    const h = encodeDecoderHash(found);
    const next = `${window.location.pathname}${window.location.search}${h}`;
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) window.history.replaceState(null, "", next);
  }, []);

  useEffect(() => {
    const read = (scroll: boolean) => {
      const ids = decodeDecoderHash(window.location.hash);
      if (!ids.length) return;
      setResult({ found: ids, unknown: [], fromLink: true });
      if (scroll) sectionRef.current?.scrollIntoView({ block: "start" });
    };
    read(true);
    const onHash = () => read(true);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const decode = () => {
    const r = parseRejection(text);
    setResult({ ...r, fromLink: false });
    setCopied("idle");
    writeHash(r.found);
  };
  const clear = () => {
    setText("");
    setResult(null);
    setCopied("idle");
    writeHash([]);
  };

  const cards = useMemo(() => (result ? decoderCards(result.found, items) : []), [result, items]);
  const stores = result ? storesOf(result.found, result.unknown) : [];

  return (
    <section ref={sectionRef} id="rejection-decoder" className="mt-14 scroll-mt-24" data-rejection-decoder>
      <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">Decode a store rejection</h2>
      <p className="mt-2 text-[var(--muted)]">
        Paste the message App Review sent in App Store Connect, or the Google Play policy email or Play Console notice.
        The decoder picks out the App Review guideline numbers and the Google Play policy titles this site covers. For each
        one it shows the rule in the store’s own words, what the rule usually means for a health or fitness app (from this
        site’s page on it), the matching items of the{" "}
        <Link href="/tools/store-submission-checklist" className={linkCls}>
          store submission checklist
        </Link>
        , and what Apple and Google document you can send back.
      </p>
      <p className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)]">
        <span className="font-semibold text-[var(--fg)]">What you paste stays in this browser.</span> The message can hold
        your app’s name and the reviewer’s notes, so the page reads it with script on your device and sends it nowhere, not
        to this site and not to anyone else. The share link carries only the guideline numbers and policy titles that were
        recognized, never the message.
      </p>

      <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
        <label htmlFor="rejection-text" className="text-sm font-semibold text-[var(--fg)]">
          The rejection message
        </label>
        <textarea
          id="rejection-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={7}
          spellCheck={false}
          autoComplete="off"
          placeholder="Paste the App Review or Google Play message here"
          className="mt-2 block w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--fg)]"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={btnPrimary} onClick={decode} data-cta="rejection-decode" data-cta-source={SOURCE}>
            Decode
          </button>
          <button type="button" className={btn} onClick={() => setText(EXAMPLES.apple)} data-cta="rejection-example-apple" data-cta-source={SOURCE}>
            Try an App Review example
          </button>
          <button type="button" className={btn} onClick={() => setText(EXAMPLES.google)} data-cta="rejection-example-google" data-cta-source={SOURCE}>
            Try a Google Play example
          </button>
          <button type="button" className={btn} onClick={clear}>
            Clear
          </button>
        </div>
      </div>

      <div aria-live="polite">
        {result && (
          <div className="mt-6" data-decoder-result={result.found.length}>
            <p className="text-sm font-semibold text-[var(--fg)]">
              {result.found.length === 0
                ? "No guideline number or Google Play policy title this decoder knows was found."
                : `${result.found.length} recognized: ${cards.map((c) => c.heading).join(", ")}.`}
            </p>
            {result.fromLink && (
              <p className="mt-1 text-sm text-[var(--muted)]">
                Decoded from a shared link, which carries the recognized references and not the message.
              </p>
            )}
            {result.found.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className={btn}
                  data-cta="rejection-share"
                  data-cta-source={SOURCE}
                  onClick={() => {
                    const url = `${window.location.origin}${window.location.pathname}${encodeDecoderHash(result.found)}`;
                    if (!navigator.clipboard?.writeText) return setCopied("failed");
                    navigator.clipboard.writeText(url).then(
                      () => setCopied("done"),
                      () => setCopied("failed"),
                    );
                  }}
                >
                  {copied === "done" ? "Link copied" : copied === "failed" ? "Copy from the address bar" : "Copy share link"}
                </button>
                <span className="text-xs text-[var(--muted)]">The link holds the references above, not your message.</span>
              </div>
            )}

            {result.unknown.length > 0 && (
              <div className="mt-5 rounded-xl border border-dashed border-[var(--border)] p-4 text-sm text-[var(--muted)]" data-decoder-unknown>
                <p>
                  <span className="font-semibold text-[var(--fg)]">Not recognized:</span>{" "}
                  {result.unknown.map((u) => `Guideline ${u}`).join(", ")}. This site has no page on{" "}
                  {result.unknown.length === 1 ? "it" : "these"}; read{" "}
                  {result.unknown.length === 1 ? "it" : "them"} in{" "}
                  <a href={APPLE_GUIDELINES_URL} rel="noopener" className={linkCls} data-cta="rejection-guidelines-apple" data-cta-source={SOURCE}>
                    Apple’s App Review Guidelines
                  </a>
                  .
                </p>
              </div>
            )}

            {result.found.length === 0 && (
              <p className="mt-3 text-sm text-[var(--muted)]">
                It reads App Review guideline numbers such as 5.1.1(i) and the exact titles of the Google Play policies listed
                under “What the decoder recognizes” below. Everything else is in{" "}
                <a href={APPLE_GUIDELINES_URL} rel="noopener" className={linkCls} data-cta="rejection-guidelines-apple" data-cta-source={SOURCE}>
                  Apple’s App Review Guidelines
                </a>{" "}
                and{" "}
                <a href={GOOGLE_POLICIES_URL} rel="noopener" className={linkCls} data-cta="rejection-guidelines-google" data-cta-source={SOURCE}>
                  Google Play’s Developer Program Policies
                </a>
                .
              </p>
            )}

            <div className="mt-5 space-y-5">
              {cards.map((c) => (
                <Card key={c.id} card={c} sources={sources} page={pages[c.page]} />
              ))}
            </div>

            {stores.length > 0 && <SendBack stores={stores} />}
          </div>
        )}
      </div>

      <details className="mt-6 rounded-xl border border-[var(--border)] p-4 text-sm text-[var(--muted)]">
        <summary className="cursor-pointer font-semibold text-[var(--fg)]">What the decoder recognizes</summary>
        <p className="mt-3">
          App Review guidelines this site explains, with any sub-item, such as 5.1.1(v): <RecognizedLinks ids={APPLE_GUIDELINES.map((g) => [g.ref, g.ref])} />.
          Other guideline numbers are listed as not recognized. A number counts only where it reads as a guideline: a
          three-part number anywhere except after a version word such as “iOS” or “version”, a two-part number only after
          “Guideline” or “Section”.
        </p>
        <p className="mt-2">
          Google Play policies, by their exact titles as Google’s pages print them:{" "}
          <RecognizedLinks ids={GOOGLE_POLICIES.map((p) => [p.id, `“${p.title}”`])} />.
        </p>
        <p className="mt-2">Open one of these to see its card without pasting a message.</p>
        <p className="mt-2">
          It does not read the rest of the message for meaning, and it does not match the wording reviewers use, because this
          site has no sourced copy of it.
        </p>
      </details>
    </section>
  );
}

/**
 * Each recognized reference as a link to its own decoded view. The anchor's
 * id is the same "decode=…" fragment, so a link from another page
 * (RejectionDecoderLink) lands on a real element.
 */
function RecognizedLinks({ ids }: { ids: [string, string][] }) {
  return (
    <>
      {ids.map(([id, label], k) => (
        <span key={id}>
          {k > 0 ? ", " : null}
          <a id={`decode=${id}`} href={`#decode=${id}`} className={linkCls} data-cta="rejection-recognized" data-cta-source={SOURCE}>
            {label}
          </a>
        </span>
      ))}
    </>
  );
}

function Card({ card, sources, page }:{ card: DecoderCard; sources: Record<string, PlannerSource>; page?: DecoderPage }) {
  const apple = card.store === "apple";
  const official = apple ? "Read it on Apple’s guidelines page" : "Read the policy on Google’s page";
  return (
    <article data-decoder-card={card.id} className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
        {apple ? "App Store Review Guidelines" : "Google Play policy"}
      </p>
      <h3 className="mt-1 text-lg font-bold tracking-tight text-[var(--fg)]">{card.heading}</h3>

      <h4 className="mt-4 text-sm font-semibold text-[var(--fg)]">The rule, in the store’s words</h4>
      {card.scope === "none" && (
        <p className="mt-2 text-sm text-[var(--muted)]">
          The decoder holds no checked quote of {apple ? `guideline ${card.base ?? card.id}` : "this policy"}.{" "}
          <a href={card.officialUrl} rel="noopener" className={linkCls} data-cta="rejection-official" data-cta-source={SOURCE}>
            {official}
          </a>
          .
        </p>
      )}
      {card.scope === "parent" && (
        <p className="mt-2 text-sm text-[var(--muted)]">
          This site has not quoted sub-item ({card.sub}) of {card.base}. Below are the parts of {card.base} it has quoted.{" "}
          <a href={card.officialUrl} rel="noopener" className={linkCls} data-cta="rejection-official" data-cta-source={SOURCE}>
            Read {card.base} on Apple’s guidelines page
          </a>
          .
        </p>
      )}
      {card.quotes.length > 0 && (
        <ul className="mt-2 space-y-3">
          {card.quotes.map((i) => {
            const s = sources[i.source];
            return (
              <li key={i.id} className="text-sm">
                <blockquote className="break-words border-l-2 border-brand-400 pl-3 text-[var(--fg)]">{i.quote}</blockquote>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {s ? (
                    <a href={s.url} rel="noopener" className={linkCls}>
                      {s.publisher}, {s.title}
                    </a>
                  ) : null}
                  , {i.section} · Checklist item:{" "}
                  <Link href={checklistHref(i)} className={linkCls} data-cta="rejection-checklist-item" data-cta-source={SOURCE}>
                    {i.title}
                  </Link>
                </p>
              </li>
            );
          })}
        </ul>
      )}
      {card.scope !== "none" && card.scope !== "parent" && (
        <p className="mt-3 text-xs text-[var(--muted)]">
          <a href={card.officialUrl} rel="noopener" className={linkCls} data-cta="rejection-official" data-cta-source={SOURCE}>
            {official}
          </a>
        </p>
      )}

      {page && (
        <>
          <h4 className="mt-4 text-sm font-semibold text-[var(--fg)]">What it usually means for a health or fitness app</h4>
          <p className="mt-2 text-sm text-[var(--muted)]">{page.answer}</p>
          <p className="mt-2 text-sm">
            <Link href={card.page} className={linkCls} data-cta="rejection-page" data-cta-source={SOURCE}>
              {page.h1}
            </Link>
          </p>
        </>
      )}
    </article>
  );
}

function Group({ g }: { g: ReplyGroup }) {
  return (
    <div className="mt-4">
      <h4 className="text-sm font-semibold text-[var(--fg)]">{g.heading}</h4>
      <ul className="mt-2 space-y-2">
        {g.quotes.map((q) => (
          <li key={q.quote} className="text-sm">
            <blockquote className="break-words border-l-2 border-[var(--border)] pl-3 text-[var(--fg)]">{q.quote}</blockquote>
            <p className="mt-1 text-xs">
              <a href={q.url} rel="noopener" className={linkCls}>
                {q.source}
              </a>
            </p>
          </li>
        ))}
      </ul>
      {g.action && (
        <p className="mt-2 text-sm">
          <a href={g.action.href} rel="noopener" className={linkCls} data-cta={g.action.cta} data-cta-source={SOURCE}>
            {g.action.label}
          </a>
        </p>
      )}
    </div>
  );
}

function SendBack({ stores }: { stores: ("apple" | "google")[] }) {
  return (
    <div className="mt-8 rounded-2xl border border-[var(--border)] p-4 sm:p-5" data-decoder-send-back>
      <h3 className="text-lg font-bold tracking-tight text-[var(--fg)]">What to send back</h3>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Only the options Apple and Google document, quoted from their own pages as read on December 4, 2026. This is a
        helper, not legal advice, and it cannot tell you whether a reply, a fix or an appeal will work.
      </p>
      {stores.includes("apple") && (
        <div className="mt-4">
          <p className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">Apple App Review</p>
          {APPLE_REPLY.map((g) => (
            <Group key={g.heading} g={g} />
          ))}
        </div>
      )}
      {stores.includes("google") && (
        <div className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">Google Play</p>
          {GOOGLE_REPLY.map((g) => (
            <Group key={g.heading} g={g} />
          ))}
        </div>
      )}
    </div>
  );
}
