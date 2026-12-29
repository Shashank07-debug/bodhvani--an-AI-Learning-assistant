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
  blue: "bg-[var(--g-blue)] text-[var(--g-on-dark-fill)] border border-[var(--g-blue)] hover:bg-[#1f4ae6]",
  green:
    "bg-[var(--g-green)] text-[var(--g-on-bright-fill)] border border-[var(--g-green)] hover:brightness-95",
  yellow:
    "bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)] border border-[var(--g-yellow)] hover:brightness-95",
  coral:
    "bg-[var(--g-coral)] text-[var(--g-on-bright-fill)] border border-[var(--g-coral)] hover:brightness-95",
  neutral:
    "bg-[var(--g-surface)] text-[var(--g-ink)] border border-[var(--g-border-lip)] hover:border-[var(--g-ink)] hover:bg-[var(--g-surface-muted)]",
  ghost:
    "bg-transparent text-[var(--g-ink-muted)] border border-transparent hover:bg-[var(--g-surface-muted)] hover:text-[var(--g-ink)]",
};

export interface GameButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GameButtonVariant;
  fullWidth?: boolean;
  size?: "sm" | "md" | "lg" | "round-lg" | "icon";
}

/**
 * Sharp, slim flat arena button with 100ms GSAP press feedback (transform only).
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
        y: 1,
        scale: 0.985,
        duration: 0.08,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const releaseUp = () => {
      if (!localRef.current || prefersReducedMotion()) return;
      gsap.to(localRef.current, {
        y: 0,
        scale: 1,
        duration: 0.1,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const sizeClass =
      size === "lg"
        ? "min-h-12 px-5 py-2.5 text-sm rounded-[3px]"
        : size === "round-lg"
          ? "h-14 min-w-14 px-5 rounded-[3px] text-sm"
          : size === "icon"
            ? "h-11 w-11 p-0 rounded-[3px]"
            : size === "sm"
              ? "min-h-11 px-3.5 py-2 text-xs rounded-[3px]"
              : "min-h-11 px-4 py-2 text-sm rounded-[3px]";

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
          "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-extrabold leading-tight whitespace-nowrap select-none disabled:cursor-not-allowed disabled:opacity-42",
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
    "bg-[var(--g-green)] text-[var(--g-on-bright-fill)] border-[var(--g-green)]",
  current:
    "bg-[var(--g-blue)] text-[var(--g-on-dark-fill)] border-[var(--g-yellow)]",
  revise:
    "bg-[var(--g-coral)] text-[var(--g-on-bright-fill)] border-[var(--g-coral)]",
  locked:
    "bg-[var(--g-locked)] text-[var(--g-locked-icon)] border-[var(--g-border)]",
};

export interface LevelNodeProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  kind: LevelNodeKind;
  size?: "md" | "lg";
}

/**
 * Sharp square arena track node with 100ms GSAP press feedback.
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
      gsap.to(localRef.current, {
        scale: 0.94,
        duration: 0.08,
        ease: "power2.out",
        overwrite: "auto",
      });
    };
    const up = () => {
      if (!localRef.current || prefersReducedMotion()) return;
      gsap.to(localRef.current, {
        scale: 1,
        duration: 0.12,
        ease: "power2.out",
        overwrite: "auto",
      });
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
          "inline-flex shrink-0 items-center justify-center rounded-[4px] border-2 font-extrabold select-none",
          isLocked ? "cursor-not-allowed" : "cursor-pointer",
          size === "lg" ? "h-16 w-16" : "h-13 w-13",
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
