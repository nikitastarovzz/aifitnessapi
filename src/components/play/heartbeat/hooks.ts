"use client";

/**
 * The pulse sources' plumbing and the page's liveness. Nothing here makes a
 * network request or stores anything: strap bytes and camera brightness stay
 * in memory in this tab.
 */
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { bluetooth, bytesOf, errorText, type BtDevice, type GattChar } from "@/lib/webBluetooth";
import { estimatePulse, frameRateOk } from "@/lib/heartbeatJourney.mjs";

/* ── live region, at most one update every 2 s ── */

export function useAnnouncer(gapMs = 2000): [string, (t: string) => void] {
  const [text, setText] = useState("");
  const last = useRef(0);
  const pending = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const announce = useCallback(
    (t: string) => {
      const now = Date.now();
      const wait = last.current + gapMs - now;
      if (wait <= 0 && !timer.current) {
        last.current = now;
        setText(t);
        return;
      }
      pending.current = t;
      if (!timer.current) {
        timer.current = setTimeout(() => {
          timer.current = null;
          last.current = Date.now();
          if (pending.current != null) setText(pending.current);
          pending.current = null;
        }, Math.max(0, wait));
      }
    },
    [gapMs],
  );
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  return [text, announce];
}

/* ── liveness: in view, tab visible, and an interaction in the last 20 s ── */

const IDLE_MS = 20_000;

export function useLiveness(root: RefObject<HTMLElement | null>): boolean {
  const [live, setLive] = useState(false);
  const liveRef = useRef(false);
  const inView = useRef(false);
  const lastTouch = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const evaluate = useCallback(() => {
    const now = Date.now();
    const recent = now - lastTouch.current < IDLE_MS;
    const ok = inView.current && document.visibilityState === "visible" && recent;
    liveRef.current = ok;
    setLive(ok);
    if (timer.current) clearTimeout(timer.current);
    timer.current = recent ? setTimeout(evaluate, Math.max(1000, lastTouch.current + IDLE_MS - now + 50)) : null;
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      inView.current = es.some((e) => e.isIntersecting);
      evaluate();
    });
    io.observe(el);
    const touch = () => {
      const wasRecent = Date.now() - lastTouch.current < IDLE_MS;
      lastTouch.current = Date.now();
      // A scroll fires often: re-evaluate only when it can change something.
      if (!wasRecent || !liveRef.current) evaluate();
    };
    const vis = () => evaluate();
    const opts = { passive: true, capture: true } as const;
    const evs = ["pointerdown", "pointermove", "keydown", "scroll", "wheel", "touchstart"] as const;
    for (const e of evs) window.addEventListener(e, touch, opts);
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      for (const e of evs) window.removeEventListener(e, touch, opts);
      document.removeEventListener("visibilitychange", vis);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [root, evaluate]);

  return live;
}

/* ── strap: Web Bluetooth Heart Rate Measurement notifications ── */

export type StrapReading = { name: string; bytes: number[] };

export function useStrap(uuidNumber: number, onReading: (r: StrapReading) => void, onStatus: (t: string) => void) {
  const [state, setState] = useState<"idle" | "connecting" | "live">("idle");
  const device = useRef<BtDevice | null>(null);
  const ch = useRef<GattChar | null>(null);
  const name = useRef("unnamed heart-rate device");
  const hadReading = useRef(false);
  const cb = useRef({ onReading, onStatus });
  cb.current = { onReading, onStatus };

  const onValue = useCallback((e: Event) => {
    const v = (e.target as GattChar).value;
    if (!v) return;
    hadReading.current = true;
    cb.current.onReading({ name: name.current, bytes: Array.from(bytesOf(v)) });
  }, []);
  const onGone = useCallback(() => {
    ch.current?.removeEventListener("characteristicvaluechanged", onValue);
    ch.current = null;
    device.current = null;
    setState("idle");
    cb.current.onStatus(hadReading.current ? `Strap ${name.current} disconnected; its last reading stays on the page.` : `Strap ${name.current} disconnected.`);
  }, [onValue]);

  const disconnect = useCallback(async () => {
    const c = ch.current;
    const d = device.current;
    ch.current = null;
    device.current = null;
    c?.removeEventListener("characteristicvaluechanged", onValue);
    d?.removeEventListener("gattserverdisconnected", onGone);
    try {
      await c?.stopNotifications();
    } catch {
      /* already gone */
    }
    try {
      d?.gatt?.disconnect();
    } catch {
      /* already gone */
    }
    setState("idle");
  }, [onGone, onValue]);

  const connect = useCallback(async () => {
    const bt = bluetooth();
    if (!bt) return;
    setState("connecting");
    hadReading.current = false;
    let dev: BtDevice | null = null;
    let c: GattChar | null = null;
    try {
      dev = await bt.requestDevice({ filters: [{ services: ["heart_rate"] }] });
      device.current = dev;
      name.current = dev.name || "unnamed heart-rate device";
      dev.addEventListener("gattserverdisconnected", onGone);
      if (!dev.gatt) throw new Error("This device exposes no GATT server.");
      const server = await dev.gatt.connect();
      const svc = await server.getPrimaryService("heart_rate");
      c = await svc.getCharacteristic(uuidNumber);
      ch.current = c;
      c.addEventListener("characteristicvaluechanged", onValue);
      await c.startNotifications();
      setState("live");
      cb.current.onStatus(`Strap ${name.current} connected. Waiting for its first reading.`);
    } catch (err) {
      // Close whatever was opened, quietly: there was never a reading to keep.
      c?.removeEventListener("characteristicvaluechanged", onValue);
      dev?.removeEventListener("gattserverdisconnected", onGone);
      try {
        dev?.gatt?.disconnect();
      } catch {
        /* not connected */
      }
      ch.current = null;
      device.current = null;
      setState("idle");
      // errorText reads every NotFoundError as a closed chooser; once a device
      // was picked, a missing service or characteristic is a different story.
      cb.current.onStatus(dev ? `Strap ${name.current}: could not read its Heart Rate Measurement. Nothing was connected.` : errorText(err));
    }
  }, [onGone, onValue, uuidNumber]);

  useEffect(() => () => void disconnect(), [disconnect]);
  return { state, connect, disconnect };
}

