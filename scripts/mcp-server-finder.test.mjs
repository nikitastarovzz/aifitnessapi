// Tests for the MCP server finder on /health-mcp-servers (src/lib/mcpServerFinder.ts):
// the projection and its wire form, the filters and their counts, the hash, and
// the "Add to your client" configs, all against the real rows in
// src/data/mcpHealthServers.ts. The rule under test throughout: a config holds
// nothing its registry record does not declare, except the runner the package
// type implies (npx -y, uvx, docker run -i --rm with -e NAME) and <placeholders>
// for values the reader supplies.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { gzipSync } from "node:zlib";

const { MCP_HEALTH_SERVERS, MCP_SERVER_GROUPS } = await import("../src/data/mcpHealthServers.ts");
const F = await import("../src/lib/mcpServerFinder.ts");

const SERVERS = F.projectServers(MCP_HEALTH_SERVERS);
const RAW = new Map(MCP_HEALTH_SERVERS.map((s) => [s.slug, s]));
const ALL = { ...F.EMPTY_STATE };

test("the projection keeps every server, and the wire form round-trips with derived slugs", () => {
  assert.equal(SERVERS.length, MCP_HEALTH_SERVERS.length);
  for (const s of MCP_HEALTH_SERVERS) assert.equal(F.slugOf(s.name), s.slug, `${s.name}: the generator's slug rule changed`);
  const packed = JSON.stringify(F.packServers(SERVERS));
  assert.deepEqual(F.unpackServers(JSON.parse(packed)), SERVERS);
  const full = JSON.stringify(MCP_HEALTH_SERVERS).length;
  console.log(
    `finder payload: ${packed.length} bytes as JSON (${gzipSync(packed).length} gzipped) for ${SERVERS.length} servers; the full rows are ${full}`,
  );
  assert.ok(packed.length < full / 2, "the finder ships well under half the full rows");
});

test("each filter keeps exactly the servers that carry its value", () => {
  for (const g of MCP_SERVER_GROUPS.filter((x) => x.key !== "several")) {
    const want = MCP_HEALTH_SERVERS.filter((s) => s.sources.includes(g.key)).map((s) => s.slug);
    assert.deepEqual(F.filterServers(SERVERS, { ...ALL, source: g.key }).map((s) => s.slug), want, g.key);
  }
  assert.deepEqual(
    F.filterServers(SERVERS, { ...ALL, publisher: "unofficial" }).map((s) => s.slug),
    MCP_HEALTH_SERVERS.filter((s) => !s.publisherIsVendor).map((s) => s.slug),
  );
  const npm = F.filterServers(SERVERS, { ...ALL, runs: "npm" });
  assert.ok(npm.length > 0);
  assert.deepEqual(npm.map((s) => s.slug), MCP_HEALTH_SERVERS.filter((s) => s.packages.some((p) => p.registryType === "npm")).map((s) => s.slug));
  const remote = F.filterServers(SERVERS, { ...ALL, runs: "remote-streamable-http" });
  assert.deepEqual(remote.map((s) => s.slug), MCP_HEALTH_SERVERS.filter((s) => s.remotes.some((r) => r.type === "streamable-http")).map((s) => s.slug));
  const none = F.filterServers(SERVERS, { ...ALL, runs: "none" });
  assert.deepEqual(none.map((s) => s.slug), MCP_HEALTH_SERVERS.filter((s) => !s.packages.length && !s.remotes.length).map((s) => s.slug));
  for (const s of SERVERS) for (const o of F.runOptions(s)) assert.ok(F.runsKeys(s).includes(F.runOptionKey(s, o)), s.name);
  const deprecated = F.filterServers(SERVERS, { ...ALL, status: "deprecated" });
  assert.deepEqual(deprecated.map((s) => s.slug), MCP_HEALTH_SERVERS.filter((s) => s.status === "deprecated").map((s) => s.slug));
});

