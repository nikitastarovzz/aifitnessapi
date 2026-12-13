import { POSE_CROSSWALK, POSE_KEYPOINTS_FETCHED_ON, POSE_SCHEMES } from "@/data/poseKeypoints";
import { CROSSWALK_RULE, OPENPOSE_KEY_SOURCE, POSE_BASE, schemePath, sideMismatches } from "@/data/poseKeypointPages";
import { mappingBetween, totalPairs, type KRow, type KScheme } from "@/lib/keypointMapping.mjs";
import { site } from "@/lib/site";
import { interactiveNote, link, moreToolsSection, table, type MirrorDoc } from "./core";

const PATH = "/tools/keypoint-playground";

/** /tools/keypoint-playground.md — mirrors src/app/tools/keypoint-playground/page.tsx,
 *  with the pairs-per-scheme table computed by the same mapping module. */
export function keypointPlaygroundMirror(): MirrorDoc {
  const SCHEMES: KScheme[] = POSE_SCHEMES.map((s) => ({
    slug: s.slug,
    shortName: s.shortName,
    indexed: s.indexed,
    points: s.points.map((p) => ({ index: p.index, name: p.name, key: p.key })),
    keyRule: s.keyRule ? { url: s.keyRule.url } : null,
  }));
  const XW: KRow[] = POSE_CROSSWALK;
  const href = Object.fromEntries(POSE_SCHEMES.map((s) => [s.slug, schemePath(s)]));
  const T = totalPairs(SCHEMES, XW);
  const schemePairs = (SCHEMES.length * (SCHEMES.length - 1)) / 2;
  const count = (a: string, b: string) => mappingBetween(SCHEMES, XW, a, b)!.pairs.length;
  const empty = SCHEMES.flatMap((a, i) =>
    SCHEMES.slice(i + 1)
      .filter((b) => count(a.slug, b.slug) === 0)
      .map((b) => `${a.shortName} and ${b.shortName}`),
  );
  const totalPoints = SCHEMES.reduce((n, s) => n + s.points.length, 0);
  const sideNotes = POSE_SCHEMES.flatMap((s) => {
    const m = sideMismatches(s);
    return m.length ? [{ slug: s.slug, shortName: s.shortName, first: m[0], count: m.length }] : [];
  });

  return {
    path: PATH,
    title: "Pose keypoint playground",
    description:
      "See a joint's index in BlazePose 33, COCO 17, Halpe26, OpenPose, ML Kit and Apple Vision, and convert pasted keypoints between them. Matched by name.",
    updated: POSE_KEYPOINTS_FETCHED_ON,
    type: "tool",
    capsule: `Pick a keypoint scheme, click a joint, and see the index and name the same point carries in each of the ${SCHEMES.length} schemes this site reads from source (${SCHEMES.map((s) => s.shortName).join(", ")}), or “not in this scheme”. Then copy a TypeScript or Python dict that maps one scheme’s indices to another’s. Two points are paired only when their names match once lowercased with separators removed (OpenPose’s L and R read as left and right where its own COCO exporter says so), which gives ${T.unordered} pairs across ${T.schemePairsWithAny} of the ${schemePairs} scheme pairs; everything else is listed as unmapped, not guessed. The converter below uses the same pairs to reorder keypoint data you paste from one scheme into another, leaving every target joint without a name match empty, and hands you the same conversion as a Python or JavaScript function.`,
    body: [
      interactiveNote(PATH, "the clickable body, the snippet builder and the data converter"),
      "",
      "## Convert keypoint data between schemes",
      "",
      `Paste one person’s keypoints, or a list of people, in the source scheme’s order and get them back in the target’s order, in the same shape. The joints are matched with the playground’s name pairs above and nothing else, so a target joint the source has no point of that name for stays empty: null, or 0, 0, 0 in a COCO annotation’s x, y, v array. No joint is made up: no midpoint neck, no averaged pelvis. Nothing you paste leaves this browser; the link to this view holds only the two scheme names.${
        OPENPOSE_KEY_SOURCE ? ` OpenPose’s L and R parts (LShoulder) are joined to left and right ones only as OpenPose’s own COCO exporter, ${link(OPENPOSE_KEY_SOURCE.file, OPENPOSE_KEY_SOURCE.url)}, maps them.` : ""
      }`,
      "",
      "Accepted: a flat array of 2, 3 or 4 values per point; a list of [x, y, …] arrays; a list of point objects such as {x, y, z, visibility}; an object with a `keypoints` field (a COCO annotation’s [x, y, v, …], or a list of points); or a list of any one of these, one per person.",
      "",
      `COCO’s ${link("data format", "https://cocodataset.org/#format-data")} defines v=0 as “not labeled (in which case x=y=0)” and num_keypoints as “the number of labeled keypoints (v>0)”, so an annotation’s empty joints are written 0, 0, 0 and its num_keypoints, when it has one, is counted again.`,
      "",
      "The same index map and empty-joint rule, as a Python or JavaScript function you can run on your own data (`convert_points`, `convert_flat` and `convert_annotation`, one person per call), or the map itself as JSON. The header names both schemes, where each order was read, and a link back here.",
      "",
      "## What the mapping is built from",
      "",
      `Every index and name comes from this site’s ${link("pose keypoint reference", POSE_BASE)}, which reads each scheme from the model’s own source file or documentation (${totalPoints} points, read on ${POSE_KEYPOINTS_FETCHED_ON}). The pairing rule is that reference’s crosswalk, unchanged: ${CROSSWALK_RULE}`,
      "",
      `So a pair says the two sources use the same name. It does not say the two models put the point in the same place on the body, and it does not join points whose names differ only in style: ML Kit writes LEFT_MOUTH where MediaPipe writes MOUTH_LEFT, so those two stay apart. The one exception is settled by OpenPose’s own code. It spells sides as L and R (LShoulder), and its COCO JSON exporter${
        OPENPOSE_KEY_SOURCE ? `, ${link(OPENPOSE_KEY_SOURCE.file, OPENPOSE_KEY_SOURCE.url)},` : ""
      } writes those parts into COCO’s 17 keypoints, so LShoulder pairs with left_shoulder; OpenPose parts it does not list, such as the feet, keep their own spelling.${empty.length > 0 ? ` ${empty.join("; ")} share no name at all, and the snippet says so.` : ""} If you decide two differently named points are the same joint for your model, that is your call to write down; this tool will not make it for you.`,
      "",
      "## Pairs per scheme",
      "",
      "How many points of the row’s scheme have a name match in the column’s. The table is symmetric because each crosswalk row holds at most one point per scheme.",
      "",
      ...table(
        ["Scheme", ...SCHEMES.map((s) => s.shortName)],
        SCHEMES.map((a) => [
          link(a.shortName, href[a.slug]),
          ...SCHEMES.map((b) => (a.slug === b.slug ? "–" : link(String(count(a.slug, b.slug)), `${PATH}?from=${a.slug}&to=${b.slug}`))),
        ]),
      ),
      "## Using the snippet",
      "",
      "- The dict maps the first scheme’s index to the second’s. Apple Vision joints have no numeric index, so on that side the key or value is the joint name string as Apple spells it.",
      "- Points with no name match are named in a comment under the dict and given no value, so a lookup for one of them fails loudly in your code instead of returning a plausible wrong joint.",
      "- Each snippet carries the source date and a link back to the exact view, so a reviewer can check where it came from. The address bar holds the same state (`?from=&to=&joint=`) for sharing.",
      ...(sideNotes.length
        ? [
            `- A name match does not settle which side a source means. ${sideNotes
              .map((n) => `In ${link(n.shortName, href[n.slug])}, the source’s own description of ${n.first.name} reads “${n.first.description}”${n.count > 1 ? ` (and ${n.count - 1} more like it)` : ""}.`)
              .join(" ")} Read the scheme page before converting a trained model’s output.`,
          ]
        : []),
      "",
      "## How this works, and what it sends",
      "",
      `The page is static. The ${SCHEMES.length} schemes and the ${XW.length}-row crosswalk are built into it at deploy time, and every lookup and snippet is computed in your browser by the same module this site’s tests check against the dataset: that every pair emitted is a crosswalk row and that mapping A to B and back returns every point it started from. The converter runs in your browser too, and the tests run its generated Python and JavaScript against it on the same inputs. Nothing you paste is sent, stored or put in the address, which holds only the two scheme names; the copy and download buttons are counted as clicks, by which button, never by what they copied.`,
      "",
      "The body is a drawing. Dots are placed from the words in each point’s name and are not measurements or any model’s output. COCO-WholeBody’s face and hand points are listed under the figure rather than drawn, because names like face-12 do not say where the point sits. The dataset has names and indices but no skeleton connections, so no lines are drawn between points.",
      "",
      `The underlying data is published under CC BY 4.0 on ${link("open datasets", "/datasets")}, and choosing a model in the first place is covered in ${link("pose estimation models compared", "/motion/pose-estimation-models-compared")}.`,
      "",
      ...moreToolsSection(PATH),
      `A free tool from ${site.name}. The full index tables are on the ${link("pose keypoint maps", POSE_BASE)}; every topic in camera-based tracking is at ${link("AI motion tracking", "/motion")}.`,
    ],
  };
}
