export type AppleGuideline = { ref: string; anchor: string; page: string };
export type GooglePolicy = { id: string; title: string; titles: string[]; caseSensitive?: boolean; url: string; page: string; items: string[] };
export type ReplyQuote = { quote: string; url: string; source: string };
export type ReplyGroup = { heading: string; quotes: ReplyQuote[]; action?: { label: string; href: string; cta: string } };

export const DECODER_READ_ON: string;
export const APPLE_GUIDELINES_URL: string;
export const GOOGLE_POLICIES_URL: string;
export const APPLE_GUIDELINES: AppleGuideline[];
export const GOOGLE_POLICIES: GooglePolicy[];
export const APPLE_REPLY: ReplyGroup[];
export const GOOGLE_REPLY: ReplyGroup[];