test("search matches every word, case-insensitively, in the name, title or description", () => {
  const s = MCP_HEALTH_SERVERS.find((x) => /\bsleep\b/i.test(x.description) && /\bgarmin\b/i.test(x.description));
  assert.ok(s, "a real description names both sleep and Garmin");
  const hits = F.filterServers(SERVERS, { ...ALL, q: "SLEEP  garmin" });
  assert.ok(hits.some((x) => x.slug === s.slug));
  for (const h of hits) {
    const hay = `${h.name} ${h.title ?? ""} ${h.description}`.toLowerCase();
    assert.ok(hay.includes("sleep") && hay.includes("garmin"), h.name);
  }
  assert.equal(F.filterServers(SERVERS, { ...ALL, q: "zzqx-no-such-word" }).length, 0);
  assert.equal(F.filterServers(SERVERS, { ...ALL, q: "   " }).length, SERVERS.length);
});

test("counts add up: each value's count is what selecting it shows, and single-valued facets sum to the total", () => {
  const states = [
    ALL,
    { ...ALL, source: "garmin" },
    { ...ALL, runs: "npm" },
    { ...ALL, publisher: "unofficial", runs: "pypi" },
    { ...ALL, q: "workout" },
    { ...ALL, source: "apple-health", status: "active" },
  ];
  for (const st of states) {
    const counts = F.facetCounts(SERVERS, st);
    for (const f of F.FACETS) {
      for (const [v, n] of counts[f]) {
        assert.equal(F.filterServers(SERVERS, { ...st, [f]: v }).length, n, `${JSON.stringify(st)} ${f}=${v}`);
      }
    }
    for (const f of ["publisher", "status"]) {
      const sum = [...counts[f].values()].reduce((a, b) => a + b, 0);
      assert.equal(sum, F.filterServers(SERVERS, { ...st, [f]: null }).length, `${f} counts sum under ${JSON.stringify(st)}`);
    }
  }
  const all = F.facetCounts(SERVERS, ALL);
  assert.equal(all.publisher.get("unofficial") + (all.publisher.get("official") ?? 0), SERVERS.length);
});

test("the hash round-trips and drops values no server carries", () => {
  const st = { source: "garmin", publisher: "unofficial", runs: "npm", status: "active", q: "sleep data" };
  const enc = F.encodeState(st);
  assert.match(enc, /^finder\?/);
  assert.deepEqual(F.decodeState(`#${enc}`, SERVERS), st);
  assert.equal(F.encodeState(ALL), "");
  assert.deepEqual(F.decodeState("#server-x", SERVERS), ALL);
  assert.deepEqual(F.decodeState("#finder?source=not-a-source&runs=npm", SERVERS), { ...ALL, runs: "npm" });
});

/** The names a record declares, and every token its arguments can render to. */
function allowed(raw) {
  const names = new Set();
  const tokens = new Set();
  const addTemplate = (v) => {
    tokens.add(F.fillTemplate(v));
    for (const m of v.matchAll(/\{([^}]+)\}/g)) names.add(m[1]);
  };
  for (const p of raw.packages) {
    for (const e of p.environmentVariables) names.add(e);
    for (const e of p.environmentValues) addTemplate(e.value);
    if (p.transportUrl) addTemplate(p.transportUrl);
    for (const a of [...p.runtimeArguments, ...p.packageArguments]) {
      if (a.name) {
        tokens.add(a.name);
        names.add(a.name);
        names.add(a.name.replace(/^-+/, ""));
      }
      if (a.value !== null) addTemplate(a.value);
      if (a.valueHint) {
        names.add(a.valueHint);
        tokens.add(F.placeholder(a.valueHint));
      }
      if (a.type === "named" && a.isRequired && a.expectsValue) tokens.add(F.placeholder(a.name.replace(/^-+/, "")));
    }
  }
  for (const r of raw.remotes) {
    addTemplate(r.url);
    for (const h of r.headers) names.add(h);
    for (const h of r.headerValues) addTemplate(h.value);
    for (const v of r.urlVariables) names.add(v);
  }
  return { names, tokens };
}

