import * as React from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  ChevronDown,
  Code2,
  Home,
  MessageSquareText,
  Moon,
  PlusCircle,
  RotateCw,
  Sun,
  User,
  WifiOff,
} from "lucide-react";
import { BrandLogo } from "@/components/game/BrandLogo";
import { LanguagePickerSheet } from "@/components/LanguagePickerSheet";
import { Button } from "@/components/ui/button";
import { getLanguageOption } from "@/lib/languages";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  matchPaths?: readonly string[];
}

const PRIMARY_NAV: readonly NavItem[] = [
  { to: "/home", label: "Home", icon: Home, matchPaths: ["/", "/home"] },
  { to: "/revise", label: "Revise", icon: RotateCw },
  { to: "/teach", label: "Teach", icon: MessageSquareText },
  { to: "/me", label: "Me", icon: User },
];

const CREATE_NAV: readonly NavItem[] = [
  { to: "/learn", label: "Start a new path", icon: PlusCircle },
  { to: "/code", label: "Code explorer", icon: Code2 },
];

function useOnlineStatus(): boolean {
  const [online, setOnline] = React.useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );

  React.useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  return online;
}

export function AppShell() {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const online = useOnlineStatus();
  const [langOpen, setLangOpen] = React.useState(false);

  const langOption = getLanguageOption(language);

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[var(--g-bg)] text-[var(--g-ink)] lg:flex-row">
      {/* Desktop chunky flat game rail */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:border-r-2 lg:border-[var(--g-border)] lg:bg-[var(--g-surface)] lg:px-4 lg:py-6"
      >
        <NavLink
          to="/home"
          className="mb-7 flex min-h-11 items-center rounded-2xl px-2 focus-visible:outline-offset-4"
        >
          <BrandLogo />
        </NavLink>

        <nav className="flex flex-1 flex-col gap-2">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "ui-transition flex min-h-12 items-center gap-3 rounded-2xl border-2 px-3.5 text-sm font-extrabold",
                    isActive
                      ? "border-[var(--g-blue)] bg-[var(--g-blue-soft)] text-[var(--g-blue-text)]"
                      : "border-transparent text-[var(--g-ink-muted)] hover:bg-[var(--g-surface-muted)] hover:text-[var(--g-ink)]",
                  )
                }
              >
                <Icon className="h-5 w-5 shrink-0" strokeWidth={2.4} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="my-3 border-t-2 border-[var(--g-border)]" />

          {CREATE_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "ui-transition flex min-h-12 items-center gap-3 rounded-2xl border-2 px-3.5 text-sm font-bold",
                    isActive
                      ? "border-[var(--g-green)] bg-[var(--g-green-soft)] text-[var(--g-green-text)]"
                      : "border-transparent text-[var(--g-ink-muted)] hover:bg-[var(--g-surface-muted)] hover:text-[var(--g-ink)]",
                  )
                }
              >
                <Icon className="h-5 w-5 shrink-0" strokeWidth={2.2} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom utility row: language + theme */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t-2 border-[var(--g-border)] pt-4">
          <button
            type="button"
            onClick={() => setLangOpen(true)}
            className="ui-transition flex min-h-11 min-w-0 flex-1 cursor-pointer items-center justify-between gap-1.5 rounded-xl border-2 border-[var(--g-border)] bg-[var(--g-surface-muted)] px-3 text-left text-sm font-bold text-[var(--g-ink)] hover:border-[var(--g-border-lip)]"
            aria-label={`Change language, current ${langOption.englishName}`}
          >
            <span className="truncate">{langOption.nativeName}</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-[var(--g-ink-muted)]" />
          </button>
          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          >
            {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </Button>
        </div>
      </aside>

      {/* Main content column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact mobile top bar */}
        <header className="pt-safe sticky top-0 z-30 flex items-center justify-between border-b-2 border-[var(--g-border)] bg-[var(--g-bg)] px-4 py-1.5 lg:hidden">
          <NavLink to="/home" className="flex min-h-11 items-center">
            <BrandLogo />
          </NavLink>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLangOpen(true)}
              className="ui-transition inline-flex min-h-11 max-w-28 cursor-pointer items-center gap-1 rounded-xl border-2 border-[var(--g-border)] bg-[var(--g-surface-muted)] px-2.5 text-sm font-bold text-[var(--g-ink)] hover:border-[var(--g-border-lip)]"
              aria-label={`Change language, current ${langOption.englishName}`}
            >
              <span className="truncate">{langOption.nativeName}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--g-ink-muted)]" />
            </button>
            <Button
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          </div>
        </header>

        {!online && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 border-b-2 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-4 py-2 text-sm font-bold text-[var(--g-coral-text)]"
          >
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>You are offline. Voice and replies resume when connected.</span>
          </div>
        )}

        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-24 sm:px-6 lg:px-10 lg:pt-8 lg:pb-12">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom game navigation */}
      <nav
        aria-label="Primary navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t-2 border-[var(--g-border)] bg-[var(--g-bg)] lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1 px-2 pt-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "ui-transition flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-bold",
                    isActive
                      ? "bg-[var(--g-blue-soft)] text-[var(--g-blue-text)]"
                      : "text-[var(--g-ink-muted)] hover:bg-[var(--g-surface-muted)]",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="h-5 w-5" strokeWidth={isActive ? 2.6 : 2} />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <LanguagePickerSheet
        open={langOpen}
        onOpenChange={setLangOpen}
        value={language}
        onSelect={setLanguage}
      />
    </div>
  );
}
