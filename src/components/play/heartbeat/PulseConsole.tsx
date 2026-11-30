"use client";

import type { RefObject } from "react";
import { supportText, type Support } from "@/lib/webBluetooth";
import { sourceBadge, type Pulse } from "./model";

const H = 104;
const PX_PER_MS = 0.15;

/** One period of an illustrative pulse wave, y in px (0 = top). Not an ECG and not a measurement. */
function wave(u: number): number {
  const g = (c: number, w: number) => Math.exp(-(((u - c) / w) ** 2));
  // A fast upstroke, a slower fall, and a small second bump.
  const rise = u < 0.14 ? g(0.14, 0.045) : g(0.14, 0.1);
  return H * 0.76 - H * 0.6 * (rise + 0.32 * g(0.4, 0.07));
}

export function Trace({ rrMs }: { rrMs: number }) {
  const period = Math.max(40, Math.round(rrMs * PX_PER_MS));
  const periods = Math.ceil(1500 / period) + 2;
  const width = periods * period;
  const pts: string[] = [];
  const steps = 36;
  for (let k = 0; k < periods; k++) {
    for (let i = 0; i < steps; i++) {
      const u = i / steps;
      pts.push(`${(k * period + u * period).toFixed(1)},${wave(u).toFixed(1)}`);
    }
  }
  pts.push(`${width},${wave(0).toFixed(1)}`);
  const points = pts.join(" ");
  return (
    <div className="ohb-trace relative h-[104px] overflow-hidden" aria-hidden="true">
      <div className="ohb-trace-line absolute left-0 top-0" style={{ ["--ohb-period" as string]: `${period}px`, width }}>
        <svg width={width} height={H} viewBox={`0 0 ${width} ${H}`} aria-hidden="true" focusable="false">
          <line x1={0} x2={width} y1={H * 0.76} y2={H * 0.76} stroke="var(--border)" strokeWidth={1} />
          <polyline points={points} fill="none" stroke="var(--ohb-beat)" strokeOpacity={0.16} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
          <polyline points={points} fill="none" stroke="var(--ohb-beat)" strokeWidth={2.25} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}

const btn =
  "ohb-btn inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--fg)] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-[var(--border)]";

export type ConsoleProps = {
  pulse: Pulse;
  onTap: () => void;
  tapRef: RefObject<HTMLButtonElement | null>;
  bt: Support;
  strapState: "idle" | "connecting" | "live";
  onPair: () => void;
  cam: "checking" | "ok" | "no-api";
  cameraOn: boolean;
  cameraStarting: boolean;
  /** The interval the trace is drawn at: clamped and quantised by the caller. */
  traceRrMs: number;
  onCamera: () => void;
  onReset: () => void;
  status: string;
  hint: string;
  sparkRef: RefObject<HTMLCanvasElement | null>;
};

export function PulseConsole(p: ConsoleProps) {
  const { pulse } = p;
  const btReason = p.bt === "checking" || p.bt === "ok" ? null : supportText(p.bt)?.split(/(?<=\.)\s/)[0] ?? null;
  return (
    <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="grid gap-2 p-5 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-8">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-medium text-[var(--fg)]">
            <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--ohb-beat)]" />
            {sourceBadge(pulse)}
          </p>
          <div className="mt-3 flex items-baseline gap-3">
            <span aria-hidden="true" className="ohb-pulse text-4xl leading-none text-[var(--ohb-beat)] sm:text-5xl">
              ♥
            </span>
            <span className="ohb-pulse ohb-tnum text-7xl font-bold leading-none tracking-tighter text-[var(--fg)] sm:text-8xl">{pulse.beat.bpm}</span>
            <span className="text-lg font-medium text-[var(--muted)]">bpm</span>
          </div>
          <p className="ohb-tnum mt-3 font-mono text-sm text-[var(--fg)]">
            RR <span className="font-semibold">{pulse.beat.rrMs}</span> ms
          </p>
        </div>
        <Trace rrMs={p.traceRrMs} />
      </div>

      <div className="border-t border-[var(--border)] bg-[var(--bg)]/60 p-5 sm:px-8 sm:py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            ref={p.tapRef}
            type="button"
            data-action="tap"
            onClick={p.onTap}
            onKeyDown={(e) => {
              // One physical press counts once: a held key's auto-repeat does not tap again.
              if (e.repeat) e.preventDefault();
            }}
            className="ohb-btn inline-flex min-h-14 w-full touch-manipulation select-none items-center justify-center gap-2 rounded-xl bg-[#e11d48] px-7 text-lg font-semibold text-white shadow-sm transition-colors hover:bg-[#be123c] active:bg-[#9f1239] sm:w-auto"
          >
            <span aria-hidden="true">♥</span> Tap your pulse
          </button>
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap">
            <button type="button" data-action="pair" className={btn} onClick={p.onPair} disabled={p.bt !== "ok" || p.strapState === "connecting"}>
              {p.strapState === "connecting" ? "Pairing…" : p.strapState === "live" ? "Disconnect the strap" : "Pair a strap"}
            </button>
            <button type="button" data-action="camera" className={btn} onClick={p.onCamera} disabled={p.cam !== "ok" || p.cameraStarting} aria-busy={p.cameraStarting} aria-pressed={p.cameraOn}>
              {p.cameraStarting ? "Starting the camera…" : p.cameraOn ? "Stop the camera" : "Use the camera"}
            </button>
            <button type="button" data-action="reset" className={btn} onClick={p.onReset} disabled={pulse.source === "synthetic" && !p.cameraOn && !p.cameraStarting && p.strapState === "idle"}>
              Back to synthetic
            </button>
          </div>
        </div>
        {btReason || p.cam === "no-api" ? (
          <ul className="mt-3 space-y-1 text-xs text-[var(--muted)]">
            {btReason ? <li>Strap: {btReason}</li> : null}
            {p.cam === "no-api" ? <li>Camera: this browser gives the page no camera access.</li> : null}
          </ul>
        ) : null}
        {p.cameraOn ? (
          <div className="mt-4 flex items-center gap-3">
            <canvas ref={p.sparkRef} width={180} height={36} aria-hidden="true" className="h-9 w-[180px] rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--ohb-beat)]" />
            <span className="text-xs text-[var(--muted)]">camera signal (experimental)</span>
          </div>
        ) : null}
        <p className="mt-4 text-sm text-[var(--muted)]">{p.hint}</p>
        <p aria-live="polite" className="mt-1 min-h-[1.5rem] text-sm font-medium text-[var(--fg)]">
          {p.status}
        </p>
      </div>
    </div>
  );
}
