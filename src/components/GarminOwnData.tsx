import fs from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import Link from "next/link";
import CopyButton from "@/components/CopyButton";
import GarminRouteHash from "@/components/GarminRouteHash";
import { LIBRARIES } from "@/data/libraries";
import {
  BLOB,
  GARMINCONNECT_VERSION,
  KIT_FILE,
  KIT_PATH,
  README_NOTES,
  SOURCES,
} from "@/lib/garminSyncKit.mjs";

/**
 * "Get your own Garmin data": a three-route chooser for the reader who wants
 * their OWN Garmin data, on /fix/garmin-api-personal-use (ClusterPage, English
 * only, outside the entry body) and on /libraries/garminconnect and
 * /libraries/garth (the library template, those two slugs only).
 *
 *  1. Export what you have: Garmin's support FAQ steps and formats, quoted
 *     from the support site's FAQ JSON read 2026-11-30.
 *  2. Pull it on a schedule: public/kit/garmin-daily-sync.py, rendered at
 *     build time by scripts/build-kit.mjs from the garminconnect README.md
 *     and example.py at a pinned tag (src/lib/garminSyncKit.mjs), shown
 *     inline with a copy button and offered as a download.
 *  3. An app for other people: the approval guide, and Garmin's Business FAQ
 *     answer on personal use.
 *
 * Every quote is a row of ops/sources/evidence/fix-garmin-api-personal-use.json.
 * The chooser's state is the URL hash (components/GarminRouteHash); nothing is
 * stored or sent, and no credential ever reaches this site: the script runs on
 * the reader's machine.
 */

export const GARMIN_OWN_DATA_PATHS = ["/fix/garmin-api-personal-use", "/libraries/garminconnect", "/libraries/garth"];

const SOURCE: Record<string, string> = {
  "/fix/garmin-api-personal-use": "garmin-own-data-fix",
  "/libraries/garminconnect": "garmin-own-data-garminconnect",
  "/libraries/garth": "garmin-own-data-garth",
};

const ROUTES = [
  { id: "garmin-route-export", cta: "export", choice: "A one-off copy", title: "Export what you have" },
  { id: "garmin-route-sync", cta: "sync", choice: "An ongoing personal sync", title: "Pull it on a schedule" },
  { id: "garmin-route-program", cta: "program", choice: "An app for other people", title: "Apply for the official program" },
] as const;

const EXPORT_FAQ = "https://support.garmin.com/en-US/?faq=W1TvTPW8JZ6LfJSfK512Q8";
const DATA_FAQ = "https://support.garmin.com/en-US/?faq=q22kMdCbU23NUT2Wmspz16";
const DATA_MANAGEMENT = "https://www.garmin.com/account/datamanagement/";
const GARMIN_TERMS = "https://www.garmin.com/en-US/legal/terms-of-use/";
const PROGRAM_FAQ = "https://developer.garmin.com/gc-developer-program/enterprise/program-faq/";
const PERSONAL_FAQ = "https://developer.garmin.com/gc-developer-program/personal/personal-faq/";
const GARTH_README = "https://github.com/matin/garth/blob/main/README.md";
const READ_ON = "November 30, 2026";

const linkCls = "font-medium text-brand-600 hover:text-brand-500";

/** A quoted passage, in curly quotes. */
function Q({ children }: { children: ReactNode }) {
  return (
    <>
      &ldquo;{children}&rdquo;
    </>
  );
}

function Src({ href, children, cta, source }: { href: string; children: ReactNode; cta?: string; source?: string }) {
  return (
    <a href={href} className={linkCls} rel="noopener" {...(cta ? { "data-cta": cta, "data-cta-source": source } : {})}>
      {children}
    </a>
  );
}

const call = (cite: string) => SOURCES.find((s) => s.cite === cite);

