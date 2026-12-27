import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/Container";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageSummary from "@/components/PageSummary";
import AiRulesDownloads from "@/components/AiRulesDownloads";
import CopyButton from "@/components/CopyButton";
import { OPEN_EXERCISES_API_COLLECTION, OPEN_EXERCISES_API_EXAMPLE_ID } from "@/lib/openExercisesPage";
import { absoluteUrl, site } from "@/lib/site";
import { orgRef, publishedDate } from "@/lib/schema";
import { formatDate } from "@/lib/posts";
import { PAGE_H1 } from "@/data/pageTitles";
import {
  API_BASE,
  CACHE_CONTROL,
  LICENSE_URL,
  MCP_PATH,
  OPENAPI_PATH,
  apiDocument,
  collections,
} from "@/lib/publicApi";
import { SERVER_INFO, TOOLS } from "../../../mcp/src/tools.js";
import { fullSections, fullSectionText, llmsFullText } from "@/lib/llmsFull";
import { llmsIndexText } from "@/lib/llmsIndex";
import { answersBody, answersIndexDoc, answersJson } from "@/lib/answersIndex";

/**
 * /developers — how to read the site's verified data by machine: the JSON API
 * at /api/v1, its OpenAPI document, the hosted MCP endpoint at /mcp, the
 * stdio package, and the datasets they are all built from.
 *
 * Every number and example here is read from the same modules the endpoints
 * are built from (src/lib/publicApi.ts, mcp/src/tools.js) when the page is
 * built: the collection table, the row counts, the verified dates, the payload
 * sizes and the example response cannot disagree with what the API serves.
 *
 * The client instructions are limited to what could be checked on 2026-10-17:
 * Claude Code's `claude mcp add` syntax and .mcp.json shape from
 * https://code.claude.com/docs/en/mcp, and the Streamable HTTP rules from the
 * MCP specification (2025-11-25). Other clients' config formats were not
 * reachable to verify, so they are described, not quoted.
 */

const PAGE_PATH = "/developers";
const UPDATED = "2026-10-17";
/** @aifitnessapi/mcp is not on npm yet (npm view returned 404 on 2026-10-17).
 *  Flip this when it is published, so the page stops saying so. */
const NPM_PUBLISHED = false;
const NPM_CHECKED = "2026-10-17";
const REPO = site.social.github;

const TITLE = "Developer API & MCP Server";
const DESCRIPTION =
  "Free read-only JSON API, OpenAPI 3.1 spec and hosted MCP server over verified HealthKit, Health Connect, Wear OS and fitness API data. No key, CC BY 4.0.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    type: "website",
    title: "AIFitnessAPI Developer API & MCP Server",
    description:
      "The site's verified fitness and health API data as static JSON with an OpenAPI 3.1 document, and as MCP tools for AI assistants. No key; CC BY 4.0.",
    url: PAGE_PATH,
    images: ["/opengraph-image"],
  },
};

const FAQS = [
  {
    q: "Does the AIFitnessAPI data API need a key or an account?",
    a: `No. Every /api/v1 response is a static JSON file that anyone can GET from any origin (Access-Control-Allow-Origin: *), with no key, no sign-up and no write methods. The MCP endpoint at ${absoluteUrl(MCP_PATH)} likewise takes no key or OAuth step.`,
  },
  {
    q: "How do I connect an AI assistant to aifitnessapi.com's verified data?",
    a: `Point any MCP client that supports the Streamable HTTP transport at ${absoluteUrl(MCP_PATH)}. In Claude Code that is one command: claude mcp add --transport http aifitnessapi ${absoluteUrl(MCP_PATH)}. The server exposes ${TOOLS.length} read-only tools that answer only from the published datasets and end every answer with the page to cite.`,
  },
  {
    q: "Can I use the AIFitnessAPI API data in a commercial product?",
    a: "Yes. The data is published under CC BY 4.0, whose one condition is attribution: credit aifitnessapi.com and link the page or dataset you used. Every response carries a ready-made citeAs string for that.",
  },
  {
    q: "What does null mean in an AIFitnessAPI API response?",
    a: "That the source does not state the value or it could not be verified. A null is never a zero and never a guess; where a value is derived from a vendor's prose rather than copied, the sentence it came from ships beside it.",
  },
];

const kb = (s: string) => `${Math.round(Buffer.byteLength(s, "utf8") / 1024)} KB`;

