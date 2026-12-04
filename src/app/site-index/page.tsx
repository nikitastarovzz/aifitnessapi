import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/Container";
import PageSummary from "@/components/PageSummary";
import { SDK_REPOS } from "@/data/sdkReleases";
import { getAllPosts } from "@/lib/posts";
import { clusterMap, CLUSTER_LABELS } from "@/lib/clusterRegistry";
import { hkPageIdentifiers } from "@/data/hkIdentifierPages";
import { hsPageTypes } from "@/data/hsDataTypePages";
import { LIBRARY_LANDINGS, landingPath } from "@/data/librariesLandings";

const TITLE = "Site index";
const DESCRIPTION =
  "Every page on AIFitnessAPI in one crawlable list: 20 sections of guides, comparisons, integrations and troubleshooting, plus the tools and the blog.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/site-index" },
  // noindex, follow. This page is a crawl aid, not a search destination, and
  // as an indexable page it was doing active harm: 102 impressions, zero
  // clicks, average position 156, while competing against /fitness-apis on
  // four head terms at once ("fitness api", "fitness apis", "workout api",
  // and a long-tail tutorial query it has no business ranking for). Thirteen
  // of our own URLs were splitting "fitness api" between them; this is one of
  // the diluters and the least defensible of them.
  //
  // `follow` is the important half: every link on this page keeps passing
  // equity, so it goes on doing the one job it is good at — making 430 pages
  // reachable in one hop — without bidding against the pages that should win.
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: "/site-index",
    images: ["/opengraph-image"],
  },
};

/** Standalone pages that are not part of any cluster. */
const MAIN = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Search every page and answer" },
  { href: "/apis", label: "Fitness & health API directory" },
  { href: "/market-map", label: "Fitness & health API market map" },
  { href: "/fitness-api-index", label: "Fitness API index: ecosystem signals per product" },
  { href: "/graveyard", label: "The Fitness API Graveyard: shut-down and deprecated APIs" },
  { href: "/research", label: "Fitness API research: original studies" },
  { href: "/research/docs-drift", label: "How often fitness API documentation changes" },
  { href: "/research/shutdown-notice", label: "How much notice fitness API shutdowns gave" },
  { href: "/research/pricing-transparency", label: "Which fitness API vendors publish their prices" },
  { href: "/compare-apis", label: "Compare two APIs side by side" },
  { href: "/daily", label: "Daily health-API developer puzzle" },
  { href: "/picker", label: "Which fitness API should I use? (picker)" },
  { href: "/cost-planner", label: "Fitness API cost planner" },
  { href: "/matrix", label: "HealthKit ↔ Health Connect type reference" },
  { href: "/healthkit-identifiers", label: "Every HealthKit type identifier" },
  {
    href: "/healthkit-identifiers#type-pages",
    label: `HealthKit identifier pages — ${hkPageIdentifiers().length} types with a page of their own`,
  },
  { href: "/healthkit-errors", label: "Every HealthKit error code" },
  { href: "/healthkit", label: "HealthKit data types by group" },
  { href: "/healthkit-versions", label: "HealthKit types by iOS version" },
  { href: "/healthkit-metadata-keys", label: "Every HealthKit metadata key" },
  { href: "/health-connect", label: "Health Connect record types" },
  { href: "/health-connect/permissions", label: "Every Health Connect permission string" },
  { href: "/health-connect/aggregate-metrics", label: "Every Health Connect aggregate metric" },
  { href: "/error-codes", label: "HealthKit & Health Connect error codes" },
  { href: "/error-codes/health-connect", label: "Health Connect error codes" },
  { href: "/health-connect-releases", label: "Health Connect SDK releases" },
  { href: "/wear-os-data-types", label: "Every Wear OS Health Services data type" },
  { href: "/pose-keypoints", label: "Every pose-estimation keypoint index, by scheme" },
  {
    href: "/wear-os-data-types#type-pages",
    label: `Wear OS data type pages — ${hsPageTypes().length} constants with a page of their own`,
  },
  { href: "/google-health-api", label: "Google Health API reference: every data type" },
  { href: "/google-health-api/scopes", label: "Every Google Health API scope" },
  { href: "/google-health-api/fitbit-web-api-mapping", label: "Fitbit Web API to Google Health API mapping" },
  { href: "/google-health-api/access-and-limits", label: "Google Health API verification and rate limits" },
  { href: "/google-health-api/webhooks", label: "Google Health API webhooks" },
  { href: "/google-health-api/errors", label: "Google Health API error codes" },
  { href: "/health-mcp-servers", label: "MCP servers for health and fitness data" },
  { href: "/bluetooth-fitness", label: "Bluetooth GATT characteristics for fitness devices, byte by byte" },
  { href: "/workout-types", label: "Workout types on HealthKit, Health Connect, Wear OS and the Google Health API, side by side" },
  { href: "/libraries", label: "Open-source health & fitness libraries" },
  ...LIBRARY_LANDINGS.map((l) => ({ href: landingPath(l), label: l.h1 })),
  ...(SDK_REPOS.length > 0 ? [{ href: "/sdk-releases", label: "Health SDK release tracker" }] : []),
  { href: "/day-boundaries", label: "Why “today’s steps” is a bug (live demo)" },
  { href: "/challenge", label: "The 30-second webcam rep challenge" },
  { href: "/changes", label: "Changes & deadlines tracker" },
  { href: "/play/ship-it", label: "Ship It: a fitness-app survival game" },
  { href: "/one-heartbeat", label: "One heartbeat: how a beat becomes JSON" },
  { href: "/alerts", label: "API change alerts — watch what you depend on" },
  { href: "/digest", label: "Monthly digest archive" },
  { href: "/state-of-fitness-apis-2026", label: "The State of Fitness APIs 2026" },
  { href: "/2026", label: "Fitness APIs in 2026: the year in numbers" },
  { href: "/ai-fitness-app", label: "How to build an AI fitness app" },
  { href: "/no-code-fitness-app", label: "Fitness app builder guide: an AI fitness app from APIs" },
  { href: "/google-fit-shutdown", label: "Google Fit shutdown center" },
  { href: "/fitbit-api-shutdown", label: "Fitbit Web API retirement center" },
  { href: "/datasets", label: "Open datasets (CC BY 4.0)" },
  { href: "/developers", label: "Developer API & MCP server" },
  { href: "/badges", label: "Embeds & badges for your site" },
  { href: "/glossary", label: "Glossary" },
  { href: "/blog", label: "Blog" },
  { href: "/methodology", label: "How we verify" },
  { href: "/about", label: "About" },
  { href: "/signup", label: "Newsletter" },
  { href: "/privacy", label: "Privacy" },
];

