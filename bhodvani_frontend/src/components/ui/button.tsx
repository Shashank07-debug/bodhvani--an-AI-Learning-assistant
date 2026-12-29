import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "ui-transition inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[3px] px-4 text-sm font-bold leading-tight active:scale-[0.985] disabled:pointer-events-none disabled:opacity-42 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border border-[var(--g-blue)] bg-[var(--g-blue)] text-[var(--g-on-dark-fill)] hover:bg-[#1f4ae6]",
        secondary:
          "border border-[var(--g-border-lip)] bg-[var(--g-surface)] text-[var(--g-ink)] hover:border-[var(--g-ink)] hover:bg-[var(--g-surface-muted)]",
        outline:
          "border border-[var(--g-border-lip)] bg-transparent text-[var(--g-ink)] hover:border-[var(--g-ink)] hover:bg-[var(--g-surface-muted)]",
        ghost:
          "border border-transparent bg-transparent text-[var(--g-ink-muted)] hover:bg-[var(--g-surface-muted)] hover:text-[var(--g-ink)]",
        link: "min-h-11 px-1 text-[var(--g-blue-text)] underline decoration-[var(--g-blue-text)]/50 underline-offset-4 hover:decoration-[var(--g-blue-text)]",
        destructive:
          "border border-[var(--g-coral)] bg-[var(--g-coral)] text-[var(--g-on-bright-fill)] hover:brightness-95",
      },
      size: {
        default: "min-h-11 px-4 py-2",
        sm: "min-h-11 px-3.5 py-2 text-xs",
        lg: "min-h-12 px-5 py-2.5 text-sm",
        icon: "h-11 w-11 p-0",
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
