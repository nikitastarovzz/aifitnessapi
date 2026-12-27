import { NO_FIT, FITS, UNKNOWN } from "../lib/poseModelChooserCore.mjs";

/**
 * "Which pose model fits?" — every pose model family the site's /motion pages
 * cover, answered per constraint (platform, people in frame, keypoints,
 * license, speed) as fits / doesn't fit / unknown. Hand-sourced, like
 * src/data/contentLicences.ts: not generated, and no fact in it is new.
 *
 * Every stated cell cites references the unit test checks
 * (scripts/pose-model-chooser.test.mjs, logic in src/lib/poseModelChooserCore.mjs):
 *
 *  - [evidenceFile, row, key]: a row of ops/sources/evidence/<evidenceFile>.json
 *    (claim, url, verbatim quote, re-checked against the live source by
 *    source-quotes.yml) whose quote must contain `key`, from one of the
 *    model's own source prefixes. Most rows come from the files the /motion,
 *    /compare and /alternatives pose pages were written from; the rows this
 *    chooser needed and no page held are in motion-pose-model-chooser.json,
 *    fetched on 2026-11-30.
 *  - ["@kp-…", …] and ["@files", …]: a fact the test recomputes from the
 *    generated src/data/poseKeypoints.ts or src/data/poseModelFiles.ts.
 *
 * "unknown" means the sources read do not say; it is never a guess at "no".
 * A "doesn't fit" needs evidence too: a source that says so, or the source's
 * own list (platforms, keypoints) that leaves the option out, cited.
 * "Live" means a cited source reports at least LIVE_FPS frames per second on
 * that class of device; the devices are whatever each source measured.
 *
 * Rendered by src/components/PoseModelChooser.tsx on the English
 * /motion/pose-estimation-models-compared only. Nothing here ranks a model.
 */

export type ChooserRef = (string | number)[];
export type ChooserCell = { v: typeof FITS | typeof NO_FIT | typeof UNKNOWN; text?: string; ev: ChooserRef[] };
export type ChooserModel = {
  id: string;
  name: string;
  family: string;
  /** The page on this site that covers the model. */
  page: { href: string; label: string };
  /** Every evidence row a model cites must come from a URL with one of these prefixes. */
  sources: string[];
  /** Keypoint schemes (src/data/poseKeypoints.ts slugs) the model is documented to output. */
  schemes: { slug: string; text?: string; ev: ChooserRef[] }[];
  /** Set when the model's own sources list every scheme it outputs, so any other is a "doesn't fit". */
  schemesComplete: { text: string; ev: ChooserRef[] } | null;
  notes?: { text: string; ev?: ChooserRef[]; href?: string }[];
  cells: Record<string, ChooserCell>;
};

const fits = (text: string, ...ev: ChooserRef[]): ChooserCell => ({ v: FITS, text, ev });
const no = (text: string, ...ev: ChooserRef[]): ChooserCell => ({ v: NO_FIT, text, ev });
/** Unknown. With text, only together with the passages the text describes. */
const unk = (text?: string, ...ev: ChooserRef[]): ChooserCell => (text ? { v: UNKNOWN, text, ev } : { v: UNKNOWN, ev: [] });

// Evidence files, by the page each was written for.
const C = (i: number, key: string): ChooserRef => ["motion-pose-model-chooser", i, key];
const MC = (i: number, key: string): ChooserRef => ["motion-pose-estimation-models-compared", i, key];
const MP = (i: number, key: string): ChooserRef => ["motion-mediapipe-pose-landmarker-models", i, key];
const MT = (i: number, key: string): ChooserRef => ["motion-multi-person-pose-tracking", i, key];
const MY = (i: number, key: string): ChooserRef => ["compare-mediapipe-vs-yolo-pose", i, key];
const MM = (i: number, key: string): ChooserRef => ["compare-mediapipe-vs-movenet", i, key];
const AV = (i: number, key: string): ChooserRef => ["compare-apple-vision-vs-mediapipe", i, key];
const MK = (i: number, key: string): ChooserRef => ["compare-ml-kit-vs-mediapipe", i, key];
const OA = (i: number, key: string): ChooserRef => ["alternatives-openpose-alternatives", i, key];
// Generated data.
const kpN = (scheme: string, re: string, n: number, label: string): ChooserRef => ["@kp-n", scheme, re, n, label];
const kpUsed = (scheme: string, modelId: string, key: string): ChooserRef => ["@kp-used", scheme, modelId, key];
const kpPlatforms = (scheme: string, list: string): ChooserRef => ["@kp-platforms", scheme, list];
const kpSame = (a: string, b: string): ChooserRef => ["@kp-same", a, b];
const files = (variant: string): ChooserRef => ["@files", variant];

const GH = "https://raw.githubusercontent.com/";

// ── Shared answers ──────────────────────────────────────────────────────

// The 17 COCO keypoints: shared by MoveNet, PoseNet and YOLO's pretrained models.
const COCO_HANDS = kpN("coco-17", "thumb|index|pinky|finger|hand", 0, "hand points");
const COCO_FEET = kpN("coco-17", "heel|toe|foot", 0, "foot points");
const COCO_FACE = kpN("coco-17", "nose|eye|ear", 5, "face points");

