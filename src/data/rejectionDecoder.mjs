/**
 * What the store rejection decoder on /compliance knows (2026-12-04).
 *
 * Hand-written, like src/data/plannerSources.mjs, and it adds no rule of its
 * own:
 *
 *  - An Apple guideline is "recognized" when this site has a page that
 *    explains it. The rule text the decoder shows is never typed here: it is
 *    the `quote` of the store-submission checklist items in the same section
 *    (STORE_ITEMS in plannerSources.mjs), each a row of
 *    ops/sources/evidence/tools-store-submission-checklist.json.
 *  - A Google Play policy is recognized by its exact title. Every title below
 *    appears, word for word, in a row of
 *    ops/sources/evidence/tools-store-rejection-decoder.json under the policy
 *    page's own URL (read 2026-12-04).
 *  - "What to send back" quotes Apple's and Google's own pages on replying,
 *    appealing and resubmitting, read 2026-12-04, one evidence row each in
 *    the same file.
 *
 * scripts/rejection-decoder.test.mjs holds all three to their evidence rows.
 */

export const DECODER_READ_ON = "2026-12-04";

export const APPLE_GUIDELINES_URL = "https://developer.apple.com/app-store/review/guidelines/";
export const GOOGLE_POLICIES_URL = "https://play.google.com/about/developer-content-policy/";

/**
 * @typedef {{ ref: string; anchor: string; page: string }} AppleGuideline
 * `ref` is the guideline as Apple numbers it, with a sub-item when the site
 * covers only that sub-item (3.1.3(d)). `anchor` is the id of the guideline
 * on Apple's page (each one was present on 2026-12-04). `page` is this site's
 * page that explains it.
 */

/** @type {AppleGuideline[]} */
export const APPLE_GUIDELINES = [
  { ref: "1.4.1", anchor: "1.4.1", page: "/compliance/app-store-guideline-1-4-1-physical-harm" },
  { ref: "2.5.1", anchor: "2.5.1", page: "/compliance/app-store-guideline-2-5-1-healthkit-software-requirements" },
  { ref: "2.5.4", anchor: "2.5.4", page: "/compliance/app-store-guideline-2-5-4-background-services" },
  { ref: "2.5.11", anchor: "2.5.11", page: "/compliance/app-store-guideline-2-5-11-sirikit-shortcuts" },
  // The checklist files 2.5.18 under the App Store health data rules page.
  { ref: "2.5.18", anchor: "2.5.18", page: "/compliance/app-store-health-data-rules" },
  { ref: "3.1.3(d)", anchor: "3.1.3d", page: "/compliance/app-store-guideline-3-1-3-d-person-to-person-fitness" },
  { ref: "5.1", anchor: "5.1", page: "/compliance/app-store-health-data-rules" },
  { ref: "5.1.1", anchor: "5.1.1", page: "/compliance/app-store-guideline-5-1-1-data-collection-storage" },
  { ref: "5.1.2", anchor: "5.1.2", page: "/compliance/app-store-guideline-5-1-2-data-use-sharing" },
  { ref: "5.1.3", anchor: "5.1.3", page: "/compliance/app-store-guideline-5-1-3-health-research" },
];

/**
 * @typedef {{ id: string; title: string; titles: string[]; caseSensitive?: boolean; url: string; page: string; items: string[] }} GooglePolicy
 * `titles` are matched exactly (whitespace and quote marks normalized; case
 * too unless `caseSensitive`). `items` are store-submission checklist ids.
 */

