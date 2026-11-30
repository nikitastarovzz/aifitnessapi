"use client";

/**
 * The interactive half of /one-heartbeat (ops/ONE-HEARTBEAT-2026-11-30.md,
 * sections 2, 5 and 6): one heartbeat followed through six stations, and the
 * ledger of what each format keeps.
 *
 * Every sentence comes from src/lib/oneHeartbeatPage.ts and every value from
 * HeartbeatFacts and the pure core in src/lib/heartbeatJourney.mjs. The
 * server and the first client render use the synthetic beat, so the HTML is
 * deterministic; the reader's clock and offset are used only after they start
 * a pulse source.
 *
 * Privacy: the pulse code makes no request, stores nothing, and calls no
 * analytics. There is deliberately no data-cta attribute and no track() here.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { beatFromBpm, rrMsFromUnits, syntheticBeat, tapTempo, type FormatFacts, type FormatId, type HeartbeatFacts, type StationId } from "@/lib/heartbeatJourney.mjs";
import { formatCopy, stationCopy, type RrSource } from "@/lib/oneHeartbeatPage";
import { useBluetoothSupport } from "@/lib/webBluetooth";
import { decodeHrm } from "@/lib/hrMeasurement.mjs";
import { useAnnouncer, useCameraPulse, useLiveness, useStrap, type CameraEvent, type StrapReading } from "./heartbeat/hooks";
import { GattBytes } from "./heartbeat/GattBytes";
import { Ladder } from "./heartbeat/Ladder";
import { BigLamps, LampBar } from "./heartbeat/Lamps";
import { Chips, Sources } from "./heartbeat/Ledger";
import { gattView, liveBeat, outputs, sourceBadge, stationFormats, type Packet, type Pulse } from "./heartbeat/model";
import { PulseConsole } from "./heartbeat/PulseConsole";
import { Paragraphs } from "./heartbeat/Rich";
import { ShareCard } from "./heartbeat/ShareCard";

const HINT = "Find your pulse at your wrist or neck, then tap the button once per beat. On a keyboard, press Space while the button has focus.";
const NO_SIGNAL = "Camera: no steady signal yet. Cover the lens fully with a fingertip and hold still.";
const SLOW = "Camera: this camera is too slow for a pulse reading here.";
const KEEP_TAPS = 12;
const DERIVED: RrSource = { kind: "derived" };

const SYNTH: Pulse = { source: "synthetic", beat: syntheticBeat(), rr: DERIVED };

/** Taps in the current run (a gap outside 250–2000 ms starts a new one), as tapTempo counts them. */
function runLength(ts: number[]): number {
  let n = ts.length ? 1 : 0;
  for (let i = 1; i < ts.length; i++) {
    const g = ts[i] - ts[i - 1];
    n = g >= 250 && g <= 2000 ? n + 1 : 1;
  }
  return n;
}

function statusFor(p: Pulse): string {
  const { bpm, rrMs } = p.beat;
  switch (p.source) {
    case "synthetic":
      return `Synthetic: ${bpm} beats per minute.`;
    case "tap":
      return `Tapped: ${bpm} beats per minute.`;
    case "strap":
      return p.rr.kind === "packet"
        ? `Strap ${p.strap?.name}: ${bpm} beats per minute, RR ${rrMs} ms.`
        : `Strap ${p.strap?.name}: ${bpm} beats per minute, no RR-interval in its packets.`;
    case "camera":
      return `Camera, experimental: ${bpm} beats per minute. Not a measurement.`;
  }
}

/** The interval a packet carries for the copy: its last RR value, or none. */
function packetRr(units: number[]): RrSource {
  return units.length ? { kind: "packet", units: units[units.length - 1] } : { kind: "absent" };
}

function Station({ id, n, children }: { id: StationId; n: number; children: ReactNode }) {
  return (
    <article
      data-station={id}
      className={`ohb-station ohb-st-${id} grid grid-cols-[20px_minmax(0,1fr)] gap-x-3 sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-x-5`}
      style={{ ["--i" as string]: n - 1 } as CSSProperties}
    >
      <div className="ohb-rail flex justify-center" aria-hidden="true">
        <span className="ohb-node">{n}</span>
        <span className="ohb-line" />
        <span className="ohb-dot-track">
          <span className="ohb-dot" />
        </span>
      </div>
      <div className="min-w-0 pb-16 sm:pb-24">{children}</div>
    </article>
  );
}

