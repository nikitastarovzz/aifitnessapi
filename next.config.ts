import type { NextConfig } from "next";
import fs from "node:fs";
import path from "node:path";

/**
 * Cluster base paths that have markdown mirrors. Kept as a literal because
 * next.config cannot import the TS data modules; `scripts/qa.mjs` asserts this
 * list matches the cluster registry, so it cannot silently drift.
 */
const CLUSTERS = [
  "fitness-apis",
  "guides",
  "build",
  "integrate",
  "fix",
  "learn",
  "alternatives",
  "compliance",
  "migrate",
  "pricing",
  "compare",
  "data",
  "motion",
  "ai",
  "architecture",
  "test",
  "cookbook",
  "devices",
  "engagement",
  "watch-apps",
  "accessibility",
  "audio-coaching",
  "healthkit-queries",
  "phone-sensors",
  "health-connect-api",
  "own-your-data",
];

const SITE = "https://aifitnessapi.com";

/**
 * Non-cluster pages with a markdown mirror at `<page>.md`
 * (src/lib/pageMirrors, ops/MORE-30-2026-11-05.md item 20). The mirrors are
 * route folders, so they need no rewrite; this list only gives each page the
 * same Link header a cluster spoke sends. It is read from those folders:
 * every `<name>.md/route.ts` folder under src/app, outside a dynamic segment, is one
 * mirror, so adding a mirror's route folder is all it takes. (A page whose
 * address has a dynamic segment, /digest/[month]/digest.md, has no fixed
 * path to list.) qa's GEO-PAGE-MD-HEADER still checks the served header of
 * every built mirror.
 */
