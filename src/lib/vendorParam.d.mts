/** The id in `?vendor=` when it is exactly one of `allowedIds`, else null. */
export function parseVendorParam(search: string, allowedIds: readonly string[]): string | null;
