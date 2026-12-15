import type { Metadata } from "next";
import HeadTermLinks from "@/components/HeadTermLinks";
import Link from "next/link";
import Container from "@/components/Container";
import Breadcrumbs from "@/components/Breadcrumbs";
import ClusterCta from "@/components/ClusterCta";
import ClusterDisclaimer from "@/components/ClusterDisclaimer";
import ClusterHero from "@/components/ClusterHero";
import HubFreshness from "@/components/HubFreshness";
import EntryBadge from "@/components/EntryBadge";
import HubJsonLd from "@/components/HubJsonLd";
import { HubGlanceTable, HubDirectAnswers } from "@/components/HubGlance";
import { hubQaJsonLd } from "@/data/hubGlance";
import { absoluteUrl } from "@/lib/site";
import { orgRef, publishedDate } from "@/lib/schema";
import { heroSeed } from "@/lib/cluster";
import { getComparison, releasedCompare, COMPARE_PATH, COMPARE_CONFIG } from "@/data/compare";

const UPDATED = "2026-07-23";

/** Every FAQ answer in this cluster, counted from the same data the
 *  /questions index is built from so the two can never disagree. */
const QUESTION_COUNT = releasedCompare().reduce((n, e) => n + e.faqs.length, 0);

export const metadata: Metadata = {
  // Intent first rather than another "Fitness & Health API …" title: Google
  // tested every hub for "fitness api" and ranked none of them
  // (ops/SERP-30-2026-10-12.md #3). The H1 keeps the section's name.
  title: { absolute: "Health API Head-to-Heads: Oura vs WHOOP, Terra vs Rook" },
  // The count is the release set's, so the description cannot drift from the
  // hub it describes (ops/SERP-30-2026-10-12.md #11).
  description: `${releasedCompare().length} developer head-to-heads, Oura vs WHOOP, Fitbit vs Apple Watch, Terra vs Rook and more, compared on data, API access, cost and fit.`,
  alternates: { canonical: COMPARE_PATH },
  openGraph: {
    type: "website",
    title: "Health API Head-to-Heads: Oura vs WHOOP, Terra vs Rook",
    description:
      "Two products, head to head, through the developer lens — what data each exposes via its API, the access model, cost, and which one fits your app.",
    url: COMPARE_PATH,
  },
};

const GROUPS: { title: string; blurb: string; slugs: string[] }[] = [
  {
    title: "Wearable data sources",
    blurb: "Which device data to build on.",
    slugs: [
      "oura-vs-whoop",
      "fitbit-vs-apple-watch",
      "apple-watch-vs-whoop",
      "apple-watch-vs-garmin",
      "strava-vs-garmin-connect",
      "fitbit-vs-oura",
      "whoop-vs-garmin",
      "polar-vs-garmin",
    ],
  },
  {
    title: "Health-data aggregators",
    blurb: "One integration, many devices — which broker.",
    slugs: ["terra-vs-rook", "terra-vs-spike", "rook-vs-spike", "terra-vs-thryve", "terra-vs-sahha", "terra-vs-human-api", "terra-vs-open-wearables"],
  },
  {
    title: "Clinic software and health stores",
    blurb: "Getting a patient's own health data into the software a clinic runs on.",
    slugs: ["cliniko-vs-healthkit"],
  },
  {
    title: "Nutrition & exercise content",
    blurb: "Food databases and exercise libraries.",
    slugs: [
      "nutritionix-vs-edamam",
      "edamam-vs-spoonacular",
      "exercisedb-vs-wger",
      "exercisedb-vs-free-exercise-db",
      "exercisedb-vs-api-ninjas",
      "your-move-vs-exercisedb",
      "your-move-vs-wger",
      "your-move-vs-api-ninjas",
      "your-move-vs-free-exercise-db",
      "usda-fooddata-central-vs-open-food-facts",
    ],
  },
  {
    title: "AI motion tracking SDKs",
    blurb:
      "Camera-based coaching SDKs head-to-head, plus one page that puts KinesteX against every competitor at once. KinesteX funds this site — these pages disclose that up front, are verified from public repos and the vendors' own pages, and each KinesteX page states the criteria behind its verdict next to where the competitor wins.",
    slugs: [
      "kinestex-vs-competitors",
      "kinestex-vs-sency",
      "kinestex-vs-quickpose",
      "kinestex-vs-kemtai",
      "kinestex-vs-asensei",
      "kinestex-vs-posetracker",
      "kinestex-vs-exer-ai",
      "kinestex-vs-mediapipe",
      "quickpose-vs-sency",
    ],
  },
  {
    title: "Pose estimation models",
    blurb:
      "Pose models and platform pose APIs head-to-head, from the model cards, vendor documentation and source repositories. Neither side is KinesteX, which funds this site; each page says so up front.",
    slugs: ["mediapipe-vs-movenet", "mediapipe-vs-yolo-pose", "apple-vision-vs-mediapipe", "ml-kit-vs-mediapipe"],
  },
];

