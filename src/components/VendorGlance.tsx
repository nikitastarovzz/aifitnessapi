import Link from "next/link";
import type { ReactNode } from "react";
import { STATUS_LABEL } from "@/lib/opennessIndex.mjs";
import {
  STATE_LABEL,
  glanceHeading,
  glanceSummary,
  cellNote,
  cellRes,
  glanceSources,
  sourcesLine,
  summarySentence,
  type GlanceCheck,
  type GlanceMetric,
  type GlanceRate,
  type MetricState,
  type VendorGlance as Glance,
} from "@/lib/vendorGlance.mjs";

/**
 * The per-vendor "at a glance" panel on the 13 vendor integration guides the
 * coverage dataset covers (ops/VENDOR-GLANCE-2026-12-04.md). A server
 * component with no client JavaScript: the one interactive part is a native
 * <details>. Every value comes from the compiled glance
 * (src/lib/vendorGlanceData.ts `glanceFor`); this file only lays it out.
 *
 * DOM contract the VENDOR-GLANCE qa gate and scripts/vendor-glance-e2e.mjs
 * read (plan section 5):
 *   section[data-vendor-glance=<id>] with one <h2 id="vendor-glance"> "<name> at a glance"
 *   li[data-glance-metric=<metric id>][data-state=yes|no|unknown], 13, in
 *     order; its text is the label, a visually hidden ": <state>." (so it
 *     contains stateSentence), then for yes/no the note
 *     (span[data-glance-note]) and the resolution (span[data-glance-res])
 *   [data-glance-block=resolution|delivery|history|rate|access|tools|sources]
 *   a[data-glance-more-tiers] when a rate has more tiers and an href for them
 *   li[data-glance-check=<check id>][data-status]; span[data-glance-check-note]
 *     on "absent" checks; p[data-glance-key=access]
 *   a[data-glance-tool=<tool id>], accessible name "<label>: <does>"
 *   every quoted sentence is a <q> inside an <a rel="noopener"> to its source
 *   p[data-glance-sources-line] holding sourcesLine(glance) only
 *
 * Every next/link here has prefetch={false}, like the Footer: the tool
 * routes are heavy and a phone reader rarely opens one.
 *
 * Colors: text is --fg or --muted on --surface/--bg; state color is carried by
 * the icon only, and each icon also differs in shape, so a state reads
 * without color. Contrast against --surface / --bg: light #047857 5.25/5.48,
 * #be123c 6.01/6.29, --muted 4.63/4.83; dark #34d399 9.67/10.24, #fb7185
 * 6.90/7.32, --muted 7.32/7.76 (AA for text, not only the 3:1 for marks).
 */

/** Icon colors per state: emerald, rose, gray. Light value, then dark. */
const TONE: Record<MetricState | "na", string> = {
  yes: "text-[#047857] dark:text-[#34d399]",
  no: "text-[#be123c] dark:text-[#fb7185]",
  unknown: "text-[var(--muted)]",
  na: "text-[var(--muted)]",
};

/** Three state marks on one 16×16 grid, drawn like the One Heartbeat StateIcon. */
function Mark({ state, className = "" }: { state: MetricState | "na"; className?: string }) {
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  let body: ReactNode;
  switch (state) {
    case "yes":
      // Filled disc with a knocked-out check.
      body = (
        <>
          <circle cx="8" cy="8" r="6.5" fill="currentColor" />
          <path d="M5.1 8.2 7.1 10.1 10.9 6.1" fill="none" stroke="var(--surface)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
      break;
    case "no":
      // Ring with a cross.
      body = (
        <>
          <circle cx="8" cy="8" r="5.75" {...line} />
          <path d="M5.9 5.9 10.1 10.1M10.1 5.9 5.9 10.1" {...line} />
        </>
      );
      break;
    case "unknown":
      // Dashed ring with a question mark.
      body = (
        <>
          <circle cx="8" cy="8" r="5.75" {...line} strokeWidth={1.4} strokeDasharray="2.1 1.9" strokeLinecap="butt" />
          <path d="M6.5 6.6a1.55 1.55 0 1 1 2.3 1.35c-.5.28-.8.6-.8 1.1" {...line} strokeWidth={1.3} />
          <circle cx="8" cy="10.9" r="0.75" fill="currentColor" />
        </>
      );
      break;
    case "na":
      // Ring with a dash.
      body = (
        <>
          <circle cx="8" cy="8" r="5.75" {...line} strokeWidth={1.4} />
          <path d="M5.5 8h5" {...line} />
        </>
      );
      break;
  }
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
      className={`inline-block shrink-0 ${TONE[state]} ${className}`}
    >
      {body}
    </svg>
  );
}

