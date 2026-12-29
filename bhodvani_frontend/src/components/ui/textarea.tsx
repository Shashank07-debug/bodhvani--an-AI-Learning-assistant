import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    className={cn(
      "ui-transition flex min-h-20 w-full resize-y rounded-[3px] border border-rule-strong bg-[var(--g-surface)] px-3.5 py-2.5 text-base text-fg placeholder:text-fg-muted disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    ref={ref}
    {...props}
  />
));
Textarea.displayName = "Textarea";
