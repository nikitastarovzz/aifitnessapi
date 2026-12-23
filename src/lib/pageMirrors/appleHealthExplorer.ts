import { HK_FETCHED_ON } from "@/data/healthkitIdentifiers";
import { site } from "@/lib/site";
import { interactiveNote, link, type MirrorDoc } from "./core";

const PATH = "/tools/apple-health-explorer";
const UPDATED = "2026-12-23";
const APPLE_STATS = "https://developer.apple.com/documentation/healthkit/hkstatistics";
const APPLE_GUIDE = "https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios";

/** /tools/apple-health-explorer.md — mirrors src/app/tools/apple-health-explorer/page.tsx. */
export function appleHealthExplorerMirror(): MirrorDoc {
  return {
    path: PATH,
    title: "Apple Health export explorer",
    description:
      "Open your iPhone Health export.zip or export.xml in the browser: record types, counts, date ranges, sources, a daily chart and CSV per type. No upload.",
    updated: UPDATED,
    type: "tool",
    capsule:
      "This tool opens the file the iPhone Health app makes when you tap Export All Health Data, in your browser, without uploading it. It draws a poster of your year, one mark per day, that you can save as a print-size PNG, a social card or an SVG; writes a short Markdown summary you can give to an AI assistant; and lists every record type with its count, dates, units and sources, a daily chart and a CSV download. Pick the export.zip or the export.xml inside it: a background worker reads it in chunks, so a file of hundreds of megabytes does not have to fit in memory. A synthetic sample lets you try it with no data of your own.",
    body: [
      interactiveNote(PATH, "the file picker, year poster, assistant file, type table, daily chart and CSV downloads"),
      "",
      "## Making the export",
      "",
      `Apple’s ${link("iPhone User Guide", APPLE_GUIDE)} gives the steps: in the Health app, tap Summary, then your picture or initials, then Export All Health Data, and choose a method for sharing. Apple says this exports “all of your health and fitness data from Health in XML format”. Send it to a computer with whichever sharing method suits you, then open it here. The full how-to, and the equivalents for Health Connect, Garmin, Fitbit, Oura and others, is at ${link("how to export Apple Health data", "/own-your-data/apple-health-export")}.`,
      "",
      "## How the poster and the summary count a day",
      "",
      `An iPhone and an Apple Watch both record the steps of the same walk, and the export holds both sets. Adding every row counts the walk twice. Inside HealthKit, Apple says its statistics queries “automatically merge the data from all of your data sources before performing the calculations” (${link("HKStatistics", APPLE_STATS)}). The export does not carry the result of that merge, so the poster and the summary use a simpler rule:`,
      "",
      "- Steps, distance, energy and exercise minutes: each source is added up on its own, and the day takes the single source with the highest total. Two devices are never added together. If you left the phone at home for a run and the watch on the charger afterward, neither saw the whole day, and the number is lower than what you did.",
      "- Heart rate and other readings: the mean of the readings from the source with the most readings that day.",
      "- Sleep: only the Asleep stages count. Overlapping stretches from one source are merged, then the source with the most time asleep is kept. A night runs from noon to noon and carries the date it ends.",
      "- A day with no record is marked as no data and left out of averages. It is never drawn or written as zero.",
      "- A source is a source name. Two devices that share one name, or one app that writes the same walk twice, are added together, because the file gives no reliable way to tell.",
      "",
      "So a total here can differ from the one in the Health app. When a year has days with several sources, the poster section shows what adding them all would have given next to the number it used.",
      "",
      "## What goes into the assistant file",
      "",
      "The Markdown file has a row per day for the last 365 days of data, a row per week for the 104 weeks before that, and a row per month and per year for everything. It states each unit and definition, lists gaps of a week or more, gives the number of days behind every average, suggests a few questions, and tells the assistant not to diagnose. It is kept under 200 KB; if a long history would pass that, it drops to coarser rows. You choose which measures go in. Source names, device names, date of birth and sex are not written to it.",
      "",
      "Making the file sends nothing. Pasting or uploading it to an assistant sends your health data to the company that runs it, under that company’s own terms, so read those first. The numbers describe activity and sensor readings; they are not medical advice and neither is an assistant’s answer about them.",
      "",
      "## What the explorer reads, and what it does not",
      "",
      "Apple’s guide says the export is XML and stops there; Apple publishes no schema for the file that this site could find. So what follows describes this tool, not Apple’s format:",
      "",
      "- It reads start tags named `Record`, `Workout`, `ActivitySummary` and `ExportDate`, and their attributes by name: `type`, `unit`, `value`, `sourceName`, `device`, `startDate`, `endDate`, and for workouts `workoutActivityType` and `duration`. Every other element is skipped, including the one holding date of birth and sex, which is never read.",
      "- In a ZIP it reads the central directory and inflates only the entry named export.xml, with the browser’s own DecompressionStream; any other file in the archive is not opened. If your browser cannot unzip in the page, unzip it yourself and pick export.xml.",
      "- Days are the calendar date written at the start of each record’s start time, the day where it happened. Nothing is converted to UTC, which would move late-evening samples to the next day.",
      `- The chart’s default comes from Apple’s own description of each type in ${link("the HealthKit identifier reference", "/healthkit-identifiers")} (read from Apple’s documentation on ${HK_FETCHED_ON}): a daily total for a type Apple calls cumulative, such as steps, and a daily mean for a discrete one, such as heart rate. Unlike the poster, this chart’s daily total adds every source, so if a phone and a watch both counted the same walk, both are in it. The type table shows how many sources wrote each type, and every CSV row keeps its source so you can filter.`,
      "- Every `Record` element is counted where it appears, including any nested inside another element.",
      "",
      "## How this works, and what it sends",
      "",
      "Nothing is uploaded. The file you pick stays a local file handle: it is passed to a Web Worker in this tab, read with `Blob.stream()`, and reduced to the summary you see. The poster is drawn and turned into a PNG in this tab, and the assistant file is assembled here too. A CSV is a second pass over the same local file, built in memory and saved by your browser. The page has no server code, stores nothing and logs nothing; reloading discards everything. If the browser cannot start the worker, the same code runs on the page itself, slower.",
      "",
      `Opening your own file makes no network request with your data in it. Apart from its own code and the example picture, the tool only downloads something when you press “Try the synthetic sample”, which fetches ${link("apple-health-export-synthetic.zip", "/samples/apple-health-export-synthetic.zip")} from this site. It is generated by \`scripts/build-own-data-samples.mjs\` from a fixed seed: the calendar year 2025 of made-up steps, distance, energy, heart rate, sleep stages, weight and workouts from a “Synthetic Watch”, a “Synthetic Phone” and a “Synthetic Scale App”, with the watch and phone counting the same walks and a few days missing. It is not anyone’s data and says nothing about real exports beyond using the same element names this reader looks for.`,
      "",
      `The reader is a few small modules with no dependencies, among them \`src/lib/appleHealthExport.mjs\` (the parser) and \`src/lib/appleHealthDaily.mjs\` (the one-source rule), tested in \`scripts/apple-health-export.test.mjs\` and \`scripts/apple-health-poster.test.mjs\`: a tag split at any chunk boundary parses the same, entities decode, the skipped elements stay skipped, the CSV row count matches the summary, and two sources for one walk count once. For the same job in Python, see the ${link("Apple Health notebook", "/own-your-data#notebooks")}.`,
      "",
      `A free tool from ${site.name}. Exporting from every other platform is at ${link("export your own health and fitness data", "/own-your-data")}. More at ${link("free tools for health-app builders", "/tools")}.`,
    ],
  };
}