/* ── camera (experimental): fingertip brightness → estimatePulse ── */

const KEEP_MS = 12_000;
const WINDOW_MS = 10_000;
const RATE_HZ = 30;
const MAX_ON_MS = 60_000;

type OffReason = "stopped" | "hidden" | "timeout" | "ended";
export type CameraEvent =
  | { kind: "on" }
  | { kind: "estimate"; bpm: number | null; slow?: boolean }
  | { kind: "off"; reason: OffReason }
  | { kind: "error"; text: string };

/** Linear resampling of (t, v) pairs onto a uniform grid. */
function resample(ts: number[], vs: number[], hz: number): number[] {
  const out: number[] = [];
  const step = 1000 / hz;
  let j = 0;
  for (let t = ts[0]; t <= ts[ts.length - 1]; t += step) {
    while (j < ts.length - 2 && ts[j + 1] < t) j++;
    const a = ts[j];
    const b = ts[j + 1] ?? a;
    const f = b > a ? (t - a) / (b - a) : 0;
    out.push(vs[j] + f * ((vs[j + 1] ?? vs[j]) - vs[j]));
  }
  return out;
}

/**
 * The camera, started once at a time. A start is a numbered attempt: stop(),
 * a second start, or unmount during the permission prompt bumps the number,
 * and the attempt then stops whatever stream it was handed and returns.
 */