test("no config holds an argument, environment variable, header or placeholder its record does not declare", () => {
  let configs = 0;
  let refused = 0;
  for (const s of SERVERS) {
    const raw = RAW.get(s.slug);
    const { names, tokens } = allowed(raw);
    for (const opt of F.runOptions(s)) {
      const r = F.buildConfigs(s, opt);
      if (!r.ok) {
        refused++;
        assert.match(r.reason, /does not say how to (run|reach) this server/, `${s.name}: ${r.reason}`);
        continue;
      }
      for (const c of r.configs) {
        if (!c.json) continue;
        configs++;
        const entry = Object.values(JSON.parse(c.json).mcpServers)[0];
        const text = c.json;
        for (const m of text.matchAll(/<([^>]+)>/g)) assert.ok(names.has(m[1]), `${s.name} ${c.client}: placeholder <${m[1]}> is not in the record`);
        for (const m of text.matchAll(/\$\{(?:env:)?([^}]+)\}/g)) assert.ok(names.has(m[1]), `${s.name} ${c.client}: reference \${${m[1]}} is not in the record`);
        if (entry.env) {
          const declared = raw.packages[opt.index].environmentVariables;
          for (const k of Object.keys(entry.env)) assert.ok(declared.includes(k), `${s.name} ${c.client}: env ${k} is not in the record`);
        }
        if (entry.headers) {
          const declared = opt.kind === "remote" ? raw.remotes[opt.index].headers : [];
          for (const k of Object.keys(entry.headers)) assert.ok(declared.includes(k), `${s.name} ${c.client}: header ${k} is not in the record`);
        }
        if (entry.args) {
          const p = s.packages[opt.index];
          const runner = new Set(F.runnerTokens(p));
          const env = new Set(raw.packages[opt.index].environmentVariables);
          const image = p.registryType === "oci" ? entry.args.find((a) => a.startsWith(p.identifier)) : null;
          for (const [i, a] of entry.args.entries()) {
            const ok =
              runner.has(a) ||
              a === image ||
              tokens.has(a) ||
              (env.has(a) && entry.args[i - 1] === "-e" && p.registryType === "oci");
            assert.ok(ok, `${s.name} ${c.client}: argument "${a}" is neither the runner's nor in the record`);
          }
          // The record's own arguments appear in the record's order.
          const own = entry.args.filter((a) => tokens.has(a) && !runner.has(a));
          assert.deepEqual(own, F.recordArgTokens(p).filter((a) => !runner.has(a)), `${s.name}: argument order`);
        }
        if (entry.url) {
          const src = opt.kind === "remote" ? raw.remotes[opt.index].url : raw.packages[opt.index].transportUrl;
          assert.equal(entry.url, F.fillTemplate(src), `${s.name}: the URL is the record's`);
        }
      }
    }
  }
  console.log(`checked ${configs} client configs; ${refused} run options have none because the record does not say how to run them`);
  assert.ok(configs > 300);
});

const byPackage = (pred) => SERVERS.find((s) => (s.packages ?? []).some(pred));
const firstOpt = (s, pred) => F.runOptions(s).find((o) => o.kind === "package" && pred(s.packages[o.index]));
const configOf = (r, client) => JSON.parse(r.configs.find((c) => c.client === client).json);