const CHECK_MARK: Record<GlanceCheck["status"], MetricState | "na"> = {
  documented: "yes",
  absent: "no",
  "not-documented": "unknown",
  "n/a": "na",
};
const CHECK_ORDER: GlanceCheck["status"][] = ["documented", "absent", "not-documented", "n/a"];

const h3 = "text-xs font-semibold uppercase tracking-wider text-[var(--muted)]";
const tile = "rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 sm:py-2.5";
const small = "text-xs leading-snug text-[var(--muted)]";

function Fact({ id, title, children }: { id: "delivery" | "history" | "rate"; title: string; children: ReactNode }) {
  return (
    <div data-glance-block={id} className={tile}>
      <h3 className={h3}>{title}</h3>
      <div className="mt-0.5 space-y-0.5 text-sm leading-snug text-[var(--fg)] sm:mt-1 sm:space-y-1">{children}</div>
    </div>
  );
}

function RateBody({ rate }: { rate: GlanceRate }) {
  if (rate.kind === "unlimited") return <p>{rate.text}</p>;
  if (rate.kind === "not-documented") return <p>{rate.reason}</p>;
  if (rate.kind === "none") return <p>No request limit is tracked for this vendor.</p>;
  const firstTier = rate.rows[0]?.tier;
  const first = rate.rows.filter((r) => r.tier === firstTier);
  const more = rate.moreTiers;
  const tiersWord = `${more} more ${more === 1 ? "tier" : "tiers"}`;
  // The rows shown share their tier; when they share a scope too, it is said
  // once with the tier instead of under every row.
  const oneScope = first.every((r) => r.scopeLabel === first[0].scopeLabel);
  return (
    <>
      <p className={small}>
        {firstTier}
        {oneScope && <> · {first[0].scopeLabel}</>}
      </p>
      <ul className="space-y-0.5">
        {first.map((r) => (
          <li key={`${r.tier}-${r.label}`}>
            <span className="font-medium">{r.allowed}</span>
            {r.qualifier && <span className="text-xs text-[var(--muted)]"> · {r.qualifier}</span>}
            {!oneScope && <span className={`block ${small}`}>{r.scopeLabel}</span>}
          </li>
        ))}
      </ul>
      {more > 0 &&
        (rate.tiersHref ? (
          <p className={small}>
            <Link
              href={rate.tiersHref}
              prefetch={false}
              data-glance-more-tiers
              className="underline decoration-[var(--border)] underline-offset-2 hover:text-[var(--fg)]"
            >
              {tiersWord} on the rate-limit calculator
            </Link>
          </p>
        ) : (
          <p className={small}>{tiersWord} in the sources below</p>
        ))}
    </>
  );
}

