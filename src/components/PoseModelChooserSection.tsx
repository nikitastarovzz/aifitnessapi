import PoseModelChooser from "@/components/PoseModelChooserLazy";
import { POSE_CHOOSER_PATH, resolvedPoseChooser } from "@/lib/poseModelChooser";
import { formatDate } from "@/lib/posts";

/**
 * "Which pose model fits?" under the body of the English
 * /motion/pose-estimation-models-compared, and nowhere else. Resolves the
 * hand-sourced data at build time (src/lib/poseModelChooser.ts, which throws
 * on a bad citation) and hands it to the client component. ClusterPage never
 * renders it on a translation: it is English and sits outside
 * data-article-body, so it is not part of any page's translatable text.
 */
export default function PoseModelChooserSection({ path }: { path: string }) {
  if (path !== POSE_CHOOSER_PATH) return null;
  const data = resolvedPoseChooser();
  return <PoseModelChooser data={data} checkedLabel={formatDate(data.checkedOn)} />;
}
