"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CopyButton from "@/components/CopyButton";
import {
  CLIENTS,
  EMPTY_STATE,
  HASH_PREFIX,
  buildConfigs,
  decodeState,
  encodeState,
  facetCounts,
  filterServers,
  publisherKey,
  runOptionKey,
  runOptions,
  runsKeys,
  statusKey,
  unpackServers,
  type ClientId,
  type PackedServers,
  type Facet,
  type FinderServer,
  type FinderState,
} from "@/lib/mcpServerFinder";

/**
 * The finder above the server tables on /health-mcp-servers. Filters live in
 * the address hash (#finder?source=garmin&runs=npm), so a filtered view can be
 * shared; nothing typed here leaves the browser. Each result links to its row
 * in the server-rendered tables (#server-<slug>), which stay the page's
 * content without JavaScript. Configs are built on demand from the server's
 * registry record (src/lib/mcpServerFinder.ts).
 */

const LINK = "text-brand-600 underline decoration-brand-600/30 underline-offset-2 hover:decoration-brand-600 dark:text-brand-400";
const CHIP =
  "inline-flex min-h-[32px] items-center rounded-full border px-3 py-1 text-sm transition-colors disabled:cursor-default disabled:opacity-40";
const CHIP_ON = "border-brand-500 bg-brand-500/10 text-[var(--fg)]";
const CHIP_OFF = "border-[var(--border)] text-[var(--muted)] hover:border-brand-400 hover:text-[var(--fg)]";
const FIRST = 25;

const RUNS_LABEL: Record<string, string> = {
  npm: "npm package (npx)",
  pypi: "PyPI package (uvx)",
  oci: "Docker / OCI image",
  "other-package": "Other package (MCPB bundle…)",
  "remote-streamable-http": "Remote URL, Streamable HTTP",
  "remote-sse": "Remote URL, SSE",
  none: "No package or URL listed",
};
const RUNS_ORDER = Object.keys(RUNS_LABEL);
const PUBLISHER_LABEL: Record<string, string> = {
  official: "Official (vendor’s own namespace)",
  unofficial: "Unofficial (community, third party)",
};
const STATUS_LABEL: Record<string, string> = {
  active: "Active",
  deprecated: "Deprecated",
  deleted: "Deleted",
  "not-stated": "No status stated",
};

type Option = { value: string; label: string };

function FacetRow({
  title,
  facet,
  options,
  state,
  counts,
  set,
}: {
  title: string;
  facet: Facet;
  options: Option[];
  state: FinderState;
  counts: Map<string, number>;
  set: (patch: Partial<FinderState>) => void;
}) {
  const current = state[facet];
  const all = [...counts.values()];
  return (
    <fieldset className="mt-4">
      <legend className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{title}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={current === null}
          onClick={() => set({ [facet]: null })}
          className={`${CHIP} ${current === null ? CHIP_ON : CHIP_OFF}`}
        >
          All
        </button>
        {options.map((o) => {
          const n = counts.get(o.value) ?? 0;
          const on = current === o.value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              disabled={n === 0 && !on}
              onClick={() => set({ [facet]: on ? null : o.value })}
              className={`${CHIP} ${on ? CHIP_ON : CHIP_OFF}`}
            >
              {o.label} <span className="ml-1 tabular-nums text-xs opacity-80">{n}</span>
            </button>
          );
        })}
      </div>
      {all.length === 0 && <p className="mt-1 text-xs text-[var(--muted)]">No server matches the other filters.</p>}
    </fieldset>
  );
}

