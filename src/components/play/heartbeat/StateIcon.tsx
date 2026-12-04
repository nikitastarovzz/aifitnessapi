import type { ReactNode } from "react";
import type { StateId } from "@/lib/heartbeatJourney.mjs";

/**
 * The six ledger states as icons on one 16×16 grid, drawn in currentColor at
 * one optical weight, so a mark reads the same size whatever the font.
 * Decorative: the state's label always sits next to it. No hooks, no
 * "use client": the server page's matrix uses it too. (STATE_GLYPH's text
 * glyphs remain for the markdown mirror.)
 */
export function StateIcon({ state, size = 14, className = "" }: { state: StateId; size?: number; className?: string }) {
  const sw = 1.75;
  const line = { fill: "none", stroke: "currentColor", strokeWidth: sw, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  let body: ReactNode;
  switch (state) {
    case "kept":
      body = <circle cx="8" cy="8" r="5.75" fill="currentColor" />;
      break;
    case "optional":
      body = (
        <>
          <circle cx="8" cy="8" r="5.25" {...line} />
          <path d="M8 2.75a5.25 5.25 0 0 0 0 10.5z" fill="currentColor" />
        </>
      );
      break;
    case "elsewhere":
      body = <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" {...line} />;
      break;
    case "reduced":
      body = <path d="M2.75 6.25c1.75-1.5 3.5-1.5 5.25 0s3.5 1.5 5.25 0M2.75 10.75c1.75-1.5 3.5-1.5 5.25 0s3.5 1.5 5.25 0" {...line} />;
      break;
    case "gone":
      body = <circle cx="8" cy="8" r="5.25" {...line} />;
      break;
    case "unread":
      body = (
        <>
          <circle cx="8" cy="8" r="5.75" {...line} strokeWidth={1.4} strokeDasharray="2.1 1.9" strokeLinecap="butt" />
          <path d="M6.5 6.6a1.55 1.55 0 1 1 2.3 1.35c-.5.28-.8.6-.8 1.1" {...line} strokeWidth={1.3} />
          <circle cx="8" cy="10.9" r="0.75" fill="currentColor" />
        </>
      );
      break;
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
      className={`inline-block shrink-0 align-[-0.15em] ${className}`}
    >
      {body}
    </svg>
  );
}

/** The beat itself, for the lamps of station 1 (no format, nothing claimed). */
export function BeatIcon({ size = 14, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false" className={`inline-block shrink-0 align-[-0.15em] ${className}`}>
      <path d="M8 13.5S2.25 10 2.25 6.1A2.85 2.85 0 0 1 8 4.6a2.85 2.85 0 0 1 5.75 1.5C13.75 10 8 13.5 8 13.5z" fill="currentColor" />
    </svg>
  );
}
