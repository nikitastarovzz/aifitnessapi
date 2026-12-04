/**
 * The MCP server finder on /health-mcp-servers: a compact projection of
 * src/data/mcpHealthServers.ts for the browser, the filters with their counts,
 * the shareable hash, and the "Add to your client" configs.
 *
 * Every config is built from one server's registry record as the generator
 * kept it (scripts/fetch-mcp-health-servers.mjs): the package identifier and
 * version, its runtime and package arguments, its environment variables, or a
 * remote's URL, headers and URL variables. Nothing is added but the runner the
 * package type implies and placeholders for values the reader supplies:
 *
 *   - Runner per registry type: npm → npx, PyPI → uvx, OCI → docker run -i
 *     --rm, with docker's -e NAME for each variable, and identifier@version
 *     (an image keeps its own tag). This is VS Code's own registry installer,
 *     src/vs/platform/mcp/common/mcpManagementService.ts
 *     (McpServerManifestParser), read 2026-12-04; the registry's package-types
 *     page names the same three runners. npx also gets -y, which the MCP
 *     documentation's Claude Desktop guide explains as "Automatically confirms
 *     the installation of the server package" and Cursor's and VS Code's
 *     examples use too.
 *   - Where the record names another runtime (runtimeHint "python"), an MCPB
 *     bundle or no package at all, there is no config: the record does not say
 *     how to run the server, and the page says so rather than guess.
 *   - File shapes: Claude Desktop's claude_desktop_config.json "mcpServers"
 *     (modelcontextprotocol.io, Connect to local MCP servers); Cursor's
 *     .cursor/mcp.json "mcpServers" with type "stdio" for a command, url and
 *     headers for a remote, ${env:NAME} interpolation; VS Code's portable
 *     .mcp.json "mcpServers" with type stdio/http/sse, ${NAME} references and
 *     "tools": ["*"], which its MCP configuration reference says new Copilot
 *     configurations use instead of .vscode/mcp.json. Claude adds a remote
 *     server as a custom connector in its settings, not in that file.
 *     Evidence rows: ops/sources/evidence/health-mcp-servers.json.
 *
 * Pure functions, no imports but types, so scripts/mcp-server-finder.test.mjs
 * runs them under plain Node.
 */
import type { McpArgument, McpHealthServer } from "@/data/mcpHealthServers";

// ── Projection ──────────────────────────────────────────────────────────

export type FinderArg = {
  type: "positional" | "named";
  name?: string;
  value?: string;
  hint?: string;
  required?: true;
  expectsValue?: true;
  default?: string;
};

export type FinderPackage = {
  registryType: string;
  identifier: string;
  version?: string;
  transport?: string;
  transportUrl?: string;
  runtimeHint?: string;
  env?: string[];
  secretEnv?: string[];
  requiredEnv?: string[];
  envValues?: [string, string][];
  runtimeArgs?: FinderArg[];
  packageArgs?: FinderArg[];
};

export type FinderRemote = {
  type: string;
  url: string;
  headers?: string[];
  secretHeaders?: string[];
  requiredHeaders?: string[];
  headerValues?: [string, string][];
  urlVariables?: string[];
  secretUrlVariables?: string[];
};

export type FinderServer = {
  slug: string;
  name: string;
  title?: string;
  description: string;
  sources: string[];
  official?: true;
  status?: string;
  packages?: FinderPackage[];
  remotes?: FinderRemote[];
  repositoryUrl?: string;
  websiteUrl?: string;
};

const nonEmpty = <T>(a: T[] | undefined | null): T[] | undefined => (a && a.length ? a : undefined);

function projectArg(a: McpArgument): FinderArg {
  const o: FinderArg = { type: a.type };
  if (a.name) o.name = a.name;
  if (a.value !== null) o.value = a.value;
  if (a.valueHint) o.hint = a.valueHint;
  if (a.isRequired) o.required = true;
  if (a.expectsValue) o.expectsValue = true;
  if (a.default !== null && a.default !== undefined) o.default = a.default;
  return o;
}