export default function GarminOwnData({ path: here }: { path: string }) {
  const source = SOURCE[here];
  if (!source) return null;
  const onFixPage = here === "/fix/garmin-api-personal-use";
  const onGarth = here === "/libraries/garth";
  const script = fs.readFileSync(path.join(process.cwd(), KIT_FILE), "utf8");
  const lib = LIBRARIES.find((l) => l.slug === "garminconnect");
  const weatherHref = here === "/libraries/garminconnect" ? "#weather" : "/libraries/garminconnect#weather";
  const reads = [
    ["get_stats", "README.md line 231", "daily_stats.csv"],
    ["get_sleep_data", "README.md line 227", "sleep.csv"],
    ["get_heart_rates", "README.md line 205", "heart_rate.csv"],
  ] as const;

  return (
    <section id="own-garmin-data" aria-labelledby="own-garmin-data-heading" className="mt-12 scroll-mt-24 rounded-2xl border border-[var(--border)] p-5">
      <h2 id="own-garmin-data-heading" className="text-2xl font-bold tracking-tight text-[var(--fg)]">
        Get your own Garmin data
      </h2>
      <p className="mt-2 text-[var(--fg)]">
        Three routes, by what you need. Each one is sourced from Garmin&rsquo;s own pages or, for the script, from the
        library&rsquo;s own files, all read on {READ_ON}.
      </p>

      <nav aria-label="Choose a route" className="mt-4 grid gap-2 sm:grid-cols-3">
        {ROUTES.map((r) => (
          <a
            key={r.id}
            href={`#${r.id}`}
            data-garmin-route-choice
            data-cta={`garmin-route-choose-${r.cta}`}
            data-cta-source={source}
            className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm transition-colors hover:border-brand-400 aria-[current=true]:border-brand-500 aria-[current=true]:bg-[var(--surface)]"
          >
            <span className="block font-semibold text-[var(--fg)]">{r.choice}</span>
            <span className="block text-[var(--muted)]">{r.title} →</span>
          </a>
        ))}
      </nav>
      <GarminRouteHash ids={ROUTES.map((r) => r.id)} />

      {/* 1. Export what you have */}
      <details id="garmin-route-export" className="mt-4 scroll-mt-24 rounded-xl border border-[var(--border)] px-4 py-3">
        <summary className="cursor-pointer font-semibold text-[var(--fg)]">A one-off copy: export what you have</summary>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--fg)]">
          <p>
            No code and no API. Garmin&rsquo;s support article{" "}
            <Src href={EXPORT_FAQ} cta="garmin-route-export-guide" source={source}>
              How Do I Export Data Out of Garmin Connect?
            </Src>{" "}
            gives these exports, all from a web browser signed in to Garmin Connect:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>One activity.</strong> Activities, then All Activities, then select the name of the activity, then
              the settings gear icon in the top right corner, then the format from the drop-down menu. Garmin lists
              Export File (<Q>The file type will be in the original file format from the device, typically a .fit file.</Q>),
              Export to TCX, Export to GPX, Export to Google Earth and Export Splits to CSV.
            </li>
            <li>
              <strong>Your activity list as CSV.</strong> Activities, All Activities, then Export CSV at the top right of
              the list. Garmin says <Q>The file will contain a summary of the activities that can be viewed as a spreadsheet or potentially in certain 3rd party programs.</Q>{" "}
              Scrolling to the bottom of the list first exports every activity in it.
            </li>
            <li>
              <strong>One day of wellness data.</strong> Your profile icon in the upper right, Account Settings, Account
              information, then a date at the bottom of the screen and Export. Garmin:{" "}
              <Q>This includes data such as steps, sleep, stress, HRV and more. The data will be exported as original .fit files in a zip folder.</Q>
            </li>
            <li>
              <strong>Weight or blood pressure.</strong> Health Stats, then Weight or Blood Pressure, a date range and
              Export: Garmin says this comes <Q>in a separate report as a CSV file.</Q> Reports can only be exported as
              CSV.
            </li>
            <li>
              <strong>Everything at once.</strong> On{" "}
              <Src href={DATA_MANAGEMENT} cta="garmin-route-export-datamanagement" source={source}>
                Garmin Account Data Management
              </Src>
              , sign in, select Export Your Data, then Request Data Export. Garmin&rsquo;s{" "}
              <Src href={DATA_FAQ}>personal-data article</Src> says the export is a copy of all personal data,{" "}
              <Q>including your profile, fitness activities, order history and information from Garmin applications.</Q>{" "}
              A download link is emailed: <Q>Links typically are sent in 48 hours but can take up to 30 days.</Q> In the
              zip, Garmin says the activity files are under DI_CONNECT, in DI-Connect-Fitness-Uploaded-Files or
              DI-Connect-Uploaded-Files: <Q>Your activities will show as FIT files.</Q>
            </li>
          </ul>
          <p className="text-xs text-[var(--muted)]">
            Read from Garmin&rsquo;s support site on {READ_ON}. We have not opened an export ourselves, so nothing here
            describes the files beyond what Garmin states. Menu names change; if one differs, follow Garmin&rsquo;s
            article.
          </p>
        </div>
      </details>

      {/* 2. Pull it on a schedule */}
      <details id="garmin-route-sync" className="mt-3 scroll-mt-24 rounded-xl border border-[var(--border)] px-4 py-3">
        <summary className="cursor-pointer font-semibold text-[var(--fg)]">An ongoing personal sync: pull it on a schedule</summary>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--fg)]">
          <p>
            Garmin&rsquo;s own route for this is the Garmin Connect Personal API, which its FAQ says{" "}
            <Q>is available for personal use</Q>
            {onFixPage ? (
              <>: the key, the 24-hour token and what we could not verify are on this page above.</>
            ) : (
              <>
                {": "}
                <Link href="/fix/garmin-api-personal-use" className={linkCls} data-cta="garmin-route-personal-api" data-cta-source={source}>
                  Garmin API for personal use
                </Link>{" "}
                covers the key, the 24-hour token and what we could not verify.
              </>
            )}{" "}
            We would start there. If it turns out not to cover what you need, or you already run the unofficial Python
            client, here is a script for your own computer.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>It is unofficial.</strong> garminconnect&rsquo;s README says <Q>{README_NOTES.unofficial.quote}</Q>,
              and none of the Garmin pages this site read mentions it. It signs in with your Garmin email and password:{" "}
              <Q>{README_NOTES.credentials.quote}</Q>
            </li>
            <li>
              <strong>It can break when Garmin changes its login.</strong> Its README says{" "}
              <code className="font-mono text-xs">login()</code>{" "}
              <Q>{README_NOTES.strategies.quote.replace(/^`login\(\)` /, "")}</Q>.{" "}
              {onGarth ? "garth, this page's library, " : "garth, the library it used to depend on, "}
              says in its <Src href={GARTH_README}>README</Src> that Garmin changed its auth flow and{" "}
              <Q>New logins will not work.</Q>
              {" Reported sign-in trouble on garminconnect's repository is counted weekly in the "}
              <a href={weatherHref} className={linkCls}>
                Weather box
              </a>
              .
            </li>
            <li>
              <strong>Tokens are saved on your machine.</strong> After the first login the library saves tokens to{" "}
              <code className="font-mono text-xs">~/.garminconnect/garmin_tokens.json</code> (README: saved
              automatically, mode 0600) and says <Q>{README_NOTES.tokenFile.quote}</Q> It also says{" "}
              <Q>{README_NOTES.autoRefresh.quote}</Q>, which is what lets later runs go unattended. Its{" "}
              <code className="font-mono text-xs">logout()</code>
              {" removes that file but, the README says, does not revoke a token Garmin already issued; it points to Garmin's account security settings for that."}
            </li>
            <li>
              <strong>Check Garmin&rsquo;s terms first.</strong> Read{" "}
              <Src href={GARMIN_TERMS}>Garmin&rsquo;s terms of use</Src> before you automate access to your account. That
              page builds itself in the browser and our snapshot could not capture its text, so we do not summarize it.
            </li>
            <li>
              <strong>Nothing reaches this site.</strong> The script runs on your computer and talks only to Garmin,
              through the library. This page only offers the file; it never sees your email, password, MFA code or
              tokens.
            </li>
          </ul>

          <p>
            What it does: logs in (saved tokens first, else email, a hidden password prompt and an MFA code if your
            account asks), then for each of the last 7 days (<code className="font-mono text-xs">--days</code> to
            change) calls three documented reads and writes one row per day to a CSV in{" "}
            <code className="font-mono text-xs">garmin-data/</code>. Columns are the response&rsquo;s own keys; running
            it again replaces those days&rsquo; rows. The one-second pause between requests is our choice, not a
            documented limit.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                  <th className="py-1 pr-3 font-medium">Call</th>
                  <th className="py-1 pr-3 font-medium">Documented at</th>
                  <th className="py-1 font-medium">Written to</th>
                </tr>
              </thead>
              <tbody>
                {reads.map(([name, cite, file]) => {
                  const s = call(cite);
                  return (
                    <tr key={name} className="border-b border-[var(--border)]">
                      <td className="py-1 pr-3 font-mono">{name}(cdate)</td>
                      <td className="py-1 pr-3">
                        {s ? <Src href={BLOB(s.file, s.line)}>{cite}</Src> : cite}
                      </td>
                      <td className="py-1 font-mono">{file}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Written against garminconnect {GARMINCONNECT_VERSION}, from its{" "}
            <Src href={BLOB("README.md")}>README.md</Src> and <Src href={BLOB("example.py")}>example.py</Src> at that
            release tag, read {READ_ON}. Every library call in the script names the file and
            line it was copied from; the site&rsquo;s checks fail if the script uses a call those lines do not show.
            {lib && lib.latestVersion !== GARMINCONNECT_VERSION
              ? ` The registry's latest is ${lib.latestVersion} (read ${lib.latestPublished}); the script stays pinned to ${GARMINCONNECT_VERSION} until its README is re-read at the new tag.`
              : ""}{" "}
            Requires Python 3.12 or later. Run it once by hand to log in, then schedule it (the file&rsquo;s header has a
            cron line).
          </p>

          <div data-copy-scope className="rounded-xl border border-[var(--border)]">
            <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] px-3 py-2">
              <span className="font-mono text-xs text-[var(--muted)]">garmin-daily-sync.py</span>
              <span className="ml-auto" data-cta="garmin-sync-copy" data-cta-source={source}>
                <CopyButton label="Copy the script" />
              </span>
              <a
                href={KIT_PATH}
                download="garmin-daily-sync.py"
                data-cta="garmin-sync-download"
                data-cta-source={source}
                className="rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--fg)] transition-colors hover:border-brand-400"
              >
                Download .py
              </a>
            </div>
            <pre className="max-h-96 overflow-auto p-3 text-xs leading-relaxed">
              <code>{script}</code>
            </pre>
          </div>
          <p className="text-xs text-[var(--muted)]">MIT License. Not affiliated with Garmin or with garminconnect&rsquo;s authors.</p>
        </div>
      </details>

      {/* 3. Apply for the official program */}
      <details id="garmin-route-program" className="mt-3 scroll-mt-24 rounded-xl border border-[var(--border)] px-4 py-3">
        <summary className="cursor-pointer font-semibold text-[var(--fg)]">An app for other people: apply for the official program</summary>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--fg)]">
          <p>
            Reading other people&rsquo;s Garmin data means Garmin&rsquo;s Connect Developer Program, which is
            approval-based:{" "}
            <Link href="/fix/garmin-api-approval" className={linkCls} data-cta="garmin-route-approval" data-cta-source={source}>
              Garmin API access: approval guide
            </Link>{" "}
            has the pre-flight checklist and developers&rsquo; reports of applying. For your own data alone, Garmin&rsquo;s{" "}
            <Src href={PROGRAM_FAQ}>program FAQ</Src> asks <Q>What if I would like API access to my data for personal use?</Q>{" "}
            and answers <Q>Please visit the Garmin Connect Personal API for more information.</Q> The{" "}
            <Src href={PERSONAL_FAQ}>Personal API FAQ</Src> adds that it{" "}
            <Q>is not intended for commercial applications serving multiple end users.</Q> Both read again on {READ_ON}.
          </p>
        </div>
      </details>
    </section>
  );
}
