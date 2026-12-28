import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface TabsContextValue {
  value: string;
  layoutId: string;
}

const TabsContext = React.createContext<TabsContextValue>({
  value: "",
  layoutId: "tabs-indicator",
});

export interface TabsProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root> {
  layoutId?: string;
}

export function Tabs({
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  layoutId,
  children,
  className,
  ...props
}: TabsProps) {
  const autoId = React.useId();
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const current = controlledValue ?? uncontrolled;

  const handleChange = (next: string) => {
    setUncontrolled(next);
    onValueChange?.(next);
  };

  return (
    <TabsContext.Provider value={{ value: current, layoutId: layoutId ?? autoId }}>
      <TabsPrimitive.Root
        value={current}
        onValueChange={handleChange}
        className={cn("w-full", className)}
        {...props}
      >
        {children}
      </TabsPrimitive.Root>
    </TabsContext.Provider>
  );
}

export const TabsList = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      "inline-flex min-h-12 w-full items-center gap-1 rounded-2xl border border-border bg-surface-sunken p-1 sm:w-auto",
      className,
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

export const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, value, children, ...props }, ref) => {
  const ctx = React.useContext(TabsContext);
  const isActive = ctx.value === value;
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      value={value}
      className={cn(
        "relative flex min-h-11 flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-xl px-2 text-xs font-medium transition-colors sm:flex-initial sm:px-4 sm:text-sm",
        isActive ? "text-fg" : "text-fg-muted hover:text-fg",
        className,
      )}
      {...props}
    >
      {isActive && (
        <motion.span
          layoutId={ctx.layoutId}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          className="absolute inset-0 rounded-xl border border-border bg-surface shadow-sm"
          aria-hidden="true"
        />
      )}
      <span className="relative z-10">{children}</span>
    </TabsPrimitive.Trigger>
  );
});
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

export const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn("mt-4 focus-visible:outline-offset-4", className)}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;