/** Only the fields the filters and configs read; empty arrays and nulls left out. */
export function projectServers(servers: McpHealthServer[]): FinderServer[] {
  return servers.map((s) => {
    const o: FinderServer = { slug: s.slug, name: s.name, description: s.description, sources: s.sources };
    if (s.title) o.title = s.title;
    if (s.publisherIsVendor) o.official = true;
    if (s.status) o.status = s.status;
    const packages = s.packages.map((p) => {
      const q: FinderPackage = { registryType: p.registryType, identifier: p.identifier };
      if (p.version) q.version = p.version;
      if (p.transport) q.transport = p.transport;
      if (p.transportUrl) q.transportUrl = p.transportUrl;
      if (p.runtimeHint) q.runtimeHint = p.runtimeHint;
      q.env = nonEmpty(p.environmentVariables);
      q.secretEnv = nonEmpty(p.secretEnvironmentVariables);
      q.requiredEnv = nonEmpty(p.requiredEnvironmentVariables);
      q.envValues = nonEmpty(p.environmentValues.map((e) => [e.name, e.value] as [string, string]));
      q.runtimeArgs = nonEmpty(p.runtimeArguments.map(projectArg));
      q.packageArgs = nonEmpty(p.packageArguments.map(projectArg));
      return dropUndefined(q);
    });
    const remotes = s.remotes.map((r) =>
      dropUndefined<FinderRemote>({
        type: r.type,
        url: r.url,
        headers: nonEmpty(r.headers),
        secretHeaders: nonEmpty(r.secretHeaders),
        requiredHeaders: nonEmpty(r.requiredHeaders),
        headerValues: nonEmpty(r.headerValues.map((h) => [h.name, h.value] as [string, string])),
        urlVariables: nonEmpty(r.urlVariables),
        secretUrlVariables: nonEmpty(r.secretUrlVariables),
      }),
    );
    if (packages.length) o.packages = packages;
    if (remotes.length) o.remotes = remotes;
    if (s.repositoryUrl) o.repositoryUrl = s.repositoryUrl;
    if (s.websiteUrl) o.websiteUrl = s.websiteUrl;
    return o;
  });
}

/**
 * The wire form the page hands the finder: the projection with short keys and
 * no slug (unpack derives it from the name, as the generator does), which
 * cuts the props in the page's RSC payload. Values are untouched.
 */
const SHORT: Record<string, string> = {
  name: "n", title: "t", description: "d", sources: "s", official: "o", status: "st", packages: "p", remotes: "r",
  repositoryUrl: "g", websiteUrl: "w", registryType: "rt", identifier: "id", version: "v", transport: "tr",
  transportUrl: "tu", runtimeHint: "h", env: "e", secretEnv: "se", requiredEnv: "re", envValues: "ev",
  runtimeArgs: "ra", packageArgs: "pa", type: "y", value: "va", hint: "hi", required: "q", expectsValue: "x",
  default: "df", url: "u", headers: "hd", secretHeaders: "sh", requiredHeaders: "rh", headerValues: "hv",
  urlVariables: "uv", secretUrlVariables: "su",
};
const LONG: Record<string, string> = Object.fromEntries(Object.entries(SHORT).map(([k, v]) => [v, k]));

/** Rename object keys through a table, recursively; arrays and scalars pass through. */
function renameKeys(x: unknown, table: Record<string, string>): unknown {
  if (Array.isArray(x)) return x.map((v) => renameKeys(v, table));
  if (x && typeof x === "object") {
    const o: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(x)) {
      const to = table[k];
      if (!to) throw new Error(`mcpServerFinder: no wire key for "${k}"`);
      o[to] = renameKeys(v, table);
    }
    return o;
  }
  return x;
}

/** The generator's anchor rule (scripts/fetch-mcp-health-servers.mjs, slugOf). */
export const slugOf = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export type PackedServers = unknown[];