/** @type {GooglePolicy[]} */
export const GOOGLE_POLICIES = [
  {
    id: "gp-health-content",
    title: "Health Content and Services",
    titles: ["Health Content and Services"],
    url: "https://support.google.com/googleplay/android-developer/answer/16679511?hl=en",
    page: "/compliance/google-play-health-data-policy",
    items: [
      "google-health-declaration",
      "google-health-scope",
      "google-privacy-policy",
      "google-privacy-policy-url",
      "google-unused-permissions",
      "google-external-hardware",
      "google-device-compatibility",
      "google-medical-device",
      "google-not-a-medical-device",
      "google-consult-professional",
      "google-research-irb",
      "google-clinical-billing",
    ],
  },
  {
    id: "gp-health-medical-apps",
    title: "Health and Medical Apps",
    titles: ["Health and Medical Apps"],
    url: "https://support.google.com/googleplay/android-developer/answer/16679511?hl=en",
    page: "/compliance/google-play-health-data-policy",
    items: [
      "google-health-declaration",
      "google-health-scope",
      "google-privacy-policy",
      "google-privacy-policy-url",
      "google-unused-permissions",
      "google-external-hardware",
      "google-device-compatibility",
      "google-medical-device",
      "google-not-a-medical-device",
      "google-consult-professional",
      "google-research-irb",
    ],
  },
  {
    id: "gp-health-apps-declaration",
    title: "Health apps declaration",
    titles: ["Health apps declaration"],
    url: "https://support.google.com/googleplay/android-developer/answer/16679511?hl=en",
    page: "/compliance/google-play-health-connect-publishing-requirements",
    items: ["google-health-declaration", "google-publish-steps"],
  },
  {
    id: "gp-health-connect",
    title: "Health Connect by Android Permissions",
    titles: ["Health Connect by Android Permissions"],
    url: "https://support.google.com/googleplay/android-developer/answer/16558241?hl=en",
    page: "/compliance/google-play-health-connect-publishing-requirements",
    items: [
      "google-hc-use-cases",
      "google-hc-minimum-scope",
      "google-hc-no-ads",
      "google-hc-no-brokers",
      "google-hc-no-headless",
      "google-hc-children",
      "google-hc-deletion-help",
      "google-hc-secure-transport",
    ],
  },
  {
    id: "gp-sensitive-permissions",
    title: "Permissions and APIs that Access Sensitive Information",
    titles: ["Permissions and APIs that Access Sensitive Information"],
    url: "https://support.google.com/googleplay/android-developer/answer/16558241?hl=en",
    page: "/compliance/google-play-health-data-policy",
    items: [
      "google-hc-use-cases",
      "google-hc-minimum-scope",
      "google-hc-no-ads",
      "google-hc-no-brokers",
      "google-hc-no-headless",
      "google-hc-children",
      "google-hc-deletion-help",
      "google-hc-secure-transport",
    ],
  },
  {
    id: "gp-personal-sensitive",
    title: "Personal and Sensitive User Data",
    titles: ["Personal and Sensitive User Data"],
    url: "https://support.google.com/googleplay/android-developer/answer/10144311?hl=en",
    page: "/compliance/google-play-health-data-policy",
    items: ["google-no-sale", "google-account-deletion"],
  },
  {
    // Listed after the longer title it sits inside, and case-sensitive, so
    // "user data" in ordinary prose is not read as the policy's name.
    id: "gp-user-data",
    title: "User Data",
    titles: ["User Data"],
    caseSensitive: true,
    url: "https://support.google.com/googleplay/android-developer/answer/10144311?hl=en",
    page: "/compliance/google-play-health-data-policy",
    items: ["google-no-sale", "google-account-deletion"],
  },
  {
    id: "gp-prominent-disclosure",
    title: "Prominent Disclosure & Consent Requirement",
    titles: ["Prominent Disclosure & Consent Requirement"],
    url: "https://support.google.com/googleplay/android-developer/answer/10144311?hl=en",
    page: "/compliance/health-data-user-consent",
    items: ["google-prominent-disclosure"],
  },
  {
    id: "gp-data-safety",
    title: "Data safety section",
    titles: ["Data safety section"],
    url: "https://support.google.com/googleplay/android-developer/answer/10144311?hl=en",
    page: "/compliance/google-play-health-data-policy",
    items: ["google-data-safety", "google-publish-steps"],
  },
  {
    id: "gp-account-deletion",
    title: "Account Deletion Requirement",
    titles: ["Account Deletion Requirement"],
    url: "https://support.google.com/googleplay/android-developer/answer/10144311?hl=en",
    page: "/compliance/health-data-retention-deletion",
    items: ["google-account-deletion"],
  },
];

/**
 * @typedef {{ quote: string; url: string; source: string }} ReplyQuote
 * @typedef {{ heading: string; quotes: ReplyQuote[]; action?: { label: string; href: string; cta: string } }} ReplyGroup
 */

const APPLE_HELP_CONTACT = "https://developer.apple.com/help/app-review/after-submitting-for-review/contact-app-review";
const APPLE_HELP_APPEAL = "https://developer.apple.com/help/app-review/after-submitting-for-review/appeal-to-the-app-review-board";
const GOOGLE_REMOVED = "https://support.google.com/googleplay/android-developer/answer/2477981?hl=en";
const GOOGLE_DECLARATION = "https://support.google.com/googleplay/android-developer/answer/14738291?hl=en";

