import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "ui-transition inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-4 text-sm font-bold leading-tight active:translate-y-[2px] disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "chunky-press-surface bg-[var(--g-blue)] text-[var(--g-on-dark-fill)] border-t-[var(--g-blue)] border-x-[var(--g-blue)] border-b-[var(--g-blue-lip)] hover:bg-[var(--action-hover)]",
        secondary:
          "chunky-press-surface bg-[var(--g-surface)] text-[var(--g-ink)] border-t-[var(--g-border)] border-x-[var(--g-border)] border-b-[var(--g-border-lip)] hover:bg-[var(--g-surface-muted)]",
        outline:
          "border-2 border-[var(--g-border)] bg-transparent text-[var(--g-ink)] hover:bg-[var(--g-surface-muted)]",
        ghost:
          "bg-transparent text-[var(--g-ink-muted)] hover:bg-[var(--g-surface-muted)] hover:text-[var(--g-ink)]",
        link: "min-h-11 px-1 text-[var(--g-blue-text)] underline decoration-[var(--g-blue-text)]/50 underline-offset-4 hover:decoration-[var(--g-blue-text)]",
        destructive:
          "chunky-press-surface bg-[var(--g-coral)] text-[var(--g-on-bright-fill)] border-t-[var(--g-coral)] border-x-[var(--g-coral)] border-b-[var(--g-coral-lip)]",
      },
      size: {
        default: "min-h-12 px-4 py-2.5",
        sm: "min-h-11 px-3.5 py-2 text-sm rounded-xl",
        lg: "min-h-14 px-6 py-3 text-base",
        icon: "h-11 w-11 p-0 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        type={asChild ? undefined : type}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