export function packServers(servers: FinderServer[]): PackedServers {
  return servers.map((s) => {
    if (slugOf(s.name) !== s.slug) throw new Error(`mcpServerFinder: ${s.name} has slug ${s.slug}, not ${slugOf(s.name)}`);
    const rest: Record<string, unknown> = { ...s };
    delete rest.slug;
    return renameKeys(rest, SHORT);
  });
}

export function unpackServers(packed: PackedServers): FinderServer[] {
  return packed.map((x) => {
    const s = renameKeys(x, LONG) as Omit<FinderServer, "slug">;
    return { slug: slugOf(s.name), ...s };
  });
}

function dropUndefined<T extends object>(o: T): T {
  for (const k of Object.keys(o) as (keyof T)[]) if (o[k] === undefined) delete o[k];
  return o;
}

// ── Filters ─────────────────────────────────────────────────────────────

export type Facet = "source" | "publisher" | "runs" | "status";
export type FinderState = { source: string | null; publisher: string | null; runs: string | null; status: string | null; q: string };
export const EMPTY_STATE: FinderState = { source: null, publisher: null, runs: null, status: null, q: "" };
export const FACETS: Facet[] = ["source", "publisher", "runs", "status"];

const RUNNERS: Record<string, string> = { npm: "npx", pypi: "uvx", oci: "docker" };
const PACKAGE_RUNS = ["npm", "pypi", "oci"];

/** How a server runs, one key per package type and remote transport it lists; "none" when it lists neither. */
export function runsKeys(s: FinderServer): string[] {
  const keys = new Set<string>();
  for (const p of s.packages ?? []) keys.add(PACKAGE_RUNS.includes(p.registryType) ? p.registryType : "other-package");
  for (const r of s.remotes ?? []) keys.add(`remote-${r.type}`);
  if (keys.size === 0) keys.add("none");
  return [...keys];
}

export const publisherKey = (s: FinderServer) => (s.official ? "official" : "unofficial");
export const statusKey = (s: FinderServer) => s.status ?? "not-stated";

export function facetValues(s: FinderServer, f: Facet): string[] {
  switch (f) {
    case "source":
      return s.sources;
    case "publisher":
      return [publisherKey(s)];
    case "runs":
      return runsKeys(s);
    case "status":
      return [statusKey(s)];
  }
}

const words = (q: string) =>
  q
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean);

/** Every word of the query appears in the registry name, title or description. */
export function matchesText(s: FinderServer, q: string): boolean {
  const ws = words(q);
  if (!ws.length) return true;
  const hay = `${s.name} ${s.title ?? ""} ${s.description}`.toLowerCase();
  return ws.every((w) => hay.includes(w));
}

/** The server passes every active filter, optionally ignoring one facet (for that facet's counts). */
export function matches(s: FinderServer, st: FinderState, ignore?: Facet): boolean {
  for (const f of FACETS) {
    if (f === ignore) continue;
    const want = st[f];
    if (want && !facetValues(s, f).includes(want)) return false;
  }
  return matchesText(s, st.q);
}

export const filterServers = (servers: FinderServer[], st: FinderState) => servers.filter((s) => matches(s, st));

/**
 * Per facet, how many servers each value would show with the other filters
 * as they are. Publisher and status are one value per server, so their counts
 * add up to the servers the other filters leave; a server can name several
 * sources and list both a package and a remote, so those can add up to more.
 */
export function facetCounts(servers: FinderServer[], st: FinderState): Record<Facet, Map<string, number>> {
  const out = {} as Record<Facet, Map<string, number>>;
  for (const f of FACETS) {
    const m = new Map<string, number>();
    for (const s of servers) {
      if (!matches(s, st, f)) continue;
      for (const v of facetValues(s, f)) m.set(v, (m.get(v) ?? 0) + 1);
    }
    out[f] = m;
  }
  return out;
}

// ── Hash ────────────────────────────────────────────────────────────────

export const HASH_PREFIX = "finder";

