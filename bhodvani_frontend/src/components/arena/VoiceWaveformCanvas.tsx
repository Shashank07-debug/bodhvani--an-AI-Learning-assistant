import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface VoiceWaveformCanvasProps {
  active: boolean;
  processing?: boolean;
  externalStream?: MediaStream | null;
  className?: string;
  heightClassName?: string;
  ariaLabel?: string;
  onMicError?: () => void;
}

/**
 * Full-width flat reactive voice waveform canvas.
 * - Reads live microphone energy locally via Web Audio API.
 * - Never requests microphone permission on mount — ONLY when `active` is true
 *   (after an explicit user tap on the mic button).
 * - Adapts cleanly to both dark and light arena themes via CSS tokens.
 * - DPR capped at 1.5 for smooth performance on mid-range phones.
 */
export function VoiceWaveformCanvas({
  active,
  processing = false,
  externalStream,
  className,
  heightClassName = "h-28 sm:h-36",
  ariaLabel = "Voice waveform",
  onMicError,
}: VoiceWaveformCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  const processingRef = useRef(processing);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const freqBufRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const peaksRef = useRef<Float32Array>(new Float32Array(64));
  const phaseRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const onMicErrorRef = useRef(onMicError);

  activeRef.current = active;
  processingRef.current = processing;
  onMicErrorRef.current = onMicError;

  // Attach external stream (single mic prompt!) or open local mic when `active` is true
  useEffect(() => {
    let cancelled = false;
    let ownsStream = false;

    const cleanup = () => {
      if (ownsStream && streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      streamRef.current = null;
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      analyserRef.current = null;
      freqBufRef.current = null;
    };

    if (!active) {
      cleanup();
      return cleanup;
    }

    const connectStream = (stream: MediaStream) => {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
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
    };

    // If caller passes a MediaStream (e.g. from MediaRecorder), reuse it directly
    if (externalStream !== undefined) {
      if (externalStream) {
        connectStream(externalStream);
      }
      return cleanup;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      onMicErrorRef.current?.();
      return cleanup;
    }

    navigator.mediaDevices
      .getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: true,
        },
      })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        ownsStream = true;
        connectStream(stream);
      })
      .catch(() => {
        if (!cancelled) {
          onMicErrorRef.current?.();
        }
      });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [active, externalStream]);

  // Continuous flat canvas renderer (zero gradients, zero glows)
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let rafId = 0;

    const readPalette = () => {
      const styles = getComputedStyle(document.documentElement);
      return {
        bg: styles.getPropertyValue("--g-surface").trim() || "#151822",
        midLine: styles.getPropertyValue("--g-border").trim() || "#2b3142",
        idleBar: styles.getPropertyValue("--g-border-lip").trim() || "#434c66",
        ink: styles.getPropertyValue("--g-ink").trim() || "#f5f7fa",
        blue: styles.getPropertyValue("--g-blue").trim() || "#2b59ff",
        yellow: styles.getPropertyValue("--g-yellow").trim() || "#ffc531",
        coral: styles.getPropertyValue("--g-coral").trim() || "#ff6257",
      };
    };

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

    const draw = () => {
      const rect = wrap.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const pal = readPalette();
      const isLive = activeRef.current;
      const isProc = processingRef.current;
      const reduced = reducedMotionRef.current;

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const midY = h / 2;
      ctx.fillStyle = pal.midLine;
      ctx.fillRect(0, Math.round(midY), w, 1);

      const barCount = Math.max(24, Math.min(64, Math.floor(w / 9)));
      const gap = 3;
      const barW = Math.max(2, (w - gap * (barCount - 1)) / barCount);

      if (peaksRef.current.length !== barCount) {
        peaksRef.current = new Float32Array(barCount);
      }
      const peaks = peaksRef.current;

      const hasAnalyser = isLive && analyserRef.current && freqBufRef.current;
      if (hasAnalyser) {
        analyserRef.current!.getByteFrequencyData(freqBufRef.current!);
      } else if (isLive || isProc) {
        phaseRef.current += reduced ? 0.03 : 0.1;
      }

      let energySum = 0;

      for (let i = 0; i < barCount; i += 1) {
        let level = 0.03;

        if (hasAnalyser) {
          const buf = freqBufRef.current!;
          const usable = Math.floor(buf.length * 0.65);
          const idx = Math.min(usable - 1, Math.floor((i / barCount) * usable));
          level = (buf[idx] ?? 0) / 255;
        } else if (isProc) {
          const center = 1 - Math.abs((i - barCount / 2) / (barCount / 2));
          level = 0.08 + 0.14 * center * Math.abs(Math.sin(phaseRef.current + i * 0.25));
        }

        energySum += level * level;

        if (level >= peaks[i]!) {
          peaks[i] = level;
        } else {
          peaks[i] = Math.max(0, peaks[i]! - (reduced ? 0.08 : 0.02));
        }

        const x = i * (barW + gap);
        const halfH = Math.max(2, level * (h * 0.44));

        if (!isLive && !isProc) {
          ctx.fillStyle = pal.idleBar;
        } else if (isProc) {
          ctx.fillStyle = pal.blue;
        } else if (level > 0.78) {
          ctx.fillStyle = pal.coral;
        } else if (level > 0.46) {
          ctx.fillStyle = pal.blue;
        } else {
          ctx.fillStyle = pal.ink;
        }

        ctx.fillRect(
          Math.round(x),
          Math.round(midY - halfH),
          Math.ceil(barW),
          Math.round(halfH * 2),
        );

        if (isLive && peaks[i]! > 0.08) {
          const py = midY - peaks[i]! * (h * 0.45);
          ctx.fillStyle = pal.yellow;
          ctx.fillRect(Math.round(x), Math.round(py - 2), Math.ceil(barW), 2);
        }
      }

      if (barFillRef.current) {
        const energy = isLive ? Math.min(1, Math.sqrt(energySum / barCount) * 1.4) : 0;
        barFillRef.current.style.transform = `scaleX(${energy.toFixed(3)})`;
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className={cn(
        "w-full border-y border-[var(--g-border)] bg-[var(--g-surface)]",
        className,
      )}
    >
      <div
        ref={wrapRef}
        role="img"
        aria-label={ariaLabel}
        className={cn("w-full", heightClassName)}
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
      <div className="h-1 w-full bg-[var(--g-surface-muted)]">
        <div
          ref={barFillRef}
          className={cn(
            "h-full origin-left",
            processing ? "bg-[var(--g-yellow)]" : "bg-[var(--g-blue)]",
          )}
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );
}