/** Apple's documented options after a rejection, in Apple's words. @type {ReplyGroup[]} */
export const APPLE_REPLY = [
  {
    heading: "Reply in App Store Connect",
    quotes: [
      { quote: "If your app has been rejected and you have questions or would like to provide additional information, please use App Store Connect to communicate directly with the App Review team.", url: APPLE_GUIDELINES_URL, source: "Apple, App Review Guidelines" },
      { quote: "If you have questions, contact App Review directly by clicking Reply to App Review in App Store Connect", url: APPLE_HELP_CONTACT, source: "Apple, Contact App Review for help with a submission" },
      { quote: "Be specific about what you're asking, such as the exact feature, guideline, or step you need clarified.", url: APPLE_HELP_CONTACT, source: "Apple, Contact App Review for help with a submission" },
      { quote: "Don't use the Reply to App Review field to appeal a rejection or removal or to request an expedited review", url: APPLE_HELP_CONTACT, source: "Apple, Contact App Review for help with a submission" },
    ],
  },
  {
    heading: "Appeal to the App Review Board",
    quotes: [
      { quote: "If you disagree with the outcome of your review, please submit an appeal", url: APPLE_GUIDELINES_URL, source: "Apple, App Review Guidelines" },
      { quote: "Before filing an appeal, reply to the rejection, removal, or termination message you received in App Store Connect and provide clarification about the issue.", url: APPLE_HELP_APPEAL, source: "Apple, Appeal to the App Review Board" },
      { quote: "For app rejections or removals, point to the specific requirements involved and explain how your app satisfies them.", url: APPLE_HELP_APPEAL, source: "Apple, Appeal to the App Review Board" },
      { quote: "Only submit one appeal per rejected or removed app. If an app's rejection or removal message cites multiple guideline violations, address all of them in one appeal.", url: APPLE_HELP_APPEAL, source: "Apple, Appeal to the App Review Board" },
      { quote: "Don't file an appeal if you've addressed the issues App Review identified and resubmitted the app for review", url: APPLE_HELP_APPEAL, source: "Apple, Appeal to the App Review Board" },
      { quote: "Submitting a complete appeal does not guarantee that the App Review Board will overturn the rejection, removal, or termination.", url: APPLE_HELP_APPEAL, source: "Apple, Appeal to the App Review Board" },
    ],
    action: { label: "Apple's appeal form (asks you to sign in)", href: "https://developer.apple.com/contact/app-store/?topic=appeal", cta: "rejection-appeal-apple" },
  },
  {
    heading: "An update to an app already on the store",
    quotes: [
      { quote: "For apps that are already on the App Store or alternative distribution, bug fixes will not be delayed over guideline violations except for those related to legal or safety issues.", url: APPLE_GUIDELINES_URL, source: "Apple, App Review Guidelines" },
    ],
  },
];

/** Google's documented options after a policy rejection or removal, in Google's words. @type {ReplyGroup[]} */
export const GOOGLE_REPLY = [
  {
    heading: "Fix and resubmit",
    quotes: [
      { quote: "Read through the relevant policy noted in the enforcement message for more details.", url: GOOGLE_REMOVED, source: "Google, My app has been removed from Google Play" },
      { quote: "Make the appropriate changes to your app and update all release types in addition to your production release (for example, the open, closed, and internal test track releases).", url: GOOGLE_REMOVED, source: "Google, My app has been removed from Google Play" },
      { quote: "Open Play Console and upload the modified, policy-compliant app bundle across all tracks, and deactivate the non-compliant app bundle(s).", url: GOOGLE_REMOVED, source: "Google, My app has been removed from Google Play" },
      { quote: "Until a policy violation has been fixed, don't republish a rejected app.", url: GOOGLE_REMOVED, source: "Google, My app has been removed from Google Play" },
    ],
  },
  {
    heading: "The Health apps declaration",
    quotes: [
      { quote: "Even developers with apps that do not offer any health features must complete this form and certify that no health features are offered through the app.", url: GOOGLE_DECLARATION, source: "Google, Provide information for the Health apps declaration form" },
      { quote: "Declare all the health features that your app offers to its users.", url: GOOGLE_DECLARATION, source: "Google, Provide information for the Health apps declaration form" },
      { quote: "After you complete and submit the Health apps declaration, the information that you provided will be reviewed by Google as part of the app review process.", url: GOOGLE_DECLARATION, source: "Google, Provide information for the Health apps declaration form" },
    ],
  },
  {
    heading: "Appeal",
    quotes: [
      { quote: "You may submit one appeal per app removal, suspension, or other enforcement action.", url: GOOGLE_REMOVED, source: "Google, My app has been removed from Google Play" },
      { quote: "we can only respond to appeals in Chinese, English, Japanese, and Korean at this time.", url: GOOGLE_REMOVED, source: "Google, My app has been removed from Google Play" },
    ],
    action: { label: "Google's appeal form", href: "https://support.google.com/googleplay/android-developer/topic/2993242?hl=en", cta: "rejection-appeal-google" },
  },
];