test("an npm package runs with npx -y and identifier@version, the same in all three clients", () => {
  const isNpm = (p) => p.registryType === "npm" && p.version && !p.runtimeArgs && p.transport === "stdio";
  const s = byPackage(isNpm);
  const p = s.packages.find(isNpm);
  const r = F.buildConfigs(s, firstOpt(s, isNpm));
  assert.ok(r.ok);
  const key = F.serverKey(s);
  const claude = configOf(r, "claude").mcpServers[key];
  assert.equal(claude.command, "npx");
  assert.deepEqual(claude.args.slice(0, 2), ["-y", `${p.identifier}@${p.version}`]);
  assert.equal(claude.type, undefined, "Claude Desktop's documented entry has no type");
  assert.equal(configOf(r, "cursor").mcpServers[key].type, "stdio");
  assert.deepEqual(configOf(r, "vscode").mcpServers[key].tools, ["*"]);
  assert.equal(r.command, `npx ${claude.args.join(" ")}`.replace(/ +$/, ""));
});

test("a PyPI package runs with uvx, with the record's positional argument after it", () => {
  const s = SERVERS.find((x) => x.name === "io.github.abhaymettu/bodylog");
  assert.ok(s, "bodylog is in the registry read");
  const r = F.buildConfigs(s);
  assert.ok(r.ok);
  const e = configOf(r, "claude").mcpServers.bodylog;
  assert.equal(e.command, "uvx");
  assert.deepEqual(e.args, ["bodylog@0.1.0", "mcp"]);
  assert.equal(e.env.FDC_API_KEY, "<FDC_API_KEY>");
  assert.equal(configOf(r, "cursor").mcpServers.bodylog.env.FDC_API_KEY, "${env:FDC_API_KEY}", "a secret is read from the environment in Cursor");
  assert.equal(configOf(r, "vscode").mcpServers.bodylog.env.FDC_API_KEY, "${FDC_API_KEY}", "and as ${NAME} in VS Code");
  assert.equal(configOf(r, "vscode").mcpServers.bodylog.env.BODYLOG_DB, "<BODYLOG_DB>", "a non-secret stays a placeholder");
});

test("an OCI image runs with docker run -i --rm, its runtime arguments, -e per variable, then the image", () => {
  const s = SERVERS.find((x) => x.name === "app.durely/garmin-insights-mcp");
  assert.ok(s);
  const opt = firstOpt(s, (p) => p.registryType === "oci");
  const r = F.buildConfigs(s, opt);
  assert.ok(r.ok);
  const p = s.packages[opt.index];
  const e = configOf(r, "claude").mcpServers[F.serverKey(s)];
  assert.equal(e.command, "docker");
  assert.deepEqual(e.args.slice(0, 3), ["run", "-i", "--rm"]);
  assert.equal(e.args.at(-1), p.identifier, "the image keeps its own tag");
  assert.ok(e.args.includes("--mount"));
  for (const v of p.env ?? []) assert.ok(e.args.join(" ").includes(`-e ${v}`), v);
  // A record that already lists -i and --rm does not get them twice.
  const dup = byPackage((q) => q.registryType === "oci" && (q.runtimeArgs ?? []).some((a) => a.name === "--rm"));
  if (dup) {
    const o = firstOpt(dup, (q) => q.registryType === "oci");
    const args = configOf(F.buildConfigs(dup, o), "claude").mcpServers[F.serverKey(dup)].args;
    assert.equal(args.filter((a) => a === "--rm").length, 1);
    assert.equal(args.filter((a) => a === "-i").length, 1);
  }
});

test("other package types, other runtimes and empty records get the reason, not a guess", () => {
  const mcpb = byPackage((p) => p.registryType === "mcpb");
  assert.ok(mcpb);
  const r = F.buildConfigs(mcpb, firstOpt(mcpb, (p) => p.registryType === "mcpb"));
  assert.equal(r.ok, false);
  assert.match(r.reason, /does not say how to run this server: it lists an MCPB bundle/);
  const python = byPackage((p) => p.runtimeHint === "python");
  if (python) {
    const q = F.buildConfigs(python, firstOpt(python, (p) => p.runtimeHint === "python"));
    assert.equal(q.ok, false);
    assert.match(q.reason, /names the runtime “python” but no command/);
  }
  const empty = SERVERS.find((s) => !s.packages && !s.remotes);
  if (empty) assert.match(F.buildConfigs(empty).reason, /lists no package and no remote URL/);
});