function Output({ format, text, hex }: { format: FormatFacts; text: string; hex?: string }) {
  return (
    <figure className="mt-5">
      <pre
        data-format={format.id}
        {...(hex ? { "data-hex": hex } : {})}
        className="max-w-full overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-[13px] leading-relaxed text-[var(--fg)] sm:p-5 sm:text-sm"
      >
        {text}
      </pre>
      <figcaption className="mt-2 text-xs text-[var(--muted)]">
        <a href={format.source.url} rel="noopener">
          {format.source.label}
        </a>
        , read {format.source.readOn}
      </figcaption>
    </figure>
  );
}

export default function OneHeartbeat({ facts }: { facts: HeartbeatFacts }) {
  const root = useRef<HTMLElement | null>(null);
  const tapBtn = useRef<HTMLButtonElement | null>(null);
  const spark = useRef<HTMLCanvasElement | null>(null);
  const dbRef = useRef<HTMLDivElement | null>(null);
  const taps = useRef<number[]>([]);
  const beforeCamera = useRef<Pulse>(SYNTH);

  const [pulse, setPulse] = useState<Pulse>(SYNTH);
  const pulseRef = useRef(pulse);
  pulseRef.current = pulse;
  const [hydrated, setHydrated] = useState(false);
  const [status, announce] = useAnnouncer();
  const bt = useBluetoothSupport();
  const [cam, setCam] = useState<"checking" | "ok" | "no-api">("checking");
  const [tab, setTab] = useState<Partial<Record<StationId, FormatId>>>({});
  const [inView, setInView] = useState<StationId>("beat");
  const live = useLiveness(root);

  useEffect(() => {
    setHydrated(true);
    setCam(typeof navigator !== "undefined" && typeof navigator.mediaDevices?.getUserMedia === "function" ? "ok" : "no-api");
  }, []);

  /* ── sources ── */

  const [packet, setPacket] = useState<Packet | null>(null);
  const lastSaid = useRef<number | null>(null);
  const contact = useRef(true);
  const heldReading = useRef<StrapReading | null>(null);

  const applyStrap = useCallback(
    (r: StrapReading) => {
      setPacket({ name: r.name, bytes: r.bytes });
      const d = decodeHrm(Uint8Array.from(r.bytes), facts.gatt.layout);
      // No reading for the beat: a zero rate, or contact supported and not detected.
      if (d.heartRate == null || d.heartRate === 0 || d.sensorContact === "not detected") {
        if (contact.current) {
          contact.current = false;
          announce(`Strap ${r.name}: no skin contact, waiting for a reading.`);
        }
        return;
      }
      contact.current = true;
      const bpm = d.heartRate;
      const units = d.rr.length ? d.rr[d.rr.length - 1] : null;
      const ms = units == null ? null : rrMsFromUnits(units);
      const rr: RrSource = units != null && ms != null && ms >= 250 && ms <= 2000 ? { kind: "packet", units } : { kind: "absent" };
      const rrMs = rr.kind === "packet" ? (ms as number) : beatFromBpm(bpm).rrMs;
      const p: Pulse = { source: "strap", beat: liveBeat(bpm, rrMs), rr, strap: { name: r.name } };
      setPulse(p);
      if (lastSaid.current == null || Math.abs(bpm - lastSaid.current) >= 5) {
        lastSaid.current = bpm;
        announce(statusFor(p));
      }
    },
    [announce, facts.gatt.layout],
  );

  const strap = useStrap(
    facts.gatt.layout.uuidNumber,
    useCallback(
      (r: StrapReading) => {
        // Nothing visual while the tab is hidden; the latest reading is shown when it returns.
        if (document.hidden) heldReading.current = r;
        else applyStrap(r);
      },
      [applyStrap],
    ),
    useCallback(
      (t: string) => {
        lastSaid.current = null;
        contact.current = true;
        announce(t);
      },
      [announce],
    ),
  );
  useEffect(() => {
    const vis = () => {
      if (!document.hidden && heldReading.current) {
        const r = heldReading.current;
        heldReading.current = null;
        applyStrap(r);
      }
    };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [applyStrap]);

  /** When the camera last came on (performance.now()), for the double-click guard. */
  const cameraOnAt = useRef(-Infinity);
  const onCamera = useCallback(
    (e: CameraEvent) => {
      if (e.kind === "on") {
        cameraOnAt.current = performance.now();
        beforeCamera.current = pulseRef.current.source === "camera" ? beforeCamera.current : pulseRef.current;
        announce(NO_SIGNAL);
      } else if (e.kind === "estimate") {
        if (e.bpm == null) {
          if (e.slow) announce(SLOW);
          else if (pulseRef.current.source !== "camera") announce(NO_SIGNAL);
          return;
        }
        const b = beatFromBpm(e.bpm);
        const p: Pulse = { source: "camera", beat: liveBeat(b.bpm, b.rrMs), rr: DERIVED };
        setPulse(p);
        announce(statusFor(p));
      } else if (e.kind === "off") {
        if (pulseRef.current.source === "camera") setPulse(beforeCamera.current);
        announce(e.reason === "timeout" ? "Camera stopped after 60 seconds." : e.reason === "hidden" ? "Camera stopped: the tab was hidden." : "Camera stopped.");
      } else {
        announce(`${e.text} Staying on ${sourceBadge(pulseRef.current)}.`);
      }
    },
    [announce],
  );
  const camera = useCameraPulse(onCamera, spark, root);

  const tap = useCallback(() => {
    const now = performance.now();
    const ts = [...taps.current, now].slice(-KEEP_TAPS);
    taps.current = ts;
    const r = tapTempo(ts);
    if (!r) {
      const n = runLength(ts);
      announce(`${n} tap${n === 1 ? "" : "s"}, keep going.`);
      return;
    }
    // Only a rate switches away from the strap or the camera.
    if (camera.on || camera.starting) camera.stop();
    if (strap.state !== "idle") void strap.disconnect();
    setPacket(null);
    const p: Pulse = { source: "tap", beat: liveBeat(r.bpm, r.rrMs), rr: DERIVED };
    setPulse(p);
    announce(`Tapped, ${r.taps} taps: ${r.bpm} beats per minute.`);
  }, [announce, camera, strap]);

  const reset = useCallback(() => {
    taps.current = [];
    camera.stop();
    if (strap.state !== "idle") void strap.disconnect();
    heldReading.current = null;
    setPacket(null);
    beforeCamera.current = SYNTH;
    setPulse(SYNTH);
    announce(statusFor(SYNTH));
  }, [announce, camera, strap]);

  const pair = useCallback(() => {
    if (strap.state === "live") {
      void strap.disconnect();
      announce("Strap disconnected.");
      return;
    }
    camera.stop();
    void strap.connect();
  }, [announce, camera, strap]);

  const toggleCamera = useCallback(() => {
    // A double click must not turn the camera on and straight off again: the
    // second click of a pair that lands just after the camera came on is ignored.
    if (performance.now() - cameraOnAt.current < 600) return;
    if (camera.on) camera.stop();
    else if (!camera.starting) {
      if (strap.state !== "idle") void strap.disconnect();
      void camera.start();
    }
  }, [camera, strap]);

  /* ── derived ── */

  const beat = pulse.beat;
  // Station 2 shows the strap's own last packet while one is paired or is the source.
  const shownPacket = packet && (strap.state !== "idle" || pulse.source === "strap") ? packet : null;
  const gatt = useMemo(() => gattView(facts, pulse, shownPacket), [facts, pulse, shownPacket]);
  const out = useMemo(() => outputs(facts, beat, gatt.hex), [facts, beat, gatt.hex]);
  const copy = useMemo(() => stationCopy(facts, { bpm: beat.bpm, rrMs: beat.rrMs, rr: pulse.rr }), [facts, beat, pulse.rr]);
  // The radio copy describes the bytes on screen, which are the packet's when a strap sent them.
  const radioCopy = useMemo(
    () => (shownPacket ? stationCopy(facts, { bpm: beat.bpm, rrMs: beat.rrMs, rr: packetRr(gatt.decoded.rr) }).radio : copy.radio),
    [shownPacket, facts, beat, gatt.decoded.rr, copy.radio],
  );
  const fcopy = useMemo(() => formatCopy(facts), [facts]);
  const formatsOf = useCallback((s: StationId) => stationFormats(facts, s), [facts]);
  const activeOf = useCallback((s: StationId): FormatId | null => tab[s] ?? formatsOf(s)[0] ?? null, [tab, formatsOf]);
  // Animation timing: the interval clamped to 250–2000 ms in 10 ms steps, so a strap's jitter does not rewrite it.
  const rrVar = Math.round(Math.min(2000, Math.max(250, beat.rrMs)) / 10) * 10;

  // The station nearest the middle of the viewport drives the lamps.
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      let best: StationId = "beat";
      let bestD = Infinity;
      for (const el of root.current?.querySelectorAll<HTMLElement>("article[data-station]") ?? []) {
        const r = el.getBoundingClientRect();
        const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
        if (d < bestD) {
          bestD = d;
          best = el.getAttribute("data-station") as StationId;
        }
      }
      setInView(best);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const lampFormat = activeOf(inView);
  const badge = sourceBadge(pulse);

  /* ── a station's formats: tabs when more than one ── */

  const panel = (sid: StationId, fid: FormatId, extra?: { above?: ReactNode; below?: ReactNode }) => {
    const f = facts.formats[fid];
    return (
      <>
        <Paragraphs ps={fcopy[fid] ?? []} className="mt-4" />
        {extra?.above}
        <Output format={f} text={out[fid] ?? ""} hex={fid === "gatt" ? gatt.hex : undefined} />
        {extra?.below}
        <Chips facts={facts} format={f} />
        <Sources facts={facts} format={f} />
      </>
    );
  };

  const formatsBlock = (sid: StationId, extra?: (fid: FormatId) => { above?: ReactNode; below?: ReactNode }) => {
    const fs = formatsOf(sid);
    if (fs.length <= 1) return fs[0] ? panel(sid, fs[0], extra?.(fs[0])) : null;
    const active = activeOf(sid) ?? fs[0];
    const move = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
      const k = e.key;
      const j = k === "ArrowRight" ? (i + 1) % fs.length : k === "ArrowLeft" ? (i - 1 + fs.length) % fs.length : k === "Home" ? 0 : k === "End" ? fs.length - 1 : -1;
      if (j < 0) return;
      e.preventDefault();
      setTab((t) => ({ ...t, [sid]: fs[j] }));
      document.getElementById(`ohb-tab-${fs[j]}`)?.focus();
    };
    return (
      <div className="mt-5">
        {hydrated ? (
          <div role="tablist" aria-label={`${copy[sid].title}: formats`} className="inline-flex max-w-full flex-wrap gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1">
            {fs.map((fid, i) => (
              <button
                key={fid}
                id={`ohb-tab-${fid}`}
                type="button"
                role="tab"
                data-tab-format={fid}
                aria-selected={fid === active}
                aria-controls={`ohb-panel-${fid}`}
                tabIndex={fid === active ? 0 : -1}
                onClick={() => setTab((t) => ({ ...t, [sid]: fid }))}
                onKeyDown={(e) => move(e, i)}
                className={`ohb-btn min-h-11 rounded-xl px-4 text-sm transition-colors ${
                  fid === active ? "bg-[var(--bg)] font-semibold text-[var(--fg)] shadow-sm ring-1 ring-[var(--border)]" : "font-medium text-[var(--muted)] hover:text-[var(--fg)]"
                }`}
              >
                {facts.formats[fid].name}
              </button>
            ))}
          </div>
        ) : null}
        {fs.map((fid) => (
          <div
            key={fid}
            id={`ohb-panel-${fid}`}
            {...(hydrated ? { role: "tabpanel", "aria-labelledby": `ohb-tab-${fid}` } : {})}
            hidden={hydrated && fid !== active}
            className={hydrated ? "" : "mt-6 first:mt-0"}
          >
            <h3 className={hydrated ? "sr-only" : "text-lg font-bold tracking-tight text-[var(--fg)]"}>{facts.formats[fid].name}</h3>
            {panel(sid, fid, extra?.(fid))}
          </div>
        ))}
      </div>
    );
  };

  const heads = (sid: StationId) => <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)] sm:pt-0.5 sm:text-[1.75rem] sm:leading-9">{copy[sid].title}</h2>;
  const unified = facts.formats.unified;
  const record = out.unifiedRecord;

  const body: Record<StationId, () => ReactNode> = {
    beat: () => (
      <>
        <Paragraphs ps={copy.beat.paragraphs} className="mt-4" />
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="ohb-tnum text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">
            RR {beat.rrMs} <span className="text-2xl font-medium text-[var(--muted)]">ms</span>
          </p>
          <svg viewBox="0 0 240 72" width="240" height="72" aria-hidden="true" focusable="false" className="max-w-full">
            <line x1="8" x2="232" y1="50" y2="50" stroke="var(--border)" />
            <path d="M8 50H40L48 14L56 58L62 50H178L186 14L194 58L200 50H232" fill="none" stroke="var(--ohb-beat)" strokeWidth="2.25" strokeLinejoin="round" />
            <line x1="48" x2="186" y1="66" y2="66" stroke="var(--fg)" strokeWidth="1.25" />
            <path d="M54 62L48 66L54 70M180 62L186 66L180 70" fill="none" stroke="var(--fg)" strokeWidth="1.25" />
            <text x="117" y="40" textAnchor="middle" fontSize="13" fill="var(--fg)" fontFamily="ui-monospace, monospace">
              {beat.rrMs} ms
            </text>
          </svg>
        </div>
        <Paragraphs ps={copy.beat.after} className="mt-5" />
      </>
    ),
    radio: () => (
      <>
        <Paragraphs ps={radioCopy.paragraphs} className="mt-4" />
        {formatsBlock("radio", () => ({
          above: (
            <>
              <GattBytes facts={facts} view={gatt} />
              {gatt.own ? (
                <p className="mt-3 text-sm text-[var(--fg)]">These are your strap&rsquo;s bytes.</p>
              ) : null}
            </>
          ),
        }))}
        <Paragraphs ps={radioCopy.after} className="mt-6" />
      </>
    ),
    phone: () => (
      <>
        <Paragraphs ps={copy.phone.paragraphs} className="mt-4" />
        {formatsBlock("phone")}
        <Paragraphs ps={copy.phone.after} className="mt-6" />
      </>
    ),
    cloud: () => (
      <>
        <Paragraphs ps={copy.cloud.paragraphs} className="mt-4" />
        {formatsBlock("cloud")}
        <Paragraphs ps={copy.cloud.after} className="mt-6" />
        <Ladder facts={facts} formats={facts.stations.find((s) => s.id === "cloud")?.formats ?? []} bpm={beat.bpm} />
      </>
    ),
    webhook: () => (
      <>
        <Paragraphs ps={copy.webhook.paragraphs} className="mt-4" />
        {formatsBlock("webhook", (fid) => ({
          below: facts.formats[fid].example ? (
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Documented fields">
              {facts.formats[fid].example!.fields.map((x) => (
                <li key={x} className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-xs text-[var(--fg)]">
                  {x}
                </li>
              ))}
            </ul>
          ) : null,
        }))}
        <Paragraphs ps={copy.webhook.after} className="mt-6" />
      </>
    ),
    database: () => (
      <div ref={dbRef}>
        <Paragraphs ps={copy.database.paragraphs} className="mt-4" />
        {formatsBlock("database", () => ({
          below: (
            <div className="mt-3 overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--surface)] text-xs text-[var(--muted)]">
                  <tr>
                    {Object.keys(record).map((k) => (
                      <th key={k} scope="col" className="whitespace-nowrap px-3 py-2 font-mono font-medium">
                        {k}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {Object.values(record).map((v, i) => (
                      <td key={i} className="whitespace-nowrap border-t border-[var(--border)] px-3 py-2 font-mono text-xs text-[var(--fg)]">
                        {typeof v === "object" && v !== null ? Object.values(v).join(" / ") : String(v)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          ),
        }))}
        <div className="mt-10">
          <BigLamps facts={facts} format={unified} />
          <Paragraphs ps={copy.database.after} className="mt-5 text-lg font-medium sm:text-xl" />
          <ShareCard facts={facts} pulse={pulse} gatt={gatt} watch={dbRef} announce={announce} />
        </div>
      </div>
    ),
  };

  return (
    <section
      ref={root}
      className="ohb relative mt-8"
      data-one-heartbeat
      data-source={pulse.source}
      data-bpm={beat.bpm}
      data-rr-ms={beat.rrMs}
      data-camera={camera.on ? "on" : "off"}
      data-live={live ? "on" : "off"}
      data-hydrated={hydrated ? "true" : "false"}
      style={{ ["--rr" as string]: `${rrVar}ms` } as CSSProperties}
      aria-label="One heartbeat, followed through six formats"
    >
      <PulseConsole
        pulse={pulse}
        onTap={tap}
        tapRef={tapBtn}
        bt={bt}
        strapState={strap.state}
        onPair={pair}
        cam={cam}
        cameraOn={camera.on}
        cameraStarting={camera.starting}
        traceRrMs={rrVar}
        onCamera={toggleCamera}
        onReset={reset}
        status={status}
        hint={HINT}
        sparkRef={spark}
      />
      <LampBar facts={facts} bpm={beat.bpm} source={badge} format={lampFormat ? facts.formats[lampFormat] : null} />
      <div className="mt-10 sm:mt-14">
        {facts.stations.map((s) => (
          <Station key={s.id} id={s.id} n={s.n}>
            {heads(s.id)}
            {body[s.id]()}
          </Station>
        ))}
      </div>
    </section>
  );
}
