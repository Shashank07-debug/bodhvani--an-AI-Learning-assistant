import { cn } from "@/lib/utils";

export type StarVisualState = "understood" | "taking-shape" | "revisit" | "unlit";

export interface StarGlyphProps {
  state: StarVisualState;
  size?: number;
  className?: string;
  label?: string;
}

/**
 * Bodhvani's signature star glyph.
 * Understood stars shine in peacock teal, taking-shape softly flickers in
 * marigold, revisit shows a coral outline waiting to be lit, and unlit is dim.
 */
export function StarGlyph({ state, size = 28, className, label }: StarGlyphProps) {
  const fillClass =
    state === "understood"
      ? "fill-teal text-teal"
      : state === "taking-shape"
        ? "fill-marigold text-marigold anim-star-flicker"
        : state === "revisit"
          ? "fill-coral-soft text-coral"
          : "fill-transparent text-fg-subtle";

  const strokeWidth = state === "revisit" || state === "unlit" ? 1.8 : 1;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("shrink-0", fillClass, className)}
    >
      <path
        d="M16 3L19.1 12.1L28.5 15.2L19.1 18.3L16 27.4L12.9 18.3L3.5 15.2L12.9 12.1L16 3Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {state === "understood" && (
        <circle cx="16" cy="15.2" r="2.2" className="fill-paper" />
      )}
    </svg>
  );
}
