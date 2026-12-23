import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/Container";
import Breadcrumbs from "@/components/Breadcrumbs";
import ClusterHero from "@/components/ClusterHero";
import AppleHealthExplorer, { type HkLookup } from "@/components/tools/AppleHealthExplorer";
import { HK_IDENTIFIERS, HK_FETCHED_ON } from "@/data/healthkitIdentifiers";
import { hkGroupRowHref, hkIdentifierPagePath } from "@/data/hkIdentifierPages";
import { pageMirrorAlternates } from "@/lib/pageMirrors/alternates";
import { site } from "@/lib/site";
import { toolGraph, publishedDate } from "@/lib/schema";

/**
 * /tools/apple-health-explorer — open an iPhone Health export in the browser
 * (ops/AUDIENCE-30-2026-11-05.md item 12).
 *
 * Fact discipline. Apple's iPhone User Guide (read 2026-11-05 and again
 * 2026-12-23, unchanged on both points) gives the export steps and says the export is XML; it publishes no schema for the
 * file. So this page states what the reader does (which elements and
 * attributes it reads, by name) as the tool's own behavior, not as Apple's
 * format documentation. Type names come from the generated
 * src/data/healthkitIdentifiers.ts (Apple's documentation JSON), and each
 * type links to its identifier page or its group-page row. The poster and the
 * AI-ready file follow a rule of this tool's own (one source per day), stated
 * beside Apple's sentence on how HealthKit's statistics queries merge sources
 * (HKStatistics documentation, read 2026-12-23).
 */

const PATH = "/tools/apple-health-explorer";
const UPDATED = "2026-12-23";
// Stays within 45 characters: the layout appends the site suffix.
const TITLE = "Apple Health Export Explorer (No Upload)";
const DESCRIPTION =
  "Open your iPhone Health export.zip or export.xml in the browser: record types, counts, date ranges, sources, a daily chart and CSV per type. No upload.";
const APPLE_STATS = "https://developer.apple.com/documentation/healthkit/hkstatistics";
const APPLE_GUIDE = "https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: pageMirrorAlternates(PATH),
  openGraph: {
    type: "website",
    title: TITLE,
    description:
      "Read a Health app export on your own computer: every record type with counts and dates, sources and devices, a daily chart, and a CSV per type.",
    url: PATH,
    images: ["/opengraph-image"],
  },
};

const linkCls = "font-medium text-brand-600 hover:text-brand-500";

/** Objective-C constant (as written in export.xml) → name, abstract and site page. */
function buildLookup(): HkLookup {
  const out: HkLookup = {};
  for (const id of HK_IDENTIFIERS) {
    out[id.objc] = {
      name: id.case,
      abstract: id.abstract,
      href: hkIdentifierPagePath(id.case) ?? hkGroupRowHref(id),
      aggregation: id.aggregation,
    };
  }
  return out;
}

