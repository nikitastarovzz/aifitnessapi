/**
 * The per-vendor "at a glance" panel on the 13 integration guides that the
 * coverage dataset covers (ops/VENDOR-GLANCE-2026-12-04.md).
 *
 * Pure ESM with no imports: every dataset and every helper it uses is passed
 * in by the caller, so src/lib/vendorGlanceData.ts (the build, with `@/`
 * aliases) and scripts/vendor-glance.test.mjs (plain node, relative imports)
 * run the same derivation on the same modules.
 *
 * It adds no fact. Every sentence a glance holds is a field of an existing
 * dataset or a count of such fields:
 *   - metrics, delivery, history, resolution: src/lib/vendorCoverage.mjs
 *   - rate: src/lib/rateLimitCalc.mjs (RATE_LIMIT_VENDORS, NOT_DOCUMENTED)
 *   - access: the derived openness index (src/lib/opennessIndex.mjs via
 *     src/lib/openness.ts `opennessVendors()`)
 *   - tools: a link only where the tool's own dataset holds the vendor id
 *     (the payload library only with at least one documented payload, the
 *     rate-limit calculator only for a vendor with tiers)
 *
 * A short compile fails the build: `compileVendorGlances` throws, listing
 * every problem, when the vendor count is not 13, a guide is not under
 * /integrate/, two vendors share a path, a yes/no cell, delivery, history,
 * resolution or rate row lacks a quote or an https URL, a tool link's vendor
 * is not in that tool's dataset, or a tool name is missing from the registry.
 */

/** The guides the panel is built for: the coverage dataset's 13 vendors. */
export const GLANCE_VENDOR_COUNT = 13;

/** How each of the three metric states reads. */
export const STATE_LABEL = {
  yes: "documented",
  no: "the docs say no",
  unknown: "not found in the pages read",
};

/**
 * What each tool does once opened on a vendor: one plain clause per tool,
 * written once here so the panel and any other surface read the same. Each
 * stays within its tool's blurb in src/lib/toolRegistry.ts.
 */
export const TOOL_DOES = {
  // Dexcom and Suunto list no scopes, so the clause names endpoints only.
  oauth: "build the authorize URL and token request from this vendor's documented endpoints; nothing is sent",
  "webhook-verifier": "run this vendor's documented webhook check on a request you paste, in your browser",
  scaffold: "generate a project skeleton with this vendor's OAuth routes, a token store and webhook checks",
  "webhook-payloads": "read this vendor's documented webhook payloads, quoted",
  coverage: "see this vendor's row of the metric coverage matrix with every source",
  "rate-limits": "see this vendor's documented request limits and work out what a sync pattern uses",
  openness: "see which of eight developer basics this vendor's pages document, quoted where they do",
};

/**
 * A short label per tool for the panel's buttons. The registry name stays on
 * the link as `name` (it is what the tool is called everywhere else and what
 * assistive tech is given); on a phone seven full names cost half a screen.
 */
export const TOOL_LABEL = {
  oauth: "OAuth playground",
  "webhook-verifier": "Webhook verifier",
  scaffold: "Starter scaffold",
  "webhook-payloads": "Documented webhook payloads",
  coverage: "Coverage matrix",
  "rate-limits": "Rate-limit calculator",
  openness: "Openness index",
};

/** Tool ids in the order the panel lists them. */
export const TOOL_IDS = ["oauth", "webhook-verifier", "scaffold", "webhook-payloads", "coverage", "rate-limits", "openness"];

/** The page each tool lives on. */
export const TOOL_PATHS = {
  oauth: "/tools/oauth-playground",
  "webhook-verifier": "/tools/webhook-verifier",
  scaffold: "/tools/starter-scaffold",
  "webhook-payloads": "/webhooks",
  coverage: "/tools/api-coverage-matrix",
  "rate-limits": "/tools/rate-limit-calculator",
  openness: "/openness-index",
};

/**
 * What a limit applies to when its dataset label names it before the window
 * ("non-upload, per 15 minutes" → "non-upload"), else null. Without it two
 * rows of one tier read as contradicting each other (Strava: 100 and 200
 * requests per 15 minutes).
 */
export const rowQualifier = (label) => /^([a-z][a-z-]*), per /.exec(String(label ?? ""))?.[1] ?? null;

/**
 * The anchor /tools/rate-limit-calculator gives a vendor's "Every documented
 * limit" article: `limits-<id>`, rendered only for vendors with tiers. A
 * vendor without tiers (Concept2, not rate limited) gets no calculator link.
 */
