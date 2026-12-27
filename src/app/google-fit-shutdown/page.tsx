import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/Container";
import Breadcrumbs from "@/components/Breadcrumbs";
import ClusterCta from "@/components/ClusterCta";
import ClusterHero from "@/components/ClusterHero";
import ContentAge from "@/components/ContentAge";
import MigrationWizard from "@/components/MigrationWizard";
import VendorHubMenu from "@/components/VendorHubMenu";
import { PAGE_H1 } from "@/data/pageTitles";
import { absoluteUrl } from "@/lib/site";
import { orgRef, faqPageJsonLd } from "@/lib/schema";
import SeeAlsoCallout from "@/components/SeeAlsoCallout";

const PATH = "/google-fit-shutdown";
const UPDATED = "2026-12-27";
/** Google's Fit migration guide — the primary source for this page's timeline and paths. */
const GUIDE_URL = "https://developer.android.com/health-and-fitness/health-connect/migration/fit";

export const metadata: Metadata = {
  // SEO-10 item 3 (2026-10-27): the searches are "google fit deprecated" and
  // "when is google fit going away", so the snippet leads with the answer.
  title: { absolute: "Google Fit Shutdown: No End Date Yet for the Fit APIs" },
  description:
    "When is Google Fit going away? No end date is published: Google promises advance notice for the Fit APIs, REST included. Where each use migrates.",
  alternates: { canonical: PATH },
  openGraph: {
    type: "article",
    title: "Google Fit Is Shutting Down: What Google Has and Has Not Dated",
    description:
      "The verified timeline, who is affected, and the migration path for each way you used Fit — on-device, REST, or Wear OS.",
    url: PATH,
    images: ["/opengraph-image"],
  },
};

/**
 * Event hub for the Google Fit turndown. The /fix page owns the symptom
 * ("I hit a deprecation notice"), the /migrate page owns the step-by-step
 * playbook; this page owns the EVENT — timeline, blast radius, and which
 * path applies to which team — and hands down to both.
 *
 * Re-checked 2026-12-27 against Google's Fit migration guide (GUIDE_URL,
 * "Last updated 2026-12-18 UTC"). Until December 2026 the guide said the Fit
 * APIs would be supported until the end of 2026; that line is gone. It now
 * promises "advance notice of when we'll deprecate the Google Fit APIs
 * (including the REST API)" and names NO end date, so neither do we. 2027 is
 * its period for consolidating the consumer apps, never an API end date. The
 * May 1, 2024 sign-up closure is on the guide and on developers.google.com/fit.
 * The per-API successor tables were re-read the same day.
 */

const FAQS = [
  {
    q: "When exactly does Google Fit stop working?",
    a: "No date is published. Google's Fit migration guide (last updated December 18, 2026, read December 27, 2026) says Google will give 'advance notice of when we'll deprecate the Google Fit APIs (including the REST API)' and names no day, month or year. Until December 2026 the guide said the APIs would be supported until the end of 2026; it no longer does. Google recommends that you start migrating now, and a migration under deadline pressure is where data gets lost.",
  },
  {
    q: "Does the Google Fit app on my phone stop too?",
    a: "This page is about the developer APIs that apps integrate, and the consumer app is outside our scope as a developer site. Google's Fit migration guide says that over the course of 2027 Google will consolidate its consumer apps around the Google Health app, starting by letting Google Fit users migrate to it. It gives no date for the Fit app closing. It says apps that let users connect to the Google Fit app can keep maintaining that integration for current users, and that Google will update that section with information on when to deprecate it.",
  },
  {
    q: "Which Google Fit successor applies to which integration?",
    a: "Match the successor to how your integration uses Fit, not to feature lists. Google's Fit migration guide recommends the Google Health API for cloud-based integrations, and lists it for the Fit History and Session APIs on the phone; for inserting a session it also tells mobile apps to write an ExerciseSessionRecord or SleepSessionRecord to Health Connect. Reading mobile steps through the Recording API moves to Health Connect, which the guide describes as on-device storage with no OAuth. Fit on Wear OS moves to Health Services for recording, sensors and session start and stop, while History and session reads and writes go through Health Connect in the phone app. The Goals API has no replacement API. Multi-vendor products should also consider consolidating behind one aggregator instead of migrating Fit in isolation.",
  },
  {
    q: "We built on Fit years ago and it still works. Can we wait?",
    a: "You can, but Google recommends that you start migrating now. Its guide names no end date and promises advance notice, without saying how much. Teams that migrate early do it calmly with both systems running in parallel; teams that wait for the notice do it under pressure with users watching. Our migration guide covers running the old and new paths side by side so nothing is lost.",
  },
];

