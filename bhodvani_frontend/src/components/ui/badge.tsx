import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Flat game badge — AA ink text on bright green, yellow, and coral fills.
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-0.5 text-xs font-extrabold leading-tight",
  {
    variants: {
      variant: {
        neutral:
          "border-[var(--g-border)] bg-[var(--g-surface-muted)] text-[var(--g-ink-muted)]",
        blue: "border-[var(--g-blue)] bg-[var(--g-blue-soft)] text-[var(--g-blue-text)]",
        green:
          "border-[var(--g-green)] bg-[var(--g-green-soft)] text-[var(--g-green-text)]",
        yellow:
          "border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] text-[var(--g-ink)]",
        coral:
          "border-[var(--g-coral)] bg-[var(--g-coral-soft)] text-[var(--g-coral-text)]",
        solidGreen:
          "border-[var(--g-green)] bg-[var(--g-green)] text-[var(--g-on-bright-fill)]",
        solidYellow:
          "border-[var(--g-yellow)] bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]",
        solidCoral:
          "border-[var(--g-coral)] bg-[var(--g-coral)] text-[var(--g-on-bright-fill)]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