export const rateLimitAnchor = (id) => `limits-${id}`;

/**
 * The words a limit's scope is printed with on the calculator
 * (src/lib/coverageView.ts SCOPE_TEXT). They describe what the calculator
 * does with the limit, so the panel keeps them only as `scope` for parity
 * and prints `scopeLabel` (PANEL_SCOPE) instead.
 */
export const SCOPE_TEXT = { app: "whole app", user: "per user", unstated: "not stated (applied to whole app)" };

/** How the panel names a limit's scope: what the vendor's pages say, nothing the calculator assumes. */
export const PANEL_SCOPE = { app: "per app", user: "per user", unstated: "the pages read do not say whether per app or per user" };

/** What the panel says for a vendor outside the openness index. */
export const ACCESS_NOT_SCORED = "Not scored in the openness index.";

/**
 * "5,000 requests per 5 minutes", as src/lib/coverageView.ts `limitRows`
 * prints a limit. `windowLabel` is rateLimitCalc.mjs's.
 */
export function limitAllowed(limit, windowLabel) {
  return `${limit.max.toLocaleString("en-US")}${limit.perUser ? ` + ${limit.perUser} × users` : ""} ${limit.unit === "days" ? "requested days" : "requests"} per ${windowLabel(limit.window)}`;
}

/** "Oura at a glance". */
export function glanceHeading(glance) {
  return `${glance.name} at a glance`;
}

/** "Sleep: documented.", "Sleep: the docs say no.", "Glucose: not found in the pages read." */
export function stateSentence(metric) {
  return `${metric.label}: ${STATE_LABEL[metric.state]}.`;
}

const plain = (t) => String(t ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "");

/**
 * The note a yes/no cell prints under its label, or null when the dataset's
 * note only repeats the label ("Heart rate" under "Heart rate", "Blood oxygen"
 * under "Blood oxygen (SpO2)"). A note that adds anything is always printed:
 * it is what keeps a tick from saying more than its row does.
 */
export function cellNote(metric) {
  if (metric.state === "unknown" || !metric.note) return null;
  const note = plain(metric.note);
  return note && !plain(metric.label).includes(note) ? metric.note : null;
}

/** The resolution a yes cell prints: present, and not already said by the note it prints. */
export function cellRes(metric) {
  if (metric.state === "unknown" || !metric.res) return null;
  const note = cellNote(metric);
  return note && note.toLowerCase().includes(metric.res.toLowerCase()) ? null : metric.res;
}

/** The header counts. Counts of what the pages read document, not a score. */
export function glanceSummary(glance) {
  const count = (s) => glance.metrics.filter((m) => m.state === s).length;
  const access = glance.access;
  return {
    documented: count("yes"),
    saysNo: count("no"),
    unknown: count("unknown"),
    total: glance.metrics.length,
    pushes: glance.pushes,
    accessDocumented: access ? access.filter((c) => c.status === "documented").length : null,
    accessApplicable: access ? access.filter((c) => c.status !== "n/a").length : null,
  };
}