const PATHS: { who: string; go: string; how: React.ReactNode }[] = [
  {
    who: "Step tracking or a mobile-first Android app",
    go: "Google Health Connect",
    how: (
      <>
        Google&rsquo;s recommended path for step tracking and mobile-first apps, and the listed
        successor for reading mobile steps through the Fit Recording API. Follow{" "}
        <Link href="/migrate/google-fit-to-health-connect">the migration playbook</Link> and{" "}
        <Link href="/integrate/google-health-connect">the Health Connect integration guide</Link>.
        Budget for the semantic differences — manifest permissions instead of OAuth scopes, a default
        read window that Google&rsquo;s Health Connect docs put at 30 days before permission was first
        granted unless you request the history permission, and changed data types;{" "}
        <Link href="/matrix">the type reference</Link> maps them.
      </>
    ),
  },
  {
    who: "Cloud or backend integration (Fit History, Session or REST API)",
    go: "The Google Health API, or an aggregator",
    how: (
      <>
        Google&rsquo;s recommended path for cloud-based integrations, and the listed successor for the
        Fit History and Session APIs: a cloud API on a Google Cloud project with web-application OAuth.
        Health Connect is not the server-side answer, because Google describes its storage as
        on-device. If you would rather not rebuild against the Google Health API, put{" "}
        <Link href="/fitness-apis/health-data-aggregator-apis">a health-data aggregator</Link> in
        front of the devices you care about, or have your app read Health Connect locally and sync
        to your backend — <Link href="/architecture/incremental-sync">the sync architecture
        guides</Link> cover doing that without corrupting history.
      </>
    ),
  },
  {
    who: "Wear OS app",
    go: "Health Services",
    how: (
      <>
        Google&rsquo;s listed path for the Fit API on Wear OS, but its per-API tables split it:
        recording, sensors and starting or stopping sessions move to Health Services, while
        History on the watch is &ldquo;Not applicable. Use Health Connect from your mobile app and
        not the wearable,&rdquo; and session reads and writes go through Health Connect in your phone
        app. Then decide separately how watch data reaches your backend — that is the same
        on-device-store problem as above, not a Fit-specific one.
      </>
    ),
  },
  {
    who: "App using the Goals, Sensor or BLE APIs",
    go: "No direct replacement",
    how: (
      <>
        Google lists these as features without a direct API replacement. For the Goals API its words
        are &ldquo;No replacement API available&rdquo;, on phone and Wear: manage goal tracking and
        daily targets in your own app logic. For the Sensor API it points to the Android Sensors
        framework or the Fused Location Provider API, and for the BLE API to the Android Bluetooth
        APIs directly.
      </>
    ),
  },
  {
    who: "Multi-vendor product (Fit was one of several sources)",
    go: "Consolidate behind an aggregator",
    how: (
      <>
        If you were juggling Fit alongside Fitbit, Garmin or Oura integrations, the turndown is the
        natural moment to <Link href="/migrate/consolidate-wearables-with-aggregator">consolidate
        behind one aggregator</Link>{" "}instead of migrating one integration and keeping four. And if
        one of those sources is the legacy Fitbit Web API, note that it has its own, separate
        retirement: Google&rsquo;s Google Health API page, read on October 31, 2026, lists end of
        support on September 30, 2026 and a full turn-off on November 2, 2026. Google&rsquo;s Fit guide
        lists the Google Health API as its path too — <Link href="/fitbit-api-shutdown">the Fitbit API
        shutdown page</Link> keeps the two events apart.
      </>
    ),
  },
];