export default function AppleHealthExplorerPage() {
  const jsonLd = toolGraph({
    path: PATH,
    name: TITLE,
    alternativeHeadline: "read an iPhone Health export without uploading it",
    description: DESCRIPTION,
    datePublished: publishedDate("tools/apple-health-explorer", UPDATED),
    dateModified: UPDATED,
    webPage: { lastReviewed: UPDATED },
  });
  const lookup = buildLookup();

  return (
    <Container className="py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mx-auto max-w-4xl">
        <Breadcrumbs
          trail={[
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Apple Health export explorer", path: PATH },
          ]}
        />
        <ClusterHero label="Free Tool" seed={7} />

        <h1 className="text-4xl font-bold leading-tight tracking-tight text-[var(--fg)] sm:text-5xl">
          Apple Health export explorer
        </h1>

        <p id="answer" className="speakable mt-4 leading-relaxed text-[var(--muted)]">
          This tool opens the file the iPhone Health app makes when you tap Export All Health Data, in your
          browser, without uploading it. It draws a poster of your year, one mark per day, that you can save as a
          print-size PNG, a social card or an SVG; writes a short Markdown summary you can give to an AI assistant;
          and lists every record type with its count, dates, units and sources, a daily chart and a CSV download.
          Pick the export.zip or the export.xml inside it: a background worker reads it in chunks, so a file of
          hundreds of megabytes does not have to fit in memory. A synthetic sample lets you try it with no data of
          your own.
        </p>

        <section data-tool="apple-health-explorer" aria-label="Apple Health export explorer">
          <AppleHealthExplorer lookup={lookup} />
        </section>

        <section className="mt-14 max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">Making the export</h2>
          <p className="mt-4 leading-relaxed text-[var(--muted)]">
            Apple&rsquo;s{" "}
            <a href={APPLE_GUIDE} className={linkCls} rel="noopener">
              iPhone User Guide
            </a>{" "}
            gives the steps: in the Health app, tap Summary, then your picture or initials, then Export All
            Health Data, and choose a method for sharing. Apple says this exports{" "}
            <q>all of your health and fitness data from Health in XML format</q>. Send it to a computer with whichever sharing method suits you, then open it here. The full how-to, and the equivalents for Health Connect, Garmin, Fitbit,
            Oura and others, is at{" "}
            <Link href="/own-your-data/apple-health-export" className={linkCls}>
              how to export Apple Health data
            </Link>
            .
          </p>
        </section>

        <section className="mt-14 max-w-3xl" id="one-source-per-day">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">How the poster and the summary count a day</h2>
          <p className="mt-4 leading-relaxed text-[var(--muted)]">
            An iPhone and an Apple Watch both record the steps of the same walk, and the export holds both sets.
            Adding every row counts the walk twice. Inside HealthKit, Apple says its statistics queries{" "}
            <q>automatically merge the data from all of your data sources before performing the calculations</q> (
            <a href={APPLE_STATS} className={linkCls} rel="noopener">
              HKStatistics
            </a>
            ). The export does not carry the result of that merge, so the poster and the summary use a simpler rule:
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-[var(--muted)]">
            <li>
              Steps, distance, energy and exercise minutes: each source is added up on its own, and the day takes the
              single source with the highest total. Two devices are never added together. If you left the phone at
              home for a run and the watch on the charger afterward, neither saw the whole day, and the number is
              lower than what you did.
            </li>
            <li>
              Heart rate and other readings: the mean of the readings from the source with the most readings that day.
            </li>
            <li>
              Sleep: only the Asleep stages count. Overlapping stretches from one source are merged, then the source
              with the most time asleep is kept. A night runs from noon to noon and carries the date it ends.
            </li>
            <li>
              A day with no record is marked as no data and left out of averages. It is never drawn or written as zero.
            </li>
            <li>
              A source is a source name. Two devices that share one name, or one app that writes the same walk twice,
              are added together, because the file gives no reliable way to tell.
            </li>
          </ul>
          <p className="mt-4 leading-relaxed text-[var(--muted)]">
            So a total here can differ from the one in the Health app. When a year has days with several sources, the
            poster section shows what adding them all would have given next to the number it used.
          </p>
        </section>

        <section className="mt-14 max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">What goes into the assistant file</h2>
          <p className="mt-4 leading-relaxed text-[var(--muted)]">
            The Markdown file has a row per day for the last 365 days of data, a row per week for the 104 weeks before
            that, and a row per month and per year for everything. It states each unit and definition, lists gaps of a
            week or more, gives the number of days behind every average, suggests a few questions, and tells the
            assistant not to diagnose. It is kept under 200 KB; if a long history would pass that, it drops to coarser
            rows. You choose which measures go in. Source names, device names, date of birth and sex are not written to
            it.
          </p>
          <p className="mt-4 leading-relaxed text-[var(--muted)]">
            Making the file sends nothing. Pasting or uploading it to an assistant sends your health data to the company
            that runs it, under that company&rsquo;s own terms, so read those first. The numbers describe activity and
            sensor readings; they are not medical advice and neither is an assistant&rsquo;s answer about them.
          </p>
        </section>

        <section className="mt-14 max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">What the explorer reads, and what it does not</h2>
          <p className="mt-4 leading-relaxed text-[var(--muted)]">
            Apple&rsquo;s guide says the export is XML and stops there; Apple publishes no schema for the file
            that this site could find. So what follows describes this tool, not Apple&rsquo;s format:
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-[var(--muted)]">
            <li>
              It reads start tags named <code className="font-mono text-sm">Record</code>,{" "}
              <code className="font-mono text-sm">Workout</code>,{" "}
              <code className="font-mono text-sm">ActivitySummary</code> and{" "}
              <code className="font-mono text-sm">ExportDate</code>, and their attributes by name:{" "}
              <code className="font-mono text-sm">type</code>, <code className="font-mono text-sm">unit</code>,{" "}
              <code className="font-mono text-sm">value</code>, <code className="font-mono text-sm">sourceName</code>,{" "}
              <code className="font-mono text-sm">device</code>, <code className="font-mono text-sm">startDate</code>,{" "}
              <code className="font-mono text-sm">endDate</code>, and for workouts{" "}
              <code className="font-mono text-sm">workoutActivityType</code> and{" "}
              <code className="font-mono text-sm">duration</code>. Every other element is skipped, including the
              one holding date of birth and sex, which is never read.
            </li>
            <li>
              In a ZIP it reads the central directory and inflates only the entry named export.xml, with the
              browser&rsquo;s own DecompressionStream; any other file in the archive is not opened. If your browser cannot unzip in the page, unzip it yourself and pick export.xml.
            </li>
            <li>
              Days are the calendar date written at the start of each record&rsquo;s start time, the day where it
              happened. Nothing is converted to UTC, which would move late-evening samples to the next day.
            </li>
            <li>
              The chart&rsquo;s default comes from Apple&rsquo;s own description of each type in{" "}
              <Link href="/healthkit-identifiers" className={linkCls}>
                the HealthKit identifier reference
              </Link>{" "}
              (read from Apple&rsquo;s documentation on {HK_FETCHED_ON}): a daily total for a type Apple calls
              cumulative, such as steps, and a daily mean for a discrete one, such as heart rate. Unlike the poster,
              this chart&rsquo;s daily total adds every source, so if a phone and a watch both counted the same walk,
              both are in it. The type table
              shows how many sources wrote each type, and every CSV row keeps its source so you can filter.
            </li>
            <li>
              Every <code className="font-mono text-sm">Record</code> element is counted where it appears, including
              any nested inside another element.
            </li>
          </ul>
        </section>

        <details className="mt-14 max-w-3xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <summary className="cursor-pointer font-semibold text-[var(--fg)]">How this works, and what it sends</summary>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--muted)]">
            <p>
              Nothing is uploaded. The file you pick stays a local file handle: it is passed to a Web Worker in
              this tab, read with <code className="font-mono">Blob.stream()</code>, and reduced to the summary you
              see. The poster is drawn and turned into a PNG in this tab, and the assistant file is assembled here too.
              A CSV is a second pass over the same local file, built in memory and saved by your browser.
              The page has no server code, stores nothing and logs nothing; reloading discards everything. If the
              browser cannot start the worker, the same code runs on the page itself, slower.
            </p>
            <p>
              Opening your own file makes no network request with your data in it. Apart from its own code and the example picture, the tool only downloads something when you
              press &ldquo;Try the synthetic sample&rdquo;, which fetches{" "}
              <a href="/samples/apple-health-export-synthetic.zip" className={linkCls} download>
                apple-health-export-synthetic.zip
              </a>{" "}
              from this site. It is generated by{" "}
              <code className="font-mono">scripts/build-own-data-samples.mjs</code>{" "}from a fixed seed: the
              calendar year 2025 of made-up steps, distance, energy, heart rate, sleep stages, weight and workouts from a
              &ldquo;Synthetic Watch&rdquo;, a &ldquo;Synthetic Phone&rdquo; and a &ldquo;Synthetic Scale App&rdquo;,
              with the watch and phone counting the same walks and a few days missing. It is not anyone&rsquo;s data and
              says nothing about real exports beyond using the same element names this reader looks for.
            </p>
            <p>
              The reader is a few small modules with no dependencies, among them{" "}
              <code className="font-mono">src/lib/appleHealthExport.mjs</code> (the parser) and{" "}
              <code className="font-mono">src/lib/appleHealthDaily.mjs</code> (the one-source rule), tested in{" "}
              <code className="font-mono">scripts/apple-health-export.test.mjs</code> and{" "}
              <code className="font-mono">scripts/apple-health-poster.test.mjs</code>: a tag split at any chunk
              boundary parses the same, entities decode, the skipped elements stay skipped, the CSV row count
              matches the summary, and two sources for one walk count once. For the same job in Python, see the{" "}
              <Link href="/own-your-data#notebooks" className={linkCls}>
                Apple Health notebook
              </Link>
              .
            </p>
          </div>
        </details>

        <p className="mt-8 max-w-3xl text-sm text-[var(--muted)]">
          A free tool from {site.name}. Exporting from every other platform is at{" "}
          <Link href="/own-your-data" className={linkCls}>
            export your own health and fitness data
          </Link>
          . More at{" "}
          <Link href="/tools" className={linkCls}>
            free tools for health-app builders
          </Link>
          .
        </p>
      </div>
    </Container>
  );
}