/** `prefer`: the "How it runs" filter, so the panel opens on the matching package or remote. */
function ConfigPanel({ s, prefer }: { s: FinderServer; prefer: string | null }) {
  const options = runOptions(s);
  const [optIndex, setOptIndex] = useState(() => Math.max(0, options.findIndex((o) => runOptionKey(s, o) === prefer)));
  const [client, setClient] = useState<ClientId>("claude");
  const result = buildConfigs(s, options[optIndex]);
  const homepage = s.repositoryUrl ?? s.websiteUrl;
  return (
    <div className="mt-3 space-y-3 text-sm">
      {options.length > 1 && (
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">The record lists {options.length} ways to run it</span>
          <select
            value={optIndex}
            onChange={(e) => setOptIndex(Number(e.target.value))}
            className="mt-1 block w-full max-w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm text-[var(--fg)]"
          >
            {options.map((o, i) => (
              <option key={`${o.kind}-${o.index}`} value={i}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      )}
      {!result.ok ? (
        <p className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-[var(--fg)]">
          {result.reason}
          {homepage ? (
            <>
              {" "}
              <a href={homepage} rel="nofollow" className={LINK}>
                Read its {s.repositoryUrl ? "repository" : "website"}
              </a>
              .
            </>
          ) : null}
        </p>
      ) : (
        <>
          {result.command && (
            <div data-copy-scope>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                  {result.localUrl ? "Start it" : "The command it implies"}
                </p>
                <span data-cta="mcp-finder-copy-command" data-cta-source="health-mcp-finder">
                  <CopyButton label="Copy" />
                </span>
              </div>
              <pre className="mt-1 overflow-x-auto whitespace-pre rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-[12px] text-[var(--fg)]">
                <code>{result.command}</code>
              </pre>
              {result.localUrl && (
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Then it listens at <code className="break-all font-mono">{result.localUrl}</code>.
                </p>
              )}
            </div>
          )}
          <div role="tablist" aria-label="Client" className="flex flex-wrap gap-2">
            {CLIENTS.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={client === c.id}
                onClick={() => setClient(c.id)}
                className={`${CHIP} ${client === c.id ? CHIP_ON : CHIP_OFF}`}
              >
                {c.label}
              </button>
            ))}
          </div>
          {result.configs
            .filter((c) => c.client === client)
            .map((c) => (
              <div key={c.client} role="tabpanel">
                {c.json ? (
                  <div data-copy-scope>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="min-w-0 text-xs text-[var(--muted)]">
                        Merge into <code className="break-all font-mono">{c.file}</code>
                      </p>
                      <span data-cta={`mcp-finder-copy-${c.client}`} data-cta-source="health-mcp-finder">
                        <CopyButton label="Copy config" />
                      </span>
                    </div>
                    <pre className="mt-1 max-h-80 overflow-auto whitespace-pre rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-[12px] text-[var(--fg)]">
                      <code>{c.json}</code>
                    </pre>
                  </div>
                ) : null}
                {c.note && <p className="mt-1 text-[var(--muted)]">{c.note}</p>}
              </div>
            ))}
          {result.notes.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-xs text-[var(--muted)]">
              {result.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
          <p className="text-xs text-[var(--muted)]">
            Built only from this server’s registry record; the server’s own{" "}
            {homepage ? (
              <a href={homepage} rel="nofollow" className={LINK}>
                {s.repositoryUrl ? "repository" : "website"}
              </a>
            ) : (
              "documentation"
            )}{" "}
            is the authority on how to run it.
          </p>
        </>
      )}
    </div>
  );
}

function Result({ s, sourceLabel, prefer }: { s: FinderServer; sourceLabel: (k: string) => string; prefer: string | null }) {
  const [open, setOpen] = useState(false);
  const name = s.title ?? s.name.split("/")[1] ?? s.name;
  return (
    <li className="border-b border-[var(--border)] py-3">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <a href={`#server-${s.slug}`} className="font-semibold text-[var(--fg)] hover:text-brand-600">
          {name}
        </a>
        <code className="break-all font-mono text-[11px] text-[var(--muted)]">{s.name}</code>
      </div>
      <p className="mt-1 text-xs text-[var(--muted)]">
        {publisherKey(s) === "official" ? "Official" : "Unofficial"} ·{" "}
        {runsKeys(s)
          .map((k) => RUNS_LABEL[k] ?? k)
          .join(", ")}{" "}
        · {s.sources.filter((k) => k !== "general").map(sourceLabel).join(", ") || "general terms only"}
        {s.status && s.status !== "active" ? ` · registry status: ${s.status}` : ""}
      </p>
      <details className="mt-1" onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
        <summary className="flex min-h-[32px] cursor-pointer items-center text-sm text-brand-600 hover:text-brand-500 dark:text-brand-400">
          Add to your client
        </summary>
        {open && <ConfigPanel s={s} prefer={prefer} />}
      </details>
    </li>
  );
}

export default function McpServerFinder({
  servers: packed,
  sources,
}: {
  /** packServers(projectServers(…)) from the page. */
  servers: PackedServers;
  /** Source keys and labels in the page's group order. */
  sources: { key: string; label: string }[];
}) {
  const servers = useMemo(() => unpackServers(packed), [packed]);
  const [state, setState] = useState<FinderState>({ ...EMPTY_STATE });
  const [showAll, setShowAll] = useState(false);
  const touched = useRef(false);

  useEffect(() => {
    const load = () => {
      const h = window.location.hash;
      if (!h.startsWith(`#${HASH_PREFIX}?`)) return;
      setState(decodeState(h, servers));
    };
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, [servers]);

  useEffect(() => {
    if (!touched.current) return;
    const enc = encodeState(state);
    const next = enc ? `#${enc}` : `#${HASH_PREFIX}`;
    if (window.location.hash !== next) window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${next}`);
  }, [state]);

  const set = (patch: Partial<FinderState>) => {
    touched.current = true;
    setShowAll(false);
    setState((s) => ({ ...s, ...patch }));
  };

  const results = useMemo(() => filterServers(servers, state), [servers, state]);
  const counts = useMemo(() => facetCounts(servers, state), [servers, state]);
  const label = useMemo(() => new Map(sources.map((g) => [g.key, g.label])), [sources]);
  const sourceLabel = (k: string) => label.get(k) ?? k;
  const shown = showAll ? results : results.slice(0, FIRST);
  const active = state.q.trim() !== "" || state.source || state.publisher || state.runs || state.status;
  const statusValues = [...new Set(servers.map(statusKey))].sort((a, b) => (a === "active" ? -1 : b === "active" ? 1 : a.localeCompare(b)));
  const runsValues = RUNS_ORDER.filter((k) => servers.some((s) => runsKeys(s).includes(k)));

  return (
    <div className="mt-4 rounded-2xl border border-[var(--border)] p-4 sm:p-5">
      <label className="block">
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Search names and descriptions</span>
        <input
          type="search"
          value={state.q}
          onChange={(e) => set({ q: e.target.value })}
          placeholder="e.g. sleep, coros, export"
          className="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-base text-[var(--fg)]"
        />
      </label>
      <FacetRow
        title="Data source"
        facet="source"
        options={sources.filter((g) => g.key !== "several").map((g) => ({ value: g.key, label: g.label }))}
        state={state}
        counts={counts.source}
        set={set}
      />
      <FacetRow
        title="Publisher"
        facet="publisher"
        options={["official", "unofficial"].map((v) => ({ value: v, label: PUBLISHER_LABEL[v] }))}
        state={state}
        counts={counts.publisher}
        set={set}
      />
      <FacetRow
        title="How it runs"
        facet="runs"
        options={runsValues.map((v) => ({ value: v, label: RUNS_LABEL[v] }))}
        state={state}
        counts={counts.runs}
        set={set}
      />
      <FacetRow
        title="Registry status"
        facet="status"
        options={statusValues.map((v) => ({ value: v, label: STATUS_LABEL[v] ?? v }))}
        state={state}
        counts={counts.status}
        set={set}
      />

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border)] pt-4">
        <p aria-live="polite" className="font-semibold text-[var(--fg)]">
          {results.length === servers.length
            ? `All ${servers.length} servers`
            : `${results.length} of ${servers.length} server${servers.length === 1 ? "" : "s"} match`}
        </p>
        {active && (
          <button type="button" onClick={() => set({ ...EMPTY_STATE })} className="min-h-[32px] text-sm text-brand-600 hover:text-brand-500 dark:text-brand-400">
            Clear filters
          </button>
        )}
      </div>
      {results.length === 0 ? (
        <p className="mt-3 text-sm text-[var(--muted)]">No server in the registry read matches these filters.</p>
      ) : (
        <ol className="mt-2">
          {shown.map((s) => (
            <Result key={s.slug} s={s} sourceLabel={sourceLabel} prefer={state.runs} />
          ))}
        </ol>
      )}
      {!showAll && results.length > FIRST && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-3 min-h-[40px] rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--fg)] hover:border-brand-400"
        >
          Show all {results.length}
        </button>
      )}
    </div>
  );
}