const orList = (xs) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} or ${xs.at(-1)}`);

const andList = (xs) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/**
 * The delivery methods the vendor documents, e.g. "the documented delivery
 * methods are webhook and pull". It names the methods, not how each metric
 * arrives: several vendors push only some data (WHOOP, Suunto, Wahoo) or
 * push on one product and not another (COROS, Garmin).
 */
function deliveryClause(modes) {
  const named = [...["webhook", "push", "pull"].filter((m) => modes.includes(m)), ...(modes.includes("on-device") ? ["reading on the device"] : [])];
  if (!named.length) return "no delivery method is documented in the pages read";
  return `the documented delivery ${named.length === 1 ? "method is" : "methods are"} ${andList(named)}`;
}

/**
 * One plain sentence from the summary counts, e.g. "In the pages this site
 * read, 7 of 13 tracked metrics are documented, the documented delivery
 * methods are webhook and pull, and 6 of 8 developer basics are documented."
 */
export function summarySentence(glance) {
  const s = glanceSummary(glance);
  // "In the pages this site read": a low count is what the sources say, not all the API has.
  const metrics = `In the pages this site read, ${s.documented} of ${s.total} tracked metrics ${s.documented === 1 ? "is" : "are"} documented`;
  const delivery = deliveryClause(glance.delivery.map((d) => d.mode));
  if (s.accessDocumented === null || s.accessApplicable === null) return `${metrics} and ${delivery}.`;
  const basics =
    s.accessApplicable === 8
      ? `${s.accessDocumented} of 8 developer basics ${s.accessDocumented === 1 ? "is" : "are"} documented`
      : `${s.accessDocumented} of the ${s.accessApplicable} developer basics that apply ${s.accessDocumented === 1 ? "is" : "are"} documented`;
  return `${metrics}, ${delivery}, and ${basics}.`;
}

/**
 * The read dates as one line, e.g. "Sources read: coverage 2026-10-17,
 * limits 2026-10-17. Developer basics compiled 2026-11-06." Parts that are
 * null are left out. The openness date is the day the index was compiled,
 * not a read date, so it is said as such.
 */
export function sourcesLine(glance) {
  const c = glance.checked;
  const read = [`coverage ${c.coverage}`, ...(c.rate ? [`limits ${c.rate}`] : [])];
  return `Sources read: ${read.join(", ")}.${c.opennessCompiled ? ` Developer basics compiled ${c.opennessCompiled}.` : ""}`;
}

// parseVendorParam lives in ./vendorParam.mjs so the three client tools that read
// `?vendor=` import a dozen lines, not this module.
export { parseVendorParam } from "./vendorParam.mjs";

/** Every quoted sentence a glance shows, once each, in panel order (for the Sources block). */
export function glanceSources(glance) {
  const out = [];
  const seen = new Set();
  const add = (src) => {
    if (!src) return;
    const key = `${src.url}\u0000${src.quote}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ quote: src.quote, url: src.url, ev: src.ev ?? null });
  };
  for (const m of glance.metrics) add(m.src);
  for (const d of glance.delivery) add(d.src);
  for (const h of glance.history) add(h.src);
  for (const r of glance.resolution ?? []) add(r.src);
  const rate = glance.rate;
  if (rate.kind === "limits") {
    for (const r of rate.rows) add(r.src);
  } else if (rate.kind === "unlimited") add(rate.src);
  else if (rate.kind === "not-documented") add(rate.src);
  for (const c of glance.access ?? []) {
    add(c.src);
    if (c.caveat) add(c.caveat.src);
  }
  return out;
}

const httpsUrl = (u) => typeof u === "string" && /^https:\/\/[^\s]+$/.test(u);
const quoted = (src) => !!src && typeof src.quote === "string" && src.quote.trim() !== "" && httpsUrl(src.url);
const pickSrc = (src) => ({ quote: src.quote, url: src.url, ev: src.ev ?? null });

/**
 * One glance per vendor guide path. See src/lib/vendorGlance.d.mts for the
 * input and output shapes.
 */