const mediapipeCommon = {
  "platform:browser": fits("Google's Pose Landmarker guide installs it for the web from npm, as @mediapipe/tasks-vision.", AV(32, "npm install @mediapipe/tasks-vision")),
  "platform:ios": fits("Ships for iOS as MediaPipeTasksVision through Swift Package Manager.", AV(29, "MediaPipeTasksVision")),
  "platform:android": fits("Ships for Android as the com.google.mediapipe:tasks-vision Gradle library.", AV(31, "com.google.mediapipe:tasks-vision")),
  "platform:python": fits("MediaPipe Tasks has a Python setup guide.", MY(43, "setup_python")),
  "platform:edge": fits(
    "MediaPipe's README says it deploys to edge devices and IoT. That line is about the framework, not this task on a named board.",
    MM(17, "edge devices, and IoT"),
  ),
  "people:one": fits("Built around one person: the num_poses option defaults to 1.", MC(0, "num_poses: int = 1")),
  "people:several": unk(
    "num_poses sets the maximum number of poses and defaults to 1, so the API accepts more; the sources read do not evaluate it on several people, and the BlazePose model card (read for the licenses page) lists multiple people as out of scope.",
    MC(0, "num_poses: int = 1"),
    MC(1, "The maximum number of poses can be detected"),
  ),
  "keypoints:hands": no("Three points per hand (pinky, index and thumb), not finger joints.", kpN("blazepose-33", "^(LEFT|RIGHT)_(PINKY|INDEX|THUMB)$", 6, "hand points")),
  "keypoints:feet": fits("Heel and foot-index points on both feet.", kpN("blazepose-33", "HEEL|FOOT_INDEX", 4, "foot points")),
  "keypoints:face": no("Its face points are the nose, eyes, ears and mouth corners only.", kpN("blazepose-33", "NOSE|EYE|EAR|MOUTH", 11, "face points")),
  "keypoints:world3d": fits("World landmarks: real-world 3D coordinates in meters, with the origin between the hips.", MP(13, "Real-world 3D coordinates in meters")),
  "license:closed": fits(
    "Apache-2.0: a royalty-free grant to reproduce and distribute, with notice conditions. The BlazePose model card says Apache-2.0 as well (read for the licenses page).",
    C(0, "royalty-free, irrevocable copyright license"),
  ),
  "license:open": fits("Apache-2.0 code; keep the license text and notices when you redistribute it.", C(0, "sublicense, and distribute the Work")),
  "license:research": fits("The Apache-2.0 grant is perpetual, worldwide and royalty-free.", C(0, "perpetual, worldwide, non-exclusive, no-charge")),
  "realtime:batch": fits("IMAGE and VIDEO running modes process stills and recorded video.", MK(34, "{ IMAGE , VIDEO , LIVE_STREAM }")),
};

const mediapipeSchemes = {
  schemes: [{ slug: "blazepose-33", ev: [kpUsed("blazepose-33", "mediapipe-pose-landmarker", "The 33 pose landmarks")] }],
  schemesComplete: { text: "Outputs the 33 BlazePose landmarks only.", ev: [AV(26, "33 3-dimensional pose landmarks")] },
};

const MEDIAPIPE_SOURCES = [`${GH}google-ai-edge/`, "https://developers.google.com/edge/mediapipe/", `${GH}tensorflow/tfjs-models/`];
const MEDIAPIPE_PAGE = { href: "/motion/mediapipe-pose-landmarker-models", label: "MediaPipe Pose Landmarker lite vs full vs heavy" };

const mediapipe = (variant: "lite" | "full" | "heavy", phone: { ms: number; fps: string }, desktop: string): ChooserModel => {
  const Name = variant[0].toUpperCase() + variant.slice(1);
  return {
    id: `mediapipe-${variant}`,
    name: `MediaPipe Pose Landmarker ${variant}`,
    family: "MediaPipe / BlazePose (Google)",
    page: MEDIAPIPE_PAGE,
    sources: MEDIAPIPE_SOURCES,
    ...mediapipeSchemes,
    notes: [{ text: `Model file pose_landmarker_${variant}.task`, ev: [files(variant)] }],
    cells: {
      ...mediapipeCommon,
      "realtime:phone": fits(
        `${phone.ms} ms per frame on a Pixel 3 with the TFLite GPU delegate (about ${phone.fps} fps), in Google's legacy Pose guide.`,
        MP(variant === "lite" ? 12 : variant === "full" ? 11 : 10, `BlazePose GHUM ${Name} | ${phone.ms} ms`),
      ),
      "realtime:desktop": fits(desktop, MM(26, "*MediaPipe Runtime*"), MM(28, 'MacBook Pro 15" 2019'), MM(28, "Intel i9-10900K")),
    },
  };
};

const movenetCommon = {
  "platform:browser": fits("TF.js pose-detection: estimatePoses takes images and video, HTMLVideoElement included.", C(19, "HTMLVideoElement")),
  "platform:python": unk(),
  "platform:edge": unk(),
  "keypoints:hands": no("The 17 COCO keypoints stop at the wrists.", COCO_HANDS),
  "keypoints:feet": no("The 17 COCO keypoints stop at the ankles.", COCO_FEET),
  "keypoints:face": no("Face points are the nose, eyes and ears only.", COCO_FACE),
  "keypoints:world3d": no(
    "2D only: each keypoint has x, y, score and name; in the same package it is BlazePose that adds 3D keypoints.",
    MM(2, "Each keypoint contains x, y, score and name"),
    MM(3, "also returns an array of 3D keypoints"),
  ),
  "realtime:batch": fits("estimatePoses accepts both images and video.", C(19, "accepts both image and video")),
};

const movenetSchemes = {
  schemes: [{ slug: "coco-17", ev: [kpUsed("coco-17", "movenet", "Used in MoveNet")] }],
  schemesComplete: { text: "Outputs the 17 COCO keypoints.", ev: [MM(2, "PoseNet and MoveNet both return 17 keypoints")] },
};