const FAQS = [
  {
    q: "How should a developer compare two fitness APIs?",
    a: "Look past the consumer marketing and compare on what matters for a build: what data each exposes through its API, the access model (free-to-call vs approval-gated, OAuth vs on-device), what the end user must have (a specific device or a paid membership), data freshness and webhooks, and licensing or cost. Each comparison here is framed that way, not as a buyer's review of the hardware.",
  },
  {
    q: "Is a head-to-head the same as an alternatives page?",
    a: "Not quite. A comparison weighs two specific products against each other for a fresh decision; an alternatives page is anchored on one product you're considering replacing and lists the realistic options. If you're evaluating exactly two, start with the comparison; if you're leaving a specific provider, start with its alternatives page.",
  },
  {
    q: "Do these comparisons pick a single winner?",
    a: "Most recommend by use-case rather than naming one product (for example, deep sleep and recovery data vs broad mainstream reach, or one aggregator's coverage vs another's regional strength). The KinesteX pages are the exception: KinesteX funds this site, each of those pages says so in its first line, and each closes with an overall verdict argued from stated criteria, next to a section on where the competitor wins. Every page links to the integration guide for whichever you pick.",
  },
];

export default function ComparePillar() {
  const url = absoluteUrl(COMPARE_PATH);
  const released = releasedCompare();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Fitness & Health API Comparisons",
    description: metadata.description,
    datePublished: publishedDate("compare", UPDATED),
    dateModified: UPDATED,
    author: orgRef(),
    publisher: orgRef(),
    mainEntityOfPage: { "@id": `${url}#collection` },
    url,
    speakable: { "@type": "SpeakableSpecification", cssSelector: ["#answer"] },
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      ...FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
      // The hub's direct answers (src/data/hubGlance.ts); pointer-only
      // questions another page owns are left out.
      ...hubQaJsonLd("/compare", url),
    ],
  };
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: released.map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: e.h1,
      url: absoluteUrl(`${COMPARE_PATH}/${e.slug}`),
    })),
  };

  return (
    <Container className="py-14">
      <HubJsonLd basePath="/compare" description={String(metadata.description)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />

      <div className="mx-auto max-w-2xl">
        <Breadcrumbs trail={[{ name: "Home", path: "/" }, { name: "Comparisons", path: COMPARE_PATH }]} />

        <ClusterHero label="Comparisons" seed={heroSeed(COMPARE_PATH)} />

        <h1 className="text-4xl font-bold leading-tight tracking-tight text-[var(--fg)] sm:text-5xl">
          Fitness &amp; Health API Comparisons
        </h1>

        <HubFreshness entries={released} basePath={COMPARE_PATH} />

        <div
          id="answer"
          className="speakable mt-6 rounded-2xl border border-brand-400/30 bg-brand-500/5 p-5 text-lg leading-relaxed text-[var(--fg)] sm:p-6"
        >
          Deciding between two options? These head-to-heads compare fitness and health data sources
          through the developer lens — what data each exposes via its API, the access model, what your
          users must have, cost, and which one fits your build. Each page recommends by use-case, states
          its criteria where it does name an overall pick, and links to the integration guide for whichever you choose.
        </div>

        <div className="prose prose-neutral mt-10 max-w-none dark:prose-invert prose-a:text-brand-600 hover:prose-a:text-brand-500">
          <p>
            Not weighing two specific products? Browse the{" "}
            <Link href="/fitness-apis">full API landscape</Link> to choose by category, or the{" "}
            <Link href="/alternatives">alternatives</Link>{" "}pages if you&rsquo;re replacing one provider.
            Costs come up throughout — the <Link href="/pricing">pricing</Link> pages go deeper.
          </p>
        </div>

        <HeadTermLinks path="/compare" />

        <HubGlanceTable hub="/compare" />
        <HubDirectAnswers hub="/compare" />

        {GROUPS.map((group) => {
          const items = group.slugs.map((s) => getComparison(s)).filter((e) => e !== undefined);
          if (items.length === 0) return null;
          return (
            <section key={group.title} className="mt-14">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">{group.title}</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">{group.blurb}</p>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {items.map((e) => (
                  <li key={e!.slug}>
                    <Link
                      href={`${COMPARE_PATH}/${e!.slug}`}
                      className="flex h-full flex-col rounded-2xl border border-[var(--border)] p-5 transition-colors hover:border-brand-400 hover:bg-[var(--surface)]"
                    >
                      <span className="font-semibold text-[var(--fg)]">{e!.h1}</span>
                      <span className="mt-2 text-sm text-[var(--muted)]">{e!.metaDescription}</span>
                      <EntryBadge updated={e!.updated} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        <section className="mt-14">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">Frequently asked questions</h2>
          <div className="mt-6 divide-y divide-[var(--border)]">
            {FAQS.map((f) => (
              <div key={f.q} className="py-5">
                <h3 className="text-base font-semibold text-[var(--fg)]">{f.q}</h3>
                <p className="mt-2 text-[var(--muted)]">{f.a}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-[var(--muted)]">
            <Link href="/questions/compare" className="text-brand-600 hover:text-brand-500">
              All {QUESTION_COUNT} questions in {COMPARE_CONFIG.hubLabel}, answered
            </Link>
          </p>
        </section>

        <ClusterCta
          pitch="We compare the fitness and health data sources builders actually choose between — and track when the data, access, or terms shift. Get the comparisons that matter, as they change."
          source="pillar-inline"
          id="cta-compare-pillar"
        />

        <ClusterDisclaimer updated={UPDATED} />
      </div>
    </Container>
  );
}
