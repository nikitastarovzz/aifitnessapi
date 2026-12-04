"use client";

import { useEffect } from "react";

/**
 * /health-mcp-servers renders its server groups with content-visibility: auto, so the browser knows
 * only estimated heights for groups it has not rendered. A jump to any anchor at or below those
 * groups (#server-…, #group-…, #this-sites-server, #method) would then stop short. The page's inline
 * script covers a fresh load before the groups are parsed; this covers what that script cannot see:
 * arriving by client-side navigation from another page, and in-page hash changes. It switches
 * content-visibility off (the `mcp-cv-off` class) and scrolls once layout has caught up.
 */
export default function McpHashGuard() {
  useEffect(() => {
    const go = () => {
      // The finder keeps its filters after the anchor (#finder?source=garmin): scroll to the anchor.
      const id = decodeURIComponent(window.location.hash.slice(1)).split("?")[0];
      if (!id) return;
      // The finder sits above the groups, so its anchor needs no real group heights.
      if (id !== "finder") document.documentElement.classList.add("mcp-cv-off");
      requestAnimationFrame(() =>
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView()),
      );
    };
    go();
    window.addEventListener("hashchange", go);
    return () => {
      window.removeEventListener("hashchange", go);
      document.documentElement.classList.remove("mcp-cv-off");
    };
  }, []);
  return null;
}
