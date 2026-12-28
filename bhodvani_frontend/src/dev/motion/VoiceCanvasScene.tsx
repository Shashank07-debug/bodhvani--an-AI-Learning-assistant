import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, AlertTriangle, Mic, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ArenaCopy } from "./arena-data";

type SourceMode = "idle" | "mic" | "signal";

export interface VoiceCanvasSceneProps {
  copy: ArenaCopy;
}

/**
 * Signature Animation #1: REAL-TIME FULL-WIDTH VOICE WAVEFORM
 * - Local Web Audio API (`getUserMedia` + `AnalyserNode`) with ZERO API calls.
 * - Never requests microphone permission on mount — ONLY when the user taps Start mic.
 * - Capped canvas DPR (<= 1.5) for smooth performance on mid-range phones.
 * - Flat sharp bars, yellow peak-hold markers, coral clipping zone, live RMS meter.
 * - Includes an optional local "Test signal" generator for mic-free previewing.
 */
export function VoiceCanvasScene({ copy }: VoiceCanvasSceneProps) {
  const [mode, setMode] = useState<SourceMode>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [rmsPct, setRmsPct] = useState(0);
  const [peakPct, setPeakPct] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const freqBufRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const peaksRef = useRef<Float32Array>(new Float32Array(64));
  const simPhaseRef = useRef(0);
  const modeRef = useRef<SourceMode>("idle");
  const lastUiTickRef = useRef(0);
  const peakHoldValRef = useRef(0);
  const reducedMotionRef = useRef(false);

  modeRef.current = mode;

  const stopAudio = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    freqBufRef.current = null;
    setMode("idle");
    setElapsed(0);
    setRmsPct(0);
  }, []);

  // Immediate mic start on click (never delayed by animation)
  const startMic = async () => {
    setErrorMsg(null);
    if (mode === "mic") {
      stopAudio();
      return;
    }
    stopAudio();

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setErrorMsg(copy.micDenied);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: true,
        },
      });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      freqBufRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      peakHoldValRef.current = 0;
      setPeakPct(0);
      setElapsed(0);
      setMode("mic");
    } catch {
      setErrorMsg(copy.micDenied);
      setMode("idle");
    }
  };

  const toggleTestSignal = () => {
    setErrorMsg(null);
    if (mode === "signal") {
      stopAudio();
      return;
    }
    stopAudio();
    peakHoldValRef.current = 0;
    setPeakPct(0);
    setElapsed(0);
    setMode("signal");
  };

  // Timer while live
  useEffect(() => {
    if (mode === "idle") return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= 30) {
          stopAudio();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, stopAudio]);

  // Clean up mic tracks on unmount
  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    return () => {
      stopAudio();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [stopAudio]);

  // Full-width flat arena canvas renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const draw = (now: number) => {
      const rect = wrap.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      // Solid flat canvas background (no gradients, no glows)
      ctx.fillStyle = "#151822";
      ctx.fillRect(0, 0, w, h);

      // Subtle flat arena horizon rule
      const midY = h / 2;
      ctx.fillStyle = "#2b3142";
      ctx.fillRect(0, Math.round(midY), w, 1);

      // Subtle quarter grid lines
      ctx.fillStyle = "#1e2331";
      ctx.fillRect(0, Math.round(h * 0.25), w, 1);
      ctx.fillRect(0, Math.round(h * 0.75), w, 1);

      const barCount = Math.max(24, Math.min(64, Math.floor(w / 10)));
      const gap = 3;
      const barW = Math.max(2, (w - gap * (barCount - 1)) / barCount);

      if (peaksRef.current.length !== barCount) {
        peaksRef.current = new Float32Array(barCount);
      }
      const peaks = peaksRef.current;

      let energySum = 0;
      const activeMode = modeRef.current;
      const reduced = reducedMotionRef.current;

      if (activeMode === "mic" && analyserRef.current && freqBufRef.current) {
        analyserRef.current.getByteFrequencyData(freqBufRef.current);
      } else if (activeMode === "signal") {
        simPhaseRef.current += reduced ? 0.04 : 0.14;
      }

      for (let i = 0; i < barCount; i += 1) {
        let level = 0.03;

        if (activeMode === "mic" && freqBufRef.current) {
          // Focus on human speech range bins (low–mid spectrum)
          const buf = freqBufRef.current;
          const usableBins = Math.floor(buf.length * 0.65);
          const binIdx = Math.min(
            usableBins - 1,
            Math.floor((i / barCount) * usableBins),
          );
          level = (buf[binIdx] ?? 0) / 255;
        } else if (activeMode === "signal") {
          const p = simPhaseRef.current;
          const env = 0.38 + 0.34 * Math.sin(p * 0.45) + 0.22 * Math.sin(p * 1.15);
          const wave =
            Math.abs(Math.sin(p * 1.6 + i * 0.28)) * 0.65 +
            Math.abs(Math.cos(p * 0.9 - i * 0.17)) * 0.35;
          const centerBias = 1 - Math.abs((i - barCount / 2) / (barCount / 2)) * 0.45;
          level = Math.min(0.98, Math.max(0.05, env * wave * centerBias));
        }

        energySum += level * level;

        // Smooth decaying peak-hold marker
        if (level >= peaks[i]!) {
          peaks[i] = level;
        } else {
          peaks[i] = Math.max(0, peaks[i]! - (reduced ? 0.06 : 0.018));
        }

        const x = i * (barW + gap);
        const halfH = Math.max(2, level * (h * 0.44));

        // Flat color coding: cobalt active, coral hot peak, crisp white upper energy
        if (activeMode === "idle") {
          ctx.fillStyle = "#2b3142";
        } else if (level > 0.78) {
          ctx.fillStyle = "#ff6257";
        } else if (level > 0.48) {
          ctx.fillStyle = "#2b59ff";
        } else {
          ctx.fillStyle = "#f5f7fa";
        }

        // Sharp symmetrical arena bar
        ctx.fillRect(Math.round(x), Math.round(midY - halfH), Math.ceil(barW), Math.round(halfH * 2));

        // Voltage-gold flat peak hold tick (2px crisp cap)
        if (activeMode !== "idle" && peaks[i]! > 0.08) {
          const py = midY - peaks[i]! * (h * 0.45);
          ctx.fillStyle = "#ffc531";
          ctx.fillRect(Math.round(x), Math.round(py - 2), Math.ceil(barW), 2);
        }
      }

      // Throttle numeric UI readout updates to ~10 Hz
      if (now - lastUiTickRef.current > 95) {
        lastUiTickRef.current = now;
        const rms = Math.min(100, Math.round(Math.sqrt(energySum / barCount) * 140));
        if (activeMode === "idle") {
          setRmsPct(0);
        } else {
          setRmsPct(rms);
          if (rms > peakHoldValRef.current) {
            peakHoldValRef.current = rms;
            setPeakPct(rms);
          }
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      ro.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const statusText =
    mode === "mic"
      ? copy.micLive
      : mode === "signal"
        ? copy.signalLive
        : copy.micIdle;

  return (
    <div className="flex min-h-0 flex-1 w-full flex-col justify-between bg-[var(--a-bg)]">
      {/* Header block */}
      <div className="mx-auto w-full max-w-5xl px-4 pt-4 sm:px-8 sm:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--a-rule)] pb-4">
          <div>
            <div className="mb-1.5 flex items-center gap-2">
              <span
                className={cn(
                  "inline-block h-2.5 w-2.5",
                  mode === "mic"
                    ? "bg-[var(--a-coral)]"
                    : mode === "signal"
                      ? "bg-[var(--a-yellow)]"
                      : "bg-[var(--a-rule-strong)]",
                )}
                aria-hidden="true"
              />
              <span className="arena-label text-xs text-[var(--a-ink-muted)] tabular-nums">
                {statusText}
                {mode !== "idle" && ` — 0:${String(elapsed).padStart(2, "0")} / 0:30`}
              </span>
            </div>
            <h1 className="arena-display text-[clamp(2rem,7.8vw,4.4rem)] text-[var(--a-ink)]">
              {copy.voiceHeading}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm font-medium text-[var(--a-ink-muted)] sm:text-base">
              {copy.voiceSub}
            </p>
          </div>

          <div className="flex items-center gap-5 tabular-nums">
            <div>
              <p className="arena-label text-[11px] text-[var(--a-ink-muted)]">
                {copy.levelLabel}
              </p>
              <p className="arena-display text-2xl text-[var(--a-ink)] sm:text-3xl">
                {String(rmsPct).padStart(2, "0")}%
              </p>
            </div>
            <div>
              <p className="arena-label text-[11px] text-[var(--a-ink-muted)]">
                {copy.peakLabel}
              </p>
              <p className="arena-display text-2xl text-[var(--a-yellow)] sm:text-3xl">
                {String(peakPct).padStart(2, "0")}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* FULL-WIDTH edge-to-edge canvas waveform stage */}
      <div className="my-4 w-full border-y-2 border-[var(--a-rule)] bg-[var(--a-surface)] sm:my-6">
        <div
          ref={wrapRef}
          className="h-44 w-full sm:h-72"
          role="img"
          aria-label="Live voice volume waveform"
        >
          <canvas ref={canvasRef} className="block h-full w-full" />
        </div>

        {/* Crisp flat RMS horizontal bar flush beneath waveform */}
        <div className="h-1.5 w-full bg-[var(--a-bg)]">
          <div
            className={cn(
              "h-full origin-left transition-transform duration-75",
              rmsPct > 78 ? "bg-[var(--a-coral)]" : "bg-[var(--a-blue)]",
            )}
            style={{ transform: `scaleX(${rmsPct / 100})` }}
          />
        </div>
      </div>

      {/* Bottom slim action controls */}
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-4 pb-5 sm:gap-4 sm:px-8 sm:pb-8">
        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border-l-4 border-[var(--a-coral)] bg-[#2a1514] px-4 py-3 text-sm font-semibold text-[#ff9f99]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--a-coral)]" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={startMic}
              aria-pressed={mode === "mic"}
              className={cn(
                "arena-slim-btn min-h-12 px-5 text-sm font-extrabold",
                mode === "mic"
                  ? "border border-[var(--a-coral)] bg-[var(--a-coral)] text-[var(--a-on-bright)]"
                  : "border border-[var(--a-blue)] bg-[var(--a-blue)] text-white hover:bg-[#1f4ae6]",
              )}
            >
              {mode === "mic" ? (
                <Square className="h-4 w-4 fill-current" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
              <span>{mode === "mic" ? copy.micStop : copy.micStart}</span>
            </button>

            <button
              type="button"
              onClick={toggleTestSignal}
              aria-pressed={mode === "signal"}
              className={cn(
                "arena-slim-btn min-h-12 border px-4",
                mode === "signal"
                  ? "border-[var(--a-yellow)] bg-[var(--a-yellow)] text-[var(--a-on-bright)]"
                  : "border-[var(--a-rule-strong)] bg-[var(--a-surface)] text-[var(--a-ink)] hover:border-[var(--a-ink)]",
              )}
            >
              <Activity className="h-4 w-4" />
              <span>{mode === "signal" ? copy.signalStop : copy.signalStart}</span>
            </button>
          </div>

          <p className="text-xs font-semibold text-[var(--a-ink-muted)]">
            {copy.noApiNote}
          </p>
        </div>
      </div>
    </div>
  );
}
