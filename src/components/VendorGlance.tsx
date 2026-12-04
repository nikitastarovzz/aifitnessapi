import Link from "next/link";
import type { ReactNode } from "react";
import {
  STATE_LABEL,
  glanceHeading,
  glanceSummary,
  glanceSources,
  stateSentence,
  summarySentence,
  type GlanceCheck,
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
 *   section[data-vendor-glance=<id>] with one <h2> "<name> at a glance"
 *   li[data-glance-metric=<metric id>][data-state=yes|no|unknown], 13, in order
 *   [data-glance-block=delivery|history|rate|access|tools|sources]
 *   li[data-glance-check=<check id>][data-status]
 *   a[data-glance-tool=<tool id>]
 *   every quoted sentence is a <q> inside an <a rel="noopener"> to its source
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

const h3 = "text-xs font-semibold uppercase tracking-wider text-[var(--muted)]";
const tile = "rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 sm:py-2.5";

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
  const tiers = [...new Set(rate.rows.map((r) => r.tier))];
  const first = rate.rows.filter((r) => r.tier === tiers[0]);
  const more = tiers.length - 1;
  // The rows shown share their tier; when they share a scope too, it is said
  // once with the tier instead of under every row.
  const oneScope = first.every((r) => r.scope === first[0].scope);
  return (
    <>
      <p className="text-xs text-[var(--muted)]">
        {tiers[0]}
        {oneScope && <> · {first[0].scope}</>}
      </p>
      <ul className="space-y-0.5">
        {first.map((r) => (
          <li key={`${r.tier}-${r.label}`}>
            <span className="font-medium">{r.allowed}</span>
            {r.qualifier && <span className="text-xs text-[var(--muted)]"> · {r.qualifier}</span>}
            {!oneScope && <span className="block text-xs text-[var(--muted)]">{r.scope}</span>}
          </li>
        ))}
      </ul>
      {more > 0 && (
        <p className="text-xs text-[var(--muted)]">
          {more} more {more === 1 ? "tier" : "tiers"} in the sources below
        </p>
      )}
      {rate.scopeNote && <p className="text-xs text-[var(--muted)]">{rate.scopeNote.text}</p>}
    </>
  );
}