/** "finder?source=garmin&runs=npm&q=sleep"; "" when nothing is set. */
export function encodeState(st: FinderState): string {
  const p = new URLSearchParams();
  for (const f of FACETS) if (st[f]) p.set(f, st[f] as string);
  if (st.q.trim()) p.set("q", st.q.trim());
  const s = p.toString();
  return s ? `${HASH_PREFIX}?${s}` : "";
}

/** The inverse of encodeState; a value no server carries is dropped. */
export function decodeState(hash: string, servers: FinderServer[]): FinderState {
  const h = hash.replace(/^#/, "");
  if (!h.startsWith(`${HASH_PREFIX}?`)) return { ...EMPTY_STATE };
  const p = new URLSearchParams(h.slice(HASH_PREFIX.length + 1));
  const st: FinderState = { ...EMPTY_STATE, q: (p.get("q") ?? "").slice(0, 200) };
  for (const f of FACETS) {
    const v = p.get(f);
    if (v && servers.some((s) => facetValues(s, f).includes(v))) st[f] = v;
  }
  return st;
}

// ── Configs ─────────────────────────────────────────────────────────────

export type ClientId = "claude" | "cursor" | "vscode";
export const CLIENTS: { id: ClientId; label: string }[] = [
  { id: "claude", label: "Claude Desktop" },
  { id: "cursor", label: "Cursor" },
  { id: "vscode", label: "VS Code" },
];

export type RunOption = { kind: "package" | "remote"; index: number; label: string };

export function runOptions(s: FinderServer): RunOption[] {
  return [
    ...(s.packages ?? []).map((p, index) => ({
      kind: "package" as const,
      index,
      label: `${p.registryType} ${p.identifier}${p.version ? ` ${p.version}` : ""}`,
    })),
    ...(s.remotes ?? []).map((r, index) => ({ kind: "remote" as const, index, label: `remote ${r.type} ${r.url}` })),
  ];
}

/** The "How it runs" filter value a run option falls under (see runsKeys). */
export function runOptionKey(s: FinderServer, o: RunOption): string {
  if (o.kind === "remote") return `remote-${s.remotes?.[o.index]?.type}`;
  const t = s.packages?.[o.index]?.registryType ?? "";
  return PACKAGE_RUNS.includes(t) ? t : "other-package";
}

/** The placeholder for a value the reader supplies: <name>. */
export const placeholder = (name: string) => `<${name}>`;
/** {variable} references in a value the record sets, as placeholders. */
export const fillTemplate = (v: string) => v.replace(/\{([^}]+)\}/g, (_, n: string) => placeholder(n));

type Launch = {
  command: string;
  /** The runner's own arguments (npx -y; docker run -i --rm and -e NAME), not from the record. */
  runnerArgs: string[];
  args: string[];
  /** Every argument token that came from the record, for the "nothing invented" check. */
  recordArgs: string[];
  env: { name: string; value: string | null; secret: boolean; required: boolean }[];
  optionalOmitted: string[];
};

function renderArgs(list: FinderArg[] | undefined, launch: Launch, into: string[]) {
  for (const a of list ?? []) {
    if (a.type === "positional") {
      if (a.value !== undefined) {
        into.push(fillTemplate(a.value));
      } else if (a.required) {
        into.push(placeholder(a.hint ?? "value"));
      } else {
        launch.optionalOmitted.push(placeholder(a.hint ?? "value") + (a.default ? ` (default ${a.default})` : ""));
      }
      continue;
    }
    const name = a.name ?? "";
    if (a.value !== undefined) {
      into.push(name, fillTemplate(a.value));
    } else if (!a.expectsValue) {
      into.push(name);
    } else if (a.required) {
      into.push(name, placeholder(name.replace(/^-+/, "")));
    } else {
      launch.optionalOmitted.push(name + (a.default ? ` (default ${a.default})` : ""));
    }
  }
}