export default function GoogleFitShutdownPage() {
  const url = absoluteUrl(PATH);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Google Fit Shutdown: Timeline and Migration Paths",
    description: metadata.description,
    datePublished: "2026-07-31",
    dateModified: UPDATED,
    author: orgRef(),
    publisher: orgRef(),
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    speakable: { "@type": "SpeakableSpecification", cssSelector: ["#answer"] },
  };
  const faqJsonLd = faqPageJsonLd(FAQS);

  return (
    <Container className="py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="mx-auto max-w-2xl">
        <Breadcrumbs trail={[{ name: "Home", path: "/" }, { name: "Google Fit Shutdown", path: PATH }]} />
        <ClusterHero label="Migration Event" seed={4} />

        <h1 className="text-4xl font-bold leading-tight tracking-tight text-[var(--fg)] sm:text-5xl">
          {PAGE_H1[PATH]}
        </h1>

        <div
          id="answer"
          className="speakable mt-6 rounded-2xl border border-brand-400/30 bg-brand-500/5 p-5 text-lg leading-relaxed text-[var(--fg)] sm:p-6"
        >
          Google has published no end date for the Google Fit APIs. Its Fit migration
          guide says it will give advance notice of when it deprecates them, including the REST API,
          and recommends that you start migrating now. Until December 2026 the guide said they would be
          supported until the end of 2026; it no longer does. There is no drop-in replacement: Google&rsquo;s Fit migration guide
          recommends the Google Health API for cloud-based integrations, Health Connect for step
          tracking and mobile-first apps, and Health Services for Wear OS, and lists no replacement
          for the Goals API. New developer sign-ups closed on May 1, 2024.
        </div>

        <section className="mt-10" id="migration-wizard" aria-labelledby="migration-wizard-h">
          <h2 id="migration-wizard-h" className="text-2xl font-bold tracking-tight text-[var(--fg)]">
            Find your migration path in four questions
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Which Fit API you call, and where, decides the destination. The answer quotes Google&rsquo;s Fit
            migration guide for every rule, and its link can be shared with your team.
          </p>
          <div className="mt-5">
            <MigrationWizard currentPath={PATH} />
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">The verified timeline</h2>
          <ol className="mt-6 space-y-4 border-l-2 border-brand-400/40 pl-6">
            <li>
              <p className="font-semibold text-[var(--fg)]">May 1, 2024 — sign-ups closed</p>
              <p className="text-sm text-[var(--muted)]">
                Google&rsquo;s caution in the migration guide: &ldquo;As of May 1, 2024, developers
                cannot sign up to use the Google Fit APIs (including the REST API).&rdquo; Existing
                projects kept working.
              </p>
            </li>
            <li>
              <p className="font-semibold text-[var(--fg)]">December 2026 — the end-of-2026 date is withdrawn</p>
              <p className="text-sm text-[var(--muted)]">
                Google&rsquo;s guide used to say the Fit APIs would only be supported until the end of 2026.
                The version last updated on December 18, 2026 drops that line and gives no other date.
              </p>
            </li>
            <li>
              <p className="font-semibold text-[var(--fg)]">Now — the parallel-running window</p>
              <p className="text-sm text-[var(--muted)]">
                The time to migrate calmly: run Fit and its successor side by side, reconcile the
                data, and cut over when the numbers agree.
              </p>
            </li>
            <li>
              <p className="font-semibold text-[var(--fg)]">No date yet — Google deprecates the Fit APIs</p>
              <p className="text-sm text-[var(--muted)]">
                Google&rsquo;s{" "}
                <a href={GUIDE_URL} className="underline hover:text-[var(--fg)]" rel="nofollow">
                  Fit migration guide
                </a>{" "}
                (last updated December 18, 2026): &ldquo;Over the course of 2027, Google will consolidate
                its consumer apps around the Google Health app. We&apos;ll start by launching the ability
                for Google Fit users to migrate to the Google Health app, and we&apos;ll give you advance
                notice of when we&apos;ll deprecate the Google Fit APIs (including the REST API).&rdquo;
                2027 is the period Google gives for its apps, not an end date for the APIs. (Read on
                developer.android.com, December 27, 2026.)
              </p>
            </li>
          </ol>
        </section>

        <div className="prose prose-neutral mt-12 max-w-none dark:prose-invert prose-a:text-brand-600 hover:prose-a:text-brand-500">
          <h2>The sign-up closure was the signal</h2>
          <p>
            Closing registration to new developers is the cheapest first move a vendor retiring a
            platform has. It creates no support load, no press and no scramble from partners with
            contracts, and nobody files a bug about something they could not sign up for. There is
            no benign reason to stop accepting new developers on a platform you intend to keep. And
            existing integrations kept working after the May 1, 2024 closure above, so a team
            already on Fit had no incident to respond to and no forcing function. With the end-of-2026
            date withdrawn, that closure is still the clearest dated signal Google has given.
          </p>
          <p>
            The check generalizes. For every third-party dependency you hold, ask whether a new
            developer can still sign up for it today; it costs one browser tab per vendor per
            quarter.{" "}
            <Link href="/migrate/migrate-off-a-deprecated-fitness-api">Migrating off a deprecated
            fitness API</Link>{" "}
            is the playbook for acting on what it finds.
          </p>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">
            Where you migrate depends on how you used Fit
          </h2>
          <div className="mt-6 space-y-5">
            {PATHS.map((p) => (
              <div key={p.who} className="rounded-2xl border border-[var(--border)] p-5">
                <p className="text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">{p.who}</p>
                <p className="mt-1 font-bold text-[var(--fg)]">→ {p.go}</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{p.how}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="prose prose-neutral mt-12 max-w-none dark:prose-invert prose-a:text-brand-600 hover:prose-a:text-brand-500">
          <h2>Two pages to go deeper</h2>
          <p>
            If you landed here from a deprecation notice and want the immediate triage, start with{" "}
            <Link href="/fix/google-fit-api-deprecated">the Google Fit deprecation fix page</Link>.
            When you&rsquo;re ready to execute,{" "}
            <Link href="/migrate/google-fit-to-health-connect">the step-by-step migration
            playbook</Link> covers the parallel-run, reconciliation, and cutover — including{" "}
            <Link href="/migrate/keep-users-connected-during-migration">keeping users connected
            while you move</Link>.
          </p>
          <p>
            Reaching Google Fit through a React Native bridge? The{" "}
            <Link href="/libraries/react-native-google-fit">react-native-google-fit package page</Link>{" "}
            quotes what its README says about the shutdown.
          </p>
          <p>
            Google Fit is not the first fitness API to go, and its Goals API is one of several that end
            with no replacement named. <Link href="/graveyard">The Fitness API Graveyard</Link>{" "}lists
            every shut-down, dying and deprecated fitness and health API we could source, each in its
            vendor&rsquo;s own words.
          </p>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">Frequently asked questions</h2>
          <div className="mt-6 divide-y divide-[var(--border)]">
            {FAQS.map((f) => (
              <div key={f.q} className="py-5">
                <h3 className="text-base font-semibold text-[var(--fg)]">{f.q}</h3>
                <p className="mt-2 text-[var(--muted)]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <SeeAlsoCallout path={PATH} />

        <VendorHubMenu path={PATH} placement="end" />

        <ClusterCta
          pitch="Platform turndowns rarely announce their exact final day — they just stop answering. We track the Fit timeline and every other fitness API deprecation as they move. Get the heads-up before your integration becomes the news."
          source="pillar-inline"
          id="cta-google-fit-shutdown"
        />

        <p className="mt-10 text-xs leading-relaxed text-[var(--muted)]">
          {/* The page's only date line. A shutdown timeline expires on a
              calendar, so it flags at 30 days, as /changes does. */}
          The timeline and the successor paths were re-checked against Google&rsquo;s
          Fit migration guide (last updated December 18, 2026) on December 27, 2026
          <ContentAge date={UPDATED} staleAfterDays={30} />, and the 30-day Health Connect read
          window against Google&rsquo;s Health Connect read-data guide the same day. Deprecation
          communications change — check{" "}
          <a href={GUIDE_URL} className="underline hover:text-[var(--fg)]" rel="nofollow">
            Google&rsquo;s current guidance
          </a>{" "}
          before committing a migration plan.
        </p>
      </div>
    </Container>
  );
}
