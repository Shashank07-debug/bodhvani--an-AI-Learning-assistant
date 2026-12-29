import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";

export const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn(
      "peer relative inline-flex h-11 w-12 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-transparent disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    {...props}
  >
    <span
      aria-hidden="true"
      className="pointer-events-none flex h-7 w-12 items-center rounded-[3px] border border-rule-strong bg-surface p-0.5 transition-colors [[data-state=checked]>&]:border-action [[data-state=checked]>&]:bg-action"
    >
      <SwitchPrimitive.Thumb className="pointer-events-none block h-5.5 w-5.5 rounded-[2px] bg-fg-muted transition-transform data-[state=checked]:translate-x-5 data-[state=checked]:bg-action-fg data-[state=unchecked]:translate-x-0" />
    </span>
  </SwitchPrimitive.Root>
));
Switch.displayName = SwitchPrimitive.Root.displayName;