const TFJS_SOURCES = [`${GH}tensorflow/tfjs-models/`];
const MOVENET_PAGE = { href: "/motion/movenet-models", label: "MoveNet Lightning vs Thunder vs MultiPose" };
const APACHE_TFJS_SINGLEPOSE = {
  "license:closed": fits(
    "Apache-2.0 code (tfjs-models), and the MoveNet.SinglePose model card says Apache-2.0 too (read for the licenses page).",
    C(1, "royalty-free, irrevocable copyright license"),
  ),
  "license:open": fits("Apache-2.0 code; keep the license text and notices when you redistribute it.", C(1, "sublicense, and distribute the Work")),
  "license:research": fits("The Apache-2.0 grant is perpetual, worldwide and royalty-free.", C(1, "perpetual, worldwide, non-exclusive, no-charge")),
};
const MULTIPOSE_TERMS = "The code is Apache-2.0, but the MoveNet.MultiPose model card text this site read has no license line, so the weights' terms are unconfirmed.";

const apple2dPlatforms = kpPlatforms("apple-vision-2d", "iOS,iPadOS,Mac Catalyst,macOS,tvOS,visionOS");
const apple3dPlatforms = kpPlatforms("apple-vision-3d", "iOS,iPadOS,Mac Catalyst,macOS,tvOS,visionOS");
const APPLE_SOURCES = ["https://developer.apple.com/"];
const APPLE_PAGE = { href: "/motion/apple-vision-body-pose", label: "Apple Vision body pose" };
const APPLE_TERMS_NOTE = {
  text: "Vision ships inside Apple's operating systems, with no model file or open-source license; its use is governed by Apple's developer agreements, which this site has not reviewed.",
  href: "/motion/pose-estimation-model-licenses",
};

const ML_KIT_TERMS = [MK(31, "considered related software"), MK(32, "may not reverse engineer"), MK(29, "send metrics")];
const ML_KIT_TERMS_TEXT =
  "Governed by the ML Kit Terms of Service, not an open-source license: the models count as related software you may not extract, and the APIs send usage metrics to Google. The terms read do not address this use either way.";

