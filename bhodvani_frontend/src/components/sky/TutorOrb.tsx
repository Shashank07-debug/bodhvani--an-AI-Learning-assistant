import { cn } from "@/lib/utils";
import type { SessionMode } from "@/lib/schemas";

export type OrbState = "idle" | "listening" | "thinking" | "speaking";

export interface TutorOrbProps {
  state: OrbState;
  mode?: SessionMode;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const stateCopy: Record<OrbState, string> = {
  idle: "Ready when you are",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

const sizeMap = {
  sm: "h-20 w-20",
  md: "h-28 w-28",
  lg: "h-36 w-36",
} as const;

/**
 * Animated tutor orb representing live voice/session states.
 * Uses CSS transform & opacity only, with automatic reduced-motion fallback.
 * In TEACH mode, adapts to a curious-student silhouette with its own teal accent.
 */
export function TutorOrb({
  state,
  mode = "TUTOR",
  size = "md",
  className,
}: TutorOrbProps) {
  const isTeach = mode === "TEACH";

  const ringClass =
    state === "listening"
      ? "border-coral"
      : state === "speaking"
        ? isTeach
          ? "border-teach"
          : "border-marigold"
        : state === "thinking"
          ? "border-teal"
          : "border-border-strong";

  const coreClass = isTeach
    ? "bg-surface-elevated border-teach/70"
    : state === "listening"
      ? "bg-coral-soft border-coral"
      : state === "speaking"
        ? "bg-primary-soft border-marigold"
        : state === "thinking"
          ? "bg-teal-soft border-teal"
          : "bg-surface-elevated border-border-strong";

  const eyeClass = isTeach ? "fill-teach" : state === "listening" ? "fill-coral" : "fill-fg";

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", sizeMap[size], className)}
      role="status"
      aria-label={isTeach ? `Curious student: ${stateCopy[state]}` : `Tutor: ${stateCopy[state]}`}
    >
      {/* Expanding pulse ring when listening or speaking */}
      {(state === "listening" || state === "speaking") && (
        <span
          aria-hidden="true"
          className={cn("anim-orb-ring absolute inset-0 rounded-full border-2", ringClass)}
        />
      )}

      {/* Orbiting thinking ring */}
      {state === "thinking" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="anim-orb-spin absolute inset-[-8%] h-[116%] w-[116%] text-teal"
        >
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="18 22"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      )}

      {/* Main orb body */}
      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center rounded-full border-2 transition-colors",
          state === "idle" && "anim-orb-breathe",
          coreClass,
        )}
      >
        <svg viewBox="0 0 80 80" className="h-[72%] w-[72%]" aria-hidden="true">
          {isTeach ? (
            <>
              {/* Curious student silhouette with study-lamp tilt */}
              <path
                d="M16 40C16 26.7 26.7 16 40 16C53.3 16 64 26.7 64 40"
                fill="none"
                className="stroke-teach"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="30" cy="40" r="4.5" className={eyeClass} />
              <circle cx="50" cy="40" r="4.5" className={eyeClass} />
              <circle cx="31.5" cy="38.5" r="1.4" className="fill-surface" />
              <circle cx="51.5" cy="38.5" r="1.4" className="fill-surface" />
              <path
                d={
                  state === "speaking"
                    ? "M33 52C36 57 44 57 47 52"
                    : "M35 53C38 55.5 42 55.5 45 53"
                }
                fill="none"
                className="stroke-fg"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              {/* Tiny question spark */}
              <path
                d="M58 18L59.8 22.8L64.5 24.5L59.8 26.2L58 31L56.2 26.2L51.5 24.5L56.2 22.8L58 18Z"
                className="fill-marigold"
              />
            </>
          ) : (
            <>
              {/* Friendly tutor star-orb face */}
              <circle cx="30" cy="36" r="4.2" className={eyeClass} />
              <circle cx="50" cy="36" r="4.2" className={eyeClass} />
              <path
                d={
                  state === "speaking"
                    ? "M31 48C35 55 45 55 49 48"
                    : state === "listening"
                      ? "M36 50H44"
                      : state === "thinking"
                        ? "M33 51C37 49 43 49 47 51"
                        : "M32 49C36 53 44 53 48 49"
                }
                fill="none"
                className="stroke-fg"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              {/* Guiding star crown */}
              <path
                d="M40 12L42.3 18.2L48.5 20.5L42.3 22.8L40 29L37.7 22.8L31.5 20.5L37.7 18.2L40 12Z"
                className={cn(state === "thinking" ? "fill-teal" : "fill-marigold")}
              />
            </>
          )}
        </svg>
      </div>
    </div>
  );
}
