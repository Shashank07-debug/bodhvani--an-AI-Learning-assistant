import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

export const SheetContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-fg/45" />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "pb-safe fixed inset-x-0 bottom-0 z-50 max-h-[82dvh] overflow-y-auto rounded-t-xl border-t border-rule-strong bg-bg p-5 text-fg md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-full md:max-w-sm md:rounded-t-none md:rounded-l-none md:border-t-0 md:border-l",
        className,
      )}
      {...props}
    >
      <div
        className="mx-auto mb-3 h-1 w-10 rounded-full bg-rule-strong md:hidden"
        aria-hidden="true"
      />
      {children}
      <DialogPrimitive.Close
        aria-label="Close panel"
        className="ui-transition absolute top-3 right-3 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-fg-muted hover:bg-surface hover:text-fg"
      >
        <X className="h-5 w-5" />
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
SheetContent.displayName = "SheetContent";

export const SheetTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("pr-10 text-lg font-bold text-fg", className)}
    {...props}
  />
));
SheetTitle.displayName = "SheetTitle";

export const SheetDescription = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("mt-1 pr-10 text-sm text-fg-muted", className)}
    {...props}
  />
));
SheetDescription.displayName = "SheetDescription";
