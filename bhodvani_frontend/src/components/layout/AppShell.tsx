import * as React from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Compass,
  Home,
  Moon,
  RotateCw,
  Sun,
  User,
  WifiOff,
  Code2,
  Palette,
} from "lucide-react";
import { StarGlyph } from "@/components/sky/StarGlyph";
import { Button } from "@/components/ui/button";
import { getLanguageOption } from "@/lib/languages";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  desktopOnly?: boolean;
}

const PRIMARY_NAV: readonly NavItem[] = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/learn", label: "Learn", icon: Compass },
  { to: "/revise", label: "Revise", icon: RotateCw },
  { to: "/me", label: "Me", icon: User },
];

const SECONDARY_NAV: readonly NavItem[] = [
  { to: "/code", label: "Code explorer", icon: Code2, desktopOnly: true },
  { to: "/", label: "Style preview", icon: Palette, desktopOnly: true },
];

function useOnlineStatus(): boolean {
  const [online, setOnline] = React.useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );

  React.useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return online;
}

export function AppShell() {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const language = useAppStore((s) => s.language);
  const online = useOnlineStatus();
  const langOption = getLanguageOption(language);

  return (
    <div className="flex min-h-dvh w-full flex-col lg:flex-row">
      {/* Desktop left side rail */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-surface/80 lg:p-5"
      >
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-soft">
            <StarGlyph state="taking-shape" size={24} />
          </div>
          <div className="min-w-0">
            <p className="font-display text-xl font-bold leading-none text-fg">Bodhvani</p>
            <p className="mt-1 text-xs text-fg-muted">Light up your sky</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "btn-transition flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium",
                    isActive
                      ? "bg-primary-soft text-primary-text"
                      : "text-fg-muted hover:bg-surface-elevated hover:text-fg",
                  )
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="my-4 h-px bg-border" />

          {SECONDARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "btn-transition flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium",
                    isActive
                      ? "bg-surface-elevated text-fg"
                      : "text-fg-muted hover:bg-surface-elevated hover:text-fg",
                  )
                }
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-6 flex items-center justify-between gap-2 rounded-2xl border border-border bg-surface-sunken p-3">
          <div className="min-w-0">
            <p className="text-xs text-fg-muted">Language</p>
            <p className="truncate text-sm font-semibold text-fg">{langOption.nativeName}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          >
            {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </Button>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact mobile top utility bar */}
        <header className="pt-safe sticky top-0 z-30 flex items-center justify-between border-b border-border bg-bg/90 px-4 py-2.5 backdrop-blur-md lg:hidden">
          <NavLink to="/" className="flex min-h-11 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft">
              <StarGlyph state="taking-shape" size={20} />
            </div>
            <span className="font-display text-lg font-bold text-fg">Bodhvani</span>
          </NavLink>

          <div className="flex items-center gap-1.5">
            <span className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-fg-muted">
              {langOption.nativeName}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          </div>
        </header>

        {/* Offline status banner */}
        {!online && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-center gap-2 border-b border-coral-border bg-coral-soft px-4 py-2.5 text-sm font-medium text-coral-text"
          >
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>You are offline. Voice and tutor replies will return when connected.</span>
          </div>
        )}

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-12">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Primary navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1 px-2 pt-1.5">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "btn-transition flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-xs font-medium",
                    isActive
                      ? "bg-primary-soft text-primary-text"
                      : "text-fg-muted hover:text-fg",
                  )
                }
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
