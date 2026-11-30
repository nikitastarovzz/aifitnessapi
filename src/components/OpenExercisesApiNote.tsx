import Link from "next/link";
import CopyButton from "@/components/CopyButton";
import { formatDate } from "@/lib/posts";
import { OPEN_EXERCISES_API, OPEN_EXERCISES_API_PAGES, openExercisesApiPointer, openExercisesStats } from "@/lib/openExercisesPage";

/**
 * "A keyless JSON copy of free-exercise-db" on the English exercise-database
 * pages listed in OPEN_EXERCISES_API_PAGES: one paragraph saying the site's
 * static API serves the Open Exercises dataset, with the curl line to copy.
 * Counts, commit and date are read from the published dataset file, the same
 * file /api/v1/exercises is built from. It ranks nothing and compares no
 * vendor. ClusterPage renders it behind `!tr`, outside the entry body, so a
 * translation's text stays held to the English entry alone.
 */
export default function OpenExercisesApiNote({ path }: { path: string }) {
  if (!OPEN_EXERCISES_API_PAGES.includes(path)) return null;
  const s = openExercisesStats();
  const { example } = openExercisesApiPointer();
  return (
    <section
      id="exercise-json-api"
      data-exercise-api-note
      className="mt-12 scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
    >
      <h2 className="text-lg font-bold tracking-tight text-[var(--fg)]">A keyless JSON copy of free-exercise-db</h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
        {`This site serves the ${s.totalItems} exercises of free-exercise-db, read at commit ${s.commit.slice(0, 7)} on ${formatDate(s.readOn)}, as static JSON: ${OPEN_EXERCISES_API} is the whole list and ${OPEN_EXERCISES_API}/<id> one exercise. No key and no sign-up. The records are public domain under free-exercise-db’s Unlicense, and the image URLs point at its GitHub repository. It is a copy of one open dataset at one commit, refreshed only when this site reads the source again. `}
        <Link
          href="/developers#exercises"
          data-cta="exercise-api-docs"
          data-cta-source="cluster-exercise-api"
          className="font-medium text-brand-600 hover:text-brand-500"
        >
          Fields, license and examples
        </Link>
        .
      </p>
      <div data-copy-scope className="mt-3">
        <pre className="overflow-x-auto rounded-lg border border-[var(--border)] p-3 text-xs">
          <code>{example}</code>
        </pre>
        <span className="mt-2 inline-block" data-cta="exercise-api-copy" data-cta-source="cluster-exercise-api">
          <CopyButton label="Copy the curl command" />
        </span>
      </div>
    </section>
  );
}