export default function VendorGlance({ glance }: { glance: Glance }) {
  const headingId = "glance";
  const sources = glanceSources(glance);
  const openness = glance.tools.find((t) => t.id === "openness");
  const sum = glanceSummary(glance);
  // Thin vendors (three or fewer documented metrics, glanceSummary(glance).documented <= 3):
  // each documented cell also shows its note, so the one or two things the
  // pages do document read as what they are ("Activities (with athletes,
  // routes and gear)"). Fuller vendors show the resolution only.
  const thin = sum.documented <= 3;
  const basics =
    sum.accessDocumented === null || sum.accessApplicable === null
      ? null
      : sum.accessApplicable === 8
        ? `${sum.accessDocumented} of 8 documented`
        : `${sum.accessDocumented} of the ${sum.accessApplicable} that apply documented`;
  const checked = [
    `coverage ${glance.checked.coverage}`,
    glance.checked.rate ? `limits ${glance.checked.rate}` : null,
    glance.checked.openness ? `basics ${glance.checked.openness}` : null,
  ].filter(Boolean);

  return (
    <section
      data-vendor-glance={glance.id}
      aria-labelledby={headingId}
      className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 id={headingId} className="text-lg font-bold leading-tight tracking-tight text-[var(--fg)] sm:text-xl">
          {glanceHeading(glance)}
        </h2>
        <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-xs font-medium text-[var(--fg)]">
          {glance.kindLabel}
        </span>
      </div>
      <p className="mt-1.5 text-sm leading-snug text-[var(--muted)]">{summarySentence(glance)}</p>

      <h3 className={`mt-3.5 ${h3}`}>Data</h3>
      <ul className="mt-1.5 grid grid-cols-1 gap-x-3 gap-y-1 min-[340px]:grid-cols-2 sm:grid-cols-3">
        {glance.metrics.map((m) => (
          <li
            key={m.id}
            data-glance-metric={m.id}
            data-state={m.state}
            className="flex items-start gap-1.5 text-[13px] leading-snug text-[var(--fg)] sm:text-sm"
          >
            <Mark state={m.state} className="mt-px" />
            <span className="min-w-0">
              <span className={m.state === "yes" ? "" : "text-[var(--muted)]"}>{m.label}</span>
              {m.state === "yes" && thin && m.note && <span className="block text-xs text-[var(--muted)]">{m.note}</span>}
              {m.state === "yes" && m.res && <span className="block text-xs text-[var(--muted)]">{m.res}</span>}
              <span className="sr-only"> {stateSentence(m)}</span>
            </span>
          </li>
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

      <div className="mt-3.5 grid gap-2 sm:grid-cols-3">
        <Fact id="delivery" title="Delivery">
          <p className="font-medium">{glance.delivery.map((d) => d.label).join(" · ")}</p>
          {glance.delivery.map((d) => (
            <p key={d.mode} className="text-xs text-[var(--muted)]">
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
          {glance.resolution?.map((r, i) => (
            <p key={`res-${i}`} className="text-xs text-[var(--muted)]">
              {r.note}
            </p>
          ))}
        </Fact>
        <Fact id="rate" title="Rate limit">
          <RateBody rate={glance.rate} />
        </Fact>
      </div>

      <div data-glance-block="access" className="mt-3.5">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h3 className={h3}>
            {openness ? (
              <Link href={openness.href} className="underline decoration-[var(--border)] underline-offset-2 hover:text-[var(--fg)]">
                Developer basics
              </Link>
            ) : (
              "Developer basics"
            )}
          </h3>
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
                  className="flex items-start gap-1.5 text-[13px] leading-snug text-[var(--fg)] sm:text-sm"
                >
                  <Mark state={CHECK_MARK[c.status]} className="mt-px" />
                  <span className="min-w-0">
                    {c.label}
                    <span className="sr-only">: {c.statusLabel}.</span>
                  </span>
                </li>
              ))}
            </ul>
            <details className="text-sm">
              <summary className="cursor-pointer py-3 font-medium text-[var(--fg)] hover:text-brand-700 dark:hover:text-brand-400">
                What each one says
              </summary>
              <ul className="mb-1 space-y-1.5 border-l border-[var(--border)] pl-3 text-[13px] leading-snug text-[var(--fg)] sm:text-sm">
                {glance.access.map((c) => (
                  <li key={c.id}>
                    <span className="font-medium">{c.label}:</span> {c.statusLabel}.{c.note && <> {c.note}</>}
                    {c.caveat && <span className="block text-xs text-[var(--muted)]">{c.caveat.text}</span>}
                  </li>
                ))}
              </ul>
            </details>
          </>
        ) : (
          <p className="mt-1.5 text-sm leading-snug text-[var(--fg)]">{glance.accessNote ?? "Not scored in the openness index."}</p>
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
                data-glance-tool={t.id}
                data-cta={`glance-${t.id}-${glance.id}`}
                data-cta-source="vendor-glance"
                aria-label={`${t.name}: ${t.does}`}
                title={t.name}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 transition-colors hover:border-brand-400"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium leading-snug text-[var(--fg)] sm:text-sm">{t.label}</span>
                  <span className="hidden text-xs leading-snug text-[var(--muted)] sm:block">{t.does}</span>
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
            <li key={`${s.url}|${s.quote}`} className="leading-snug">
              <a href={s.url} rel="noopener" className="text-[var(--fg)] underline decoration-[var(--border)] underline-offset-2 hover:decoration-brand-500">
                <q lang="en">{s.quote}</q>
              </a>
              {s.ev && <span className="block text-xs text-[var(--muted)]">{s.ev}</span>}
            </li>
          ))}
        </ol>
      </details>
      <p className="mt-1 text-xs text-[var(--muted)]">Sources read: {checked.join(", ")}</p>
    </section>
  );
}
