/**
 * Where each tool hands the reader on to a decision (ops/MORE-30-2026-11-05.md
 * item 27). A tool answers one narrow question; the pages listed here are the
 * comparison, pricing or integration pages where that question turns into a
 * choice of API. Two or three per tool, picked by what the tool works on.
 *
 * Hand-written, and it adds no facts: link text is each page's own H1
 * (lib/routeLabel), so nothing typed here can disagree with the page it names,
 * and a path routeLabel does not know fails the build (components/ToolNextStep).
 */
export const TOOL_NEXT_STEPS: Record<string, string[]> = {
  "/tools/exercise-taxonomy-crosswalk": [
    "/fitness-apis/exercise-database-apis",
    "/compare/exercisedb-vs-wger",
    "/compare/exercisedb-vs-free-exercise-db",
  ],
  "/tools/gym-software-api-matrix": [
    "/fitness-apis/gym-management-software-apis",
    "/integrate/mindbody-api",
    "/pricing/mindbody-api-pricing",
  ],
  "/tools/aggregator-chooser": [
    "/fitness-apis/health-data-aggregator-apis",
    "/pricing/health-data-aggregator-pricing",
    "/alternatives/terra-alternatives",
  ],
  "/tools/research-platform-chooser": [
    "/fitness-apis/wearable-research-data-platforms",
    "/migrate/fitbit-research-studies-after-turndown",
  ],
  "/tools/error-diagnoser": [
    "/integrate/healthkit",
    "/integrate/google-health-connect",
    "/fitness-apis/apple-healthkit-vs-google-health-connect",
  ],
  "/tools/aggregation-checker": [
    "/fitness-apis/apple-healthkit-vs-google-health-connect",
    "/integrate/healthkit",
    "/integrate/google-health-connect",
  ],
  "/tools/identifier-translator": [
    "/fitness-apis/apple-healthkit-vs-google-health-connect",
    "/integrate/google-health-connect",
  ],
  "/tools/permission-builder": [
    "/fitness-apis/apple-healthkit-vs-google-health-connect",
    "/alternatives/healthkit-alternatives",
  ],
  "/tools/query-generator": [
    "/fitness-apis/apple-healthkit-vs-google-health-connect",
    "/alternatives/healthkit-alternatives",
  ],
  "/tools/stack-generator": [
    "/fitness-apis/wearable-data-apis",
    "/fitness-apis/health-data-aggregator-apis",
    "/pricing/how-much-does-a-fitness-api-cost",
  ],
  "/tools/build-plan": [
    "/build/fitness-app-tech-stack",
    "/fitness-apis/wearable-data-apis",
    "/pricing/how-much-does-a-fitness-api-cost",
  ],
  "/tools/store-submission-checklist": [
    "/compliance/app-store-health-data-rules",
    "/compliance/google-play-health-connect-publishing-requirements",
    "/fitness-apis/apple-healthkit-vs-google-health-connect",
  ],
  "/tools/compliance-wizard": [
    "/compliance/hipaa-compliance-fitness-app",
    "/compliance/ftc-health-breach-notification-rule",
    "/compliance/gdpr-fitness-app",
  ],
  "/tools/sample-data": [
    "/fitness-apis/wearable-data-apis",
    "/fitness-apis/health-data-aggregator-apis",
  ],
  "/tools/starter-scaffold": [
    "/integrate",
    "/fitness-apis/wearable-data-apis",
    "/pricing/how-much-does-a-fitness-api-cost",
  ],
  "/tools/webhook-verifier": [
    "/integrate",
    "/fitness-apis/health-data-aggregator-apis",
    "/pricing/health-data-aggregator-pricing",
  ],
  "/tools/keypoint-playground": [
    "/fitness-apis/ai-workout-tracking-apis",
    "/motion/pose-estimation-model-licenses",
  ],
  "/tools/pose-benchmark": [
    "/fitness-apis/ai-workout-tracking-apis",
    "/motion/build-vs-buy-ai-motion-tracking",
  ],
  "/tools/heart-rate-lab": [
    "/fitness-apis/wearable-data-apis",
    "/fitness-apis/health-data-aggregator-apis",
  ],
  "/tools/step-lab": [
    "/fitness-apis/wearable-data-apis",
    "/integrate/healthkit",
    "/integrate/google-health-connect",
  ],
  "/tools/schema-converter": [
    "/fitness-apis/health-data-aggregator-apis",
    "/fitness-apis/apple-healthkit-vs-google-health-connect",
  ],
  "/tools/deprecation-scanner": [
    "/migrate/fitbit-web-api-to-google-health",
    "/migrate/google-fit-to-health-connect",
    "/migrate/migrate-off-a-deprecated-fitness-api",
  ],
  "/tools/fitbit-to-google-health": [
    "/migrate/fitbit-web-api-to-google-health",
    "/alternatives/fitbit-api-alternatives",
    "/fitness-apis/wearable-data-apis",
  ],
  "/challenge": [
    "/fitness-apis/ai-workout-tracking-apis",
    "/motion/build-vs-buy-ai-motion-tracking",
    "/motion/pose-estimation-models-compared",
  ],
  "/daily": [
    "/fitness-apis/wearable-data-apis",
    "/integrate/healthkit",
    "/integrate/google-health-connect",
  ],
  "/play/ship-it": [
    "/fitness-apis/wearable-data-apis",
    "/fitness-apis/health-data-aggregator-apis",
    "/pricing/how-much-does-a-fitness-api-cost",
  ],
  "/one-heartbeat": [
    "/data/heart-rate-api",
    "/data/hrv-api",
    "/fitness-apis/wearable-data-apis",
  ],
  "/quiz/which-wearable-api": [
    "/fitness-apis/wearable-data-apis",
    "/fitness-apis/health-data-aggregator-apis",
    "/fitness-apis/apple-healthkit-vs-google-health-connect",
  ],
  "/my-stack": [
    "/alternatives/fitbit-api-alternatives",
    "/fitness-apis/health-data-aggregator-apis",
    "/fitness-apis/wearable-data-apis",
  ],
  "/answers-search": [
    "/fitness-apis/wearable-data-apis",
    "/fitness-apis/health-data-aggregator-apis",
    "/pricing/how-much-does-a-fitness-api-cost",
  ],
  "/tools/oauth-playground": [
    "/integrate",
    "/fitness-apis/wearable-data-apis",
    "/fitness-apis/health-data-aggregator-apis",
  ],
  "/webhooks": [
    "/fitness-apis/health-data-aggregator-apis",
    "/pricing/health-data-aggregator-pricing",
    "/integrate",
  ],
  "/graveyard": [
    "/alternatives/fitbit-api-alternatives",
    "/alternatives/google-fit-api-alternatives",
    "/fitness-apis/wearable-data-apis",
  ],
  "/market-map": [
    "/fitness-apis",
    "/pricing/how-much-does-a-fitness-api-cost",
    "/fitness-apis/free-fitness-apis",
  ],
  "/tools/api-coverage-matrix": [
    "/fitness-apis/wearable-data-apis",
    "/fitness-apis/health-data-aggregator-apis",
    "/pricing/how-much-does-a-fitness-api-cost",
  ],
  "/tools/rate-limit-calculator": [
    "/fitness-apis/health-data-aggregator-apis",
    "/pricing/health-data-aggregator-pricing",
    "/integrate",
  ],
  "/fitness-api-index": [
    "/fitness-apis",
    "/pricing",
    "/alternatives",
  ],
  "/openness-index": [
    "/fitness-apis/wearable-data-apis",
    "/fitness-apis/health-data-aggregator-apis",
    "/pricing/health-data-aggregator-pricing",
  ],
};

/** The data-cta id of a next-step link: its target path, slashes as dashes. */
export function nextStepCtaId(target: string): string {
  return `next-step${target.replace(/\//g, "-")}`;
}