test("an optional argument without a value is named in the notes, not put in the command", () => {
  const s = SERVERS.find((x) => x.name === "com.healthaccessmcp/healthaccess-mcp");
  assert.ok(s);
  const r = F.buildConfigs(s);
  assert.ok(r.ok);
  assert.ok(!configOf(r, "claude").mcpServers[F.serverKey(s)].args.includes("--dir"));
  assert.ok(r.notes.some((n) => n.includes("--dir")));
});

test("a remote becomes url (+ headers) for Cursor and VS Code, and a custom connector for Claude", () => {
  const withHeader = SERVERS.find((s) => (s.remotes ?? []).some((r) => r.headerValues?.length && r.type === "streamable-http"));
  assert.ok(withHeader);
  const opt = F.runOptions(withHeader).find((o) => o.kind === "remote" && withHeader.remotes[o.index].headerValues?.length);
  const rem = withHeader.remotes[opt.index];
  const r = F.buildConfigs(withHeader, opt);
  assert.ok(r.ok);
  const key = F.serverKey(withHeader);
  const cursor = configOf(r, "cursor").mcpServers[key];
  assert.equal(cursor.url, F.fillTemplate(rem.url));
  const [hName, hValue] = rem.headerValues[0];
  assert.equal(cursor.headers[hName], F.fillTemplate(hValue));
  const vscode = configOf(r, "vscode").mcpServers[key];
  assert.equal(vscode.type, "http");
  const claude = r.configs.find((c) => c.client === "claude");
  assert.equal(claude.json, null);
  assert.match(claude.note, /custom connector/);

  const withVar = SERVERS.find((s) => (s.remotes ?? []).some((x) => x.secretUrlVariables?.length));
  assert.ok(withVar);
  const o2 = F.runOptions(withVar).find((o) => o.kind === "remote" && withVar.remotes[o.index].secretUrlVariables?.length);
  const r2 = F.buildConfigs(withVar, o2);
  assert.ok(r2.notes.some((n) => /the URL itself is the credential/.test(n)));
  assert.ok(!/\{[^}]+\}/.test(configOf(r2, "cursor").mcpServers[F.serverKey(withVar)].url), "every {variable} became a placeholder");
});

test("a package served over HTTP gets a start command and its local URL; Claude's connectors cannot reach localhost", () => {
  const s = byPackage((p) => p.transport === "streamable-http" && p.transportUrl && /localhost|127\.0\.0\.1/.test(p.transportUrl) && ["npm", "pypi", "oci"].includes(p.registryType) && !p.runtimeHint);
  assert.ok(s, "a real local-HTTP package");
  const opt = firstOpt(s, (p) => p.transport === "streamable-http" && p.transportUrl);
  const r = F.buildConfigs(s, opt);
  assert.ok(r.ok);
  assert.ok(r.command && r.localUrl);
  assert.equal(configOf(r, "cursor").mcpServers[F.serverKey(s)].url, r.localUrl);
  assert.match(r.configs.find((c) => c.client === "claude").note, /on your own machine/);
});

test("every data-cta id the finder uses is in ops/MEASUREMENT.md", () => {
  const src = fs.readFileSync(new URL("../src/components/McpServerFinder.tsx", import.meta.url), "utf8");
  const md = fs.readFileSync(new URL("../ops/MEASUREMENT.md", import.meta.url), "utf8");
  assert.ok(src.includes("data-cta={`mcp-finder-copy-${c.client}`}"));
  for (const id of ["mcp-finder-copy-command", "mcp-finder-copy-claude", "mcp-finder-copy-cursor", "mcp-finder-copy-vscode"]) {
    assert.ok(md.includes(`\`${id}\``), `${id} is not in ops/MEASUREMENT.md`);
  }
  assert.ok(src.includes('data-cta="mcp-finder-copy-command"'));
});
