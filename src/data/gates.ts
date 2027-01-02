/**
 * Reader-facing description of every automated refusal in `scripts/qa.mjs`.
 *
 * One row per failure code the QA gate can emit. `refuses` states, in one
 * sentence, what the build declines to publish when that code fires — written
 * from the check itself, not from the code name.
 *
 * This file is a description of qa.mjs, so it can rot the moment a gate is
 * added or renamed. qa.mjs asserts parity in both directions (GATE-UNDESCRIBED
 * for a live code with no row here, GATE-STALE for a row whose code is gone),
 * which is why the list is allowed to be hand-written at all.
 *
 * `code` values use the same normalisation qa.mjs applies when it extracts
 * them: an interpolated suffix collapses to `*`, so `TITLE-${t.length}`
 * appears here as `TITLE-*`.
 */
export const GATES: { code: string; refuses: string; area: string }[] = [
  // ── Openness index and README status badges (2026-11-06) ──
  {
    code: "OPENNESS-EVIDENCE",
    area: "Content integrity",
    refuses:
      "An openness-index cell whose quote is not a row of its evidence file under the same source address (or, for a fact read directly, is not in the module that states it), so the weekly source-quotes run would never re-check it.",
  },
  {
    code: "OPENNESS-RULE",
    area: "Content integrity",
    refuses:
      "An openness index that does not derive from its source modules (a hand-written cell standing in for the OAuth playground, webhook library or rate-limit calculator), a documented or 'says otherwise' mark with no quote, or a documented quote that does not mention what its check asks about.",
  },
  {
    code: "OPENNESS-RENDER",
    area: "Derived blocks",
    refuses:
      "An /openness-index page that was not built, or that does not show a cell with the state its sources give, a vendor's count, or a cell's quote.",
  },
  {
    code: "BADGE-TEXT",
    area: "Hosting and crawl",
    refuses:
      "A README status or openness badge whose text is not exactly what the graveyard stone or the openness index gives (a countdown recomputed with the as-of day the badge names, which must be this build's), or that /badges lists with different text.",
  },
  {
    code: "BADGE-MISSING",
    area: "Hosting and crawl",
    refuses: "A graveyard stone or openness-index vendor with no built badge under /badges/api or /badges/openness, or a badge /badges does not list.",
  },
  // ── /research studies (2026-11-06, ops/VIRAL-20-2026-11-06.md items 1-3) ──
  {
    code: "RESEARCH-MISSING",
    area: "Datasets and artifacts",
    refuses: "A build in which /research or one of its study pages did not render, or a study's dataset has no rows.",
  },
  {
    code: "RESEARCH-DRIFT",
    area: "Datasets and artifacts",
    refuses:
      "A headline figure on a /research study page that differs from what its published dataset gives when recomputed here, a figure the page leaves out, or one no published file recomputes.",
  },
  {
    code: "RESEARCH-STALE",
    area: "Datasets and artifacts",
    refuses:
      "A shutdown-notice dataset that does not cover exactly the graveyard's entries, or a pricing-transparency row whose vendor line is no longer quoted at its URL in the evidence file it names.",
  },
  {
    code: "RESEARCH-DISCLOSURE",
    area: "Disclosure",
    refuses: "A pricing-transparency study that does not say, in its own body, that KinesteX funds the site.",
  },
  // ── Countdown widgets, /my-stack, /answers-search (2026-11-05) ──
  {
    code: "COUNTDOWN-DATE",
    area: "Hosting and crawl",
    refuses:
      "A deadline countdown widget (/embed/countdown/<id>) carrying a date that is neither a graveyard stone's end nor a changes-tracker entry's date at that precision, or a stone's widget whose date is not that stone's end. A countdown on someone else's page shows its date in large type, so the date must be one the site sourced.",
  },
  {
    code: "COUNTDOWN-EMBED-ROUTE",
    area: "Hosting and crawl",
    refuses:
      "An \"Embed a countdown\" control offering a widget address that was not built, so the code a reader copies would frame a 404.",
  },
  {
    code: "COUNTDOWN-EMBED-ORPHAN",
    area: "Hosting and crawl",
    refuses:
      "A countdown widget that is built but offered by no page's embed control, or missing from the list on /badges.",
  },
  {
    code: "MY-STACK-OPTIONS",
    area: "Content integrity",
    refuses:
      "A /my-stack dashboard that is missing, or offers a different number of products than the API directory has built entries, so a product a reader uses could not be picked.",
  },
  {
    code: "ANSWER-SEARCH-WEIGHT",
    area: "Content integrity",
    refuses:
      "An /answers-search page over 160 KB, or one that embeds answer records in its HTML. The answer files are megabytes; they must load when the reader searches, not with the page.",
  },
  // ── Planning tools: build plan, store checklist, compliance wizard (2026-11-05) ──
  {
    code: "PLANNER-QUOTE",
    area: "Content integrity",
    refuses:
      "A rule shown by the build plan, the store submission checklist or the compliance wizard whose quote and source address are not a row of that tool's evidence file, or that names a source the tools do not define. The evidence file is what the weekly source-quotes run checks against the live page, so a quote missing from it would never be re-checked.",
  },
  {
    code: "PLANNER-RENDER",
    area: "Content integrity",
    refuses:
      "A planning-tool page that was not built, or that does not render a quote it is built to show: every store item on the checklist, every regime's quotes on the wizard, every platform edge case on the build plan.",
  },
  // ── API coverage matrix and rate-limit calculator (2026-11-05) ──
  {
    code: "COVERAGE-EVIDENCE",
    area: "Content integrity",
    refuses:
      "A coverage-matrix cell, delivery or history note, rate limit, scope note or mitigation whose quoted vendor sentence is not in the integration guide's evidence file under the same URL. The tools cite only what the guides already source.",
  },
  {
    code: "COVERAGE-LIMIT-NUMBER",
    area: "Content integrity",
    refuses:
      "A rate limit in the calculator whose number (or per-user increment) does not appear in the vendor sentence it quotes, so a limit cannot be typed differently from its source.",
  },
  {
    code: "COVERAGE-RENDER",
    area: "Derived blocks",
    refuses:
      "A coverage matrix build where a documented or vendor-denied cell from the data module does not reach the prerendered /tools/api-coverage-matrix page.",
  },
  // ── Cookbook recipes, the typed API client, the starter scaffold (2026-11-05) ──
  {
    code: "COOKBOOK-VERBATIM",
    area: "Content integrity",
    refuses:
      "A cookbook recipe page whose code block is not a byte-for-byte copy of its file in /cookbook, or that shows more or fewer than one code listing. The page says the code is the CI-tested file; this is what makes that true.",
  },
  {
    code: "COOKBOOK-UNTESTED",
    area: "Content integrity",
    refuses: "A cookbook recipe page with no file in /cookbook, or a file with no test suite beside it.",
  },
  {
    code: "API-CLIENT-DRIFT",
    area: "Datasets and artifacts",
    refuses:
      "A build whose /api/v1/openapi.json no longer matches the generated types in packages/api-client/src/schema.ts: a dataset column added, removed or retyped would ship a typed client that lies about the API it calls.",
  },
  // ── Vendor timelines, /press, dataset cards, vendor records (2026-11-05) ──
  {
    code: "VENDOR-CHANGES-THIN",
    area: "Feeds and mirrors",
    refuses:
      "A per-vendor change timeline (/changes/<vendor>) with fewer than two entries, or one whose rendered entries disagree with the count it declares. One entry is the /changes row it repeats with a page around it: a thin page.",
  },
  {
    code: "VENDOR-CHANGES-API",
    area: "Feeds and mirrors",
    refuses:
      "A vendor timeline whose entry count or address disagrees with the vendor's record in /api/v1/vendors, or a vendor record naming two or more changes with no timeline built. The page and the API match entries by two separate code paths, so either drifting shows here.",
  },
  {
    code: "VENDOR-CHANGES-FEED",
    area: "Feeds and mirrors",
    refuses:
      "A vendor timeline with no RSS feed at /feeds/vendors/<vendor>.xml, a feed that is not an RSS 2.0 channel linking its page with a self link, served as anything but application/rss+xml, or carrying a different number of items than the page; and a feed published for a vendor with no page.",
  },
  {
    code: "VENDOR-CHANGES-XML",
    area: "Feeds and mirrors",
    refuses:
      "A vendor changes feed, or the site-wide /changes.xml, that is not well-formed XML: an unclosed or misnested element, an unquoted attribute, a bare ampersand or a second root. A feed reader drops a malformed feed silently.",
  },
  {
    code: "VENDOR-CHANGES-LINK",
    area: "Feeds and mirrors",
    refuses:
      "A vendor timeline that /changes, the vendor's directory entry or the vendor's hub does not link, or that does not link its own feed. A timeline nobody can reach is a page with no reader.",
  },
  {
    code: "API-VENDOR-UNLINKED",
    area: "Datasets and artifacts",
    refuses: "A directory page (/apis/<id>) that does not link its own record at /api/v1/vendors/<id>.",
  },
  {
    code: "PRESS-MISSING",
    area: "Datasets and artifacts",
    refuses: "A build in which /press, the page of citable numbers, did not render.",
  },
  {
    code: "PRESS-UNSOURCED",
    area: "Datasets and artifacts",
    refuses:
      "A figure on /press without a source file and a YYYY-MM-DD date, a source file that is not in the repository, or a page with fewer figures than the site's own six. A number offered for quoting has to say where it was counted.",
  },
  {
    code: "PRESS-DRIFT",
    area: "Datasets and artifacts",
    refuses:
      "A /press count that disagrees with the files it counts, recounted here: the published datasets, the rows of the changes dataset, the API directory and the API's collections.",
  },
  {
    code: "PRESS-DISCLOSURE",
    area: "Disclosure",
    refuses: "A /press page that does not say, in its own body, that KinesteX funds the site.",
  },
  {
    code: "DATASET-CARD-MISSING",
    area: "Datasets and artifacts",
    refuses:
      "A published dataset with no generated card beside it (public/datasets/<slug>.md), or a card left behind for a dataset that is no longer published.",
  },
  {
    code: "DATASET-CARD-STALE",
    area: "Datasets and artifacts",
    refuses:
      "A dataset card that does not describe the file as published: a column missing from its field table, a different row count or version, or no license, update-cadence or citation section. The card is regenerated with the files, so a stale one means the generator was skipped.",
  },
  {
    code: "DATASET-CARD-UNLINKED",
    area: "Datasets and artifacts",
    refuses: "A dataset that /datasets lists without a link to its card or without its BibTeX entry.",
  },
  {
    code: "DATASET-CFF",
    area: "Datasets and artifacts",
    refuses:
      "A CITATION.cff that is missing, lacks cff-version 1.2.0, a title, authors or the CC-BY-4.0 license, or does not list every published dataset.",
  },
  // ── Per-page crawl: links, metadata, structured data ──────────────────
  {
    code: "SITEMAP-NOINDEX",
    area: "Hosting and crawl",
    refuses:
      "A route listed in sitemap.xml whose own HTML says noindex. The two are contradictory instructions — the sitemap asks a crawler to index what the page tells it to skip — and the contradiction is easy to create, because noindexing a page and de-listing it are edits in different files.",
  },
  {
    code: "INDEX-DEMAND-READ",
    area: "Hosting and crawl",
    refuses:
      "A build whose generated index decisions (src/data/indexDemand.ts) cannot be read, or carry a decision other than index or noindex. Without the file nothing holds the generated reference pages' robots meta and sitemap rows to the search data.",
  },
  {
    code: "INDEX-DEMAND-ROBOTS",
    area: "Hosting and crawl",
    refuses:
      "A generated reference page whose rendered robots meta disagrees with its row in src/data/indexDemand.ts: a page the search data took out of the index that does not say noindex, follow, or one the data keeps that says noindex.",
  },
  {
    code: "INDEX-DEMAND-SITEMAP",
    area: "Hosting and crawl",
    refuses:
      "A generated reference page whose sitemap row disagrees with its index decision: listed although the search data took it out of the index, or missing although the data keeps it in.",
  },
  {
    code: "INDEX-DEMAND-HUB",
    area: "Hosting and crawl",
    refuses:
      "A noindex decision on a hub, or on a page whose hub is not itself indexed and listed. The rule judges items, never the indexes that lead to them; a hidden hub would hide every page under it.",
  },
  {
    code: "NOINDEX-PAGE-READ",
    area: "Hosting and crawl",
    refuses: "A build in which the hand-decided noindex list (NOINDEX_PAGES in src/data/noindex.ts) cannot be found.",
  },
  {
    code: "NOINDEX-PAGE-GONE",
    area: "Hosting and crawl",
    refuses:
      "An entry in the hand-decided noindex list that no longer builds. A page folded into another must leave the list in the same change, or the list stops describing the site.",
  },
  {
    code: "NOINDEX-PAGE-ROBOTS",
    area: "Hosting and crawl",
    refuses: "A page on the hand-decided noindex list that does not render noindex, follow.",
  },
  {
    code: "NOINDEX-PAGE-SITEMAP",
    area: "Hosting and crawl",
    refuses: "A page on the hand-decided noindex list that sitemap.xml still lists.",
  },
  {
    code: "NOINDEX-PAGE-HUB",
    area: "Hosting and crawl",
    refuses: "A hub on the hand-decided noindex list, or a listed page whose hub is not itself indexed and listed.",
  },
  {
    code: "GOOGLE-NOINDEX-READ",
    area: "Hosting and crawl",
    refuses: "A build in which the list of pages withdrawn from Google only (GOOGLE_NOINDEX_PAGES in src/data/noindex.ts) cannot be found.",
  },
  {
    code: "GOOGLE-NOINDEX-ROBOTS",
    area: "Hosting and crawl",
    refuses:
      "A page withdrawn from Google only that does not say noindex, follow to Googlebot, or that says noindex to every other search engine too; and a Googlebot noindex on a page the list does not name.",
  },
  {
    code: "GOOGLE-NOINDEX-SITEMAP",
    area: "Hosting and crawl",
    refuses: "A page withdrawn from Google that an ordinary sitemap section still lists.",
  },
  {
    code: "GOOGLE-NOINDEX-HUB",
    area: "Hosting and crawl",
    refuses: "A hub on the Google-only noindex list, or a listed page whose hub is not itself indexed and listed.",
  },
  {
    code: "RECRAWL-SITEMAP",
    area: "Hosting and crawl",
    refuses:
      "A temporary recrawl sitemap that lists anything but withdrawn pages, misses one, dates a row by anything but the day the page was withdrawn, or is still served after its end date.",
  },
  {
    code: "FUNDER-LINK-REL",
    area: "Hosting and crawl",
    refuses:
      "A link to KinesteX, the company that funds this site, without rel=\"sponsored\" or rel=\"nofollow\". Readers get a written disclosure; this is the same disclosure for search engines.",
  },
  {
    code: "OPENSEARCH-NOINDEX",
    area: "Hosting and crawl",
    refuses:
      "A build that drops the X-Robots-Tag: noindex header for /opensearch.xml, or breaks the file itself. Google showed the browser's search descriptor as a result for \"fitness api\"; the header keeps it out of results while browsers keep reading it.",
  },
  {
    code: "CANNIBAL-QUERY",
    area: "Search",
    refuses:
      "Two released entries claiming the same primaryQuery. Pages that bid against each other split their own impressions — a query spread over thirteen of our URLs left every one of them stuck between position 40 and 90 — and the clash is invisible from inside either entry file.",
  },
  {
    code: "PHANTOM-LINK",
    area: "Links and anchors",
    refuses: "A page carrying an internal link to a URL that no built page answers.",
  },
  {
    code: "TITLE-*",
    area: "Metadata",
    refuses: "A page whose rendered title tag is longer than 60 characters and would be truncated in results.",
  },
  {
    code: "DESC-*",
    area: "Metadata",
    refuses: "A page whose meta description is longer than 155 characters.",
  },
  {
    code: "TITLE-CLAMPED",
    area: "Metadata",
    refuses:
      "An indexable page whose title ends in the ellipsis the length clamp adds. The clamp keeps every title under 60 characters, so an over-long source title never trips the length check; it ships cut mid-phrase instead. This makes the cut itself the failure.",
  },
  {
    code: "DESC-CLAMPED",
    area: "Metadata",
    refuses:
      "An indexable page whose meta description ends in the ellipsis the length clamp adds: source copy over 155 characters that would otherwise ship as a sentence cut mid-word.",
  },
  {
    code: "FAQ-HEADING",
    area: "Structured data / GEO",
    refuses:
      "A page with FAQPage structured data and per-answer anchors whose question is not an h3 heading opening its #faq-N block, or whose heading differs from the question the structured data names. A question-shaped heading is what a \"People also ask\" box can match, and the anchor is what the structured data links to.",
  },
  {
    code: "FUNDER-NO-BEST",
    area: "Disclosure",
    refuses:
      "A sentence on any built page, its title or its description included, that names KinesteX, the company that funds this site, and calls something \"best\" (\"melhor\" on the Portuguese pages). Only a negation (\"never the best\") or words in quotation marks, such as a searcher's query or a quoted source, pass; nothing else is exempt.",
  },
  {
    code: "NO-CANONICAL",
    area: "Metadata",
    refuses: "A page with no rel=canonical link telling crawlers which URL is the real one.",
  },
  {
    code: "NO-OG-IMAGE",
    area: "Metadata",
    refuses: "A page with no og:image, which would share as a blank card everywhere it is linked.",
  },
  {
    code: "OG-URL-MISMATCH",
    area: "Metadata",
    refuses: "A page whose og:url names a different address from its rel=canonical, so a share and a search result credit two different URLs.",
  },
  {
    code: "NO-OG-URL",
    area: "Metadata",
    refuses: "An indexable page that names a canonical but no og:url, so a share of it carries no address of its own.",
  },
  {
    code: "NOTFOUND-ROBOTS",
    area: "Metadata",
    refuses: "A 404 page carrying anything other than exactly one robots meta tag, and that one saying noindex.",
  },
  {
    code: "NOTFOUND-CANONICAL",
    area: "Metadata",
    refuses: "A 404 page that names a canonical or og:url, which would point every unknown address at a real page.",
  },
  {
    code: "BAD-JSON-LD",
    area: "Structured data / GEO",
    refuses: "A page carrying a JSON-LD block that does not parse as JSON.",
  },
  {
    code: "MULTI-BREADCRUMB",
    area: "Structured data / GEO",
    refuses: "A page emitting more than one BreadcrumbList, which makes its breadcrumb trail ambiguous.",
  },
  {
    code: "ORG-ONCE",
    area: "Structured data / GEO",
    refuses:
      "A page that defines the site's Organization other than exactly once, or carries an inline AIFitnessAPI Organization with no @id. Every other mention must point at the one node by @id, so a crawler sees one publisher; the funder, KinesteX, is a separate Organization and never takes the site's @id.",
  },
  {
    code: "KEY-FACTS-SOURCED",
    area: "Structured data / GEO",
    refuses:
      "A Key facts line that is not, word for word, a quote from the page's evidence file for the URL it links, that links a page outside the entry's checked sources, or that states no number; a block with fewer than three or more than five lines; key facts outside the money clusters; or a build in which no page renders the block at all.",
  },
  {
    code: "CITE-BOX",
    area: "Structured data / GEO",
    refuses:
      "A page rendered by the shared cluster template without exactly one Cite this page box, or with one whose URL is not the page's canonical, whose date is not the lastReviewed date of the page's WebPage node, or that leaves out the title, the publisher, or the plain and BibTeX citations.",
  },
  {
    code: "LINK-TO-404",
    area: "Links and anchors",
    refuses: "A site that links to a route which builds a file but renders notFound() to the reader.",
  },
  {
    code: "ORPHAN",
    area: "Links and anchors",
    refuses: "A published page that no other page on the site links to.",
  },
  {
    code: "FRAGMENT-NO-PAGE",
    area: "Links and anchors",
    refuses: "An internal link carrying a #fragment whose page is not built or renders notFound(), which the plain broken-link check never sees.",
  },
  {
    code: "FRAGMENT-DEAD",
    area: "Links and anchors",
    refuses: "An internal link whose #fragment matches no element id on the built page it points into, so the reader lands at the top instead of on the row or answer promised.",
  },
  {
    code: "HUB-LINK",
    area: "Links and anchors",
    refuses: "A section hub that does not link every released page in its section, or a section whose hub was not built.",
  },
  {
    code: "VENDOR-HUB-PAGE",
    area: "Links and anchors",
    refuses:
      "A vendor menu whose list names a page that does not build or renders a 404, a hub other than the vendor's integration guide (or, where it has none, its directory entry), or fewer than three pages.",
  },
  {
    code: "VENDOR-HUB-MENU",
    area: "Links and anchors",
    refuses: "A page listed as being about a vendor that does not render the vendor's menu, or a vendor's hub that does not carry it at the top.",
  },
  {
    code: "VENDOR-HUB-LINK",
    area: "Links and anchors",
    refuses: "A vendor's hub that does not link every page listed as being about that vendor.",
  },
  {
    code: "VENDOR-HUB-LABEL",
    area: "Links and anchors",
    refuses: "A vendor menu entry whose text differs from the H1 of the page it links to.",
  },
  {
    code: "VENDOR-HUB-UNLISTED",
    area: "Links and anchors",
    refuses:
      "A page whose address names a vendor that has a menu, or a library whose registry description names one, left off that vendor's list. Such a page would compete with the vendor's hub for its searches instead of linking to it.",
  },
  {
    code: "DUP-TITLE",
    area: "Metadata",
    refuses: "Two pages shipping the identical title tag, so neither can be told apart in a result list.",
  },
  {
    code: "DUP-DESC",
    area: "Metadata",
    refuses: "Two pages shipping the identical meta description.",
  },
  {
    code: "DUP-FAQ",
    area: "Content integrity",
    refuses: "The same question answered in the FAQ data of two pages, where the two entries would compete in one rich result.",
  },
  {
    code: "US-SPELLING",
    area: "Content integrity",
    refuses:
      "A British spelling from the site's word list (\"licence\", \"behaviour\", \"catalogue\", \"colour\", \"centre\", \"normalise\", \"judgement\" and the rest) in an English page's own prose. Text in quotation marks, blockquotes, code, URLs, organizations' own names and wording the generated data files take from vendors keeps its original spelling and is not counted.",
  },
  {
    code: "HEAD-TERM-OWNER",
    area: "Content integrity",
    refuses:
      "A second page competing for one of the site's head terms (\"fitness api\", \"workout api\", \"fitness management api\", \"healthkit\", each with one owner page in src/data/headTerms.ts): a title or H1 other than the owner's that leads with the bare term, or an internal link whose text is the term but points somewhere other than its owner. Narrower questions and external citations are not held.",
  },

  // ── Type reference ────────────────────────────────────────────────────
  {
    code: "MATRIX-INCOMPLETE",
    area: "Content integrity",
    refuses: "The HealthKit-to-Health-Connect type table with any row missing its Apple or its Android identifier.",
  },

  // ── Published artifacts ───────────────────────────────────────────────
  {
    code: "DATASET-UNGATED",
    area: "Datasets and artifacts",
    refuses: "A dataset published under /datasets that no check in the QA suite covers.",
  },
  {
    code: "DATASET-MISSING",
    area: "Datasets and artifacts",
    refuses: "A build where a dataset the site advertises has no JSON or no CSV file on disk.",
  },
  {
    code: "DATASET-EMPTY",
    area: "Datasets and artifacts",
    refuses: "A dataset file whose items array is empty, which a generator can produce silently.",
  },
  {
    code: "DATASET-NO-LICENCE",
    area: "Datasets and artifacts",
    refuses: "A dataset published without the license field that tells a reuser what they may do with it.",
  },
  {
    code: "DATASET-CSV-ROWS",
    area: "Datasets and artifacts",
    refuses: "A dataset whose CSV export carries a different number of rows than its JSON.",
  },
  {
    code: "DATASET-INVALID",
    area: "Datasets and artifacts",
    refuses: "A dataset JSON file that does not parse.",
  },
  {
    code: "KIT-MISSING",
    area: "Datasets and artifacts",
    refuses: "A build where a file in the downloadable decision kit is absent.",
  },
  {
    code: "KIT-EMPTY",
    area: "Datasets and artifacts",
    refuses: "A kit file that exists but is zero bytes.",
  },
  {
    code: "KIT-UNGATED",
    area: "Datasets and artifacts",
    refuses: "A file published under /kit that no check in the QA suite covers.",
  },
  {
    code: "DATASET-NO-MANIFEST",
    area: "Datasets and artifacts",
    refuses: "Datasets published without the manifest that records their hashes and row counts.",
  },
  {
    code: "DATASET-UNMANIFESTED",
    area: "Datasets and artifacts",
    refuses: "A dataset the manifest does not cover, so its changes never show up in the published diff.",
  },
  {
    code: "DATASET-MANIFEST-STALE",
    area: "Datasets and artifacts",
    refuses: "A manifest whose recorded byte sizes disagree with the dataset files actually on disk.",
  },

  // ── The public API and the MCP endpoint ───────────────────────────────
  {
    code: "API-OPENAPI",
    area: "Datasets and artifacts",
    refuses:
      "A build whose /api/v1/openapi.json is missing, is not OpenAPI 3.1, documents a path outside /api/v1, or describes an item path without listing the ids it serves, which would leave its promised URLs uncheckable.",
  },
  {
    code: "API-NOT-BUILT",
    area: "Datasets and artifacts",
    refuses: "An API path the OpenAPI document promises that the build did not write, or wrote as anything other than a 200 JSON response.",
  },
  {
    code: "API-UNDOCUMENTED",
    area: "Datasets and artifacts",
    refuses: "An /api/v1 response the OpenAPI document does not describe, which no client reading the document would ever find.",
  },
  {
    code: "API-HEADERS",
    area: "Datasets and artifacts",
    refuses: "An API response served without Access-Control-Allow-Origin: *, a Cache-Control max-age, or the noindex that keeps machine files out of search results.",
  },
  {
    code: "API-ENVELOPE",
    area: "Datasets and artifacts",
    refuses: "An API response without its CC BY 4.0 license, its attribution, its source page, or a verified date that says what it means.",
  },
  {
    code: "API-SOURCE-DEAD",
    area: "Datasets and artifacts",
    refuses: "An API response whose source link points at a page the build did not produce, or at an anchor that page does not have.",
  },
  {
    code: "API-ROWS",
    area: "Datasets and artifacts",
    refuses:
      "An API collection that serves a different number of rows than its dataset holds, beyond the ones it lists as excluded with a reason, or a row without its own item URL.",
  },
  {
    code: "API-UNADVERTISED",
    area: "Datasets and artifacts",
    refuses:
      "An API or MCP endpoint that llms.txt, robots.txt or the /developers page fails to name, so an agent or a developer could not discover it.",
  },
  {
    code: "MCP-ROUTE",
    area: "Datasets and artifacts",
    refuses: "A hosted MCP endpoint that is missing, prerendered instead of answered per request, or allowed to run longer than ten seconds.",
  },
  {
    code: "MCP-TOOLS",
    area: "Datasets and artifacts",
    refuses:
      "An MCP tool not annotated read-only, or one whose answer over the published datasets drops the source line or cites a dataset that is not published.",
  },
  {
    code: "MCP-SERVER-JSON",
    area: "Datasets and artifacts",
    refuses:
      "An MCP Registry entry that disagrees with the package it describes: another name, version or URL, a description over the registry's 100 characters, or a package that would ship without its data.",
  },

  // ── API directory ─────────────────────────────────────────────────────
  {
    code: "APIS-COUNT",
    area: "Content integrity",
    refuses: "An API directory with a different number of product pages than there are products in the cost model.",
  },
  {
    code: "APIS-MISSING",
    area: "Content integrity",
    refuses: "A build in which a product named by the cost model has no directory page.",
  },
  {
    code: "APIS-NO-COVERAGE",
    area: "Content integrity",
    refuses: "A directory page that lists no pages covering its product, which is a thin page pretending to be an entity.",
  },
  {
    code: "MARKET-MAP-TILES",
    area: "Content integrity",
    refuses:
      "A market map (the page or its embed) that shows a different set of tiles from the products in the API directory: a derived landscape with a product missing, or one the directory does not have.",
  },
  {
    code: "SHIP-IT",
    area: "Content integrity",
    refuses:
      "A Ship It game event whose quote or date no longer appears on the page on this site that sources it, a vendor quote that is not in quotation marks there, an event whose /changes entry has a different date or page, a cited page that was not built, or an event whose title does not name exactly the stacks it hits, or whose source page does not name each of them — the game may never present a vendor event the record does not carry.",
  },
  {
    code: "ONE-HEARTBEAT",
    area: "Content integrity",
    refuses:
      "A /one-heartbeat page that no longer matches the facts and copy recomputed from the data modules with the same compile function: a root not rendered as the synthetic 72 bpm beat, stations out of order, GATT bytes that are not the 0x2A37 encoding of that beat, a matrix cell or a station chip in a different state from the ledger, an unread cell outside Oura, Polar and WHOOP, a not-carried cell with no field list behind it, a ledger, resolution or copy quotation that is not on the page as a quotation element, a quotation element whose text no fact or copy part holds, a station, format, limits or privacy paragraph, answer capsule, station title or FAQ question or answer that is not on the page verbatim (the FAQ answers also in the FAQPage JSON-LD), a session-evidence row neither quoted on the page nor exempted by name with the derivation it backs, an exemption the page has made unnecessary, a read-range line (once the mirror exports one) without both dates, a sitemap date other than the page's review date, an H1 that is not its PAGE_H1 entry, or a markdown mirror that is missing or does not name all nine formats. It runs the page's own derivation, so the 54 states themselves are pinned by the table in scripts/one-heartbeat.test.mjs, not here.",
  },
  {
    code: "VENDOR-GLANCE",
    area: "Content integrity",
    refuses:
      "A vendor integration guide whose \"at a glance\" panel no longer matches the glance recomputed from the coverage, rate-limit, openness and tool datasets with the same compile function, each value matched in the element that carries it rather than anywhere in a block: a guide that was not built or has no panel, or more than one; a heading other than \"<vendor> at a glance\" or without the id the contents list links; a missing summary sentence; metric cells missing, out of order or in a different state, whose text does not carry the state sentence and the label exactly once, or whose note or stated resolution is missing or wrong (or shown for a metric no page states); a delivery line, delivery or history note, resolution note (in its own block, never under History), rate limit, qualifier or scope, link to the remaining tiers, not-rate-limited or not-documented text the data holds but the panel does not show as its own element; developer-basics checks other than the vendor's eight with their statuses, a wrong count of documented basics, no status key, a check the vendor's pages answer no to whose note is hidden or folded away, or any check for a vendor the openness index does not score; a tool link missing, extra, with a different address, a name that does not start with its visible label or a title other than the tool's name, pointing at a page that was not built or at an anchor that page does not have or that does not name the vendor; a source quotation not shown as a quotation element, one shown that no fact of the glance holds, or one not inside a noopener link to its own source; a sources line other than the read dates; the panel on any other page, the Portuguese editions included; the panel's markup in client JavaScript, or no client chunk to check; a panel source that is a client component, imports a React hook or has a link that prefetches; or a tool among the OAuth playground, webhook verifier and starter scaffold whose source no longer reads ?vendor= with the shared parser on mount. It runs the page's own derivation, so the 13 × 13 states themselves are pinned by the table in scripts/vendor-glance.test.mjs, not here, and what the tools do with the parameter is checked in a browser, not here.",
  },
  {
    code: "MARKET-MAP-FUNDER",
    area: "Disclosure",
    refuses:
      "A market map or market-map embed whose KinesteX tile does not say that KinesteX funds this site. The embed travels without the page's disclosure, so the marker has to be on the tile.",
  },
  {
    code: "EMBED-TABLE-FUNDER",
    area: "Disclosure",
    refuses:
      "A table embed whose table names KinesteX without a line inside the frame saying that KinesteX funds this site. The page's disclosure banner does not travel with the widget.",
  },
  {
    code: "EMBED-NOINDEX",
    area: "Hosting and crawl",
    refuses:
      "An iframe widget under /embed that does not render noindex. A widget that can be indexed competes in search with the page it was cut from.",
  },
  {
    code: "EMBED-CANONICAL",
    area: "Hosting and crawl",
    refuses:
      "An iframe widget whose canonical is not a built page on this site outside /embed. The canonical is how a widget points search engines at its source page.",
  },
  {
    code: "EMBED-BACKLINK",
    area: "Links and anchors",
    refuses:
      "An iframe widget without the visible attribution link to the same page its canonical names. That link is the condition of the embed license and the reason the widgets exist.",
  },
  {
    code: "EMBED-SITEMAP",
    area: "Hosting and crawl",
    refuses: "A sitemap.xml that lists an iframe widget. Widgets are noindex and stay out of the sitemap.",
  },
  {
    code: "EMBED-TABLE-READ",
    area: "Content integrity",
    refuses:
      "A build in which the list of clusters whose tables can be embedded (EMBED_TABLE_CLUSTERS in src/lib/embedTables.ts) cannot be read and resolved to cluster paths. Without it nothing holds the Embed controls to the widgets.",
  },
  {
    code: "EMBED-TABLE-CONTROL",
    area: "Content integrity",
    refuses:
      "A table in the body of a pricing, alternatives, compare, fitness-API or integration page that has no Embed control offering its own widget, numbered in page order.",
  },
  {
    code: "EMBED-TABLE-ROUTE",
    area: "Content integrity",
    refuses: "An Embed control on a page whose table widget was not built: a copy-paste snippet that would put a 404 inside someone else's page.",
  },
  {
    code: "EMBED-TABLE-ORPHAN",
    area: "Content integrity",
    refuses: "A table widget that was built but is not offered by an Embed control on its source page.",
  },
  {
    code: "EMBED-TABLE-DRIFT",
    area: "Content integrity",
    refuses:
      "A table widget that does not render exactly one table, or whose table text differs from the table at the same position on its source page.",
  },
  {
    code: "EMBED-TABLE-VERIFIED",
    area: "Content integrity",
    refuses: "A table widget whose last-verified date is missing or differs from the date its source page shows.",
  },
  {
    code: "API-INDEX-ROWS",
    area: "Content integrity",
    refuses:
      "A fitness API index that was not built, or whose table has a different set of rows from the products in the API directory.",
  },
  {
    code: "API-INDEX-FUNDER-RANKED",
    area: "Disclosure",
    refuses:
      "A fitness API index in which the site's funder is ranked: anything other than exactly one unranked row, KinesteX's, labeled as funding the site and given no position.",
  },
  {
    code: "API-INDEX-SCORE",
    area: "Disclosure",
    refuses:
      "A fitness API index that renders a composite score or rating. It publishes raw signals and leaves the weighting to the reader.",
  },

  // ── Deprecation scanner and its GitHub Action (2026-11-06) ────────────
  {
    code: "DEPRECATION-RULES-STALE",
    area: "Datasets and artifacts",
    refuses:
      "A build whose deprecation-scanner rules, as committed for the site (src/data/deprecationRules.json) or in the one-file checker the GitHub Action (actions/fitness-api-deprecation-check/dist/), the site (public/kit/deprecation-check.mjs) and the npm package (packages/deprecation-check/) ship, differ from what scripts/build-deprecation-rules.mjs writes from the graveyard, the Fitbit endpoint map and the sourced signatures; or whose generator refuses: a graveyard entry with neither a rule nor a stated reason, or a pattern that does not match its own example. Or an address a vendor is moving without an end date that is also filed as a graveyard entry. The page and the checker must never disagree about what is dead.",
  },

  // ── Fitness API Graveyard ─────────────────────────────────────────────
  {
    code: "GRAVEYARD-READ",
    area: "Content integrity",
    refuses:
      "A build whose /graveyard/data.json is missing, unparseable, empty, or carries no build date. Without it nothing holds the graveyard's entries to their sources.",
  },
  {
    code: "GRAVEYARD-SOURCE",
    area: "Content integrity",
    refuses:
      "A graveyard entry without an https source URL, a publisher, the date its source was read (not later than the build) and a non-empty verbatim quote; an end date sharper or looser than YYYY, YYYY-MM or YYYY-MM-DD; a milestone or launch date without its own source; or a duplicate id.",
  },
  {
    code: "GRAVEYARD-STATUS",
    area: "Content integrity",
    refuses:
      "A graveyard entry whose status is not dead, dying or deprecated, or that is marked dead with an end date still after the build.",
  },
  {
    code: "GRAVEYARD-DYING",
    area: "Content integrity",
    refuses:
      "A graveyard entry marked dying whose end date is missing or no longer after the build date. Once the deadline passes the page marks the stone as due for a re-check; 14 days after it, the build fails until the source is re-read and the entry moved to dead or deprecated, so a stone never sits past its deadline still claiming the API is dying.",
  },
  {
    code: "GRAVEYARD-EVIDENCE",
    area: "Content integrity",
    refuses:
      "A graveyard entry read through the source-snapshot workflow whose quoted passage has no row, for the same URL, in ops/sources/evidence/graveyard.json, the file source-quotes.yml re-checks against the live page.",
  },
  {
    code: "GRAVEYARD-ROWS",
    area: "Content integrity",
    refuses:
      "A graveyard page or graveyard embed that was not built, or renders a different set of entries from the ones its JSON download publishes.",
  },
  {
    code: "APIS-NO-ENTITY",
    area: "Structured data / GEO",
    refuses: "A directory page with no SoftwareApplication node identifying the product it describes.",
  },
  {
    code: "API-DEMAND-MATCHER",
    area: "Hosting and crawl",
    refuses:
      "A directory product (ALIASES in src/data/apis.ts) with no search matcher in scripts/build-api-demand.mjs, which stops that script at the next search pull.",
  },
  {
    code: "APIS-GUIDE",
    area: "Hosting and crawl",
    refuses:
      "A directory page competing with the guide that owns its product's searches: for every product in API_GUIDES (src/data/apis.ts), a guide that was not built, or an /apis page that is indexable or does not link its guide.",
  },

  // ── Markdown mirrors and llms.txt ─────────────────────────────────────
  {
    code: "GEO-NO-MD-MIRRORS",
    area: "Feeds and mirrors",
    refuses: "A build with no /md markdown mirrors at all, leaving machine readers nothing clean to fetch.",
  },
  {
    code: "GEO-MIRROR-COUNT",
    area: "Feeds and mirrors",
    refuses: "A build where the number of markdown spoke mirrors does not match the number of spoke pages.",
  },
  {
    code: "GEO-HUB-MIRRORS",
    area: "Feeds and mirrors",
    refuses: "A build missing a markdown index for a cluster, or the site index mirror.",
  },
  {
    code: "GEO-MD-FRONTMATTER",
    area: "Feeds and mirrors",
    refuses: "A markdown mirror that does not open with the YAML front matter a parser reads instead of prose.",
  },
  {
    code: "GEO-MD-CANONICAL",
    area: "Feeds and mirrors",
    refuses: "A markdown mirror whose front matter does not name the canonical URL of the page it mirrors.",
  },
  {
    code: "GEO-MD-REWRITE",
    area: "Feeds and mirrors",
    refuses: "A cluster missing from the rewrite list, which would make its conventional /cluster/slug.md addresses 404.",
  },
  {
    code: "GEO-MD-ALT-LOOP",
    area: "Feeds and mirrors",
    refuses: "A response-header rule that matches a markdown mirror's own address and advertises a .md.md alternate for it, a URL that does not exist.",
  },
  {
    code: "GEO-MD-LINK-SHADOWED",
    area: "Feeds and mirrors",
    refuses: "A response-header rule that sets a Link header on a markdown mirror's address, replacing the canonical the mirror sends for itself.",
  },
  {
    code: "GEO-MD-LINK-CANONICAL",
    area: "Feeds and mirrors",
    refuses: "A markdown mirror whose Link header is not one canonical-plus-llms.txt value naming the same URL as its front matter and its HTML page.",
  },
  {
    code: "GEO-PAGE-MD-MISSING",
    area: "Feeds and mirrors",
    refuses:
      "A tool page, or one of /graveyard, /datasets, /changes, /market-map, /fitness-api-index, /2026, /daily, /play/ship-it, /challenge and /one-heartbeat, built without its markdown mirror at the page's URL with .md appended.",
  },
  {
    code: "GEO-PAGE-MD-ORPHAN",
    area: "Feeds and mirrors",
    refuses: "A page mirror built at <path>.md for a path that is not a built page: a mirror of nothing.",
  },
  {
    code: "GEO-PAGE-MD-FRONTMATTER",
    area: "Feeds and mirrors",
    refuses: "A page mirror that does not open with YAML front matter carrying its canonical URL and a last_reviewed date.",
  },
  {
    code: "GEO-PAGE-MD-LINK",
    area: "Feeds and mirrors",
    refuses:
      "A page mirror not served as text/markdown, or whose Link header is not one canonical-plus-llms.txt value naming the same URL as its front matter and its page's rel=canonical.",
  },
  {
    code: "GEO-PAGE-MD-ALT",
    area: "Feeds and mirrors",
    refuses: "A page with a markdown mirror whose HTML has no <link rel=\"alternate\" type=\"text/markdown\"> naming that mirror.",
  },
  {
    code: "GEO-PAGE-MD-HEADER",
    area: "Feeds and mirrors",
    refuses:
      "A page with a markdown mirror whose HTTP Link header does not name the mirror as rel=alternate beside describedby, or a header rule that also matches the .md address and replaces the mirror's own canonical.",
  },
  {
    code: "GEO-PAGE-MD-UNLISTED",
    area: "Feeds and mirrors",
    refuses: "A page mirror that /llms.txt or /llms-index.txt does not link, so an agent reading the map never learns it exists.",
  },
  {
    code: "GEO-PAGE-MD-TEXT",
    area: "Feeds and mirrors",
    refuses:
      "A page mirror line, or table cell, whose words do not appear on the page it mirrors. The prose in these mirrors is copied, so this is how a mirror is held to the page: edit the page and the stale mirror line is named.",
  },
  {
    code: "GEO-PAGE-MD-COVER",
    area: "Feeds and mirrors",
    refuses:
      "A page mirror that leaves out one of its page's visible section headings (outside the interactive tool) or one of the FAQ questions the page declares in FAQPage JSON-LD.",
  },
  {
    code: "GEO-MD-ALT-DEAD",
    area: "Feeds and mirrors",
    refuses:
      "A <link rel=\"alternate\" type=\"text/markdown\"> anywhere on the site whose target is not a built markdown document: a page mirror, a cluster or blog mirror behind the /md rewrite, a Portuguese mirror or a digest edition.",
  },
  {
    code: "ENTITY-DATA",
    area: "Structured data / GEO",
    refuses: "A build in which the vendor-entity evidence file, src/data/wikidataEntities.json, is missing or unreadable.",
  },
  {
    code: "ENTITY-EVIDENCE",
    area: "Structured data / GEO",
    refuses:
      "A vendor entity row without its QID, its Wikidata label, its schema type, its P856 official-website claims as fetched, or the URL and time each was read from, or two rows for one QID.",
  },
  {
    code: "ENTITY-OFFICIAL-SITE",
    area: "Structured data / GEO",
    refuses:
      "A vendor entity whose official site is not one of the item's own non-deprecated P856 claims, or is not on the domain the row says this site's pages cite for the vendor.",
  },
  {
    code: "ENTITY-SAMEAS",
    area: "Structured data / GEO",
    refuses:
      "A sameAs to a Wikidata item on a page that has no evidence row for it, a row that does not list that page, or a node that is not the row's type, label and official site.",
  },
  {
    code: "ENTITY-PAGES",
    area: "Structured data / GEO",
    refuses: "A vendor entity row naming a page that is not built, or a named page whose JSON-LD does not carry the entity.",
  },
  {
    code: "ENTITY-DOMAIN",
    area: "Structured data / GEO",
    refuses:
      "A vendor entity none of whose pages links its matched domain: the official-site match would rest on nothing this site cites.",
  },
  {
    code: "GLOSSARY-ANCHOR",
    area: "Structured data / GEO",
    refuses:
      "A DefinedTerm @id anywhere on the site whose #term-… fragment is not an element on /glossary, or a term id the glossary renders twice.",
  },
  {
    code: "GLOSSARY-SET",
    area: "Structured data / GEO",
    refuses:
      "A glossary without one DefinedTermSet at /glossary#termset whose terms each carry a termCode, the @id built from it and inDefinedTermSet naming that set, a term count that differs from the anchors rendered, or a DefinedTerm anywhere naming another set.",
  },
  {
    code: "MACHINE-CACHE",
    area: "Hosting and crawl",
    refuses:
      "A static machine file (markdown mirror, llms or answers file, claims, feed, dataset JSON or CSV, /api/v1) served with any Cache-Control but the one machine-file policy in src/lib/machineHeaders.ts, or a route that answers per request using that shared-cache policy.",
  },
  {
    code: "GEO-ALT-HEADER",
    area: "Feeds and mirrors",
    refuses: "A spoke or blog post whose HTTP Link header does not name its own markdown mirror and llms.txt, or a hub or the homepage whose header does not name llms.txt.",
  },
  {
    code: "GEO-NO-LLMS",
    area: "Feeds and mirrors",
    refuses: "A build with no llms.txt in its output.",
  },
  {
    code: "GEO-LLMS-MISSING",
    area: "Feeds and mirrors",
    refuses: "A spoke page or blog post that /llms-index.txt, the exhaustive page list, does not name, so a model reading the index never learns it exists.",
  },
  {
    code: "GEO-LLMS-SURFACE",
    area: "Feeds and mirrors",
    refuses: "An llms.txt that fails to advertise the answers, answers-by-section, changes, full-text and exhaustive-index surfaces.",
  },
  {
    code: "GEO-NO-LLMS-INDEX",
    area: "Feeds and mirrors",
    refuses: "A build with no /llms-index.txt, the exhaustive page list that /llms.txt links to.",
  },
  {
    code: "GEO-LLMS-SIZE",
    area: "Feeds and mirrors",
    refuses: "An llms.txt over 50 KB. It reached 590 KB listing every page with its capsule, more than an assistant keeps of one fetch; the full list lives in /llms-index.txt.",
  },
  {
    code: "GEO-LLMS-SHAPE",
    area: "Feeds and mirrors",
    refuses: "An llms.txt that does not open with an H1 and a summary blockquote.",
  },
  {
    code: "GEO-LLMS-HUB",
    area: "Feeds and mirrors",
    refuses: "A cluster hub that the curated llms.txt does not name.",
  },
  {
    code: "GEO-FULL-SECTIONS",
    area: "Feeds and mirrors",
    refuses: "A build with no /llms-full/<section>.txt files, or with no llms-full.txt to compare them with.",
  },
  {
    code: "GEO-FULL-UNLISTED",
    area: "Feeds and mirrors",
    refuses: "A /llms-full/<section>.txt file that llms.txt does not link, so nothing points a model at it.",
  },
  {
    code: "GEO-FULL-DRIFT",
    area: "Feeds and mirrors",
    refuses: "A /llms-full/<section>.txt whose text is not the same as its part of llms-full.txt, or section files that together hold more than the whole.",
  },
  {
    code: "GEO-FULL-MISSING",
    area: "Feeds and mirrors",
    refuses: "A spoke page or blog post with no entry in any /llms-full/<section>.txt file.",
  },
  {
    code: "GEO-SECTION-404",
    area: "Feeds and mirrors",
    refuses: "An llms.txt link to a /llms-full/ or /answers/ section file that the build did not produce.",
  },

  // ── Crawler access ────────────────────────────────────────────────────
  {
    code: "GEO-NO-ROBOTS",
    area: "Structured data / GEO",
    refuses: "A build with no robots.txt in its output.",
  },
  {
    code: "GEO-ROBOTS",
    area: "Structured data / GEO",
    refuses: "A robots.txt that does not explicitly allow each named AI crawler.",
  },
  {
    code: "GEO-ROBOTS-SURFACE",
    area: "Structured data / GEO",
    refuses: "A robots.txt that does not point crawlers at llms.txt, llms-index.txt, llms-full.txt, answers.json, the answers-by-section index and the changes feed.",
  },
  {
    code: "JSX-ENTITY-SPACE",
    area: "Content integrity",
    refuses: "A JSX text run that follows an expression or a tag, starts with a space, contains an HTML entity and spans lines. Next's compiler drops that space, so the page shows the words glued together; 69 such runs were found on 2026-10-12.",
  },
  {
    code: "MACHINE-FILE-INDEXABLE",
    area: "Structured data / GEO",
    refuses: "An /opensearch.xml served without an X-Robots-Tag: noindex header. Google once listed the browser search descriptor in its results as if it were a page.",
  },
  {
    code: "GEO-ROBOTS-HOST",
    area: "Structured data / GEO",
    refuses: "A robots.txt carrying a Host: line, a second statement of the canonical host outside the one place it is set.",
  },
  {
    code: "GEO-ROBOTS-UNIFORM",
    area: "Structured data / GEO",
    refuses: "A robots.txt with no catch-all group, or with any crawler group whose Allow and Disallow rules differ from the catch-all's.",
  },

  // ── Structured answer index ───────────────────────────────────────────
  {
    code: "GEO-NO-ANSWERS",
    area: "Structured data / GEO",
    refuses: "A build with no answers.json in its output.",
  },
  {
    code: "GEO-ANSWERS-INVALID",
    area: "Structured data / GEO",
    refuses: "An answers.json that does not parse as JSON.",
  },
  {
    code: "GEO-ANSWERS-COUNT",
    area: "Structured data / GEO",
    refuses: "An answers.json holding a different number of records than there are cluster spokes.",
  },
  {
    code: "GEO-ANSWERS-FIELDS",
    area: "Structured data / GEO",
    refuses: "An answers.json record missing its question, answer, URL, markdown mirror or last-reviewed date.",
  },
  {
    code: "GEO-ANSWERS-INDEX",
    area: "Structured data / GEO",
    refuses: "An /answers/index.json that is missing or lists no sections, that leaves out a built /answers/<section>.json, names a wrong URL, or lists a section with no date.",
  },
  {
    code: "GEO-ANSWERS-SECTION",
    area: "Structured data / GEO",
    refuses: "An /answers/<section>.json that is missing or invalid, or whose record count differs from the count it states or the index states for it.",
  },
  {
    code: "GEO-ANSWERS-UNION",
    area: "Structured data / GEO",
    refuses: "Per-section answer files whose records together are not exactly the answers, reference pages, posts, changes, facts and start-here of answers.json, or an index whose totals disagree with it.",
  },

  // ── Changes feed ──────────────────────────────────────────────────────
  {
    code: "GEO-NO-CHANGES-FEED",
    area: "Feeds and mirrors",
    refuses: "A build with no changes.xml in its output.",
  },
  {
    code: "GEO-CHANGES-FEED-EMPTY",
    area: "Feeds and mirrors",
    refuses: "A changes feed that contains no items.",
  },

  // ── Derived blocks joined from data ───────────────────────────────────
  {
    code: "REFERENCE-CALLOUT",
    area: "Derived blocks",
    refuses: "A build where the reference callout renders on a different number of guides than the map declares, which is how a renamed slug drops it.",
  },
  {
    code: "SEE-ALSO",
    area: "Derived blocks",
    refuses: "A build where a page mapped to tool and record links does not render them, or a page renders them with no map entry, which is how a renamed path drops the link to a new page.",
  },
  {
    code: "SEE-ALSO-MAP",
    area: "Derived blocks",
    refuses: "A change to the see-also map that does not also update the count of mapped pages it declares.",
  },
  {
    code: "APP-STACK",
    area: "Derived blocks",
    refuses: "A build where the derived type-and-API stack block is missing from any /build guide that should carry it.",
  },

  // ── Blog ──────────────────────────────────────────────────────────────
  {
    code: "POST-FRONTMATTER",
    area: "Blog",
    refuses: "A post file with no YAML front matter.",
  },
  {
    code: "POST-NO-TITLE",
    area: "Blog",
    refuses: "A post whose front matter declares no title.",
  },
  {
    code: "POST-TITLE-*",
    area: "Blog",
    refuses: "A post title over 45 characters, which overflows the tab once the site suffix is appended.",
  },
  {
    code: "POST-NO-DESC",
    area: "Blog",
    refuses: "A post whose front matter declares no description.",
  },
  {
    code: "POST-DESC-*",
    area: "Blog",
    refuses: "A post description longer than 155 characters.",
  },
  {
    code: "POST-NO-DATE",
    area: "Blog",
    refuses: "A post with no publication date in its front matter.",
  },
  {
    code: "POST-NO-UPDATED",
    area: "Blog",
    refuses: "A post with no last-updated stamp in its front matter.",
  },
  {
    code: "POST-NOT-BUILT",
    area: "Blog",
    refuses: "A live post that silently stopped building and would be invisible rather than broken.",
  },
  {
    code: "POST-FAQ-RENDER",
    area: "Blog",
    refuses: "A build where the number of posts rendering their FAQ block does not match the number that declare FAQs.",
  },
  {
    code: "POST-PLACE-PARSE",
    area: "Blog",
    refuses: "A build in which the blog placement map cannot be read out of the component source, so neither half of the placement check can run.",
  },
  {
    code: "POST-PLACE-SLUG",
    area: "Blog",
    refuses: "A placement pointing at a post slug that is not a live post.",
  },
  {
    code: "POST-PLACE-PATH",
    area: "Blog",
    refuses: "A placement that would surface a post on a page which does not exist.",
  },
  {
    code: "POST-LINKS",
    area: "Blog",
    refuses: "A build where the blog link block renders on a different set of pages than the placement map declares.",
  },
  {
    code: "POST-EXEMPT-CREEP",
    area: "Blog",
    refuses: "More than two posts opting out of the FAQ requirement, which would turn an announcement exemption into the default.",
  },

  // ── Question indexes ──────────────────────────────────────────────────
  {
    code: "QUESTIONS-HUBS",
    area: "Links and anchors",
    refuses: "A build where a cluster stops generating its /questions index and a whole topic disappears from the list.",
  },
  {
    code: "QUESTIONS-DEAD-ANCHOR",
    area: "Links and anchors",
    refuses: "A question-index deep link whose FAQ anchor no longer exists on the page it points into.",
  },

  // ── HealthKit group pages ─────────────────────────────────────────────
  {
    code: "HK-GROUP-COVERAGE",
    area: "Derived blocks",
    refuses: "A set of HealthKit group pages that does not carry every identifier in the dataset exactly once.",
  },
  {
    code: "HK-GROUP-PARTIAL",
    area: "Derived blocks",
    refuses: "A build where only some of the HealthKit group pages were generated.",
  },

  // ── Generated references (GROWTH-OCT-2026-B) ──────────────────────────
  {
    code: "HC-RECORD-COVERAGE",
    area: "Derived blocks",
    refuses: "A Health Connect record reference with fewer than the 42 record classes the generator guarantees, a generated record without its own page, a record page missing its record marker, or a hub that does not link every record page.",
  },
  {
    code: "HC-PERM-ON-PAGE",
    area: "Derived blocks",
    refuses: "A Health Connect record page that does not show every read and write permission string the generated data gives that record.",
  },
  {
    code: "HC-PERMISSION-ROWS",
    area: "Derived blocks",
    refuses: "A Health Connect permissions page that renders a different set of android.permission.health rows than the generated framework permission list, or a list shorter than the 219 strings the generator guarantees.",
  },
  {
    code: "LIBS-ROWS",
    area: "Derived blocks",
    refuses: "An open-source library dataset whose row count differs from the count its generator declares, a package or comparison without a built page, or a /libraries hub that does not link all of them.",
  },
  {
    code: "LIBS-FRESH",
    area: "Derived blocks",
    refuses: "Library pages whose registry facts were read more than 45 days ago, which means nobody has run the refresh.",
  },
  {
    code: "LIBS-LANDING-ROWS",
    area: "Derived blocks",
    refuses:
      "A language landing under /libraries (Python, React Native, Flutter, Capacitor and Cordova) that is missing a table row, or a link to the package page, for any package of its group, or lists a package from another group; a landing that is not built or not linked from the /libraries hub; a package page that does not link back to its landing; or a group of three or more packages with no landing at all.",
  },
  {
    code: "AUDIO-EVIDENCE",
    area: "Content integrity",
    refuses: "An audio-coaching page that names a cross-platform framework whose documentation could not be verified, links outside Apple's and Google's developer documentation, or carries a source not checked on the date the page was last updated.",
  },
  {
    code: "ERROR-CODES-ROWS",
    area: "Derived blocks",
    refuses: "A Health Connect error-code page missing a row for any generated HealthConnectException constant, a generated list shorter than nine constants, or an error-code hub that was not built.",
  },
  {
    code: "HC-RELEASES-ROWS",
    area: "Derived blocks",
    refuses: "A Health Connect SDK release page missing any generated connect-client release, or a generated release list shorter than 32 entries.",
  },
  {
    code: "HK-METADATA-ROWS",
    area: "Derived blocks",
    refuses: "A HealthKit metadata-key page missing a row for any generated HKMetadataKey constant, a generated list shorter than the 67 keys Apple's collection held, or a page that was not built.",
  },
  {
    code: "HK-METADATA-EVIDENCE",
    area: "Derived blocks",
    refuses: "A metadata key whose derived value type is published without the sentence it was read from, whose sentence is not Apple's own abstract or discussion text, or whose row does not show the type and the sentence together.",
  },
  {
    code: "WEAR-DATATYPE-ROWS",
    area: "Derived blocks",
    refuses: "A Wear OS data-type page missing a row for any generated Health Services DataType constant, a generated list shorter than the 65 constants Google's reference held, or a page that was not built.",
  },
  {
    code: "WEAR-DATATYPE-PERMS",
    area: "Derived blocks",
    refuses: "Fewer than 26 Wear OS data types carrying the permission Google's permissions table lists, or a row that does not show its permission (or say the table does not name it).",
  },
  {
    code: "WEAR-DATATYPE-EVIDENCE",
    area: "Derived blocks",
    refuses: "A Wear OS data type whose permission is published without the permissions-table row it was read from, or whose row is not one of Google's table rows naming that constant under that permission.",
  },
  {
    code: "POSE-KEYPOINT-ROWS",
    area: "Derived blocks",
    refuses: "A pose keypoint scheme page that was not built, or that is missing the row for any point of the generated scheme or shows a name other than the one its source spells; or a generated module with fewer than the nine schemes read on 2026-10-17.",
  },
  {
    code: "POSE-KEYPOINT-CROSSWALK",
    area: "Derived blocks",
    refuses: "A /pose-keypoints hub that was not built, whose crosswalk has no column for one of the schemes, that is missing a crosswalk row or a cell's link and source spelling, or that lost a row anchor an OpenPose part had before its L and R were read as left and right (#xw-lshoulder).",
  },
  {
    code: "POSE-KEYPOINT-MAPPING",
    area: "Derived blocks",
    refuses: "A crosswalk that joins two points whose names are not identical once lowercased with separators removed (OpenPose's L and R read as left and right only where the point carries the COCO position its own exporter writes it to, and that COCO point has the same key), names a point its scheme does not have, holds a single point, or leaves out a name two schemes share — the one rule that lets the pages map keypoints without guessing.",
  },
  {
    code: "GHAPI-TYPE-COVERAGE",
    area: "Derived blocks",
    refuses: "A Google Health API reference with fewer than the 44 data types the generator guarantees, a generated data type without its own page, a page missing its data-type marker, or a hub that was not built.",
  },
  {
    code: "GHAPI-HUB-TABLE",
    area: "Derived blocks",
    refuses: "A Google Health API hub whose data-type table has no row linking one of the generated data types.",
  },
  {
    code: "GHAPI-TYPE-FACTS",
    area: "Derived blocks",
    refuses: "A Google Health API data-type page that does not show every operation Google's table lists for the type, with its documented request path, and every scope URL the generated data gives it.",
  },
  {
    code: "GHAPI-FLAG-SHOWN",
    area: "Derived blocks",
    refuses: "A Google Health API data-type page that shows fewer of the disagreements found between Google's own pages than the generator raised for that type, or a hub that leaves out one that belongs to no data-type page.",
  },
  {
    code: "GHAPI-EVIDENCE",
    area: "Derived blocks",
    refuses: "A Google Health API data type whose derived fields arrive without their evidence: a DataPoint field or rollup matched by a description that does not name the type, a scope URL that is not Google's documented prefix plus the printed suffix, an operation paired with a differently named method without the text that pairs them, or a flag with no quoted source.",
  },
  {
    code: "GHAPI-TOPIC-ROWS",
    area: "Derived blocks",
    refuses: "A Google Health API topic page that was not built or leaves out a row of the generated list it presents: a documented scope, an error reason, a webhook data type, a Fitbit mapping row, or the rate-limits table.",
  },
  {
    code: "MCP-SERVER-ROWS",
    area: "Derived blocks",
    refuses: "A health MCP server directory missing a row for any server the registry generator kept, a generated list below the generator's own floor, or a directory page that was not built.",
  },
  {
    code: "MCP-SERVER-OFFICIAL",
    area: "Derived blocks",
    refuses: "An MCP server labeled official when the generator did not find it under the vendor's own domain namespace, or one marked as the vendor's whose namespace is not the reverse-DNS form of a domain listed for a source it names.",
  },
  {
    code: "MCP-SERVER-EVIDENCE",
    area: "Derived blocks",
    refuses: "An MCP server listed without a matched term, with a match whose text is not in the field it names, or with a row that does not quote the registry description it was kept for.",
  },
  {
    code: "BT-GATT-ROWS",
    area: "Derived blocks",
    refuses: "A Bluetooth GATT reference shorter than the 97 in-scope characteristics, 90 structures and 44 pages the Bluetooth SIG's repository gave on 2026-10-17, a hub or characteristic page that was not built, or a page that does not carry its characteristic's marker.",
  },
  {
    code: "BT-GATT-HUB",
    area: "Derived blocks",
    refuses: "A Bluetooth GATT hub that lacks a row for any in-scope characteristic, does not link every characteristic page, or leaves out the field of a structure it keeps as a row instead of a page.",
  },
  {
    code: "BLE-LAB-LAYOUT",
    area: "Derived blocks",
    refuses:
      "A Bluetooth lab (FTMS, cycling power, GATT explorer) whose decoder no longer matches the Bluetooth SIG structures it is built from: a lab page that does not print the layout of a characteristic it is for with exactly the field count the generated structure has, or an explorer that offers fewer or more decoders than the dataset has structures.",
  },
  {
    code: "EXERCISE-TAXONOMY",
    area: "Derived blocks",
    refuses:
      "An exercise taxonomy crosswalk page that leaves out a term the generator read from free-exercise-db, wger or ExerciseDB, or a term shown as mapped without a same-name HealthKit or Health Connect constant, or an equipment, muscle or body-part term given a mapping at all.",
  },
  {
    code: "EVIDENCE-MATRIX",
    area: "Derived blocks",
    refuses: "A gym-software, research-platform or aggregator matrix page that does not render every platform row its data module holds.",
  },
  {
    code: "CONTRIBUTOR-CREDIT",
    area: "Content integrity",
    refuses:
      "A contributors page that names anyone the corrections log does not credit (or leaves out someone it does), a credit without an issue of this repository, an empty contributors page left indexable, or a correction report link or issue template that no longer asks the reporter whether they want credit.",
  },
  {
    code: "AGGREGATOR-CHOOSER",
    area: "Derived blocks",
    refuses:
      "An aggregator chooser cell that cites an evidence row that does not exist or quotes another vendor's site, says yes or no with no evidence, or whose built row does not print the cell's text, every quote it cites and a link to each quote's source.",
  },
  {
    code: "ATLAS-FILE",
    area: "Derived blocks",
    refuses: "A missing Atlas poster SVG or PDF, a PDF that is not a PDF, or either file over 2 MB.",
  },
  {
    code: "ATLAS-STALE",
    area: "Derived blocks",
    refuses: "An Atlas poster that leaves out a product in the API directory or an entry in the API graveyard, because the data changed and the poster was not redrawn.",
  },
  {
    code: "HISTORY-FILE",
    area: "Derived blocks",
    refuses: "A missing history poster SVG or PNG, a PNG that is not a PNG, or either file over 2 MB.",
  },
  {
    code: "HISTORY-STALE",
    area: "Derived blocks",
    refuses: "A history poster that is not byte for byte what the current graveyard and changes records draw, or a /history page missing a mark for a record the drawing places.",
  },
  {
    code: "WEEKLY-INDEX",
    area: "Derived blocks",
    refuses: "A weekly roundup week page that does not render noindex, follow or is listed in the sitemap (the monthly digest is the indexed archive of the same records), or a /weekly hub that is not built and listed.",
  },
  {
    code: "WEEKLY-FEED",
    area: "Derived blocks",
    refuses: "A /weekly/feed.xml that is missing, has no self link, or does not list exactly the week pages that were built.",
  },
  {
    code: "AWESOME-STALE",
    area: "Derived blocks",
    refuses: "An AWESOME.md at the repository root that differs from what scripts/build-awesome.mjs renders from the directory, libraries, MCP servers, datasets and tools today, because the data changed and the list was not regenerated.",
  },
  {
    code: "AI-RULES-STALE",
    area: "Derived blocks",
    refuses: "An AI coding-assistant rule pack under public/kit/ai-rules that differs from what scripts/build-ai-rules.mjs renders from the site's HealthKit, Health Connect and pose-keypoint data today, so a developer would commit stale identifiers into their repository.",
  },
  {
    code: "AI-RULES-UNLINKED",
    area: "Derived blocks",
    refuses: "A built /developers page that does not link every rule-pack file under /kit/ai-rules, so a published pack could exist with no way for a reader to find it.",
  },
  {
    code: "AWESOME-PAGE",
    area: "Derived blocks",
    refuses: "A built /awesome.md mirror missing any entry line of AWESOME.md, or an /awesome page that does not render every section, so the page and the file in the repository cannot list different things.",
  },
  {
    code: "COLLECTIONS",
    area: "Derived blocks",
    refuses: "A Postman or Bruno collection in public/collections that differs from what scripts/build-collections.mjs builds from the OAuth and webhook data, a Postman file without the v2.1.0 schema, info or items, any collection variable shipped with a value for a secret, or a /collections page that does not list every vendor.",
  },
  {
    code: "CHEATSHEET",
    area: "Derived blocks",
    refuses: "A cheat sheet PDF or PNG that is missing, is not a PDF or PNG, passes 1.5 MB, or was drawn from different data than the generated modules hold now, or a /cheat-sheets page that does not show every sheet.",
  },
  {
    code: "BT-GATT-THIN",
    area: "Derived blocks",
    refuses: "A Bluetooth characteristic page built for a structure with fewer than two fields and no flags field, or a characteristic whose page flag disagrees with that rule.",
  },
  {
    code: "BT-GATT-FIELDS",
    area: "Derived blocks",
    refuses: "A Bluetooth characteristic page missing a layout row for any field of the SIG's structure, a row that does not show the field's name, type and size as published, or a page that leaves out any definition or struct row the SIG's file gives.",
  },
  {
    code: "BT-GATT-EVIDENCE",
    area: "Derived blocks",
    refuses: "A Bluetooth field whose unit or flag condition is published without the line of the SIG's text it was read from, or whose layout row does not show the condition that line states.",
  },
  {
    code: "WORKOUT-TYPE-ROWS",
    area: "Derived blocks",
    refuses: "A workout-type reference with fewer than the 84 HealthKit, 61 Health Connect, 85 Wear OS and 182 Google Health API constants read on 2026-10-18, a platform list page that was not built, or one missing the row for any constant or showing a name other than its source's spelling.",
  },
  {
    code: "WORKOUT-TYPE-MAPPING",
    area: "Derived blocks",
    refuses: "A workout-type crosswalk that joins two constants whose names are not identical after removing EXERCISE_TYPE_, case and separators, names a constant a platform does not have, joins one platform to itself, leaves out a name two platforms share, or carries a stated mapping without its source and the source's row.",
  },
  {
    code: "WORKOUT-TYPE-CROSSWALK",
    area: "Derived blocks",
    refuses: "A /workout-types hub that was not built, whose crosswalk has no column for one of the four platforms, or that is missing a row or a cell's link and source spelling.",
  },
  {
    code: "WORKOUT-TYPE-FLAG-SHOWN",
    area: "Derived blocks",
    refuses: "A workout-type hub or platform page that shows fewer of the disagreements between Google's and Apple's pages than the generator published for it.",
  },
  {
    code: "WORKOUT-TYPE-PAGE-RULE",
    area: "Derived blocks",
    refuses: "An activity page built for a crosswalk row that fails the page rule (three platforms and two facts from the sources beyond names), a passing row without its page, a page whose declared facts differ from the data, a counted fact whose text is not quoted on the page, or an activity page the hub does not link.",
  },
  {
    code: "HCAPI-EQUIV-BACKLINK",
    area: "Links and anchors",
    refuses: "A HealthKit query page that the HealthKit-to-Health Connect equivalents page maps, or the /healthkit-queries hub, without a link back to that equivalents page, or an equivalents page that was not built.",
  },

  // ── Per-type reference pages (EXPANSION-3, 2026-10-17) ────────────────
  {
    code: "TYPE-PAGE-RULE",
    area: "Derived blocks",
    refuses: "A page for a HealthKit identifier or a Wear OS data type that fails its thin-page rule — fewer than two evidence-backed facts specific to the type, recomputed by the gate from the generated files rather than trusted from the page code — a type that passes the rule left without a page, or a page whose declared facts differ from the recomputed ones.",
  },
  {
    code: "TYPE-PAGE-EVIDENCE",
    area: "Derived blocks",
    refuses: "A per-type page that counts a fact without rendering the evidence for it in the page text: Apple's abstract or Google's description, the aggregation or unit sentence, the value enum, the read-only sentence, the matrix row and its caveat, the deprecation note, the metadata key, the permissions-table row, the table quirk, or the counterpart and its own description.",
  },
  {
    code: "TYPE-PAGE-UNLINKED",
    area: "Links and anchors",
    refuses: "A HealthKit identifier or Wear OS data-type page that its table page, /healthkit-identifiers or /wear-os-data-types, does not link, or a table page that was not built.",
  },

  // ── One metric across platforms (EXPANSION-3 1.8, 2026-10-18) ─────────
  {
    code: "METRIC-MAP-EVIDENCE",
    area: "Derived blocks",
    refuses: "A pairing in the metric map — a /data guide and the Google Health API, HealthKit, Health Connect, Wear OS or Bluetooth type that carries its metric — with no quoted evidence, with a quote that is no longer in that type's own generated text after a regeneration, or citing a matrix row that does not name the type for that guide.",
  },
  {
    code: "METRIC-MAP-NO-PAGE",
    area: "Links and anchors",
    refuses: "A metric-map pairing whose type is missing from the generated data or has no built reference page, or whose guide is not a built /data page.",
  },
  {
    code: "METRIC-MAP-LINK",
    area: "Links and anchors",
    refuses: "A /data guide whose By platform block does not link every type page the metric map pairs with it, or links one it does not, and a type page that does not link back to its guide or claims a guide that does not list it.",
  },

  // ── Tools ─────────────────────────────────────────────────────────────
  {
    code: "TOOLS",
    area: "Content integrity",
    refuses: "A build where an interactive tool page has dropped out, which nothing else would notice because the tools have no data file behind them.",
  },
  {
    code: "OWN-DATA-NOTEBOOK",
    area: "Content integrity",
    refuses:
      "An analysis notebook linked from /own-your-data that is missing, does not parse, was saved with a code cell never executed or with an error output in it, or never says its input is synthetic. The page promises outputs that are real runs; an unrun or failing notebook would show a reader a blank or a traceback as the result.",
  },
  {
    code: "OWN-DATA-SAMPLE",
    area: "Content integrity",
    refuses:
      "A missing synthetic sample behind /tools/apple-health-explorer or the notebooks, a sample ZIP with no export.xml entry, or a sample CSV that does not open with its SYNTHETIC label. Without the file the try-it button and the notebooks break; without the label generated data could pass for someone's export.",
  },

  // ── Disclosure ────────────────────────────────────────────────────────
  {
    code: "KINESTEX-NOTE",
    area: "Disclosure",
    refuses: "A build where the disclosed first-party link renders on a different set of pages than the map declares.",
  },
  {
    code: "KINESTEX-UNDISCLOSED",
    area: "Disclosure",
    refuses: "A page linking to the site's funder without the funding disclosure beside it, including the footer's funding credit.",
  },
  {
    code: "FIRSTPARTY",
    area: "Disclosure",
    refuses: "A page whose prose features the site's funder three or more times with no funding disclosure of its own; the sitewide footer credit does not count.",
  },

  // ── Derived metric facts ──────────────────────────────────────────────
  {
    code: "METRIC-FACTS",
    area: "Derived blocks",
    refuses: "A /data guide that quietly lost its derived HealthKit facts block because the join behind it stopped matching.",
  },

  // ── Citation anchors ──────────────────────────────────────────────────
  {
    code: "FACTS-NO-ANSWERS",
    area: "Links and anchors",
    refuses: "A build with no answers.json to resolve published fact citations against.",
  },
  {
    code: "FACTS-ANSWERS-INVALID",
    area: "Links and anchors",
    refuses: "An answers.json that does not parse when the citation anchors are checked.",
  },
  {
    code: "FACTS-MISSING",
    area: "Links and anchors",
    refuses: "An answers.json with no facts section, so the citable fragment URLs are not published at all.",
  },
  {
    code: "FACTS-NO-FRAGMENT",
    area: "Links and anchors",
    refuses: "A published fact whose id has no fragment, leaving nothing precise for a machine reader to cite.",
  },
  {
    code: "FACTS-NO-PAGE",
    area: "Links and anchors",
    refuses: "A published fact pointing at a page that is not in the build output.",
  },
  {
    code: "FACTS-DEAD-ANCHOR",
    area: "Links and anchors",
    refuses: "A published fact whose fragment does not resolve on the page it points into, which would break every citation already made to it.",
  },
  {
    code: "CLAIMS-INVALID",
    area: "Feeds and mirrors",
    refuses: "A build whose claims.json is missing or carries no claims array, so the quoting index machine readers are pointed at is gone.",
  },
  {
    code: "CLAIMS-DEAD-ANCHOR",
    area: "Links and anchors",
    refuses: "A claim in claims.json whose fragment URL does not resolve on the built page it names, though readers are told to cite that fragment.",
  },

  // ── Hub at-a-glance tables and direct answers ─────────────────────────
  {
    code: "HUB-GLANCE-MISSING",
    area: "Derived blocks",
    refuses: "A /fitness-apis, /pricing, /alternatives or /compare hub that renders no at-a-glance table or no direct-answers block.",
  },
  {
    code: "HUB-GLANCE-ROWS",
    area: "Derived blocks",
    refuses: "A /pricing at-a-glance table that leaves out a product in the cost model, another hub's table with fewer than five rows, or a row with no id to cite.",
  },
  {
    code: "HUB-GLANCE-VALUE",
    area: "Derived blocks",
    refuses: "A value in a hub table or direct answer that differs from the cost-model field or the answer capsule it says it comes from, read again from the source rather than from the module that rendered it.",
  },
  {
    code: "HUB-GLANCE-SOURCE",
    area: "Derived blocks",
    refuses: "A hub table or answer value whose source names no cost-model field, a page with no built answer capsule, or nothing the check recognizes.",
  },
  {
    code: "HUB-GLANCE-UNLINKED",
    area: "Derived blocks",
    refuses: "A hub table row or answer that quotes a page without linking it, so a reader cannot reach the page that holds the fact.",
  },
  {
    code: "HUB-GLANCE-LINK",
    area: "Links and anchors",
    refuses: "A hub table row or answer that links a page which was not built or renders notFound().",
  },
  {
    code: "HUB-QA-COUNT",
    area: "Derived blocks",
    refuses: "A hub with fewer than three or more than five direct answers.",
  },
  {
    code: "HUB-QA-MARKUP",
    area: "Structured data / GEO",
    refuses: "A direct answer missing from its hub's FAQPage or its anchor, a pointer to the page that owns a question still marked up as the hub's own FAQ, or an answer with no linked parts.",
  },
  {
    code: "MONEY-UNLISTED",
    area: "Feeds and mirrors",
    refuses: "A released pricing, alternatives, comparison or integration page missing from the Start here sections of llms.txt or from start_here in answers.json.",
  },

  // ── Calendar feed ─────────────────────────────────────────────────────
  {
    code: "ICS-MISSING",
    area: "Feeds and mirrors",
    refuses: "A build with no changes calendar in its output.",
  },
  {
    code: "ICS-EMPTY",
    area: "Feeds and mirrors",
    refuses: "A changes calendar containing no events.",
  },
  {
    code: "ICS-PARITY",
    area: "Feeds and mirrors",
    refuses: "A changes calendar holding a different number of events than the changes feed holds items.",
  },
  {
    code: "ICS-UNTERMINATED",
    area: "Feeds and mirrors",
    refuses: "A calendar file with no END:VCALENDAR, which a strict client will reject outright.",
  },
  {
    code: "ICS-FOLD",
    area: "Feeds and mirrors",
    refuses: "A calendar file with lines over the 75-octet limit the format allows.",
  },
  {
    code: "ICS-LINE-ENDINGS",
    area: "Feeds and mirrors",
    refuses: "A calendar file that is not CRLF-terminated as the format requires.",
  },

  // ── Per-page GEO invariants on hubs and spokes ────────────────────────
  {
    code: "GEO-NO-MD-ALT",
    area: "Structured data / GEO",
    refuses: "A hub or spoke with no rel=alternate link advertising its markdown mirror.",
  },
  {
    code: "GEO-NO-DESCRIBEDBY",
    area: "Structured data / GEO",
    refuses: "A hub or spoke with no rel=describedby link to its structured description.",
  },
  {
    code: "GEO-NO-COLLECTIONPAGE",
    area: "Structured data / GEO",
    refuses: "A cluster hub with no CollectionPage or ItemList describing what it collects.",
  },
  {
    code: "GEO-NO-FAQPAGE",
    area: "Structured data / GEO",
    refuses: "A spoke page with no FAQPage data, unless it is a post that explicitly opted out.",
  },
  {
    code: "GEO-NO-SPEAKABLE",
    area: "Structured data / GEO",
    refuses: "A spoke page that names no speakable section for voice and assistant surfaces.",
  },
  {
    code: "GEO-NO-TECHARTICLE",
    area: "Structured data / GEO",
    refuses: "A spoke page with no TechArticle node identifying it as documentation.",
  },
  {
    code: "GEO-NO-FAQ-ANCHOR",
    area: "Structured data / GEO",
    refuses: "A page publishing FAQ data whose answers carry no per-answer anchor, so an assistant cannot deep link the one it quoted.",
  },

  // ── Discovery surfaces ────────────────────────────────────────────────
  {
    code: "FEED-COUNT",
    area: "Feeds and mirrors",
    refuses: "A build with a different number of per-cluster RSS feeds than there are populated clusters.",
  },
  {
    code: "FEED-EMPTY",
    area: "Feeds and mirrors",
    refuses: "A cluster feed that contains no items.",
  },
  {
    code: "FEED-NO-SELF",
    area: "Feeds and mirrors",
    refuses: "A cluster feed with no self link, so readers cannot tell where it lives.",
  },
  {
    code: "FEED-UNESCAPED-AMP",
    area: "Feeds and mirrors",
    refuses: "A feed containing a raw ampersand outside CDATA, which breaks strict readers.",
  },
  {
    code: "FEED-NO-JSON",
    area: "Feeds and mirrors",
    refuses: "A build with no feed.json in its output.",
  },
  {
    code: "FEED-JSON-VERSION",
    area: "Feeds and mirrors",
    refuses: "A feed.json that declares no JSON Feed version, so conforming clients will not read it.",
  },
  {
    code: "FEED-JSON-ITEMS",
    area: "Feeds and mirrors",
    refuses: "A feed.json with no items array.",
  },
  {
    code: "FEED-JSON-INVALID",
    area: "Feeds and mirrors",
    refuses: "A feed.json that does not parse.",
  },
  {
    code: "NO-OPENSEARCH",
    area: "Feeds and mirrors",
    refuses: "A build with no OpenSearch descriptor in its output.",
  },
  {
    code: "OPENSEARCH-TARGET",
    area: "Feeds and mirrors",
    refuses: "An OpenSearch descriptor that does not point at the site's own results page.",
  },
  {
    code: "NO-MANIFEST",
    area: "Feeds and mirrors",
    refuses: "A build with no web app manifest in its output.",
  },
  {
    code: "MANIFEST-FIELDS",
    area: "Feeds and mirrors",
    refuses: "A web app manifest missing its name, start URL or icons.",
  },
  {
    code: "MANIFEST-INVALID",
    area: "Feeds and mirrors",
    refuses: "A web app manifest that does not parse as JSON.",
  },

  // ── This page ─────────────────────────────────────────────────────────
  {
    code: "GATE-UNDESCRIBED",
    area: "Content integrity",
    refuses: "A gate that exists in the build but is described nowhere on this page, which would make the published list an understatement.",
  },
  {
    code: "GATE-STALE",
    area: "Content integrity",
    refuses: "A row on this page describing a gate the build no longer runs.",
  },
  {
    code: "GATE-PAGE-MISSING",
    area: "Content integrity",
    refuses: "A build where this page did not render its table of gates at all.",
  },
  {
    code: "GATE-PAGE-ROWS",
    area: "Content integrity",
    refuses: "A rendered gates table holding a different number of rows than there are described gates.",
  },
  {
    code: "ARCH-DIAGRAM",
    area: "Derived blocks",
    refuses: "An /architecture page publishing without its hand-drawn mechanism figure.",
  },
  {
    code: "ARCH-DIAGRAM-LEAK",
    area: "Derived blocks",
    refuses: "The architecture diagram marker appearing on any page outside the /architecture cluster.",
  },

  // ── Hosting and crawl surface ─────────────────────────────────────────
  {
    code: "IMAGE-PROXY-OPEN",
    area: "Hosting and crawl",
    refuses: "A build whose image optimizer is on and allowed to fetch remote images, which lets anyone run resize jobs from any host on the site's compute.",
  },
  {
    code: "DYNAMIC-FALLBACK",
    area: "Hosting and crawl",
    refuses: "A dynamic route that renders parameters it did not prerender, so an unknown address under it is rendered on request instead of answering 404.",
  },
  {
    code: "SITEMAP-MISSING",
    area: "Hosting and crawl",
    refuses: "A build with no sitemap.xml in its output.",
  },
  {
    code: "SITEMAP-NO-PAGE",
    area: "Hosting and crawl",
    refuses: "A sitemap row for an address that no built page answers, or that answers with a 404.",
  },
  {
    code: "SITEMAP-LASTMOD",
    area: "Hosting and crawl",
    refuses: "A sitemap row whose lastmod is missing or differs from the dateModified its page declares in its structured data.",
  },
  {
    code: "SITEMAP-CHANGEFREQ",
    area: "Hosting and crawl",
    refuses: "A sitemap carrying changefreq or priority values, fields that were never facts anyone kept true.",
  },
  {
    code: "SITEMAP-INDEX",
    area: "Hosting and crawl",
    refuses: "A /sitemap.xml that is not a sitemap index, or an index that lists a child sitemap the build did not make, misses one it did make, points off the site or outside /sitemaps/<section>.xml, or a child that is not a non-empty urlset served as XML within the protocol's 50,000-URL and 50 MB limits.",
  },
  {
    code: "SITEMAP-INDEX-LASTMOD",
    area: "Hosting and crawl",
    refuses: "A child sitemap whose lastmod in the index is not the newest lastmod among its own rows, or is present when none of its rows is dated.",
  },
  {
    code: "SITEMAP-DUPLICATE",
    area: "Hosting and crawl",
    refuses: "A URL listed twice across the child sitemaps, in the same section or in two.",
  },
  {
    code: "SITEMAP-ROBOTS",
    area: "Hosting and crawl",
    refuses: "A robots.txt that does not advertise the sitemap index at /sitemap.xml.",
  },

  // ── Freshness markers ─────────────────────────────────────────────────
  {
    code: "YEAR-MARKER",
    area: "Metadata",
    refuses: "A page whose title or h1 puts a year in parentheses, such as (2026), when that year differs from the year of the newest dateModified in the page's structured data, or when the page declares no dateModified to back it.",
  },
  // ── Translations (ops/SEO-10-2026-10-27.md item 10) ───────────────────
  {
    code: "PTBR-STORE",
    area: "Translations",
    refuses:
      "A translation file (content/translations/pt-BR) that cannot be parsed or is missing a field, a sourceHash, or its dates. A half-filled translation would render a page that is partly English and partly blank.",
  },
  {
    code: "PTBR-ORPHAN",
    area: "Translations",
    refuses:
      "A translation whose English page no longer builds. With nothing to translate or point back to, the file must be deleted in the same change that removes the English page.",
  },
  {
    code: "PTBR-NOT-BUILT",
    area: "Translations",
    refuses:
      "A translation file whose /pt-br page did not build.",
  },
  {
    code: "PTBR-STATUS",
    area: "Translations",
    refuses:
      "A translated page whose rendered status (current or stale) differs from the status recomputed from the English entry's hash, which would mean the site and the checker disagree about whether the translation still matches.",
  },
  {
    code: "PTBR-STALE-RENDER",
    area: "Translations",
    refuses:
      "A stale translation (the English text changed after it was translated) that does not render noindex, or does not show the notice in Portuguese linking the English page as the current version.",
  },
  {
    code: "PTBR-CURRENT-RENDER",
    area: "Translations",
    refuses:
      "A current translation that renders noindex or the stale notice.",
  },
  {
    code: "PTBR-SITEMAP",
    area: "Translations",
    refuses:
      "A current translation missing from sitemap.xml or dated other than its translation day, or a stale one still listed.",
  },
  {
    code: "PTBR-SITEMAP-HREFLANG",
    area: "Translations",
    refuses:
      "A current translation whose sitemap row, or its English page's row, does not carry exactly the en, pt-BR and x-default alternates the pages declare, or a stale translation whose rows still offer pt-BR.",
  },
  {
    code: "PTBR-HREFLANG",
    area: "Translations",
    refuses:
      "hreflang that offers a stale translation, or a current translation without hreflang en, pt-BR and x-default on both the English and the translated page, or an English page whose language switch disagrees with the translation's status.",
  },
  {
    code: "PTBR-CANONICAL",
    area: "Translations",
    refuses:
      "A translated page whose canonical is not its own address.",
  },
  {
    code: "PTBR-DATES",
    area: "Translations",
    refuses:
      "A translated page that does not show the English page's verification date as \"Verificado em … (versão em inglês)\", or whose translation and source dates are out of order. A translation is not a re-verification and must not look like one.",
  },
  {
    code: "PTBR-SOURCES",
    area: "Translations",
    refuses:
      "A current translation that drops any of the English page's checked sources.",
  },
  {
    code: "PTBR-STRUCTURE",
    area: "Translations",
    refuses:
      "A translation with a different number of FAQs or steps than the English page, or related links that are not the English page's, in its order.",
  },
  {
    code: "PTBR-NUMBERS",
    area: "Translations",
    refuses:
      "A translated capsule, body, FAQ or step that drops a number the English text has or adds one it does not, or a title or description with a number the English one lacks. Thousands and decimal separators are ignored, so 1,500 and 1.500 are the same number.",
  },
  {
    code: "PTBR-LINKS",
    area: "Translations",
    refuses:
      "A translated body or related list whose internal links are not the English page's, each pointed at its current translation where one exists and at the English page otherwise.",
  },
  {
    code: "PTBR-EXTERNAL",
    area: "Translations",
    refuses:
      "A translated body that drops an external source the English body links, or adds one.",
  },
  {
    code: "PTBR-CODE",
    area: "Translations",
    refuses:
      "A translated body that changes or drops a code span or block from the English page; code, endpoints and identifiers are never translated.",
  },
  {
    code: "PTBR-QUOTES",
    area: "Translations",
    refuses:
      "A translated body that does not keep a quoted source passage of two words or more (vendor, license or agreement text in quotation marks) verbatim in English. A Portuguese gloss may follow it in brackets; it may not replace it.",
  },
  {
    code: "PTBR-DISCLOSURE",
    area: "Translations",
    refuses:
      "A translation of a first-party page without the translated funding disclosure, or one that names KinesteX more or less often than the English text does.",
  },
  {
    code: "PTBR-LANG",
    area: "Translations",
    refuses:
      "A page whose <html lang> is wrong for its address: pt-BR under /pt-br, en everywhere else.",
  },
  {
    code: "PTBR-INDEX",
    area: "Translations",
    refuses:
      "A /pt-br index that does not list every built translation, or that asks to be indexed with fewer than three current translations (or not with three or more), or whose sitemap row disagrees with its robots meta.",
  },
  {
    code: "PTBR-SURFACES",
    area: "Translations",
    refuses:
      "A /pt-br page listed in llms.txt, llms-index.txt, llms-full.txt or its section files, answers.json or its section files, or the search index, which describe the English pages.",
  },
];

/** Group order on /gates. Every area used above must appear here. */
export const GATE_AREAS = [
  "Content integrity",
  // Cross-page search behaviour, as opposed to one page's own metadata: the
  // failures here are only visible when entries are compared with each other.
  "Search",
  "Links and anchors",
  "Metadata",
  "Structured data / GEO",
  "Feeds and mirrors",
  "Datasets and artifacts",
  "Disclosure",
  "Blog",
  "Derived blocks",
  "Hosting and crawl",
  // The translated edition, held to the English pages it renders.
  "Translations",
] as const;
