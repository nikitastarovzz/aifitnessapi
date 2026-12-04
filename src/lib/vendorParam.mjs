/**
 * Reading `?vendor=<id>` on a tool page (the OAuth playground, the webhook
 * verifier, the starter scaffold). Kept apart from src/lib/vendorGlance.mjs,
 * which re-exports it, so a client component that only needs this does not
 * pull the panel's compile code into its bundle. Tests:
 * scripts/vendor-glance.test.mjs.
 */

/**
 * The vendor id in `?vendor=` when it is exactly one of `allowedIds`, else
 * null. Unknown, differently cased, blank or conflicting values are dropped,
 * never guessed; a repeated identical value is accepted.
 */
export function parseVendorParam(search, allowedIds) {
  let values;
  try {
    values = new URLSearchParams(typeof search === "string" ? search : "").getAll("vendor");
  } catch {
    return null;
  }
  if (!values.length) return null;
  const first = values[0];
  if (values.some((v) => v !== first)) return null;
  return allowedIds.includes(first) ? first : null;
}
