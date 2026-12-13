/**
 * The one exception to the pose crosswalk's plain key, proved from OpenPose's
 * own COCO JSON exporter (src/openpose/filestream/cocoJsonSaver.cpp).
 *
 * The plain key is a name lowercased with every character outside a-z0-9
 * removed. OpenPose spells sides as one capital letter (LShoulder, RKnee), so
 * under the plain key its points never meet COCO's left_shoulder. Its
 * exporter, for the body format, lists the OpenPose body part it writes into
 * each of COCO's 17 keypoint positions (`indexesInCocoOrder`, one vector per
 * body-part count). proveOpenposeKeys() reads that vector against a scheme and
 * COCO 17 and passes only when, at every one of the 17 positions, the OpenPose
 * part's side-letter key (lrKey) equals the COCO point's plain key. Only the
 * parts the vector names get that key; every other part keeps the plain one.
 *
 * Pure functions, no I/O: scripts/fetch-pose-keypoints.mjs runs them on the
 * fetched file, and scripts/keypoint-mapping.test.mjs runs them on the lines
 * the dataset quotes, on corrupted copies of them and, where the checkout has
 * it, on the cached file.
 */

/** The plain crosswalk key: lowercase, every character outside a-z0-9 removed. */
export const keyOf = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

/** OpenPose's side letter read as a word when a capitalized word follows it: LShoulder -> leftshoulder, RBigToe -> rightbigtoe; any other name (LEFT_MOUTH, Nose) -> keyOf(name). */
export function lrKey(name) {
  const m = /^([LR])([A-Z][a-z].*)$/.exec(name);
  return m ? `${m[1] === "L" ? "left" : "right"}${keyOf(m[2])}` : keyOf(name);
}

const squash = (s) => s.replace(/\s+/g, " ").trim();

/**
 * The body-format `indexesInCocoOrder` vectors of cocoJsonSaver.cpp, each with
 * the body-part counts its condition names and the statement as quoted text.
 * Commented-out code is ignored; a branch that fills the vector some other way
 * (std::iota for BODY_25B) is not a literal vector and is not returned.
 *
 * @param {string} cpp
 * @returns {{ problems: string[]; bodyCondition: string | null; orders: { counts: number[]; indexes: number[]; quote: string }[] }}
 */
export function parseCocoJsonOrders(cpp) {
  const problems = [];
  const code = cpp.replace(/\/\/[^\n]*/g, "");
  const BODY = "if (cocoJsonFormat == CocoJsonFormat::Body)";
  const FOOT = "else if (cocoJsonFormat == CocoJsonFormat::Foot)";
  const start = code.indexOf(BODY);
  const end = start >= 0 ? code.indexOf(FOOT, start) : -1;
  if (start < 0 || end < 0) {
    problems.push(`cocoJsonSaver.cpp: the body branch (${BODY} … ${FOOT}) was not found`);
    return { problems, bodyCondition: null, orders: [] };
  }
  const block = code.slice(start, end);
  const orders = [];
  for (const m of block.matchAll(/(?:else\s+)?if\s*\(([^()]*)\)\s*indexesInCocoOrder\s*=\s*std::vector<int>\{([^}]*)\};/g)) {
    const conds = m[1].split("||").map((c) => /^\s*numberBodyParts\s*==\s*(\d+)\s*$/.exec(c));
    if (conds.some((c) => !c)) {
      problems.push(`cocoJsonSaver.cpp: a body vector's condition is not a list of numberBodyParts counts: ${squash(m[1])}`);
      continue;
    }
    const cells = m[2].split(",").map((x) => x.trim());
    if (cells.some((x) => !/^\d+$/.test(x))) {
      problems.push(`cocoJsonSaver.cpp: the vector for ${squash(m[1])} holds something other than integers: ${squash(m[2])}`);
      continue;
    }
    orders.push({ counts: conds.map((c) => Number(c[1])), indexes: cells.map(Number), quote: squash(m[0]) });
  }
  if (!orders.length) problems.push("cocoJsonSaver.cpp: no literal indexesInCocoOrder vector in the body branch");
  return { problems, bodyCondition: BODY, orders };
}

/**
 * Prove the side-letter key for one OpenPose scheme against COCO 17.
 *
 * @param {{ index: number | null; name: string }[]} openpose the scheme's points (Background excluded)
 * @param {{ index: number | null; name: string }[]} coco COCO 17's points, in index order
 * @param {ReturnType<typeof parseCocoJsonOrders>["orders"]} orders
 * @returns {{ problems: string[]; order: { counts: number[]; indexes: number[]; quote: string } | null; proofs: Map<number, { cocoIndex: number; cocoName: string }> }}
 */
export function proveOpenposeKeys(openpose, coco, orders) {
  const problems = [];
  const proofs = new Map();
  const n = openpose.length;
  const found = orders.filter((o) => o.counts.includes(n));
  if (found.length !== 1) {
    problems.push(`${found.length} body vectors in cocoJsonSaver.cpp name numberBodyParts == ${n}, expected exactly 1`);
    return { problems, order: null, proofs };
  }
  const order = found[0];
  if (coco.length !== 17) problems.push(`COCO 17 has ${coco.length} points`);
  if (order.indexes.length !== coco.length) problems.push(`the vector for ${n} body parts has ${order.indexes.length} entries, COCO 17 has ${coco.length} points`);
  if (new Set(order.indexes).size !== order.indexes.length) problems.push(`the vector for ${n} body parts repeats an index: ${order.indexes.join(",")}`);
  for (let k = 0; k < Math.min(order.indexes.length, coco.length); k++) {
    const want = coco[k];
    if (want.index !== k) problems.push(`COCO 17 position ${k} carries index ${want.index}`);
    const part = openpose.find((p) => p.index === order.indexes[k]);
    if (!part) {
      problems.push(`position ${k}: the vector names body part ${order.indexes[k]}, which the ${n}-part scheme does not have`);
      continue;
    }
    if (lrKey(part.name) !== keyOf(want.name)) {
      problems.push(`position ${k}: OpenPose ${part.index} ${part.name} (${lrKey(part.name)}) is not COCO ${k} ${want.name} (${keyOf(want.name)})`);
      continue;
    }
    proofs.set(part.index, { cocoIndex: k, cocoName: want.name });
  }
  if (problems.length) proofs.clear();
  return { problems, order, proofs };
}