export const POSE_CHOOSER: {
  checkedOn: string;
  models: ChooserModel[];
  sdk: { title: string; text: string; href: string; label: string; disclosure: string };
} = {
  // The day motion-pose-model-chooser.json was fetched and every cited row was
  // re-found in its live source (scripts/check-source-quotes.mjs).
  checkedOn: "2026-11-30",
  models: [
    mediapipe("lite", { ms: 20, fps: "50" }, "BlazePose lite through TF.js pose-detection on the MediaPipe runtime: 92 fps on a 2019 MacBook Pro and 160 fps on an Intel i9-10900K desktop with a GTX 1070."),
    mediapipe("full", { ms: 25, fps: "40" }, "BlazePose full through TF.js pose-detection on the MediaPipe runtime: 81 fps on a 2019 MacBook Pro and 140 fps on an Intel i9-10900K desktop with a GTX 1070."),
    mediapipe("heavy", { ms: 53, fps: "19" }, "BlazePose heavy through TF.js pose-detection on the MediaPipe runtime: 38 fps on a 2019 MacBook Pro and 98 fps on an Intel i9-10900K desktop with a GTX 1070."),
    {
      id: "movenet-lightning",
      name: "MoveNet SinglePose Lightning",
      family: "MoveNet (Google, TensorFlow.js)",
      page: MOVENET_PAGE,
      sources: TFJS_SOURCES,
      ...movenetSchemes,
      cells: {
        ...movenetCommon,
        ...APACHE_TFJS_SINGLEPOSE,
        "platform:ios": fits(
          "TF.js measured 51 fps (WebGL) on an iPhone 12, and in React Native the model loads from the app bundle through bundleResourceIO.",
          MM(24, "51 \\| 43 \\| 24"),
          MM(39, "to load model from app bundle directory"),
        ),
        "platform:android": fits(
          "TF.js measured 34 fps (WebGL) on a Pixel 5, and in React Native the model loads from the app bundle through bundleResourceIO.",
          MM(24, "34 \\| 12 \\| 8"),
          MM(39, "to load model from app bundle directory"),
        ),
        "people:one": fits("The default, fastest single-pose detector.", MM(11, "The fastest single-pose detector")),
        "people:several": no("A single-pose detector; MultiPose Lightning is the multi-person variant.", MM(11, "single-pose detector"), MM(13, "MULTIPOSE_LIGHTNING")),
        "realtime:phone": fits("51 fps on an iPhone 12 and 34 fps on a Pixel 5 (TF.js, WebGL).", MM(24, "51 \\| 43 \\| 24"), MM(24, "34 \\| 12 \\| 8")),
        "realtime:desktop": fits("104 fps on a 2019 MacBook Pro and 87 fps on an Intel i9 desktop with a GTX 1070 (TF.js, WebGL).", MM(24, "104 \\| 77 \\| 54"), MM(24, "87 \\| 82 \\| 62"), MM(25, "Nvidia GTX 1070")),
      },
    },
    {
      id: "movenet-thunder",
      name: "MoveNet SinglePose Thunder",
      family: "MoveNet (Google, TensorFlow.js)",
      page: MOVENET_PAGE,
      sources: TFJS_SOURCES,
      ...movenetSchemes,
      cells: {
        ...movenetCommon,
        ...APACHE_TFJS_SINGLEPOSE,
        "platform:ios": fits(
          "TF.js measured 43 fps (WebGL) on an iPhone 12, and in React Native the model loads from the app bundle through bundleResourceIO.",
          MM(24, "51 \\| 43 \\| 24"),
          MM(39, "to load model from app bundle directory"),
        ),
        "platform:android": fits(
          "TF.js measured 12 fps (WebGL) on a Pixel 5, and in React Native the model loads from the app bundle through bundleResourceIO.",
          MM(24, "34 \\| 12 \\| 8"),
          MM(39, "to load model from app bundle directory"),
        ),
        "people:one": fits("A single-pose detector, more accurate but slower than Lightning.", MM(12, "A more accurate but slower single-pose detector")),
        "people:several": no("A single-pose detector; MultiPose Lightning is the multi-person variant.", MM(12, "single-pose detector"), MM(13, "MULTIPOSE_LIGHTNING")),
        "realtime:phone": unk("Depends on the phone: 43 fps on an iPhone 12 but 12 fps on a Pixel 5 (TF.js, WebGL), against the 15 fps this chooser counts as live.", MM(24, "51 \\| 43 \\| 24"), MM(24, "34 \\| 12 \\| 8")),
        "realtime:desktop": fits("77 fps on a 2019 MacBook Pro and 82 fps on an Intel i9 desktop with a GTX 1070 (TF.js, WebGL).", MM(24, "104 \\| 77 \\| 54"), MM(24, "87 \\| 82 \\| 62"), MM(25, "Nvidia GTX 1070")),
      },
    },
    {
      id: "movenet-multipose",
      name: "MoveNet MultiPose Lightning",
      family: "MoveNet (Google, TensorFlow.js)",
      page: MOVENET_PAGE,
      sources: TFJS_SOURCES,
      ...movenetSchemes,
      cells: {
        ...movenetCommon,
        "platform:ios": fits(
          "TF.js measured 24 fps (WebGL) on an iPhone 12, and in React Native the model loads from the app bundle through bundleResourceIO.",
          MM(24, "51 \\| 43 \\| 24"),
          MM(39, "to load model from app bundle directory"),
        ),
        "platform:android": fits(
          "TF.js measured 8 fps (WebGL) on a Pixel 5, and in React Native the model loads from the app bundle through bundleResourceIO.",
          MM(24, "34 \\| 12 \\| 8"),
          MM(39, "to load model from app bundle directory"),
        ),
        "people:one": fits("Detects up to 6 people, one included.", MM(13, "detects up to 6 poses")),
        "people:several": fits("Detects up to 6 people, and can give each a tracking ID across frames.", MM(13, "detects up to 6 poses"), MM(14, "each pose will have an ID")),
        "license:closed": unk(MULTIPOSE_TERMS, C(1, "royalty-free, irrevocable copyright license")),
        "license:open": unk(MULTIPOSE_TERMS, C(1, "royalty-free, irrevocable copyright license")),
        "license:research": unk(MULTIPOSE_TERMS, C(1, "royalty-free, irrevocable copyright license")),
        "realtime:phone": unk("Depends on the phone: 24 fps on an iPhone 12 but 8 fps on a Pixel 5 (TF.js, WebGL), against the 15 fps this chooser counts as live.", MM(24, "51 \\| 43 \\| 24"), MM(24, "34 \\| 12 \\| 8")),
        "realtime:desktop": fits("54 fps on a 2019 MacBook Pro and 62 fps on an Intel i9 desktop with a GTX 1070 (TF.js, WebGL).", MM(24, "104 \\| 77 \\| 54"), MM(24, "87 \\| 82 \\| 62"), MM(25, "Nvidia GTX 1070")),
      },
    },
    {
      id: "posenet",
      name: "PoseNet (legacy)",
      family: "PoseNet (Google, TensorFlow.js)",
      page: { href: "/motion/pose-estimation-models-compared#the-models-you-actually-choose-among", label: "The models list on this page" },
      sources: TFJS_SOURCES,
      schemes: [{ slug: "coco-17", ev: [kpUsed("coco-17", "posenet", "Used in MoveNet and PoseNet")] }],
      schemesComplete: { text: "Outputs the 17 COCO keypoints.", ev: [MM(2, "PoseNet and MoveNet both return 17 keypoints")] },
      notes: [{ text: "The standalone posenet package is deprecated in favor of pose-detection, which still serves PoseNet.", ev: [MC(13, "This package is deprecated"), MC(12, "`PoseNet`")] }],
      cells: {
        "platform:browser": fits("TF.js pose-detection serves it; estimatePoses takes images and video, HTMLVideoElement included.", MC(12, "`PoseNet`"), C(20, "HTMLVideoElement")),
        "platform:ios": unk(),
        "platform:android": unk(),
        "platform:python": unk(),
        "platform:edge": unk(),
        "people:one": fits("Estimates a single pose or multiple poses.", C(21, "either a single pose or multiple poses")),
        "people:several": fits("Can detect multiple poses of 17 keypoints each.", MC(11, "PoseNet can detect multiple poses")),
        "keypoints:hands": no("The 17 COCO keypoints stop at the wrists.", COCO_HANDS),
        "keypoints:feet": no("The 17 COCO keypoints stop at the ankles.", COCO_FEET),
        "keypoints:face": no("Face points are the nose, eyes and ears only.", COCO_FACE),
        "keypoints:world3d": no("2D only: each keypoint has x, y, score and name.", MM(2, "Each keypoint contains x, y, score and name")),
        "license:closed": unk("The code is Apache-2.0 (tfjs-models); this site did not read terms for the PoseNet weights.", C(1, "royalty-free, irrevocable copyright license")),
        "license:open": unk("The code is Apache-2.0 (tfjs-models); this site did not read terms for the PoseNet weights.", C(1, "royalty-free, irrevocable copyright license")),
        "license:research": unk("The code is Apache-2.0 (tfjs-models); this site did not read terms for the PoseNet weights.", C(1, "royalty-free, irrevocable copyright license")),
        "realtime:phone": unk(),
        "realtime:desktop": unk(),
        "realtime:batch": fits("estimatePoses accepts both images and video.", C(20, "accepts both image and video")),
      },
    },
    {
      id: "yolo-pose",
      name: "Ultralytics YOLO26 pose (n to x)",
      family: "YOLO-pose (Ultralytics)",
      page: { href: "/motion/yolo-pose-models", label: "YOLO pose models" },
      sources: [`${GH}ultralytics/`],
      schemes: [{ slug: "coco-17", ev: [kpUsed("coco-17", "yolo-pose", "predict the 17 COCO keypoints")] }],
      schemesComplete: { text: "The pretrained models output the 17 COCO keypoints; any other layout needs your own training.", ev: [MC(6, "predict the 17 COCO keypoints")] },
      cells: {
        "platform:browser": fits("Ultralytics' LiteRT export makes a .tflite file it says runs in web browsers.", C(5, "web browsers")),
        "platform:ios": fits("Exports to Core ML for iPhone and iPad, and to LiteRT for iOS phones.", C(6, "models on iPhone, iPad, Mac"), C(5, "Android and iOS phones")),
        "platform:android": fits("The LiteRT export targets Android phones.", C(5, "Android and iOS phones")),
        "platform:python": fits("A Python package: pip install ultralytics.", C(4, "pip install ultralytics")),
        "platform:edge": fits("The LiteRT export targets embedded Linux boards, and the RKNN export Rockchip NPUs.", C(5, "embedded Linux boards"), C(7, "deployment on Rockchip NPUs")),
        "people:one": fits("Detects every person in the image, one included; result.boxes holds the instances.", MY(5, "for the detected instances")),
        "people:several": fits("Detects every person in the image; result.boxes holds the instances the keypoints belong to.", MY(5, "for the detected instances that those")),
        "keypoints:hands": no(
          "The pretrained models predict the 17 COCO keypoints, which stop at the wrists; Ultralytics points to a Hand Keypoints dataset for training your own.",
          MC(6, "predict the 17 COCO keypoints"),
          COCO_HANDS,
          MY(30, "Hand Keypoints"),
        ),
        "keypoints:feet": no("The pretrained models predict the 17 COCO keypoints, which stop at the ankles.", MC(6, "predict the 17 COCO keypoints"), COCO_FEET),
        "keypoints:face": no("The pretrained models predict the 17 COCO keypoints: nose, eyes and ears only.", MC(6, "predict the 17 COCO keypoints"), COCO_FACE),
        "keypoints:world3d": no("2D: each keypoint is x, y and a visibility value.", MC(7, "3 for x,y,visible")),
        "license:closed": no(
          "AGPL-3.0, whose network clause reaches server use, unless you buy the Enterprise License, which Ultralytics says bypasses AGPL-3.0's open-source requirements.",
          MY(36, "interacting with it remotely through a computer network"),
          MY(37, "bypassing the open-source requirements of AGPL-3.0"),
        ),
        "license:open": fits("AGPL-3.0, an OSI-approved open-source license with strong copyleft: check that your app's own license works with it.", MC(9, "OSI-approved")),
        "license:research": fits("Ultralytics calls AGPL-3.0 perfect for students, researchers and enthusiasts.", C(3, "perfect for students, researchers")),
        "realtime:phone": unk("The exports run on phones, but the sources read give no phone timing.", C(5, "Android and iOS phones")),
        "realtime:desktop": fits(
          "YOLO26n: 7.16 ms per image with ONNX Runtime on 8 EPYC 9655 cores (about 140 fps, before pre- and postprocessing) and 0.448 ms with TensorRT on an RTX PRO 6000. YOLO26x: 129.20 ms on the same CPU.",
          MY(12, "7.16 ± 0.23"),
          MY(12, "0.448 ± 0.001"),
          MY(13, "129.20 ± 0.75"),
          MY(17, "8 EPYC 9655 cores (ONNX Runtime 1.32 FP32) and an RTX PRO 6000"),
        ),
        "realtime:batch": fits("Returns one Results object per image.", MY(4, "one `Results` object per image")),
      },
    },
    {
      id: "rtmpose",
      name: "RTMPose (MMPose)",
      family: "RTMPose (OpenMMLab)",
      page: { href: "/motion/rtmpose-models", label: "RTMPose models" },
      sources: [`${GH}open-mmlab/`],
      schemes: [
        { slug: "coco-17", ev: [kpUsed("coco-17", "rtmpose", "Keypoints are defined as COCO")] },
        { slug: "halpe-26", ev: [kpUsed("halpe-26", "rtmpose", "Halpe26")] },
        { slug: "coco-wholebody-133", ev: [kpUsed("coco-wholebody-133", "rtmpose", "133 Keypoints")] },
      ],
      schemesComplete: {
        text: "RTMPose's body models come in 17 (COCO), 26 (Halpe26) and 133 (COCO-WholeBody) keypoints.",
        ev: [OA(23, "Keypoints are defined as [COCO]"), OA(24, "Keypoints are defined as [Halpe26]"), OA(25, "WholeBody 2d (133 Keypoints)")],
      },
      cells: {
        "platform:browser": unk(),
        "platform:ios": unk(),
        "platform:android": fits("RTMPose's README links Android examples on the ncnn backend.", OA(28, "Android examples with ncnn backend")),
        "platform:python": fits("MMPose's demo is a Python script, and its detector-plus-pose example runs an RTMPose-m config.", C(26, "python demo/image_demo.py"), C(27, "rtmpose-m")),
        "platform:edge": fits("The README says it deploys to NVIDIA Jetson and mobile devices.", C(24, "NVIDIA Jetson")),
        "people:one": fits("Top-down: a person detector (RTMDet) finds each person, then RTMPose runs on each.", MT(1, "RTMDet-nano")),
        "people:several": fits("Top-down: a person detector (RTMDet) finds each person, then RTMPose runs on each.", MT(1, "RTMDet-nano")),
        "keypoints:hands": fits(
          "The 133-point COCO-WholeBody models include finger joints.",
          kpUsed("coco-wholebody-133", "rtmpose", "133 Keypoints"),
          kpN("coco-wholebody-133", "^(left|right)_(thumb|forefinger|middle_finger|ring_finger|pinky_finger)\\d$", 40, "finger points"),
        ),
        "keypoints:feet": fits("The Halpe26 and COCO-WholeBody models include big toe, small toe and heel.", kpUsed("halpe-26", "rtmpose", "Halpe26"), kpN("halpe-26", "toe|heel", 6, "foot points")),
        "keypoints:face": fits("The COCO-WholeBody models include 68 face points.", kpUsed("coco-wholebody-133", "rtmpose", "133 Keypoints"), kpN("coco-wholebody-133", "^face-\\d+$", 68, "face points")),
        "keypoints:world3d": unk(),
        "license:closed": unk("MMPose's code is Apache-2.0; the terms on the pretrained checkpoints were not verified.", C(2, "royalty-free, irrevocable copyright license")),
        "license:open": unk("MMPose's code is Apache-2.0; the terms on the pretrained checkpoints were not verified.", C(2, "royalty-free, irrevocable copyright license")),
        "license:research": unk("MMPose's code is Apache-2.0; the terms on the pretrained checkpoints were not verified.", C(2, "royalty-free, irrevocable copyright license")),
        "realtime:phone": fits("RTMPose-s: 70+ FPS on a Snapdragon 865.", C(22, "70+ FPS** on a Snapdragon 865")),
        "realtime:desktop": fits("RTMPose-m: 90+ FPS on an Intel i7-11700 CPU and 430+ FPS on a GTX 1660 Ti.", C(23, "90+ FPS** on an Intel i7-11700 CPU"), C(23, "430+ FPS")),
        "realtime:batch": fits("MMPose's demo scripts run pose estimation on images or videos.", C(25, "on images or videos")),
      },
    },
    {
      id: "openpose",
      name: "OpenPose",
      family: "OpenPose (CMU)",
      page: { href: "/motion/openpose-models", label: "OpenPose models" },
      sources: [`${GH}CMU-Perceptual-Computing-Lab/`],
      schemes: [
        { slug: "openpose-body-25", ev: [kpUsed("openpose-body-25", "openpose", "BODY_25")] },
        { slug: "openpose-coco-18", ev: [kpUsed("openpose-coco-18", "openpose", "Pose Output Format (COCO)")] },
      ],
      schemesComplete: null,
      cells: {
        "platform:browser": no("The README's OS list is Ubuntu, Windows, Mac OSX and Nvidia TX2.", OA(6, "Ubuntu (20, 18, 16, 14), Windows (10, 8), Mac OSX, Nvidia TX2")),
        "platform:ios": no("The README's OS list is Ubuntu, Windows, Mac OSX and Nvidia TX2.", OA(6, "Ubuntu (20, 18, 16, 14), Windows (10, 8), Mac OSX, Nvidia TX2")),
        "platform:android": no("The README's OS list is Ubuntu, Windows, Mac OSX and Nvidia TX2.", OA(6, "Ubuntu (20, 18, 16, 14), Windows (10, 8), Mac OSX, Nvidia TX2")),
        "platform:python": fits("A Python API, on Ubuntu among other systems.", C(9, "**Python API**"), OA(6, "Ubuntu")),
        "platform:edge": fits("Nvidia TX2 is on its OS list.", OA(6, "Nvidia TX2")),
        "people:one": fits("A multi-person system, so one person works too.", MC(16, "Realtime Multi-Person")),
        "people:several": fits("A multi-person system; the body runtime does not grow with the number of people.", MC(16, "Realtime Multi-Person"), OA(8, "Runtime invariant to number of detected people")),
        "keypoints:hands": fits("2x21 hand keypoints.", OA(10, "2x21-keypoint hand")),
        "keypoints:feet": fits("BODY_25 includes 6 foot keypoints.", OA(9, "6 foot keypoints")),
        "keypoints:face": fits("70 face keypoints.", OA(11, "70-keypoint face")),
        "keypoints:world3d": no("Its 3D is triangulated from multiple views, for a single person.", OA(12, "3D triangulation from multiple single views"), OA(13, "single-person")),
        "license:closed": no(
          "Academic or non-profit noncommercial research use only; commercial use needs a separate license.",
          MC(19, "NONCOMMERCIAL RESEARCH USE ONLY"),
          MC(20, "Interested in a commercial license?"),
        ),
        "license:open": no("The grant is for noncommercial research purposes, without the right to sublicense.", C(8, "without the right to sublicense")),
        "license:research": fits("Licensed for academic or non-profit noncommercial research.", MC(19, "NONCOMMERCIAL RESEARCH USE ONLY")),
        "realtime:phone": no("No phone OS on the README's OS list.", OA(6, "Ubuntu (20, 18, 16, 14), Windows (10, 8), Mac OSX, Nvidia TX2")),
        "realtime:desktop": unk(
          "The README calls it the first real-time multi-person system for body, hand, face and foot keypoints, but the passages read give no frame rate or hardware for that.",
          C(11, "first real-time multi-person system"),
        ),
        "realtime:batch": fits("Takes image, video, webcam and IP camera input.", C(10, "Image, video, webcam")),
      },
    },
    {
      id: "alphapose",
      name: "AlphaPose",
      family: "AlphaPose (Shanghai Jiao Tong University)",
      page: { href: "/alternatives/openpose-alternatives", label: "OpenPose alternatives" },
      sources: [`${GH}MVIG-SJTU/`],
      schemes: [
        { slug: "coco-17", ev: [OA(68, "COCO 17 keypoints")] },
        { slug: "halpe-26", ev: [OA(69, "Halpe 26 keypoints")] },
      ],
      schemesComplete: null,
      cells: {
        "platform:browser": no("The README says it supports Linux and Windows.", OA(67, "supports both Linux and **Windows!**")),
        "platform:ios": no("The README says it supports Linux and Windows.", OA(67, "supports both Linux and **Windows!**")),
        "platform:android": no("The README says it supports Linux and Windows.", OA(67, "supports both Linux and **Windows!**")),
        "platform:python": fits("Its high-level API is a Python script, and it runs on Linux.", C(14, "demo_api.py"), OA(67, "Linux")),
        "platform:edge": unk(),
        "people:one": fits("A multi-person pose estimator, so one person works too.", OA(66, "multi-person pose estimator")),
        "people:several": fits("A multi-person pose estimator.", OA(66, "multi-person pose estimator")),
        "keypoints:hands": fits("Whole-body models with face, hand and foot keypoints.", C(12, "whole body(face,hand,foot) keypoints")),
        "keypoints:feet": fits("Halpe 26 models and whole-body models with foot keypoints.", OA(69, "Halpe 26 keypoints"), C(12, "whole body(face,hand,foot) keypoints")),
        "keypoints:face": fits("Whole-body models with face, hand and foot keypoints.", C(12, "whole body(face,hand,foot) keypoints")),
        "keypoints:world3d": unk(),
        "license:closed": no("Noncommercial research use only; commercial queries go to the authors by email.", OA(62, "NONCOMMERCIAL RESEARCH USE ONLY"), OA(65, "For commercial queries")),
        "license:open": no("The grant is for noncommercial research purposes, without the right to sublicense.", C(16, "without the right to sublicense")),
        "license:research": fits("Free for non-commercial use, under a noncommercial research license.", OA(64, "freely available for free non-commercial use"), OA(62, "NONCOMMERCIAL RESEARCH USE ONLY")),
        "realtime:phone": no("The README says it supports Linux and Windows.", OA(67, "supports both Linux and **Windows!**")),
        "realtime:desktop": unk("The README's 20 fps figure is for v0.2.0 (September 2018) on the COCO validation set and names no hardware.", C(15, "20 fps")),
        "realtime:batch": fits("The inference script takes a video file.", C(13, "${VIDEO_NAME}")),
      },
    },
    {
      id: "apple-vision-2d",
      name: "Apple Vision 2D body pose",
      family: "Apple Vision (VNDetectHumanBodyPoseRequest)",
      page: APPLE_PAGE,
      sources: APPLE_SOURCES,
      schemes: [{ slug: "apple-vision-2d", ev: [kpUsed("apple-vision-2d", "apple-vision-2d", "VNHumanBodyPoseObservation")] }],
      schemesComplete: { text: "Outputs Apple's own 19 body points.", ev: [AV(2, "up to 19 unique body points")] },
      notes: [APPLE_TERMS_NOTE],
      cells: {
        "platform:browser": no("Apple platforms only.", apple2dPlatforms),
        "platform:ios": fits("Available from iOS 14.", AV(0, '"introducedAt":"14.0","name":"iOS"'), apple2dPlatforms),
        "platform:android": no("Apple platforms only.", apple2dPlatforms),
        "platform:python": no("Apple platforms only, so not on a Linux server.", apple2dPlatforms),
        "platform:edge": no("Apple platforms only.", apple2dPlatforms),
        "people:one": fits("One observation per detected body.", AV(4, "a unique observation for each detected human body pose")),
        "people:several": fits(
          "Returns an observation for each detected body; Apple warns that dense crowds are likely to give inaccurate results.",
          AV(4, "a unique observation for each detected human body pose"),
          AV(9, "dense crowd scenes"),
        ),
        "keypoints:hands": fits(
          "Only through the newer DetectHumanBodyPoseRequest (iOS 18) with detectsHands, which adds hand observations with their own hand points; the 19 body points have no fingers.",
          AV(20, '"introducedAt":"18.0"'),
          AV(21, "detects hands of the body"),
          C(29, "provides the hand points"),
        ),
        "keypoints:feet": no("The 19 body points stop at the ankles.", kpN("apple-vision-2d", "heel|toe|foot", 0, "foot points")),
        "keypoints:face": no("Face points are the nose, eyes and ears only.", kpN("apple-vision-2d", "nose|eye|ear", 5, "face points")),
        "keypoints:world3d": no("A 2D request: points are normalized image coordinates. The 3D request is its own row.", AV(6, "in normalized coordinates (0.0 to 1.0)")),
        "license:closed": unk(),
        "license:open": unk(),
        "license:research": unk(),
        "realtime:phone": unk(),
        "realtime:desktop": unk(),
        "realtime:batch": fits("Apple names finding photos or videos by pose as a use.", C(28, "find photos or videos based on pose similarity")),
      },
    },
    {
      id: "apple-vision-3d",
      name: "Apple Vision 3D body pose",
      family: "Apple Vision (VNDetectHumanBodyPose3DRequest)",
      page: APPLE_PAGE,
      sources: APPLE_SOURCES,
      schemes: [{ slug: "apple-vision-3d", ev: [kpUsed("apple-vision-3d", "apple-vision-3d", "VNHumanBodyPose3DObservation")] }],
      schemesComplete: { text: "Outputs Apple's own 17 3D joints.", ev: [AV(12, "17 individual joint locations")] },
      notes: [APPLE_TERMS_NOTE],
      cells: {
        "platform:browser": no("Apple platforms only.", apple3dPlatforms),
        "platform:ios": fits("Available from iOS 17.", AV(10, '"introducedAt":"17.0","name":"iOS"'), apple3dPlatforms),
        "platform:android": no("Apple platforms only.", apple3dPlatforms),
        "platform:python": no("Apple platforms only, so not on a Linux server.", apple3dPlatforms),
        "platform:edge": no("Apple platforms only.", apple3dPlatforms),
        "people:one": fits("Handles the most prominent person in the frame.", AV(13, "most prominent person")),
        "people:several": no("Only the most prominent person: it generates a single observation.", AV(13, "generates a single observation")),
        "keypoints:hands": no("The 17 joints stop at the wrists.", kpN("apple-vision-3d", "hand|finger|thumb", 0, "hand points")),
        "keypoints:feet": no("The 17 joints stop at the ankles.", kpN("apple-vision-3d", "heel|toe|foot", 0, "foot points")),
        "keypoints:face": no("Its head points are the top and center of the head only.", kpN("apple-vision-3d", "nose|eye|ear|mouth|face", 0, "face points")),
        "keypoints:world3d": fits(
          "17 joints in 3D space, in meters; depth data is optional and improves accuracy.",
          AV(12, "17 individual joint locations in 3D space"),
          AV(16, "in meters"),
          AV(15, "providing depth data improves detection accuracy"),
        ),
        "license:closed": unk(),
        "license:open": unk(),
        "license:research": unk(),
        "realtime:phone": unk(),
        "realtime:desktop": unk(),
        "realtime:batch": fits("Apple's article is about 3D poses in images.", C(30, "3D human body poses in images")),
      },
    },
    {
      id: "ml-kit",
      name: "ML Kit Pose Detection",
      family: "ML Kit (Google)",
      page: { href: "/motion/ml-kit-pose-detection", label: "ML Kit pose detection" },
      sources: ["https://developers.google.com/ml-kit", "https://developers.google.com/android/reference/com/google/mlkit/"],
      schemes: [
        {
          slug: "blazepose-33",
          text: "ML Kit's own 33 PoseLandmarks, in BlazePose's index order.",
          ev: [kpUsed("ml-kit", "ml-kit", "33 PoseLandmarks"), kpSame("ml-kit", "blazepose-33")],
        },
      ],
      schemesComplete: { text: "Outputs 33 landmarks in BlazePose's order only.", ev: [MK(3, "33 key skeletal landmark points")] },
      notes: [{ text: "Offered in beta, not subject to any SLA or deprecation policy.", ev: [OA(57, "offered in beta")] }],
      cells: {
        "platform:browser": no("A mobile SDK: Google documents pose detection for Android and iOS.", C(17, "to mobile developers"), OA(59, "both Android and iOS")),
        "platform:ios": fits("Documented for Android and iOS.", OA(59, "both Android and iOS")),
        "platform:android": fits("Documented for Android (API level 23 or above) and iOS.", OA(59, "both Android and iOS"), MK(16, "Android API level 23")),
        "platform:python": no("A mobile SDK: Google documents pose detection for Android and iOS.", C(17, "to mobile developers"), OA(59, "both Android and iOS")),
        "platform:edge": unk(),
        "people:one": fits("Detects one person.", MK(4, "can only detect one person")),
        "people:several": no("Can only detect one person in an image.", MK(4, "can only detect one person")),
        "keypoints:hands": no("Three points per hand (pinky, index and thumb), not finger joints.", kpN("ml-kit", "^(LEFT|RIGHT)_(PINKY|INDEX|THUMB)$", 6, "hand points")),
        "keypoints:feet": fits("Heel and foot-index points on both feet.", kpN("ml-kit", "HEEL|FOOT_INDEX", 4, "foot points")),
        "keypoints:face": no("Its face points are the nose, eyes, ears and mouth corners only.", kpN("ml-kit", "NOSE|EYE|EAR|MOUTH", 11, "face points")),
        "keypoints:world3d": no("Its z is an experimental value, not a true 3D value.", MK(7, "experimental value"), MK(8, "not a true 3D value")),
        "license:closed": unk(ML_KIT_TERMS_TEXT, ...ML_KIT_TERMS),
        "license:open": unk(ML_KIT_TERMS_TEXT, ...ML_KIT_TERMS),
        "license:research": unk(ML_KIT_TERMS_TEXT, ...ML_KIT_TERMS),
        "realtime:phone": fits("Base SDK: about 30 fps on a Pixel 3XL with the GPU (23 with the CPU) and about 45 fps on an iPhone X.", MK(15, "~30FPS with GPU"), MK(21, "iPhone X: ~45FPS")),
        "realtime:desktop": no("A mobile SDK for Android and iOS.", C(17, "to mobile developers"), OA(59, "both Android and iOS")),
        "realtime:batch": fits("Works on continuous video or a static image.", C(18, "continuous video or static image")),
      },
    },
  ],
  sdk: {
    title: "Or use an SDK that does rep counting and form feedback on top of a model",
    text: "Managed motion SDKs run a pose model for you and add rep counting and form feedback; the trade is that you no longer choose or tune the model. This site compares them, vendor by vendor, in",
    href: "/fitness-apis/ai-workout-tracking-apis",
    label: "AI workout tracking APIs compared",
    disclosure: "Disclosure: that comparison includes KinesteX, which funds this site. This chooser ranks nothing.",
  },
};
