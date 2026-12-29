import type * as React from "react";
import { AlertCircle, Loader2, Mic, Square } from "lucide-react";
import { cn } from "@/lib/utils";

export type MicState = "idle" | "listening" | "processing" | "error";

const WAVE_BARS = [
  { peak: 0.42, delay: "0ms" },
  { peak: 0.72, delay: "90ms" },
  { peak: 0.95, delay: "160ms" },
  { peak: 0.62, delay: "40ms" },
  { peak: 0.88, delay: "210ms" },
  { peak: 0.48, delay: "120ms" },
  { peak: 1.0, delay: "60ms" },
  { peak: 0.68, delay: "180ms" },
  { peak: 0.85, delay: "20ms" },
  { peak: 0.56, delay: "140ms" },
  { peak: 0.92, delay: "80ms" },
  { peak: 0.64, delay: "200ms" },
  { peak: 0.78, delay: "50ms" },
  { peak: 0.44, delay: "130ms" },
  { peak: 0.82, delay: "110ms" },
  { peak: 0.52, delay: "30ms" },
] as const;

export interface VoiceWaveLineProps {
  state: MicState;
  settled?: boolean;
  className?: string;
}

/**
 * Compact flat arena waveform strip.
 */
export function VoiceWaveLine({ state, settled = false, className }: VoiceWaveLineProps) {
  const showWave = state === "listening";
  const showLine = !showWave && (settled || state === "processing");
  const isError = state === "error";

  return (
    <div
      className={cn("relative flex h-6 w-full max-w-xs items-end", className)}
      aria-hidden="true"
    >
      <div
        className={cn(
          "flex h-full w-full items-end gap-1 transition-opacity duration-200",
          showWave ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        {WAVE_BARS.map((bar, idx) => (
          <span
            key={idx}
            style={
              {
                "--bar-peak": bar.peak,
                "--bar-delay": bar.delay,
              } as React.CSSProperties
            }
            className="h-full flex-1 bg-[var(--g-blue)]"
          />
        ))}
      </div>

      <span
        className={cn(
          "absolute right-0 bottom-0.5 left-0 h-0.5 origin-left transition-transform duration-150",
          isError ? "bg-[var(--g-coral)]" : "bg-[var(--g-blue-text)]",
          showLine || isError ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0",
          state === "processing" && "opacity-60",
        )}
      />
    </div>
  );
}

export function formatSeconds(total: number): string {
  const clamped = Math.max(0, Math.floor(total));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export interface MicButtonProps {
  state: MicState;
  onToggle: () => void;
  disabled?: boolean;
  label?: string;
  className?: string;
}

/**
 * Primary thumb-reach sharp arena microphone control (min 56x56px).
 * Strictly tap to start, tap to stop — no hold gesture.
 */
export function MicButton({
  state,
  onToggle,
  disabled = false,
  label,
  className,
}: MicButtonProps) {
  const ariaLabel =
    label ??
    (state === "listening"
      ? "Stop recording"
      : state === "processing"
        ? "Processing recording"
        : state === "error"
          ? "Retry microphone"
          : "Tap to speak");

  const visualClass =
    state === "listening"
      ? "border border-[var(--g-coral)] bg-[var(--g-coral)] text-[var(--g-on-bright-fill)]"
      : state === "processing"
        ? "border border-[var(--g-border-lip)] bg-[var(--g-surface)] text-[var(--g-ink-muted)]"
        : state === "error"
          ? "border border-[var(--g-coral)] bg-[var(--g-coral-soft)] text-[var(--g-coral-text)]"
          : "border border-[var(--g-blue)] bg-[var(--g-blue)] text-[var(--g-on-dark-fill)] hover:bg-[#1f4ae6]";

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled || state === "processing"}
      aria-label={ariaLabel}
      aria-pressed={state === "listening"}
      className={cn(
        "ui-transition inline-flex h-14 min-w-14 shrink-0 cursor-pointer items-center justify-center rounded-[3px] px-4 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60",
        visualClass,
        className,
      )}
    >
      {state === "listening" ? (
        <Square className="h-5 w-5 fill-current" strokeWidth={2.2} />
      ) : state === "processing" ? (
        <Loader2 className="h-5 w-5 animate-spin" strokeWidth={2.2} />
      ) : state === "error" ? (
        <AlertCircle className="h-5 w-5" strokeWidth={2.2} />
      ) : (
        <Mic className="h-5.5 w-5.5" strokeWidth={2.2} />
      )}
    </button>
  );
}
