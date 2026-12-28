import type * as React from "react";
import { forwardRef, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export type GameButtonVariant =
  | "blue"
  | "green"
  | "yellow"
  | "coral"
  | "neutral"
  | "ghost";

const variantStyles: Record<GameButtonVariant, string> = {
  blue: "bg-[var(--g-blue)] text-[var(--g-on-dark-fill)] border-t-[var(--g-blue)] border-x-[var(--g-blue)] border-b-[var(--g-blue-lip)]",
  green:
    "bg-[var(--g-green)] text-[var(--g-on-bright-fill)] border-t-[var(--g-green)] border-x-[var(--g-green)] border-b-[var(--g-green-lip)]",
  yellow:
    "bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)] border-t-[var(--g-yellow)] border-x-[var(--g-yellow)] border-b-[var(--g-yellow-lip)]",
  coral:
    "bg-[var(--g-coral)] text-[var(--g-on-bright-fill)] border-t-[var(--g-coral)] border-x-[var(--g-coral)] border-b-[var(--g-coral-lip)]",
  neutral:
    "bg-[var(--g-surface)] text-[var(--g-ink)] border-t-[var(--g-border)] border-x-[var(--g-border)] border-b-[var(--g-border-lip)]",
  ghost:
    "bg-transparent text-[var(--g-ink-muted)] border-transparent hover:bg-[var(--g-surface-muted)]",
};

export interface GameButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GameButtonVariant;
  fullWidth?: boolean;
  size?: "sm" | "md" | "lg" | "round-lg" | "icon";
}

/**
 * Chunky flat game button with 100ms GSAP press-down feedback (transform only).
 * Automatically respects prefers-reduced-motion.
 */
export const GameButton = forwardRef<HTMLButtonElement, GameButtonProps>(
  function GameButton(
    {
      variant = "blue",
      fullWidth = false,
      size = "md",
      className,
      disabled,
      onPointerDown,
      onPointerUp,
      onPointerLeave,
      onPointerCancel,
      onKeyDown,
      onKeyUp,
      type = "button",
      children,
      ...props
    },
    forwardedRef,
  ) {
    const localRef = useRef<HTMLButtonElement | null>(null);

    const setRef = (node: HTMLButtonElement | null) => {
      localRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    };

    const pressDown = () => {
      if (disabled || !localRef.current || prefersReducedMotion()) return;
      gsap.to(localRef.current, {
        y: 3,
        duration: 0.1,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const releaseUp = () => {
      if (!localRef.current || prefersReducedMotion()) return;
      gsap.to(localRef.current, {
        y: 0,
        duration: 0.1,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const sizeClass =
      size === "lg"
        ? "min-h-14 px-6 py-3 text-base rounded-2xl"
        : size === "round-lg"
          ? "h-20 w-20 p-0 rounded-full text-base"
          : size === "icon"
            ? "h-11 w-11 p-0 rounded-xl"
            : size === "sm"
              ? "min-h-11 px-3.5 py-2 text-sm rounded-xl"
              : "min-h-12 px-4 py-2.5 text-sm rounded-2xl";

    return (
      <button
        ref={setRef}
        type={type}
        disabled={disabled}
        onPointerDown={(e) => {
          pressDown();
          onPointerDown?.(e);
        }}
        onPointerUp={(e) => {
          releaseUp();
          onPointerUp?.(e);
        }}
        onPointerLeave={(e) => {
          releaseUp();
          onPointerLeave?.(e);
        }}
        onPointerCancel={(e) => {
          releaseUp();
          onPointerCancel?.(e);
        }}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") pressDown();
          onKeyDown?.(e);
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") releaseUp();
          onKeyUp?.(e);
        }}
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-bold leading-tight select-none disabled:cursor-not-allowed disabled:opacity-45",
          variant !== "ghost" && "chunky-press-surface",
          variantStyles[variant],
          sizeClass,
          fullWidth && "w-full",
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);

export type LevelNodeKind = "completed" | "current" | "revise" | "locked";

const nodeColors: Record<LevelNodeKind, string> = {
  completed:
    "bg-[var(--g-green)] text-[var(--g-on-bright-fill)] border-t-[var(--g-green)] border-x-[var(--g-green)] border-b-[var(--g-green-lip)]",
  current:
    "bg-[var(--g-blue)] text-[var(--g-on-dark-fill)] border-t-[var(--g-blue)] border-x-[var(--g-blue)] border-b-[var(--g-blue-lip)]",
  revise:
    "bg-[var(--g-coral)] text-[var(--g-on-bright-fill)] border-t-[var(--g-coral)] border-x-[var(--g-coral)] border-b-[var(--g-coral-lip)]",
  locked:
    "bg-[var(--g-locked)] text-[var(--g-locked-icon)] border-t-[var(--g-locked)] border-x-[var(--g-locked)] border-b-[var(--g-locked-lip)]",
};

export interface LevelNodeProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  kind: LevelNodeKind;
  size?: "md" | "lg";
}

/**
 * Large chunky round path node with 100ms GSAP press feedback.
 */
export const LevelNode = forwardRef<HTMLButtonElement, LevelNodeProps>(
  function LevelNode(
    {
      kind,
      size = "lg",
      className,
      disabled,
      onPointerDown,
      onPointerUp,
      onPointerLeave,
      onPointerCancel,
      children,
      ...props
    },
    forwardedRef,
  ) {
    const localRef = useRef<HTMLButtonElement | null>(null);
    const isLocked = kind === "locked" || disabled;

    const setRef = (node: HTMLButtonElement | null) => {
      localRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    };

    const down = () => {
      if (isLocked || !localRef.current || prefersReducedMotion()) return;
      gsap.to(localRef.current, { y: 4, duration: 0.1, ease: "power2.out", overwrite: "auto" });
    };
    const up = () => {
      if (!localRef.current || prefersReducedMotion()) return;
      gsap.to(localRef.current, { y: 0, duration: 0.1, ease: "power2.out", overwrite: "auto" });
    };

    return (
      <button
        ref={setRef}
        type="button"
        disabled={isLocked}
        onPointerDown={(e) => {
          down();
          onPointerDown?.(e);
        }}
        onPointerUp={(e) => {
          up();
          onPointerUp?.(e);
        }}
        onPointerLeave={(e) => {
          up();
          onPointerLeave?.(e);
        }}
        onPointerCancel={(e) => {
          up();
          onPointerCancel?.(e);
        }}
        className={cn(
          "chunky-node-surface inline-flex shrink-0 items-center justify-center rounded-full font-bold select-none",
          isLocked ? "cursor-not-allowed" : "cursor-pointer",
          size === "lg" ? "h-18 w-18" : "h-15 w-15",
          nodeColors[kind],
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);