function MetricCell({ m }: { m: GlanceMetric }) {
  const known = m.state !== "unknown";
  // What to print is the core's rule (cellNote, cellRes), so the qa gate holds
  // the page to the same one: a note that only repeats the label is left out.
  const note = cellNote(m);
  const res = cellRes(m);
  return (
    <li
      data-glance-metric={m.id}
      data-state={m.state}
      className="flex items-start gap-1.5 text-[13px] leading-snug sm:text-sm"
    >
      <Mark state={m.state} className="mt-px" />
      {/* Read once, in order: label, ": <state>." (hidden), note, resolution. */}
      <span className="min-w-0">
        <span className={known ? "font-medium text-[var(--fg)]" : "text-[var(--muted)]"}>{m.label}</span>
        <span className="sr-only">: {STATE_LABEL[m.state]}. </span>
        {note && (
          <span data-glance-note className={`block ${small}`}>
            {note}
            {res && (
              <span data-glance-res>
                {" · "}
                {res}
              </span>
            )}
          </span>
        )}
        {!note && res && (
          <span data-glance-res className={`block ${small}`}>
            {res}
          </span>
        )}
      </span>
    </li>
  );
}

export default function VendorGlance({ glance }: { glance: Glance }) {
  const headingId = "vendor-glance";
  const sources = glanceSources(glance);
  const sum = glanceSummary(glance);
  const basics =
    sum.accessDocumented === null || sum.accessApplicable === null
      ? null
      : sum.accessApplicable === 8
        ? `${sum.accessDocumented} of 8 documented`
        : `${sum.accessDocumented} of the ${sum.accessApplicable} that apply documented`;
  // The four statuses' own words: STATUS_LABEL, which each check's statusLabel is.
  const statusWords = STATUS_LABEL;
  const inDetails = (glance.access ?? []).filter((c) => c.status !== "absent");

  return (
    <section
      data-vendor-glance={glance.id}
      aria-labelledby={headingId}
      className="mt-6 scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 id={headingId} className="scroll-mt-24 text-lg font-bold leading-tight tracking-tight text-[var(--fg)] sm:text-xl">
          {glanceHeading(glance)}
        </h2>
        <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-xs font-medium text-[var(--fg)]">
          {glance.kindLabel}
        </span>
      </div>
      <p className="mt-1.5 text-sm leading-snug text-[var(--muted)]">{summarySentence(glance)}</p>

      <h3 className={`mt-3.5 ${h3}`}>Data</h3>
      <ul className="mt-1.5 grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
        {glance.metrics.map((m) => (
          <MetricCell key={m.id} m={m} />
        ))}
      </ul>
      <p className="mt-2 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] text-[var(--muted)] sm:text-xs" aria-hidden="true">
        {(["yes", "no", "unknown"] as const).map((s) => (
          <span key={s} className="inline-flex items-center gap-1">
            <Mark state={s} className="h-3.5 w-3.5" />
            {STATE_LABEL[s]}
          </span>
        ))}
      </p>
      {glance.resolution && glance.resolution.length > 0 && (
        <div data-glance-block="resolution" className="mt-2 text-[13px] leading-snug text-[var(--fg)] sm:text-sm">
          <p className={`${h3} text-[11px]`}>Resolution</p>
          {glance.resolution.map((r, i) => (
            <p key={i}>{r.note}</p>
          ))}
        </div>
      )}

      <div className="mt-3.5 grid gap-2 sm:grid-cols-3">
        <Fact id="delivery" title="Delivery">
          <p className="font-medium">{glance.delivery.map((d) => d.label).join(" · ")}</p>
          {glance.delivery.map((d) => (
            <p key={d.mode} className={small}>
              {d.note}
            </p>
          ))}
        </Fact>
        <Fact id="history" title="History">
          {glance.history.length ? (
            glance.history.map((h, i) => <p key={i}>{h.note}</p>)
          ) : (
            <p>No page read states how far back the API goes.</p>
          )}
        </Fact>
        <Fact id="rate" title="Rate limit">
          <RateBody rate={glance.rate} />
        </Fact>
      </div>

      <div data-glance-block="access" className="mt-3.5">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h3 className={h3}>Developer basics</h3>
          {basics && <span className="text-xs text-[var(--muted)]">{basics}</span>}
        </div>
        {glance.access ? (
          <>
            <ul className="mt-1.5 grid grid-cols-1 gap-x-3 gap-y-1 min-[340px]:grid-cols-2 sm:grid-cols-4">
              {glance.access.map((c) => (
                <li
                  key={c.id}
                  data-glance-check={c.id}
                  data-status={c.status}
                  className={`flex items-start gap-1.5 text-[13px] leading-snug text-[var(--fg)] sm:text-sm ${
                    c.status === "absent" ? "col-span-full" : ""
                  }`}
                >
                  <Mark state={CHECK_MARK[c.status]} className="mt-px" />
                  <span className="min-w-0">
                    {c.label}
                    <span className="sr-only">: {c.statusLabel}. </span>
                    {c.status === "absent" && (
                      <span data-glance-check-note className={`block ${small}`}>
                        {c.note}
                        {c.caveat && <> {c.caveat.text}</>}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <p data-glance-key="access" aria-hidden="true" className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] text-[var(--muted)] sm:text-xs">
              {CHECK_ORDER.map((st) => (
                <span key={st} className="inline-flex items-center gap-1">
                  <Mark state={CHECK_MARK[st]} className="h-3.5 w-3.5" />
                  {statusWords[st]}
                </span>
              ))}
            </p>
            {inDetails.length > 0 && (
              <details className="text-sm">
                <summary className="cursor-pointer py-3 font-medium text-[var(--fg)] hover:text-brand-700 dark:hover:text-brand-400">
                  What each one says
                </summary>
                <ul className="mb-1 space-y-1.5 border-l border-[var(--border)] pl-3 text-[13px] leading-snug text-[var(--fg)] sm:text-sm">
                  {inDetails.map((c) => (
                    <li key={c.id}>
                      <span className="font-medium">{c.label}:</span> {c.statusLabel}.{c.note && <> {c.note}</>}
                      {c.caveat && <span className={`block ${small}`}>{c.caveat.text}</span>}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </>
        ) : (
          <p className="mt-1.5 text-sm leading-snug text-[var(--fg)]">{glance.accessNote}</p>
        )}
      </div>

      {glance.tools.length > 0 && (
        <div data-glance-block="tools" className="mt-3.5">
          <h3 className={h3}>Try it with {glance.name}</h3>
          <div className="mt-1.5 grid grid-cols-1 gap-1.5 min-[340px]:grid-cols-2 sm:gap-2">
            {glance.tools.map((t) => (
              <Link
                key={t.id}
                href={t.href}
                prefetch={false}
                data-glance-tool={t.id}
                data-cta={`glance-${t.id}-${glance.id}`}
                data-cta-source="vendor-glance"
                aria-label={`${t.label}: ${t.does}`}
                title={t.name}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 transition-colors hover:border-brand-400"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium leading-snug text-[var(--fg)] sm:text-sm">{t.label}</span>
                  <span className={`hidden ${small} sm:block`}>{t.does}</span>
                </span>
                <span aria-hidden="true" className="hidden shrink-0 text-[var(--muted)] sm:inline">
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <details data-glance-block="sources" className="mt-2 text-sm">
        <summary className="cursor-pointer py-3 font-medium text-[var(--fg)] hover:text-brand-700 dark:hover:text-brand-400">
          Where each of these comes from ({sources.length} quoted sentences)
        </summary>
        <ol className="mt-1 space-y-2 border-l border-[var(--border)] pl-3">
          {sources.map((s) => (
            <li key={`${s.url}|${s.quote}`} className="leading-snug text-[var(--fg)]">
              <a
                href={s.url}
                rel="noopener"
                className="underline decoration-[var(--border)] underline-offset-2 hover:text-brand-700 dark:hover:text-brand-400"
              >
                <q lang="en">{s.quote}</q>
              </a>
              <span className={`block ${small}`}>{hostOf(s.url)}</span>
            </li>
          ))}
        </ol>
      </details>
      <p data-glance-sources-line className="mt-3 text-xs text-[var(--muted)]">
        {sourcesLine(glance)}
      </p>
    </section>
  );
}

/** "developers.strava.com" from a source URL, without a leading "www.". */
function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