function Code({ children }: { children: string }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--card,transparent)] p-4 text-xs leading-relaxed">
      <code>{children}</code>
    </pre>
  );
}

export default function DevelopersPage() {
  const url = absoluteUrl(PAGE_PATH);
  const all = collections();
  const rows = all.reduce((n, c) => n + c.rows.length, 0);
  const sizes = all.map((c) => ({ c, bytes: JSON.stringify(apiDocument(c.path)?.body ?? {}, null, 2) }));
  const largest = sizes.reduce((a, b) => (Buffer.byteLength(b.bytes) > Buffer.byteLength(a.bytes) ? b : a));

  const hk = all.find((c) => c.path === "healthkit/types");
  const exampleId = hk ? (hk.rows.some((r) => r.identifier === "stepCount") ? "stepCount" : hk.key(hk.rows[0])) : null;
  const example = hk && exampleId ? apiDocument(`${hk.path}/${exampleId}`) : undefined;
  if (!example) throw new Error("/developers: no HealthKit item to show as the example response");
  const exampleUrl = absoluteUrl(`${API_BASE}/${example.path}`);

  // The exercise collection (free-exercise-db), from the same built list.
  const exercises = all.find((c) => c.path === OPEN_EXERCISES_API_COLLECTION);
  if (!exercises) throw new Error(`/developers: no ${OPEN_EXERCISES_API_COLLECTION} collection in src/lib/publicApi.ts`);
  const exerciseExampleId = exercises.rows.some((r) => r.id === OPEN_EXERCISES_API_EXAMPLE_ID)
    ? OPEN_EXERCISES_API_EXAMPLE_ID
    : exercises.key(exercises.rows[0]);
  const exerciseExampleUrl = absoluteUrl(`${API_BASE}/${exercises.path}/${exerciseExampleId}`);
  const exerciseCommit = /\/blob\/([0-9a-f]{40})\//.exec(String(exercises.rows[0].source))?.[1];
  if (!exerciseCommit) throw new Error("/developers: the exercise rows' source URL names no pinned commit");
  const exerciseNotice = exercises.doc.sourceTerms?.split("\n")[0];
  if (!exerciseNotice) throw new Error("/developers: the exercise dataset carries no sourceTerms");
  const exerciseTyped = exercises.rows.filter((r) => r.healthConnectExerciseType !== null || r.healthConnectSegmentType !== null).length;
  const exerciseHk = exercises.rows.filter((r) => r.healthkitWorkoutType !== null).length;
  const exerciseListBytes = JSON.stringify(apiDocument(exercises.path)?.body ?? {}, null, 2);
  const exerciseCurl = `curl ${exercises.url}
curl ${exerciseExampleUrl}`;
  const exerciseFetch = `const res = await fetch("${exercises.url}");
if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
const { items, count, licenseNote } = await res.json(); // count: ${exercises.rows.length}
// Lists are "; "-joined strings and steps " | "-joined, as in the dataset.
const e = items.find((x) => x.id === "${exerciseExampleId}");
const muscles = e.primaryMuscles.split("; ");
const steps = e.instructions ? e.instructions.split(" | ") : [];
const images = e.images ? e.images.split("; ") : []; // URLs on GitHub`;

  // The language-model files, sized from the same builders that serve them.
  const llmsSections = fullSections();
  const answerIndex = answersIndexDoc();
  const answerFiles = new Map(answerIndex.sections.map((s) => [s.id, s]));
  const answerOnly = answerIndex.sections.filter((a) => !llmsSections.some((s) => s.id === a.id));
  const fullText = llmsFullText();
  const indexText = llmsIndexText();
  const answersText = answersJson(answersBody());

  const mcpUrl = absoluteUrl(MCP_PATH);
  const remoteJson = JSON.stringify({ mcpServers: { aifitnessapi: { type: "http", url: mcpUrl } } }, null, 2);
  const npxJson = JSON.stringify({ mcpServers: { aifitnessapi: { command: "npx", args: ["-y", "@aifitnessapi/mcp"] } } }, null, 2);
  const rpc = (body: object) =>
    `curl -s ${mcpUrl} \\\n  -H 'Content-Type: application/json' \\\n  -H 'Accept: application/json, text/event-stream' \\\n  -d '${JSON.stringify(body)}'`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "The AIFitnessAPI data API and MCP server",
    description: DESCRIPTION,
    url,
    datePublished: publishedDate("developers", UPDATED),
    dateModified: UPDATED,
    author: orgRef(),
    publisher: orgRef(),
    mainEntityOfPage: { "@id": `${url}#webpage` },
    about: {
      "@type": "WebAPI",
      name: "AI Fitness API (aifitnessapi.com)",
      url: absoluteUrl(API_BASE),
      documentation: url,
      provider: orgRef(),
    },
    license: LICENSE_URL,
  };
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

  const ext = "text-brand-600 hover:text-brand-500 break-words";

  return (
    <Container className="py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="mx-auto max-w-3xl">
        <Breadcrumbs trail={[{ name: "Home", path: "/" }, { name: "Developers", path: PAGE_PATH }]} />

        <h1 className="text-4xl font-bold leading-tight tracking-tight text-[var(--fg)] sm:text-5xl">
          {PAGE_H1[PAGE_PATH]}
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          {all.length} collections · {rows} rows · OpenAPI 3.1 · MCP · CC BY 4.0 · updated {formatDate(UPDATED)}
        </p>

        <PageSummary
          path={PAGE_PATH}
          name="The AIFitnessAPI data API and MCP server"
          updated={UPDATED}
          className="mt-6 rounded-2xl border border-brand-400/30 bg-brand-500/5 p-5 text-lg leading-relaxed text-[var(--fg)] sm:p-6"
        >
          AIFitnessAPI serves its verified data to programs two ways, free and without a key: a read-only
          JSON API at {absoluteUrl(API_BASE)}, described by an OpenAPI 3.1 document, and a hosted MCP
          server at {mcpUrl} that AI assistants connect to directly. Both answer only from the CC BY 4.0
          datasets this site publishes, {all.length} collections and {rows} rows in all, and every
          response carries the page holding the sourced claim, the license, the attribution and the date
          the data was verified.
        </PageSummary>

        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">What is available</h2>
          <ul className="mt-4 list-disc space-y-3 pl-6 text-[var(--fg)]">
            <li>
              <strong>JSON API.</strong> Index at{" "}
              <a href={absoluteUrl(API_BASE)} className={ext}>
                {absoluteUrl(API_BASE)}
              </a>
              , then one collection per dataset and one URL per row. GET only.
            </li>
            <li>
              <strong>Exercise API.</strong>{" "}
              <a href="#exercises" className={ext}>
                {`${API_BASE}/${exercises.path}`}
              </a>
              {`: the ${exercises.rows.length} public-domain exercises of free-exercise-db, with muscles, equipment, instructions and image links, under the same rules.`}
            </li>
            <li>
              <strong>OpenAPI 3.1.</strong>{" "}
              <a href={absoluteUrl(OPENAPI_PATH)} className={ext}>
                {absoluteUrl(OPENAPI_PATH)}
              </a>{" "}
              describes every path and schema. It is generated from the same list as the endpoints, and
              each item path enumerates its ids, so it is also the complete list of item URLs.
            </li>
            <li>
              <strong>Hosted MCP server.</strong>{" "}
              <a href={mcpUrl} className={ext}>
                {mcpUrl}
              </a>{" "}
              speaks Streamable HTTP, statelessly, with {TOOLS.length} read-only tools. POST only; a GET
              answers 405 because there is no event stream to open.
            </li>
            <li>
              <strong>Local MCP server.</strong> The same tools over stdio, from the{" "}
              <code>@aifitnessapi/mcp</code> package in{" "}
              <a href={`${REPO}/tree/main/mcp`} className={ext}>
                this site’s repository
              </a>
              , with the data bundled so it works offline.
            </li>
            <li>
              <strong>Datasets.</strong> The JSON and CSV downloads the API is built from, with their
              methodology, on <Link href="/datasets" className="text-brand-600 hover:text-brand-500">Open Datasets</Link>.
            </li>
            <li>
              <strong>Kits.</strong>{" "}
              <Link href="/collections" className="text-brand-600 hover:text-brand-500">Postman and Bruno collections</Link> for the
              vendor OAuth flows and webhook samples documented here,{" "}
              <Link href="/cheat-sheets" className="text-brand-600 hover:text-brand-500">printable cheat sheets</Link> for HealthKit,
              Health Connect and pose keypoints, and the{" "}
              <Link href="/awesome" className="text-brand-600 hover:text-brand-500">Awesome Fitness APIs list</Link>, also AWESOME.md
              in the repository.
            </li>
          </ul>

          <div className="mt-8 overflow-x-auto rounded-2xl border border-[var(--border)]">
            <table className="w-full min-w-[40rem] text-left text-sm" data-api-collections>
              <thead className="bg-[var(--card,transparent)] text-[var(--muted)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Data</th>
                  <th className="px-3 py-2 font-semibold">Collection and one item</th>
                  <th className="px-3 py-2 font-semibold">Rows</th>
                  <th className="px-3 py-2 font-semibold">Verified</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {all.map((c) => (
                  <tr key={c.path} className="align-top">
                    <td className="px-3 py-2">
                      <Link href={c.page} className="font-semibold text-[var(--fg)] hover:text-brand-500">
                        {c.title}
                      </Link>
                    </td>
                    <td className="px-3 py-2 font-mono text-xs">
                      <a href={c.url} className={ext}>
                        {`${API_BASE}/${c.path}`}
                      </a>
                      <br />
                      <span className="text-[var(--muted)]">{`${API_BASE}/${c.path}/{${c.param}}`}</span>
                    </td>
                    <td className="px-3 py-2">{c.rows.length}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{c.verifiedNow.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-[var(--muted)]">
            “Verified” is the date each collection’s data was last checked or read from its primary
            source; each response says which of those it is. Generated datasets carry the day the
            generator read the vendor’s documentation, hand-maintained ones the review date of the page
            that carries them, and per-row dates where rows have their own.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">Example requests</h2>
          <p className="mt-3 text-[var(--fg)]">The index, one HealthKit type, one directory entry:</p>
          <Code>{`curl ${absoluteUrl(API_BASE)}
curl ${exampleUrl}
curl ${absoluteUrl(`${API_BASE}/apis/garmin`)}`}</Code>
          <p className="mt-5 text-[var(--fg)]">From JavaScript, in a browser or on a server:</p>
          <Code>{`const res = await fetch("${absoluteUrl(`${API_BASE}/health-connect/records/StepsRecord`)}");
if (!res.ok) throw new Error(\`HTTP \${res.status}\`); // an unknown id is a 404
const { item, source, verified, citeAs } = await res.json();`}</Code>
          <p className="mt-5 text-[var(--fg)]">
            The response to <a href={exampleUrl} className={ext}>{exampleUrl}</a>, exactly as the API
            serves it today:
          </p>
          <Code>{JSON.stringify(example.body, null, 2)}</Code>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Collections share the same envelope and add <code>description</code>, <code>methodology</code>,{" "}
            <code>count</code>, <code>fields</code> (what each column means) and <code>items</code>. A
            directory entry adds the pages on this site that cover the product and the tracked changes that
            name it.
          </p>
        </section>

        <section className="mt-12 scroll-mt-20" id="exercises" data-api-exercises>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">A free exercise API: free-exercise-db as JSON, no key</h2>
          <p className="mt-3 text-[var(--fg)]">
            {`${exercises.rows.length} exercises from free-exercise-db, read at commit ${exerciseCommit.slice(0, 7)} on ${formatDate(exercises.verifiedNow.date)}, are served as two kinds of static file: `}
            <a href={exercises.url} className={ext} data-cta="exercise-api-list" data-cta-source="developers-exercise-api">
              {`${API_BASE}/${exercises.path}`}
            </a>
            {" is the whole list in one response, and "}
            <a href={exerciseExampleUrl} className={ext} data-cta="exercise-api-item" data-cta-source="developers-exercise-api">
              {`${API_BASE}/${exercises.path}/${exerciseExampleId}`}
            </a>
            {` is one exercise, by free-exercise-db’s own id (the enum in the OpenAPI document lists all ${exercises.rows.length}). No key, no sign-up, GET from any origin. Each item has every column of the Open Exercises dataset: ${exercises.columns.join(", ")}.`}
          </p>
          <div data-copy-scope className="mt-3">
            <Code>{exerciseCurl}</Code>
            <span className="mt-2 inline-block" data-cta="exercise-api-copy-curl" data-cta-source="developers-exercise-api">
              <CopyButton label="Copy the curl commands" />
            </span>
          </div>
          <div data-copy-scope className="mt-3">
            <Code>{exerciseFetch}</Code>
            <span className="mt-2 inline-block" data-cta="exercise-api-copy-fetch" data-cta-source="developers-exercise-api">
              <CopyButton label="Copy the fetch example" />
            </span>
          </div>
          <ul className="mt-5 list-disc space-y-2 pl-6 text-[var(--fg)]">
            <li>
              {"License. The exercise records are free-exercise-db’s, and its LICENSE.md is the Unlicense: “"}
              {exerciseNotice}
              {"” The columns this site adds (the step and image counts and the HealthKit and Health Connect types from the crosswalk) are under the dataset’s CC BY 4.0. Every response carries that statement as "}
              <code>licenseNote</code>
              {", the list response carries the Unlicense whole as "}
              <code>sourceTerms</code>
              {", and the "}
              <a href={`/datasets/${exercises.dataset}.md`} className={ext} data-cta="exercise-api-card" data-cta-source="developers-exercise-api">
                dataset card
              </a>
              {" states both."}
            </li>
            <li>
              {"Images. The image URLs point at free-exercise-db’s GitHub repository (raw.githubusercontent.com) at the pinned commit, so they keep naming the bytes that were read; this site copies and serves none of them. Its README says not to assume the images are public domain, so check who owns them before commercial or public use."}
            </li>
            <li>
              {`Static files. Every response is written when the site is built; nothing runs per request. This site promises no rate limit, quota or uptime for them. The list is about ${kb(exerciseListBytes)} before compression, so cache it, or download the `}
              <a href={`/datasets/${exercises.dataset}.json`} className={ext}>
                JSON
              </a>
              {" or "}
              <a href={`/datasets/${exercises.dataset}.csv`} className={ext}>
                CSV
              </a>
              {" file instead of fetching items one by one."}
            </li>
            <li>
              {"Types. The Health Connect columns are copied from the "}
              <Link href="/tools/exercise-taxonomy-crosswalk" className="text-brand-600 hover:text-brand-500">
                exercise taxonomy crosswalk
              </Link>
              {`, which matches by normalized name only: ${exerciseTyped} of the ${exercises.rows.length} exercises carry one, and ${exerciseHk === 0 ? "none" : exerciseHk} a HealthKit type.`}
            </li>
            <li>
              {"In code. "}
              <code>packages/exercise-adapter</code>
              {" in the repository reads this endpoint with its "}
              <code>aifitnessapi()</code>
              {" provider and maps it to the same Exercise type as free-exercise-db, wger and ExerciseDB V1."}
            </li>
          </ul>
        </section>

        <section className="mt-12" id="typed-client" data-api-client>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">A typed TypeScript client</h2>
          <p className="mt-3 text-[var(--fg)]">
            <code>packages/api-client</code> in the repository is a zero-dependency client for these
            endpoints. Its types are generated from <a href={absoluteUrl(OPENAPI_PATH)} className={ext}>the OpenAPI document</a>{" "}
            by <code>scripts/build-api-client.mjs</code>, and the site&rsquo;s build refuses to ship when
            the two disagree, so a renamed or retyped column breaks a type check instead of a client.
            Fields the data does not state are typed <code>| null</code>, the API&rsquo;s rule for
            &ldquo;not stated&rdquo;. It is not published on npm; use it from a clone:
          </p>
          <Code>{`git clone ${REPO}.git
cd aifitnessapi/packages/api-client
npx -p typescript tsc -p tsconfig.build.json   # emits dist/
# then, in your project: npm install /path/to/aifitnessapi/packages/api-client`}</Code>
          <Code>{`import { createClient, ApiError } from "@aifitnessapi/api-client";

const api = createClient(); // https://aifitnessapi.com, globalThis.fetch
const { items } = await api.list("healthkit/types");        // HealthkitType[]
const steps = await api.get("health-connect/records", "StepsRecord");
steps.item.readPermissions;                                   // string | null
await api.find("healthkit/types", "notAType");                // null, not a throw`}</Code>
          <p className="mt-3 text-sm text-[var(--muted)]">
            {all.length} collections, one method per call shape (<code>index</code>, <code>openapi</code>,{" "}
            <code>list</code>, <code>get</code>, <code>find</code>), no retries and no cache of its own: the
            responses are static files with <code>Cache-Control</code>, so the HTTP cache is the cache. Its
            tests run against the site&rsquo;s build output rather than the network, reading every
            collection and one item from each.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">Connect an AI assistant (MCP)</h2>
          <p className="mt-3 text-[var(--fg)]">
            The hosted server needs no key and no OAuth. In Claude Code, add it with one command:
          </p>
          <Code>{`claude mcp add --transport http aifitnessapi ${mcpUrl}`}</Code>
          <p className="mt-5 text-[var(--fg)]">
            or check it into a project’s <code>.mcp.json</code> so a whole team gets it:
          </p>
          <Code>{remoteJson}</Code>
          <p className="mt-5 text-[var(--fg)]">
            Any other client that supports the Streamable HTTP transport connects to the same URL; use its
            own setting for a remote server. Without a client, the protocol is plain JSON over POST, and in
            stateless mode a tool call needs no session first:
          </p>
          <Code>{rpc({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "healthkit_type", arguments: { query: "stepCount" } } })}</Code>

          <h3 className="mt-8 text-lg font-semibold text-[var(--fg)]">The tools</h3>
          <dl className="mt-3 divide-y divide-[var(--border)]" data-mcp-tools>
            {TOOLS.map((t) => (
              <div key={t.name} className="py-3">
                <dt className="font-mono text-sm font-semibold text-[var(--fg)]">{t.name}</dt>
                <dd className="mt-1 text-sm text-[var(--muted)]">{t.description}</dd>
              </div>
            ))}
          </dl>

          <h3 className="mt-8 text-lg font-semibold text-[var(--fg)]">Run it locally over stdio</h3>
          <p className="mt-3 text-[var(--fg)]">
            The stdio server runs the same tools from the same code, against the datasets bundled in the
            package, so it works offline and a pinned version keeps answering what that version said.{" "}
            {NPM_PUBLISHED
              ? "Install it with npx:"
              : `As of ${formatDate(NPM_CHECKED)} @aifitnessapi/mcp is not published on npm, so run it from a clone of the repository:`}
          </p>
          {NPM_PUBLISHED ? null : (
            <Code>{`git clone ${REPO}.git
cd aifitnessapi/mcp && npm ci
claude mcp add --transport stdio aifitnessapi -- node "$PWD/src/index.js"`}</Code>
          )}
          <p className="mt-5 text-[var(--fg)]">
            {NPM_PUBLISHED
              ? "Or in a client's JSON configuration:"
              : "Once the package is on npm, this configuration replaces the clone:"}
          </p>
          <Code>{npxJson}</Code>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Server {SERVER_INFO.name} {SERVER_INFO.version}. Both servers answer the same questions the same
            way; if they ever disagree, the hosted one has newer data.
          </p>
        </section>

        <AiRulesDownloads />

        <section className="mt-12 space-y-4 text-[var(--fg)]" data-llms-files>
          <h2 className="text-2xl font-bold tracking-tight">Text and answer files for language models</h2>
          <p>
            The same pages are also published as plain text and JSON for assistants that read rather than
            call. <a href={absoluteUrl("/llms.txt")} className={ext}>/llms.txt</a> is a curated map, held
            under 50 KB by the build: the most-visited pages by Search Console, the pricing, alternatives,
            comparison and integration pages, and every section below.{" "}
            <a href={absoluteUrl("/llms-index.txt")} className={ext}>/llms-index.txt</a> lists every page
            with its answer ({kb(indexText)}).{" "}
            <a href={absoluteUrl("/llms-full.txt")} className={ext}>/llms-full.txt</a> carries every
            page’s answer and FAQs in one file ({kb(fullText)}), and{" "}
            <a href={absoluteUrl("/answers.json")} className={ext}>/answers.json</a> the same as structured
            records ({kb(answersText)}); both are also split by section, listed at{" "}
            <a href={absoluteUrl("/answers/index.json")} className={ext}>/answers/index.json</a> with
            counts and review dates. Each section file holds the same records as its part of the whole.
          </p>
          <div className="overflow-x-auto">
            <table className="mt-2 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="py-2 pr-4 font-semibold">Section</th>
                  <th className="py-2 pr-4 font-semibold">Full text</th>
                  <th className="py-2 font-semibold">Answers</th>
                </tr>
              </thead>
              <tbody>
                {llmsSections.map((s) => {
                  const a = answerFiles.get(s.id);
                  return (
                    <tr key={s.id} className="border-b border-[var(--border)]">
                      <td className="py-2 pr-4">{s.title}</td>
                      <td className="py-2 pr-4">
                        <a href={absoluteUrl(`/llms-full/${s.id}.txt`)} className={ext}>{`/llms-full/${s.id}.txt`}</a>{" "}
                        ({kb(fullSectionText(s))})
                      </td>
                      <td className="py-2">
                        {a ? (
                          <>
                            <a href={a.url} className={ext}>{`/answers/${a.id}.json`}</a> ({a.count} records)
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
                {answerOnly.map((a) => (
                  <tr key={a.id} className="border-b border-[var(--border)]">
                    <td className="py-2 pr-4">{a.title}</td>
                    <td className="py-2 pr-4">—</td>
                    <td className="py-2">
                      <a href={a.url} className={ext}>{`/answers/${a.id}.json`}</a> ({a.count} records)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-12 space-y-4 text-[var(--fg)]">
          <h2 className="text-2xl font-bold tracking-tight">License and attribution</h2>
          <p>
            The data is{" "}
            <a href={LICENSE_URL} rel="license noopener" className="text-brand-600 hover:text-brand-500">
              Creative Commons Attribution 4.0
            </a>
            : reuse it, including commercially, and credit aifitnessapi.com with a link to the page or
            dataset you used. Every response carries <code>license</code>, <code>attribution</code>,{" "}
            <code>source</code> and a ready-made <code>citeAs</code> string. Vendor text quoted in the
            data, such as Apple’s and Google’s descriptions, is reproduced to identify the API surface and
            remains theirs.
          </p>
          {all
            .filter((c) => c.doc.licenseNote)
            .map((c) => (
              <p key={c.path} data-api-licence-note={c.path}>
                <strong>{c.title}:</strong> {c.doc.licenseNote}{" "}
                {c.doc.sourceTerms
                  ? "Every response from this collection carries that note as licenseNote, and the collection response carries the source’s notice, verbatim, as sourceTerms."
                  : "Every response from this collection carries that note as licenseNote."}
              </p>
            ))}
        </section>

        <section className="mt-12 space-y-4 text-[var(--fg)]">
          <h2 className="text-2xl font-bold tracking-tight">Rates, caching and versions</h2>
          <p>
            Every /api/v1 response is a file written when the site is built, not computed per request,
            and is sent with <code>Cache-Control: {CACHE_CONTROL}</code>. There are no keys and no quotas
            of ours; please cache responses, and download the dataset instead of fetching every item one by
            one. Collections are served whole, with no pagination: the largest, {largest.c.title}, is about{" "}
            {kb(largest.bytes)} before compression. The MCP endpoint is the one part that runs per request,
            as a short stateless function.
          </p>
          <p>
            The path carries the interface version (v1). The data carries its dataset edition, shown in
            every response, and field names are the datasets’ own column names. An unknown id answers
            HTTP 404 with the site’s HTML not-found page, so check the status code before parsing.
          </p>
        </section>

        <section className="mt-12 space-y-4 text-[var(--fg)]">
          <h2 className="text-2xl font-bold tracking-tight">Only verified data, and it says so</h2>
          <p>
            No API response is computed per request and nothing is inferred to fill a gap. Every value is
            copied from a published dataset row, every row links the page that carries its sourced claim,
            and a field the site could not verify is <code>null</code>: never zero, never a guess. The MCP
            tools follow the same rule: when the data has no answer, the tool says so instead of producing a
            plausible one. How the data is verified is on{" "}
            <Link href="/methodology" className="text-brand-600 hover:text-brand-500">our methodology page</Link>, and what the
            build refuses to publish is on{" "}
            <Link href="/gates" className="text-brand-600 hover:text-brand-500">the gates page</Link>.
          </p>
        </section>

        <section className="mt-14">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">Frequently asked questions</h2>
          <div className="mt-6 divide-y divide-[var(--border)]">
            {FAQS.map((f, i) => (
              <div key={f.q} id={`faq-${i + 1}`} className="scroll-mt-24 py-5">
                <h3 className="text-base font-semibold text-[var(--fg)]">{f.q}</h3>
                <p className="mt-2 text-[var(--muted)]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-10 text-sm text-[var(--muted)]">
          Published by {site.name}. Independent and not sponsored; this site is funded by KinesteX, which is
          one row of the API directory and is recorded there on the same terms as every other product.
        </p>
      </div>
    </Container>
  );
}
