"use client";

import { useEffect } from "react";

/**
 * Keeps the "Get your own Garmin data" chooser and the URL hash in step
 * (components/GarminOwnData). A hash naming one of the routes opens that
 * route's <details> and closes the others; opening a route by its summary
 * writes its id into the hash with replaceState, so the address can be shared
 * and reload opens the same route. Nothing is stored or sent: the state is
 * the hash and nothing else. Without JavaScript the <details> still open by
 * hand and the chooser links still jump to them.
 */
export default function GarminRouteHash({ ids }: { ids: string[] }) {
  useEffect(() => {
    const details = () => ids.map((id) => document.getElementById(id)).filter((el): el is HTMLDetailsElement => el instanceof HTMLDetailsElement);
    let syncing = false;
    const apply = () => {
      const want = window.location.hash.slice(1);
      if (!ids.includes(want)) return;
      syncing = true;
      for (const d of details()) d.open = d.id === want;
      syncing = false;
      for (const a of document.querySelectorAll<HTMLAnchorElement>("[data-garmin-route-choice]")) {
        if (a.getAttribute("href") === `#${want}`) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      }
    };
    const onToggle = (e: Event) => {
      const d = e.currentTarget as HTMLDetailsElement;
      if (syncing || !d.open || window.location.hash === `#${d.id}`) return;
      try {
        window.history.replaceState(null, "", `#${d.id}`);
      } catch {
        /* a sandboxed frame may refuse; the route is open either way */
      }
      apply();
    };
    // A click on the choice already in the hash fires no hashchange, so a
    // route closed by hand would stay closed: re-apply after every click.
    const onChoice = () => window.setTimeout(apply, 0);
    apply();
    window.addEventListener("hashchange", apply);
    const list = details();
    const choices = [...document.querySelectorAll<HTMLAnchorElement>("[data-garmin-route-choice]")];
    for (const d of list) d.addEventListener("toggle", onToggle);
    for (const a of choices) a.addEventListener("click", onChoice);
    return () => {
      window.removeEventListener("hashchange", apply);
      for (const d of list) d.removeEventListener("toggle", onToggle);
      for (const a of choices) a.removeEventListener("click", onChoice);
    };
  }, [ids]);
  return null;
}