/** The command a package entry implies, or why there is none. */
export function packageLaunch(p: FinderPackage): Launch | { error: string } {
  const runner = RUNNERS[p.registryType];
  if (!runner) {
    return {
      error:
        p.registryType === "mcpb"
          ? `The registry record does not say how to run this server: it lists an MCPB bundle (${p.identifier}) and no command.`
          : `The registry record does not say how to run this server: it lists a ${p.registryType} package, a type with no runner this page knows.`,
    };
  }
  if (p.runtimeHint && p.runtimeHint !== runner) {
    return {
      error: `The registry record does not say how to run this server: it names the runtime “${p.runtimeHint}” but no command, module or script to start.`,
    };
  }
  const launch: Launch = { command: runner, runnerArgs: [], args: [], recordArgs: [], env: [], optionalOmitted: [] };
  const values = new Map(p.envValues ?? []);
  launch.env = (p.env ?? []).map((name) => ({
    name,
    value: values.has(name) ? fillTemplate(values.get(name) as string) : null,
    secret: (p.secretEnv ?? []).includes(name),
    required: (p.requiredEnv ?? []).includes(name),
  }));
  const runtime: string[] = [];
  renderArgs(p.runtimeArgs, launch, runtime);
  const pkgArgs: string[] = [];
  renderArgs(p.packageArgs, launch, pkgArgs);
  launch.recordArgs = [...runtime, ...pkgArgs];

  if (runner === "docker") {
    const pre = ["run"];
    if (!runtime.includes("-i") && !runtime.includes("--interactive")) pre.push("-i");
    if (!runtime.includes("--rm")) pre.push("--rm");
    const envFlags = launch.env.flatMap((e) => ["-e", e.name]);
    launch.runnerArgs = [...pre, ...envFlags];
    const lastPart = p.identifier.split("/").pop() ?? "";
    const tagged = lastPart.includes(":") || p.identifier.includes("@sha256:");
    const image = p.version && !tagged ? `${p.identifier}:${p.version}` : p.identifier;
    launch.args = [...pre, ...runtime, ...envFlags, image, ...pkgArgs];
  } else {
    launch.runnerArgs = runner === "npx" ? ["-y"] : [];
    const id = p.version ? `${p.identifier}@${p.version}` : p.identifier;
    launch.args = [...launch.runnerArgs, ...runtime, id, ...pkgArgs];
  }
  return launch;
}

