import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Hallmark Floor: labels and tags use the body face, a step smaller,
 * sentence case, untracked. Never all-caps eyebrows.
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium leading-tight",
  {
    variants: {
      variant: {
        neutral: "border-border bg-surface-elevated text-fg-muted",
        marigold: "border-primary/40 bg-primary-soft text-primary-text",
        teal: "border-teal-border bg-teal-soft text-teal-text",
        coral: "border-coral-border bg-coral-soft text-coral-text",
        teach: "border-teach/40 bg-teach-soft text-teach",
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
