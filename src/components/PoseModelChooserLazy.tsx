"use client";

import dynamic from "next/dynamic";

/**
 * The pose model chooser behind a client-side code split, still
 * server-rendered. PoseModelChooserSection is rendered by ClusterPage, and a
 * server component's client imports land in the client chunk every route
 * using it shares, so a direct import shipped the chooser's ~3.4 KB (gzipped)
 * to every cluster page, and to the homepage through its link prefetches:
 * 231 KB against the 230 KB budget in scripts/perf-audit.mjs. (next/dynamic
 * in the server component does not split it; it has to happen here.) Only
 * this wrapper sits in the shared chunk now; the chooser's own chunk loads
 * where it renders, /motion/pose-estimation-models-compared.
 */
const PoseModelChooser = dynamic(() => import("@/components/PoseModelChooser"));

export default PoseModelChooser;
