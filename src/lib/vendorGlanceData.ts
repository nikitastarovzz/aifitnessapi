/**
 * Server-side wiring for the per-vendor "at a glance" panel: imports the data
 * modules and hands them, raw, to `compileVendorGlances` in
 * src/lib/vendorGlance.mjs, which does every derivation (so
 * scripts/vendor-glance.test.mjs runs the same code on the same modules
 * without the `@/` aliases).
 *
 * Imported by server components only (ClusterPage). Nothing here may reach a
 * client component: it pulls in whole data modules. Compiling throws at build
 * time when a glance is short or a fact has lost its quote.
 */
import { OAUTH_VENDORS } from "@/data/oauthVendors";
import { WEBHOOK_VENDORS as WEBHOOK_DOCS } from "@/data/webhookPayloads";
import { PAGE_H1 } from "@/data/pageTitles";
import { WEBHOOK_VENDORS as VERIFIER_VENDORS } from "@/lib/webhookVerifier.mjs";
import { SCAFFOLD_VENDORS } from "@/lib/starterScaffold.mjs";
import {
  COVERAGE_METRICS,
  COVERAGE_VENDORS,
  DELIVERY_LABELS,
  KIND_LABELS,
  cellState,
  coverageStateToSearch,
  pushes,
} from "@/lib/vendorCoverage.mjs";
import { NOT_DOCUMENTED, RATE_LIMIT_VENDORS, windowLabel } from "@/lib/rateLimitCalc.mjs";
import { OPENNESS_CHECKS, OPENNESS_NOT_SCORED, OPENNESS_PATH, STATUS_LABEL, vendorAnchor } from "@/lib/opennessIndex.mjs";
import { OPENNESS_UPDATED, opennessVendors } from "@/lib/openness";
import { COVERAGE_CHECKED, RATE_CHECKED } from "@/lib/coverageView";
import { ALL_TOOLS } from "@/lib/toolRegistry";
import { compileVendorGlances, type VendorGlance, type VendorGlances } from "@/lib/vendorGlance.mjs";

let CACHE: VendorGlances | null = null;

function compile(): VendorGlances {
  if (CACHE) return CACHE;
  CACHE = compileVendorGlances({
    coverage: {
      metrics: COVERAGE_METRICS,
      vendors: COVERAGE_VENDORS,
      deliveryLabels: DELIVERY_LABELS,
      kindLabels: KIND_LABELS,
      cellState,
      pushes,
      stateToSearch: coverageStateToSearch,
      checked: COVERAGE_CHECKED,
    },
    rate: { vendors: RATE_LIMIT_VENDORS, notDocumented: NOT_DOCUMENTED, windowLabel, checked: RATE_CHECKED },
    openness: {
      checks: OPENNESS_CHECKS,
      vendors: opennessVendors(),
      notScored: OPENNESS_NOT_SCORED,
      statusLabels: STATUS_LABEL,
      path: OPENNESS_PATH,
      vendorAnchor,
      updated: OPENNESS_UPDATED,
    },
    tools: {
      names: { ...Object.fromEntries(ALL_TOOLS.map((t) => [t.path, t.name])), "/webhooks": PAGE_H1["/webhooks"] },
      oauth: OAUTH_VENDORS,
      verifier: VERIFIER_VENDORS as { id: string }[],
      scaffold: SCAFFOLD_VENDORS as { id: string; guide?: string }[],
      webhookPayloads: WEBHOOK_DOCS,
    },
  });
  return CACHE;
}

/** The compiled panel data: metric and check labels, status labels, and one glance per guide path. */
export const VENDOR_GLANCES: VendorGlances = compile();

/** The glance for a guide path ("/integrate/oura-api"), or undefined for a page without one. */
export function glanceFor(path: string): VendorGlance | undefined {
  return VENDOR_GLANCES.glances[path];
}