export function useCameraPulse(onEvent: (e: CameraEvent) => void, spark: RefObject<HTMLCanvasElement | null>, host: RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(false);
  const [starting, setStarting] = useState(false);
  const cb = useRef(onEvent);
  cb.current = onEvent;
  const run = useRef<{ stop: (reason: OffReason) => void } | null>(null);
  const attempt = useRef(0);
  const pending = useRef(false);
  const mounted = useRef(true);

  const stop = useCallback((reason: OffReason = "stopped") => {
    if (pending.current) {
      attempt.current++;
      pending.current = false;
      setStarting(false);
    }
    run.current?.stop(reason);
  }, []);

  const start = useCallback(async () => {
    if (run.current || pending.current) return;
    const my = ++attempt.current;
    pending.current = true;
    setStarting(true);
    const live = () => mounted.current && attempt.current === my;
    const giveUp = () => {
      if (attempt.current === my) {
        pending.current = false;
        if (mounted.current) setStarting(false);
      }
    };
    const md = typeof navigator !== "undefined" ? navigator.mediaDevices : undefined;
    if (!md?.getUserMedia) {
      giveUp();
      cb.current({ kind: "error", text: "This browser gives the page no camera access." });
      return;
    }
    let stream: MediaStream;
    try {
      stream = await md.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 160 }, height: { ideal: 120 }, frameRate: { ideal: 30 } },
        audio: false,
      });
    } catch (err) {
      if (!live()) return;
      giveUp();
      const n = (err as { name?: string })?.name;
      cb.current({
        kind: "error",
        text: n === "NotAllowedError" || n === "SecurityError" ? "Camera: permission denied." : n === "NotFoundError" ? "Camera: no camera found." : "Camera: could not start.",
      });
      return;
    }
    const drop = () => {
      for (const t of stream.getTracks()) t.stop();
    };
    if (!live()) return drop();
    const track = stream.getVideoTracks()[0];
    try {
      await track?.applyConstraints({ advanced: [{ torch: true } as MediaTrackConstraintSet] });
    } catch {
      /* no torch: ambient light has to do */
    }
    const parent = host.current;
    if (!live() || !parent) {
      giveUp();
      return drop();
    }
    // In the component's root, because Safari may never decode frames for a
    // detached <video>; 1×1 px, transparent and out of the accessibility tree.
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("aria-hidden", "true");
    video.tabIndex = -1;
    Object.assign(video.style, { position: "absolute", left: "0", top: "0", width: "1px", height: "1px", opacity: "0", pointerEvents: "none", overflow: "hidden" });
    parent.appendChild(video);
    video.srcObject = stream;
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 24;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const ts: number[] = [];
    const vs: number[] = [];
    const history: (number | null)[] = [];
    let raf = 0;
    let vfc = 0;
    let stopped = false;
    const rv = video as HTMLVideoElement & {
      requestVideoFrameCallback?: (f: (now: number, meta: { mediaTime: number }) => void) => number;
      cancelVideoFrameCallback?: (h: number) => void;
    };

    const drawSpark = () => {
      const c = spark.current;
      const g = c?.getContext("2d");
      if (!c || !g || vs.length < 2) return;
      const n = Math.min(vs.length, 150);
      const seg = vs.slice(-n);
      const lo = Math.min(...seg);
      const hi = Math.max(...seg);
      g.clearRect(0, 0, c.width, c.height);
      g.strokeStyle = getComputedStyle(c).color;
      g.lineWidth = 1.5;
      g.beginPath();
      seg.forEach((v, i) => {
        const x = (i / (n - 1)) * c.width;
        const y = c.height - 3 - ((v - lo) / (hi - lo || 1)) * (c.height - 6);
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      });
      g.stroke();
    };

    const sample = (t: number) => {
      if (stopped || !ctx || video.readyState < 2) return;
      ctx.drawImage(video, 0, 0, 32, 24);
      const d = ctx.getImageData(0, 0, 32, 24).data;
      let s = 0;
      for (let i = 0; i < d.length; i += 4) s += (d[i] + d[i + 1]) / 2;
      if (ts.length && t <= ts[ts.length - 1]) return;
      ts.push(t);
      vs.push(s / (d.length / 4));
      while (ts.length && ts[0] < t - KEEP_MS) {
        ts.shift();
        vs.shift();
      }
      drawSpark();
    };
    const loop = () => {
      if (stopped) return;
      if (rv.requestVideoFrameCallback) {
        vfc = rv.requestVideoFrameCallback(() => {
          sample(performance.now());
          loop();
        });
      } else {
        raf = requestAnimationFrame(() => {
          sample(performance.now());
          loop();
        });
      }
    };

    const tick = setInterval(() => {
      const now = performance.now();
      const i0 = ts.findIndex((t) => t >= now - WINDOW_MS);
      if (i0 < 0 || ts.length - i0 < 10 || ts[ts.length - 1] - ts[i0] < 6000) {
        cb.current({ kind: "estimate", bpm: null });
        return;
      }
      const win = ts.slice(i0);
      if (!frameRateOk(win)) {
        history.length = 0;
        cb.current({ kind: "estimate", bpm: null, slow: true });
        return;
      }
      const r = estimatePulse(resample(win, vs.slice(i0), RATE_HZ), RATE_HZ);
      history.push(r && r.confidence >= 0.5 ? r.bpm : null);
      if (history.length > 3) history.shift();
      const ok = history.length === 3 && history.every((x) => x != null) && Math.max(...(history as number[])) - Math.min(...(history as number[])) <= 5;
      cb.current({ kind: "estimate", bpm: ok ? [...(history as number[])].sort((a, b) => a - b)[1] : null });
    }, 1000);
    const limit = setTimeout(() => finish("timeout"), MAX_ON_MS);
    const onVis = () => {
      if (document.visibilityState === "hidden") finish("hidden");
    };
    document.addEventListener("visibilitychange", onVis);
    track?.addEventListener("ended", () => finish("ended"));

    function finish(reason: OffReason) {
      if (stopped) return;
      stopped = true;
      clearInterval(tick);
      clearTimeout(limit);
      cancelAnimationFrame(raf);
      if (vfc && rv.cancelVideoFrameCallback) rv.cancelVideoFrameCallback(vfc);
      document.removeEventListener("visibilitychange", onVis);
      drop();
      video.srcObject = null;
      video.remove();
      run.current = null;
      if (mounted.current) setOn(false);
      cb.current({ kind: "off", reason });
    }

    run.current = { stop: finish };
    pending.current = false;
    setStarting(false);
    setOn(true);
    cb.current({ kind: "on" });
    loop();
    try {
      await video.play();
    } catch {
      /* frames still arrive for drawImage in most engines */
    }
  }, [spark, host]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      attempt.current++;
      pending.current = false;
      run.current?.stop("stopped");
    };
  }, []);
  return { on, starting, start, stop };
}
