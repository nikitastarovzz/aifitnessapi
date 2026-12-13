#!/usr/bin/env node
/**
 * Browser check of the keypoint data converter on /tools/keypoint-playground.
 *
 *   npx next dev -p 3417 &   (or any running copy of the site)
 *   BASE=http://localhost:3417 node scripts/keypoint-convert-e2e.mjs
 *
 * Headless Chromium (PLAYWRIGHT_CHROMIUM picks the binary, as in
 * scripts/responsive-audit.mjs). It opens the converter from a scheme-page
 * style link (#convert?from=halpe-26), pastes a COCO annotation fixture,
 * checks the result against src/lib/keypointConvert.mjs, copies the Python,
 * checks the playground above still works and keeps the hash, follows the
 * pointer from /pose-keypoints/openpose-body-25 (which now converts to COCO 17
 * with all 17 joints filled), checks an old OpenPose row anchor on
 * /pose-keypoints still resolves, and fails on any console
 * error or horizontal scroll at 390 px. Not part of `npm test`: it needs a
 * server.
 */
import { chromium } from "playwright";
import assert from "node:assert/strict";

const BASE = process.env.BASE ?? "http://localhost:3417";
const data = await import(new URL("../src/data/poseKeypoints.ts", import.meta.url).href);
const lib = await import(new URL("../src/lib/keypointConvert.mjs", import.meta.url).href);
const S = data.POSE_SCHEMES;
const X = data.POSE_CROSSWALK;

const exe = process.env.PLAYWRIGHT_CHROMIUM;
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(String(e)));
// /_vercel/insights is served by Vercel's platform, not by `next start`;
// answer it with an empty script so a local production server runs clean.
await page.route("**/_vercel/**", (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
// Third-party hosts (analytics, fonts) may be unreachable from a sandbox; a
// failed load of one is listed, not counted. Any failed load from BASE fails.
const external = [];
page.on("requestfailed", (r) => {
  if (!r.url().startsWith(BASE)) external.push(`${new URL(r.url()).host} (${r.failure()?.errorText})`);
  else errors.push(`failed: ${r.url()}`);
});

const noHScroll = async (where) => {
  const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  assert.ok(sw <= cw, `${where}: horizontal scroll at 390px (${sw} > ${cw})`);
};

// 1. A preset link: the source comes from the hash, the target from defaultTarget().
await page.goto(`${BASE}/tools/keypoint-playground#convert?from=halpe-26`, { waitUntil: "networkidle" });
await page.waitForSelector("[data-keypoint-converter]");
await page.waitForFunction(() => document.querySelector("[data-kc-from]")?.value === "halpe-26");
assert.equal(await page.$eval("[data-kc-to]", (e) => e.value), lib.defaultTarget(S, X, "halpe-26"));
console.log("preset from hash: halpe-26 ->", await page.$eval("[data-kc-to]", (e) => e.value));

// 2. Pick COCO 17 -> BlazePose 33 and paste a COCO annotation.
await page.selectOption("[data-kc-from]", "coco-17");
await page.selectOption("[data-kc-to]", "blazepose-33");
await page.waitForFunction(() => location.hash === "#convert?from=coco-17&to=blazepose-33");
const fixture = { id: 1, num_keypoints: 17, keypoints: Array.from({ length: 17 }, (_, i) => [i * 10, i * 10 + 5, 2]).flat() };
await page.fill("[data-kc-input]", JSON.stringify(fixture));
await page.waitForSelector("[data-kc-output]");
const shown = JSON.parse(await page.$eval("[data-kc-output]", (e) => e.textContent));
const want = lib.convertValue(lib.indexMap(S, X, "coco-17", "blazepose-33"), fixture).output;
assert.deepEqual(shown, want);
assert.equal(shown.keypoints.length, 99);
console.log("converted:", await page.$eval("[data-kc-shape]", (e) => e.textContent));
assert.ok(!(await page.evaluate(() => location.href)).includes("keypoints"), "pasted data must not reach the address");

// 3. Copy the generated Python.
await page.click('[data-cta="keypoint-convert-copy-py"]');
const clip = await page.evaluate(() => navigator.clipboard.readText());
assert.match(clip, /^# COCO 17 -> BlazePose 33 keypoint converter/);
assert.ok(clip.includes("#convert?from=coco-17&to=blazepose-33"));
assert.ok(clip.includes("def convert_annotation(ann):"));
console.log("copied Python:", clip.split("\n").length, "lines");

// 4. A malformed paste shows a message and no output.
await page.fill("[data-kc-input]", "[1, 2, 3]");
await page.waitForSelector("[data-kc-error]");
assert.equal(await page.$("[data-kc-output]"), null);
console.log("error shown:", await page.$eval("[data-kc-error]", (e) => e.textContent));

// 5. The playground above still works and leaves the converter's hash alone.
await page.selectOption("[data-kp-from]", "halpe-26");
await page.waitForFunction(() => location.search.includes("from=halpe-26"));
await page.waitForTimeout(300);
assert.equal(await page.evaluate(() => location.hash), "#convert?from=coco-17&to=blazepose-33");
assert.ok((await page.$eval("[data-kp-code]", (e) => e.textContent)).includes("HALPE26_TO_"));
await noHScroll("/tools/keypoint-playground");

// 6. The pointer on a scheme page lands on the converter with that scheme as source.
await page.goto(`${BASE}/pose-keypoints/openpose-body-25`, { waitUntil: "networkidle" });
const href = await page.$eval('[data-cta="keypoint-convert-pointer"]', (e) => e.getAttribute("href"));
assert.equal(href, "/tools/keypoint-playground?from=openpose-body-25&to=coco-17#convert");
await noHScroll("/pose-keypoints/openpose-body-25");
await page.click('[data-cta="keypoint-convert-pointer"]');
await page.waitForFunction(() => document.querySelector("[data-kc-from]")?.value === "openpose-body-25");
assert.equal(await page.$eval("[data-kc-to]", (e) => e.value), "coco-17");
// OpenPose's side letters reach COCO 17 through its own COCO exporter: every COCO joint is filled.
assert.match(await page.$eval("[data-kc-summary]", (e) => e.textContent), /17 of 17 COCO 17 joints/);
await page.goto(`${BASE}/pose-keypoints`, { waitUntil: "networkidle" });
// An anchor from before the side letters were read (#xw-lshoulder) still lands in the merged row.
assert.equal(await page.$eval("#xw-lshoulder", (e) => e.closest("tr")?.id), "xw-leftshoulder");
assert.equal(await page.$eval('[data-cta="keypoint-convert-pointer"]', (e) => e.getAttribute("href")), "/tools/keypoint-playground#convert");
await noHScroll("/pose-keypoints");

await browser.close();
// Next's dev overlay logs HMR noise as info, not errors; anything at error level fails.
const counted = errors.filter((e) => !(external.length && /^Failed to load resource: net::ERR_(TUNNEL_CONNECTION_FAILED|NAME_NOT_RESOLVED|CONNECTION_REFUSED)/.test(e)));
if (external.length) console.log("unreachable third-party loads (not counted):", [...new Set(external)].join(", "));
assert.deepEqual(counted, [], `console errors: ${counted.join(" | ")}`);
console.log("keypoint-convert-e2e: ok, no console errors, no horizontal scroll at 390px");