const shellQuote = (a: string) => (/^[A-Za-z0-9_@%+=:,./-]+$/.test(a) ? a : `'${a.replace(/'/g, `'\\''`)}'`);
export const commandLine = (l: Launch) => [l.command, ...l.args].map(shellQuote).join(" ");

/** A config key from the registry name: the part after the slash, letters, digits, - and _. */
export function serverKey(s: FinderServer): string {
  const base = (s.name.split("/")[1] ?? s.name).replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
  return base || "server";
}

export type ClientConfig = {
  client: ClientId;
  /** Where the JSON goes, as that client's documentation names it. */
  file: string | null;
  json: string | null;
  /** Shown instead of (or beside) the JSON. */
  note: string | null;
};

export type ConfigResult =
  | {
      ok: true;
      kind: "package" | "remote";
      /** A shell line that starts the package (packages only). */
      command: string | null;
      /** The local URL a package serves over HTTP, after it starts. */
      localUrl: string | null;
      configs: ClientConfig[];
      notes: string[];
    }
  | { ok: false; reason: string };

const json = (o: unknown) => JSON.stringify(o, null, 2);

function envValue(e: Launch["env"][number], client: ClientId): string {
  if (e.value !== null) return e.value;
  if (e.secret && client === "cursor") return `\${env:${e.name}}`;
  if (e.secret && client === "vscode") return `\${${e.name}}`;
  return placeholder(e.name);
}

const CLAUDE_FILE = "claude_desktop_config.json";
const CURSOR_FILE = ".cursor/mcp.json (this project) or ~/.cursor/mcp.json (every project)";
const VSCODE_FILE = ".mcp.json at the workspace root, or ~/.copilot/mcp-config.json";

function remoteLike(
  key: string,
  url: string,
  type: string,
  headers: [string, string][],
  claudeNote: string,
): ClientConfig[] {
  const h = headers.length ? Object.fromEntries(headers) : undefined;
  const vsType = type === "sse" ? "sse" : "http";
  return [
    { client: "claude", file: null, json: null, note: claudeNote },
    { client: "cursor", file: CURSOR_FILE, json: json({ mcpServers: { [key]: h ? { url, headers: h } : { url } } }), note: null },
    {
      client: "vscode",
      file: VSCODE_FILE,
      json: json({ mcpServers: { [key]: h ? { type: vsType, url, headers: h, tools: ["*"] } : { type: vsType, url, tools: ["*"] } } }),
      note: null,
    },
  ];
}

/** Why Claude's custom connectors cannot reach a URL, if the URL says so. */
function claudeReach(url: string): string | null {
  const m = /^(https?):\/\/([^/?#]+)/i.exec(url);
  if (!m) return null;
  const [, scheme, hostPort] = m;
  const host = hostPort.replace(/:\d+$/, "").toLowerCase();
  const port = /:(\d+)$/.exec(hostPort)?.[1];
  if (host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "0.0.0.0")
    return "This URL is on your own machine, and Claude connects to custom connectors from Anthropic’s cloud, so a custom connector cannot reach it.";
  if (scheme.toLowerCase() === "http" || (port && port !== "443"))
    return "Claude’s custom connectors need a server on the standard HTTPS port (443), and this URL does not use it.";
  return null;
}

function claudeConnectorSteps(url: string, headers: string[]): string {
  const reach = claudeReach(url);
  if (reach) return `${reach} Claude Desktop’s ${CLAUDE_FILE} starts local servers from a command; this entry gives a URL.`;
  return `Claude adds a remote server as a custom connector, not in ${CLAUDE_FILE}: Customize › Connectors › Add custom connector, then enter this URL${headers.length ? ` and, under Request headers, ${headers.join(", ")}` : ""}. Claude connects to it from Anthropic’s cloud.`;
}

/** The configs for one way of running one server, or the reason there are none. */
export function buildConfigs(s: FinderServer, option?: RunOption): ConfigResult {
  const opts = runOptions(s);
  const opt = option ?? opts[0];
  if (!opt) return { ok: false, reason: "The registry record does not say how to run this server: it lists no package and no remote URL." };
  const key = serverKey(s);

  if (opt.kind === "remote") {
    const r = s.remotes?.[opt.index];
    if (!r) return { ok: false, reason: "No such remote in the record." };
    const url = fillTemplate(r.url);
    const values = new Map(r.headerValues ?? []);
    const headers = (r.headers ?? []).map((h) => [h, values.has(h) ? fillTemplate(values.get(h) as string) : placeholder(h)] as [string, string]);
    const notes: string[] = [];
    if (r.urlVariables?.length) {
      const secret = r.secretUrlVariables ?? [];
      notes.push(
        `Replace ${r.urlVariables.map(placeholder).join(", ")} in the URL.${secret.length ? ` The record marks ${secret.map(placeholder).join(", ")} secret, so the URL itself is the credential: keep it out of shared files.` : ""}`,
      );
    }
    if (headers.length) {
      const req = r.requiredHeaders ?? [];
      const sec = r.secretHeaders ?? [];
      notes.push(
        `Headers the record declares: ${(r.headers ?? []).join(", ")}${req.length ? `; required: ${req.join(", ")}` : ""}${sec.length ? `; secret: ${sec.join(", ")}` : ""}. Replace each <…> with your value, and do not commit a file that holds it.`,
      );
    }
    return {
      ok: true,
      kind: "remote",
      command: null,
      localUrl: null,
      configs: remoteLike(key, url, r.type, headers, claudeConnectorSteps(url, r.headers ?? [])),
      notes,
    };
  }

  const p = s.packages?.[opt.index];
  if (!p) return { ok: false, reason: "No such package in the record." };
  const launch = packageLaunch(p);
  if ("error" in launch) return { ok: false, reason: launch.error };
  const notes: string[] = [];
  const placeholders = [...new Set(launch.args.flatMap((a) => a.match(/<[^>]+>/g) ?? []))];
  if (placeholders.length) notes.push(`Replace ${placeholders.join(", ")} in the arguments with your own values.`);
  if (launch.optionalOmitted.length)
    notes.push(`Optional arguments the record lists, not included: ${launch.optionalOmitted.join(", ")}.`);
  if (launch.env.length) {
    const req = launch.env.filter((e) => e.required).map((e) => e.name);
    const sec = launch.env.filter((e) => e.secret).map((e) => e.name);
    const fixed = launch.env.filter((e) => e.value !== null).map((e) => e.name);
    notes.push(
      `Every environment variable the record declares is included${req.length ? `; it marks ${req.join(", ")} required` : "; it marks none required"}${sec.length ? ` and ${sec.join(", ")} secret` : ""}${fixed.length ? `, and sets ${fixed.join(", ")} itself` : ""}. Fill in the ones you need and delete the rest.${sec.length && !(p.transport === "streamable-http" || p.transport === "sse") ? " Cursor reads a secret from your environment as ${env:NAME} and VS Code as ${NAME}; Claude Desktop’s file holds the value itself." : ""}`,
    );
  }

  const http = p.transport === "streamable-http" || p.transport === "sse";
  if (http) {
    const localUrl = p.transportUrl ? fillTemplate(p.transportUrl) : null;
    if (!localUrl)
      return { ok: false, reason: "The registry record does not say how to reach this server: it serves HTTP but lists no URL." };
    const envPrefix = launch.env.map((e) => `${e.name}=${shellQuote(envValue(e, "claude"))}`).join(" ");
    notes.unshift("This package serves MCP over HTTP: start it yourself, then point the client at its local URL.");
    return {
      ok: true,
      kind: "package",
      command: `${envPrefix ? `${envPrefix} ` : ""}${commandLine(launch)}`,
      localUrl,
      configs: remoteLike(key, localUrl, p.transport as string, [], claudeConnectorSteps(localUrl, [])),
      notes,
    };
  }

  const entry = (client: ClientId) => {
    const env = launch.env.length ? Object.fromEntries(launch.env.map((e) => [e.name, envValue(e, client)])) : undefined;
    const base: Record<string, unknown> = { command: launch.command, args: launch.args };
    if (env) base.env = env;
    if (client === "claude") return base;
    if (client === "cursor") return { type: "stdio", ...base };
    return { type: "stdio", ...base, tools: ["*"] };
  };
  return {
    ok: true,
    kind: "package",
    command: commandLine(launch),
    localUrl: null,
    configs: [
      { client: "claude", file: CLAUDE_FILE, json: json({ mcpServers: { [key]: entry("claude") } }), note: null },
      { client: "cursor", file: CURSOR_FILE, json: json({ mcpServers: { [key]: entry("cursor") } }), note: null },
      { client: "vscode", file: VSCODE_FILE, json: json({ mcpServers: { [key]: entry("vscode") } }), note: null },
    ],
    notes,
  };
}

/** The runner's own tokens for a package, which the record does not list (tests use this). */
export function runnerTokens(p: FinderPackage): string[] {
  const l = packageLaunch(p);
  if ("error" in l) return [];
  const id = l.command === "docker" ? null : p.version ? `${p.identifier}@${p.version}` : p.identifier;
  return [...l.runnerArgs, ...(id ? [id] : [])];
}

/** The record's own argument tokens for a package, as rendered (tests use this). */
export function recordArgTokens(p: FinderPackage): string[] {
  const l = packageLaunch(p);
  return "error" in l ? [] : l.recordArgs;
}