function pageMirrors(): string[] {
  const out: string[] = [];
  const walk = (dir: string, route: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory() || /^[[_(]/.test(e.name)) continue;
      const child = path.join(dir, e.name);
      if (e.name.endsWith(".md")) {
        if (fs.existsSync(path.join(child, "route.ts"))) out.push(`${route}/${e.name.slice(0, -3)}`);
      } else {
        walk(child, `${route}/${e.name}`);
      }
    }
  };
  walk(path.join(process.cwd(), "src", "app"), "");
  return out.sort();
}
const PAGE_MIRRORS = pageMirrors();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // No page imports next/image (every image is a plain <img>, a route-served
  // SVG or a next/og ImageResponse), so the optimizer had nothing of ours to
  // serve. What it did do: the old `remotePatterns: [{ hostname: "**" }]` let
  // /_next/image?url=<any https URL> fetch, resize and cache images from any
  // host on the internet, billed to us — unbounded compute anyone could drive,
  // on a plan that was paused while this was live. `unoptimized` turns the
  // endpoint off (next start answers it with a 404). If next/image is ever
  // adopted, list the exact hosts it needs instead of a wildcard.
  images: { unoptimized: true },
  async redirects() {
    return [
      // NOTE: canonical host (www vs apex) is handled at the Vercel domain
      // level, NOT here. An app-level host redirect here fought a
      // platform-level redirect going the other way and produced an infinite
      // loop (ERR_TOO_MANY_REDIRECTS). Host canonicalization belongs in one
      // place — the Vercel dashboard — so this file must not do it.
      { source: "/posts", destination: "/blog", permanent: true },
      { source: "/articles", destination: "/blog", permanent: true },
      // The ten-row matrix page was superseded by the generated record
      // reference (one page per Health Connect record class); its unique
      // FAQs and traps moved to /matrix.
      { source: "/health-connect-records", destination: "/health-connect", permanent: true },
      // MediaPipe vs MoveNet was folded into the pose roundup's head-to-head
      // section (ops/GROWTH-30-2026-10-12.md #18), then given its own
      // comparison page (ops/TRIPLE-DOWN-2026-10-22.md), where the old address
      // now goes. The markdown mirror follows.
      { source: "/motion/mediapipe-vs-movenet", destination: "/compare/mediapipe-vs-movenet", permanent: true },
      { source: "/motion/mediapipe-vs-movenet.md", destination: "/compare/mediapipe-vs-movenet.md", permanent: true },
      // Twelve blog posts Google never showed were folded into the pages that
      // own their topics (ops/GROWTH-30-2026-10-12.md #20). Each .md address
      // follows to the destination's markdown mirror where one exists, and to
      // the page itself where none does.
      { source: "/blog/ten-metrics-two-platforms", destination: "/matrix", permanent: true },
      { source: "/blog/ten-metrics-two-platforms.md", destination: "/matrix", permanent: true },
      { source: "/blog/react-native-health-stale", destination: "/libraries/react-native-health", permanent: true },
      { source: "/blog/react-native-health-stale.md", destination: "/libraries/react-native-health", permanent: true },
      { source: "/blog/how-we-verify", destination: "/methodology", permanent: true },
      { source: "/blog/how-we-verify.md", destination: "/methodology", permanent: true },
      { source: "/blog/healthkit-sum-or-average", destination: "/tools/aggregation-checker", permanent: true },
      { source: "/blog/healthkit-sum-or-average.md", destination: "/tools/aggregation-checker", permanent: true },
      { source: "/blog/healthkit-nutrition-is-biggest", destination: "/healthkit/nutrition", permanent: true },
      { source: "/blog/healthkit-nutrition-is-biggest.md", destination: "/healthkit/nutrition", permanent: true },
      { source: "/blog/healthkit-mobility-types-unused", destination: "/healthkit/mobility", permanent: true },
      { source: "/blog/healthkit-mobility-types-unused.md", destination: "/healthkit/mobility", permanent: true },
      { source: "/blog/google-fit-timeline", destination: "/google-fit-shutdown", permanent: true },
      { source: "/blog/google-fit-timeline.md", destination: "/google-fit-shutdown", permanent: true },
      { source: "/blog/free-fitness-apis-are-expensive", destination: "/pricing/are-fitness-apis-free", permanent: true },
      { source: "/blog/free-fitness-apis-are-expensive.md", destination: "/pricing/are-fitness-apis-free.md", permanent: true },
      { source: "/blog/fitness-api-integration-order", destination: "/build/fitness-app-tech-stack", permanent: true },
      { source: "/blog/fitness-api-integration-order.md", destination: "/build/fitness-app-tech-stack.md", permanent: true },
      { source: "/blog/confirmed-vs-reported", destination: "/changes", permanent: true },
      { source: "/blog/confirmed-vs-reported.md", destination: "/changes", permanent: true },
      { source: "/blog/building-the-healthkit-dataset", destination: "/healthkit-category-values", permanent: true },
      { source: "/blog/building-the-healthkit-dataset.md", destination: "/healthkit-category-values", permanent: true },
      { source: "/blog/health-app-without-health-data", destination: "/build/fitness-app-tech-stack", permanent: true },
      { source: "/blog/health-app-without-health-data.md", destination: "/build/fitness-app-tech-stack.md", permanent: true },
      // The launch announcement was folded into /about, which owns what the
      // site is and who it is for (ops/SEO-10-2026-10-27.md item 4b). Google
      // last showed it in the July window and neither engine since; it held no
      // fact /about lacks, so nothing moved. /about has no markdown mirror, so
      // the .md address follows to the page itself, as #20's posts did.
      { source: "/blog/welcome-to-aifitnessapi", destination: "/about", permanent: true },
      { source: "/blog/welcome-to-aifitnessapi.md", destination: "/about", permanent: true },
    ];
  },
  async rewrites() {
    // The llms.txt proposal asks for the markdown version of a page to live at
    // the page's own URL with `.md` appended, and for directory-style URLs to
    // use `index.md`. Our mirrors are generated under /md/*, so these rewrites
    // expose them at the conventional addresses without duplicating the
    // generator. /md/* stays working for anything already pointing at it.
    return [
      { source: "/index.md", destination: "/md/index" },
      // The blog is not in CLUSTERS (that list is asserted against the cluster
      // registry), so its mirrors are wired explicitly.
      { source: "/blog.md", destination: "/md/blog" },
      { source: "/blog/:slug.md", destination: "/md/blog/:slug" },
      ...CLUSTERS.map((c) => ({ source: `/${c}.md`, destination: `/md/${c}` })),
      ...CLUSTERS.map((c) => ({
        source: `/${c}/:slug.md`,
        destination: `/md/${c}/:slug`,
      })),
      // The Portuguese edition's mirrors (src/app/pt-br/md), at the same
      // convention: the translated page's URL with `.md` appended.
      { source: "/pt-br/:cluster/:slug.md", destination: "/pt-br/md/:cluster/:slug" },
    ];
  },
  async headers() {
    // Same discovery relations as the <link> tags, for clients that read
    // headers instead of parsing HTML (curl, HEAD requests, fetchers).
    const describedBy = {
      key: "Link",
      value: `<${SITE}/llms.txt>; rel="describedby"; type="text/plain"`,
    };
    // Header rules match the path as requested, before any rewrite, and an
    // unconstrained `:slug` is "anything but a slash" — so `/fix/x.md`
    // matched `/fix/:slug` with slug "x.md", and every markdown mirror
    // advertised `/fix/x.md.md` as its alternate, a URL that 404s. Real slugs
    // are lowercase words joined by hyphens (every registry slug and post
    // filename was checked against this class), so the param refuses the dot.
    // `opengraph-image` is excluded for the same reason: it is each hub's OG
    // image route, matched by the same rule, and has no markdown twin.
    const SLUG = "(?!opengraph-image$)[a-z0-9-]+";
    return [
      // The markdown mirrors send their own single Link header (canonical +
      // describedby) from src/app/md/[...path]/route.ts. If this catch-all
      // also matched them, the response would carry a second, different Link
      // value. So it skips anything under /md/, and any path ending in `.md`
      // (/index.md, /blog.md, /fix.md, /fix/<slug>.md), which is how those
      // requests look when header rules see them. `.*` with an empty match
      // keeps `/` itself covered, as `/:path*` did.
      // The Portuguese mirrors' implementation address (/pt-br/md/*) is skipped
      // for the same reason.
      { source: "/:path((?!md(?:/|$))(?!pt-br/md(?:/|$))(?!.*\\.md$).*)", headers: [describedBy] },
      {
        source: `/blog/:slug(${SLUG})`,
        headers: [
          {
            key: "Link",
            value:
              `<${SITE}/blog/:slug.md>; rel="alternate"; type="text/markdown", ` +
              `<${SITE}/llms.txt>; rel="describedby"; type="text/plain"`,
          },
        ],
      },
      // Both relations in one value: a second header entry with the same key
      // replaces the first rather than adding to it, so the spoke rule has to
      // restate describedby or cluster pages would lose it.
      ...CLUSTERS.map((c) => ({
        source: `/${c}/:slug(${SLUG})`,
        headers: [
          {
            key: "Link",
            value:
              `<${SITE}/${c}/:slug.md>; rel="alternate"; type="text/markdown", ` +
              `<${SITE}/llms.txt>; rel="describedby"; type="text/plain"`,
          },
        ],
      })),
      // Pages with a mirror outside the clusters: an exact-path rule each, so
      // it never matches the `.md` address itself.
      ...PAGE_MIRRORS.map((p) => ({
        source: p,
        headers: [
          {
            key: "Link",
            value:
              `<${SITE}${p}.md>; rel="alternate"; type="text/markdown", ` +
              `<${SITE}/llms.txt>; rel="describedby"; type="text/plain"`,
          },
        ],
      })),
      // The Portuguese edition (ops/SEO-10-2026-10-27.md item 10): its pages
      // say their language in the HTTP header as well as in <html lang>, and
      // a translated spoke names its own markdown mirror like an English one.
      {
        source: "/pt-br/:path*",
        headers: [{ key: "Content-Language", value: "pt-BR" }],
      },
      {
        source: `/pt-br/:cluster([a-z-]+)/:slug(${SLUG})`,
        headers: [
          {
            key: "Link",
            value:
              `<${SITE}/pt-br/:cluster/:slug.md>; rel="alternate"; type="text/markdown", ` +
              `<${SITE}/llms.txt>; rel="describedby"; type="text/plain"`,
          },
        ],
      },
      // The OpenSearch descriptor is for browsers (the <link rel="search"> in
      // every page's head), not for a results page, yet Google showed it 26
      // times in the 28 days to 2026-10-24 for "fitness api" at position 50
      // (ops/SEO-10-2026-10-27.md item 8). An XML file cannot carry a robots
      // meta, so the header says it; browsers ignore X-Robots-Tag and keep
      // reading the file. qa's OPENSEARCH-NOINDEX holds this rule in place.
      // Plain-text copies of the pages (.md mirrors, llms*.txt, the answers and
      // search JSON) repeat text that is already on an HTML page. Google is
      // told not to index them, so a copy cannot stand in for a page that is
      // noindex (ops/GSC-DROP-2026-12-21.md, second pass). Only googlebot is
      // named: other engines and AI assistants keep reading them as before.
      ...["/:path*.md", "/md/:path*", "/pt-br/md/:path*", "/:file(llms.*\\.txt)", "/llms-full/:path*", "/:file(answers|search-index|search-index-pages|claims).json"].map(
        (source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "googlebot: noindex" }] }),
      ),
      {
        source: "/opensearch.xml",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      // The read-only JSON API (src/app/api/v1). Its GET responses carry their
      // own CORS and cache headers; this rule is for preflights, which Next
      // answers itself, because a route file that exported OPTIONS would stop
      // being static. A plain GET from a browser never needs one.
      {
        source: "/api/v1/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, HEAD, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "*" },
          { key: "Access-Control-Max-Age", value: "86400" },
        ],
      },
    ];
  },
};

export default nextConfig;