export function compileVendorGlances(inputs) {
  const { coverage, rate, openness, tools } = inputs;
  const problems = [];
  const fail = (m) => problems.push(m);

  const vendors = coverage.vendors;
  if (vendors.length !== GLANCE_VENDOR_COUNT) fail(`expected ${GLANCE_VENDOR_COUNT} coverage vendors, got ${vendors.length}`);
  if (coverage.metrics.length !== 13) fail(`expected 13 coverage metrics, got ${coverage.metrics.length}`);

  const paths = new Set();
  const ids = new Set();
  for (const v of vendors) {
    if (typeof v.guide !== "string" || !v.guide.startsWith("/integrate/")) fail(`${v.id}: guide ${v.guide} is not under /integrate/`);
    if (paths.has(v.guide)) fail(`${v.id}: path ${v.guide} is shared by two vendors`);
    if (ids.has(v.id)) fail(`${v.id}: id is used by two vendors`);
    paths.add(v.guide);
    ids.add(v.id);
  }

  // A tool dataset entry that names one of these guides must use the same id;
  // otherwise a vendor would silently lose its link.
  const datasets = {
    oauth: tools.oauth,
    "webhook-verifier": tools.verifier,
    scaffold: tools.scaffold,
    "webhook-payloads": tools.webhookPayloads,
    "rate-limits": rate.vendors,
    openness: openness.vendors,
    "rate-not-documented": rate.notDocumented,
  };
  for (const [name, list] of Object.entries(datasets))
    for (const e of list) {
      const same = vendors.find((v) => e.guide && v.guide === e.guide);
      if (same && same.id !== e.id) fail(`${name}: ${e.id} names ${e.guide}, which the coverage dataset calls ${same.id}`);
      const byId = vendors.find((v) => v.id === e.id);
      if (byId && e.guide && byId.guide !== e.guide) fail(`${name}: ${e.id} points at ${e.guide}, the coverage dataset at ${byId.guide}`);
    }

  for (const id of TOOL_IDS) if (!tools.names[TOOL_PATHS[id]]) fail(`tool ${id}: no name for ${TOOL_PATHS[id]} in the registry map`);

  const toolIds = {
    oauth: new Set(tools.oauth.map((e) => e.id)),
    "webhook-verifier": new Set(tools.verifier.map((e) => e.id)),
    scaffold: new Set(tools.scaffold.map((e) => e.id)),
    // Only vendors with at least one documented payload (Suunto has none).
    "webhook-payloads": new Set(tools.webhookPayloads.filter((e) => e.payloads.length > 0).map((e) => e.id)),
    coverage: new Set(vendors.map((v) => v.id)),
    // Only vendors with tiers: the calculator computes nothing for the others.
    "rate-limits": new Set(rate.vendors.filter((e) => e.tiers.length > 0).map((e) => e.id)),
    openness: new Set(openness.vendors.map((e) => e.id)),
  };

  const metrics = coverage.metrics.map((m) => ({ id: m.id, label: m.label }));
  const checks = openness.checks.map((c) => ({ id: c.id, label: c.label, question: c.question }));
  const glances = {};

  for (const v of vendors) {
    const at = (what) => `${v.id}: ${what}`;

    const glanceMetrics = coverage.metrics.map((m) => {
      const { state, cell } = coverage.cellState(v, m.id);
      if (state === "unknown") return { id: m.id, label: m.label, state, note: null, res: null, src: null };
      if (!cell || !quoted(cell.src)) fail(at(`${m.id} is "${state}" without a quote and an https url`));
      return { id: m.id, label: m.label, state, note: cell?.note ?? null, res: cell?.res ?? null, src: cell ? pickSrc(cell.src) : null };
    });

    const delivery = v.delivery.map((d, i) => {
      if (!quoted(d.src)) fail(at(`delivery ${i} (${d.mode}) lacks a quote or an https url`));
      const label = coverage.deliveryLabels[d.mode];
      if (!label) fail(at(`delivery mode ${d.mode} has no label`));
      return { mode: d.mode, label, note: d.note, src: pickSrc(d.src) };
    });

    const history = v.history.map((h, i) => {
      if (!quoted(h.src)) fail(at(`history ${i} lacks a quote or an https url`));
      return { note: h.note, src: pickSrc(h.src) };
    });

    const resolution = v.resolution?.map((r, i) => {
      if (!quoted(r.src)) fail(at(`resolution ${i} lacks a quote or an https url`));
      return { note: r.note, src: pickSrc(r.src) };
    });

    // Rate limits.
    const rl = rate.vendors.find((x) => x.id === v.id);
    const nd = rate.notDocumented.find((x) => x.id === v.id);
    let glanceRate;
    if (rl && nd) fail(at("is both rate-limited and not documented"));
    if (rl && rl.tiers.length) {
      if (rl.unlimited) fail(at("has tiers and an unlimited statement"));
      const rows = rl.tiers.flatMap((t) =>
        t.limits.map((l) => {
          if (!quoted(l.src)) fail(at(`rate limit ${t.label} ${l.label} lacks a quote or an https url`));
          if (!SCOPE_TEXT[l.scope] || !PANEL_SCOPE[l.scope]) fail(at(`rate limit ${t.label} ${l.label} has scope ${l.scope}`));
          return {
            tier: t.label,
            label: l.label,
            qualifier: rowQualifier(l.label),
            allowed: limitAllowed(l, rate.windowLabel),
            scope: SCOPE_TEXT[l.scope],
            scopeLabel: PANEL_SCOPE[l.scope],
            src: pickSrc(l.src),
          };
        }),
      );
      if (!rows.length) fail(at("has rate tiers but no limits"));
      // The calculator's scopeNote describes what the calculator assumes, so it is not passed on.
      // tiersHref is filled in once the rate-limits tool link is built below.
      glanceRate = { kind: "limits", rows, moreTiers: rl.tiers.length - 1, tiersHref: null };
    } else if (rl && rl.unlimited) {
      if (!quoted(rl.unlimited.src)) fail(at("unlimited statement lacks a quote or an https url"));
      glanceRate = { kind: "unlimited", text: rl.unlimited.text, src: pickSrc(rl.unlimited.src) };
    } else if (rl) {
      fail(at("is in RATE_LIMIT_VENDORS with no limits and no unlimited statement"));
      glanceRate = { kind: "none" };
    } else if (nd) {
      // NOT_DOCUMENTED rows may carry no source (Samsung: an on-device SDK
      // whose pages describe no limits). A source, when given, must be quoted.
      if (nd.src && !quoted(nd.src)) fail(at("not-documented source lacks a quote or an https url"));
      glanceRate = { kind: "not-documented", reason: nd.reason, src: nd.src ? pickSrc(nd.src) : null };
    } else glanceRate = { kind: "none" };

    // Developer basics.
    const ov = openness.vendors.find((x) => x.id === v.id);
    let access = null;
    let accessNote = ACCESS_NOT_SCORED;
    if (ov) {
      accessNote = null;
      access = openness.checks.map((c) => {
        const cell = ov.cells[c.id];
        if (!cell) {
          fail(at(`openness check ${c.id} is missing`));
          return { id: c.id, label: c.label, status: "not-documented", statusLabel: openness.statusLabels["not-documented"], note: "", src: null, caveat: null };
        }
        if ((cell.status === "documented" || cell.status === "absent") && !quoted(cell.src)) fail(at(`openness ${c.id} is ${cell.status} without a quote`));
        if (cell.src && !quoted(cell.src)) fail(at(`openness ${c.id} source lacks a quote or an https url`));
        if (cell.caveat && !quoted(cell.caveat.src)) fail(at(`openness ${c.id} caveat lacks a quote or an https url`));
        const statusLabel = openness.statusLabels[cell.status];
        if (!statusLabel) fail(at(`openness ${c.id} has status ${cell.status}`));
        return {
          id: c.id,
          label: c.label,
          status: cell.status,
          statusLabel,
          note: cell.note,
          src: cell.src ? pickSrc(cell.src) : null,
          caveat: cell.caveat ? { text: cell.caveat.text, src: pickSrc(cell.caveat.src) } : null,
        };
      });
    }

    // Tools, each only where the tool's own dataset holds the vendor.
    const links = [];
    const offer = (id, href) => {
      if (!toolIds[id].has(v.id)) {
        fail(at(`tool ${id} offered but its dataset lacks the vendor`));
        return;
      }
      const name = tools.names[TOOL_PATHS[id]];
      if (!name) return;
      links.push({ id, name, label: TOOL_LABEL[id], href, does: TOOL_DOES[id] });
    };
    const q = `?vendor=${encodeURIComponent(v.id)}`;
    if (toolIds.oauth.has(v.id)) offer("oauth", TOOL_PATHS.oauth + q);
    if (toolIds["webhook-verifier"].has(v.id)) offer("webhook-verifier", TOOL_PATHS["webhook-verifier"] + q);
    if (toolIds.scaffold.has(v.id)) offer("scaffold", TOOL_PATHS.scaffold + q);
    if (toolIds["webhook-payloads"].has(v.id)) offer("webhook-payloads", `${TOOL_PATHS["webhook-payloads"]}#${encodeURIComponent(v.id)}`);
    offer("coverage", TOOL_PATHS.coverage + coverage.stateToSearch({ vendors: [v.id] }));
    if (toolIds["rate-limits"].has(v.id)) offer("rate-limits", `${TOOL_PATHS["rate-limits"]}#${rateLimitAnchor(v.id)}`);
    if (glanceRate.kind === "limits") glanceRate.tiersHref = links.find((t) => t.id === "rate-limits")?.href ?? null;
    if (ov) {
      if (openness.path !== TOOL_PATHS.openness) fail(`openness path ${openness.path} is not ${TOOL_PATHS.openness}`);
      offer("openness", `${openness.path}#${openness.vendorAnchor(v.id)}`);
    }

    const kindLabel = coverage.kindLabels[v.kind];
    if (!kindLabel) fail(at(`kind ${v.kind} has no label`));
    const checkedCoverage = coverage.checked[v.id];
    if (!checkedCoverage || !/^\d{4}-\d{2}-\d{2}$/.test(checkedCoverage)) fail(at(`coverage read date is ${checkedCoverage}`));

    const glance = {
      id: v.id,
      name: v.name,
      path: v.guide,
      kind: v.kind,
      kindLabel,
      checked: {
        coverage: checkedCoverage,
        rate: glanceRate.kind === "none" ? null : rate.checked[v.id] ?? null,
        opennessCompiled: access ? openness.updated : null,
      },
      metrics: glanceMetrics,
      delivery,
      pushes: coverage.pushes(v),
      history,
      ...(resolution ? { resolution } : {}),
      rate: glanceRate,
      access,
      accessNote,
      tools: links,
    };
    glances[v.guide] = glance;
  }

  if (problems.length) throw new Error(`vendor glance: ${problems.length} problem(s)\n  ${problems.join("\n  ")}`);
  return { metrics, checks, statusLabels: { ...openness.statusLabels }, glances };
}
