import Link from "next/link";
import { POSE_CROSSWALK, POSE_SCHEMES } from "@/data/poseKeypoints";
import { convertQuery, defaultTarget } from "@/lib/keypointConvert.mjs";

/**
 * A one-line pointer from the /pose-keypoints hub and every scheme page to
 * the data converter on /tools/keypoint-playground, preset with this scheme
 * as the source (the target is the converter's own defaultTarget()).
 * English only: none of these pages has a translation.
 */

const TOOL = "/tools/keypoint-playground";
const LINK = "font-medium text-brand-600 hover:text-brand-500";

export default function KeypointConvertPointer({ scheme }: { scheme?: string }) {
  const s = scheme ? POSE_SCHEMES.find((x) => x.slug === scheme) : undefined;
  const to = s ? defaultTarget(POSE_SCHEMES, POSE_CROSSWALK, s.slug) : null;
  const href = s && to ? `${TOOL}${convertQuery(s.slug, to)}` : `${TOOL}#convert`;
  return (
    <p className="mt-6 rounded-xl border border-[var(--border)] p-4 text-sm leading-relaxed text-[var(--muted)]" data-kp-convert-pointer>
      {s ? `Have keypoints in ${s.shortName} order?` : "Have keypoints in one scheme’s order and need another’s?"}{" "}
      <Link href={href} className={LINK} data-cta="keypoint-convert-pointer" data-cta-source={s ? "pose-keypoints-scheme" : "pose-keypoints-hub"}>
        {s ? `Convert ${s.shortName} data to another scheme` : "Convert keypoint data between schemes"}
      </Link>
      : paste it and get it back in the target order, with Python and JavaScript for the same conversion. Joints
      are matched by name (OpenPose’s L and R as its own COCO exporter maps them) and the ones without a match stay
      empty; nothing you paste leaves your browser.
    </p>
  );
}