/**
 * A crawlable HTML map linking every hub, spoke, and post (§4). Linked from
 * the footer so no page is more than ~2 clicks from anywhere.
 *
 * Sections are derived from the cluster registry rather than listed by hand.
 * The hand-written version silently fell four clusters behind — the pages
 * existed, the index that promises "every page" did not know about them —
 * and an index that can go stale is worse than no index, because nothing
 * about it looks wrong.
 */
export default function SiteIndex() {
  const posts = getAllPosts();
  const clusters = Object.entries(clusterMap()).filter(([, entries]) => entries.length > 0);
  const total = clusters.reduce((n, [, entries]) => n + entries.length, 0);

  return (
    <Container className="py-14">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--fg)]">Site index</h1>
        <PageSummary path="/site-index" name="Site index" className="mt-3 text-[var(--muted)]">
          Every page on AIFitnessAPI in one place: {total} pages across {clusters.length}{" "}
          sections, plus the tools and the blog. Generated from the same data the pages
          are, so it cannot fall behind them.
        </PageSummary>

        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
            Main
          </h2>
          <ul className="mt-4 space-y-2">
            {MAIN.map((m) => (
              <li key={m.href}>
                <Link href={m.href} className="text-brand-600 hover:text-brand-500">
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {clusters.map(([basePath, entries]) => (
          <section key={basePath} className="mt-10">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
              {CLUSTER_LABELS[basePath] ?? basePath}{" "}
              <span className="font-normal normal-case tracking-normal">
                ({entries.length} pages)
              </span>
            </h2>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href={basePath} className="text-brand-600 hover:text-brand-500">
                  {CLUSTER_LABELS[basePath] ?? basePath} — section index
                </Link>
              </li>
              {entries.map((e) => (
                <li key={e.slug}>
                  <Link
                    href={`${basePath}/${e.slug}`}
                    className="text-brand-600 hover:text-brand-500"
                  >
                    {e.h1}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {posts.length > 0 && (
          <section className="mt-10">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
              Posts
            </h2>
            <ul className="mt-4 space-y-2">
              {posts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="text-brand-600 hover:text-brand-500">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Container>
  );
}
