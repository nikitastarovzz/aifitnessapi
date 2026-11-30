"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { beatsPerValue, shareText, survival, type HeartbeatFacts } from "@/lib/heartbeatJourney.mjs";
import { canvasBlob, drawShareCard, localDate, CARD_H, CARD_W } from "@/lib/shareCard";
import { rr1024, sourceLine, type GattView, type Pulse } from "./model";

const btn =
  "ohb-btn inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--fg)]";

/** The 1200×630 card, drawn in the tab (src/lib/shareCard.ts), lazily. */
export function ShareCard({
  facts,
  pulse,
  gatt,
  watch,
  announce,
}: {
  facts: HeartbeatFacts;
  pulse: Pulse;
  gatt: GattView;
  watch: React.RefObject<HTMLElement | null>;
  announce: (t: string) => void;
}) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [drawn, setDrawn] = useState(false);
  const { bpm, rrMs } = pulse.beat;
  const u = survival(facts.formats.unified.ledger);
  const total = facts.props.length;

  const spec = useCallback(() => {
    const div = facts.gatt.rrScale.divisor;
    // The interval as this beat carries it; never the strap's name (the privacy text promises that).
    const rr = pulse.rr;
    const first =
      rr.kind === "absent"
        ? `${sourceLine(pulse)}: ${bpm} bpm, no RR-interval in its packet`
        : `${sourceLine(pulse)}: RR ${rrMs} ms sent as ${rr.kind === "packet" ? rr.units : rr1024(rrMs)} / ${div} s`;
    const lines = [first];
    const a = facts.formats.oura?.resolution?.seconds;
    const b = facts.formats.polar?.resolution?.seconds;
    if (a && a === b && a % 60 === 0) lines.push(`≈ ${beatsPerValue(bpm, a)} beats behind one ${a / 60}-minute cloud value`);
    lines.push(`The database row keeps ${u.kept} of ${total} properties, ${u.optional} optional`);
    return { eyebrow: "One heartbeat", headline: `${bpm} bpm → ${gatt.hex}`, lines, url: "aifitnessapi.com/one-heartbeat", stamp: localDate() };
  }, [bpm, facts, gatt.hex, pulse, rrMs, total, u.kept, u.optional]);

  const draw = useCallback(() => {
    if (!canvas.current) return;
    drawShareCard(canvas.current, spec());
    setDrawn(true);
  }, [spec]);

  // Draw when the last station nears the viewport. Once drawn, redraw for a new
  // beat at most once a second, and only while the card is near the viewport.
  const near = useRef(false);
  const lastDraw = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  useEffect(() => {
    const el = watch.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        near.current = es.some((e) => e.isIntersecting);
        if (near.current) {
          lastDraw.current = Date.now();
          drawRef.current();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [watch]);
  useEffect(() => {
    if (!drawn || !near.current || document.hidden || timer.current) return;
    const wait = lastDraw.current + 1000 - Date.now();
    const go = () => {
      timer.current = null;
      if (!near.current || document.hidden) return;
      lastDraw.current = Date.now();
      drawRef.current();
    };
    if (wait <= 0) go();
    else timer.current = setTimeout(go, wait);
  }, [drawn, draw]);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const download = async () => {
    draw();
    const c = canvas.current;
    if (!c) return;
    const blob = await canvasBlob(c);
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `one-heartbeat-${bpm}bpm.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    announce("Card saved as a PNG.");
  };

  const copy = async () => {
    const text = shareText({ bpm, hex: gatt.hex, source: pulse.source, kept: u.kept, optional: u.optional, total, url: "https://aifitnessapi.com/one-heartbeat" });
    try {
      await navigator.clipboard.writeText(text);
      announce("Copied the text to the clipboard.");
    } catch {
      announce("Could not copy: the browser blocked the clipboard.");
    }
  };

  return (
    <div className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
      <canvas
        ref={canvas}
        width={CARD_W}
        height={CARD_H}
        aria-hidden="true"
        className="ohb-card-canvas block aspect-[1200/630] h-auto w-full rounded-xl border border-[var(--border)]"
      />
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button type="button" data-action="share-download" className={btn} onClick={download}>
          Download the card
        </button>
        <button type="button" data-action="share-copy" className={btn} onClick={copy}>
          Copy as text
        </button>
      </div>
    </div>
  );
}
