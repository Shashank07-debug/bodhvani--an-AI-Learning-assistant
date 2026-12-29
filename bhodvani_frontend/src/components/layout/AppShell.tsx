import * as React from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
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

gsap.registerPlugin(Flip);

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const PRIMARY_NAV: readonly NavItem[] = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/revise", label: "Revise", icon: RotateCw },
  { to: "/teach", label: "Teach", icon: MessageSquareText },
  { to: "/me", label: "Me", icon: User },
];

const CREATE_NAV: readonly NavItem[] = [
  { to: "/learn", label: "Start a new path", icon: PlusCircle },
  { to: "/codebase", label: "Code explorer", icon: Code2 },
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

  const location = useLocation();
  const shellRef = React.useRef<HTMLDivElement | null>(null);
  const mainContentRef = React.useRef<HTMLDivElement | null>(null);
  const flipStateRef = React.useRef<Flip.FlipState | null>(null);

  const langOption = getLanguageOption(language);

  const captureNavFlip = React.useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flipStateRef.current = null;
      return;
    }
    const root = shellRef.current;
    if (!root) return;
    const targets = root.querySelectorAll('[data-flip-id="nav-rail-pill"], [data-flip-id="nav-bottom-pill"]');
    if (targets.length > 0) {
      flipStateRef.current = Flip.getState(targets);
    }
  }, []);

  // Play GSAP Flip indicator transition + crisp route entrance on pathname change
  React.useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const state = flipStateRef.current;
    flipStateRef.current = null;

    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (state) {
          Flip.from(state, {
            duration: 0.28,
            ease: "power3.out",
            targets: '[data-flip-id="nav-rail-pill"], [data-flip-id="nav-bottom-pill"]',
          });
        }
        if (mainContentRef.current) {
          gsap.fromTo(
            mainContentRef.current,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.22,
              ease: "power3.out",
              clearProps: "transform",
            },
          );
        }
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (mainContentRef.current) {
          gsap.fromTo(
            mainContentRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.14, ease: "power1.out" },
          );
        }
      });
    }, shellRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [location.pathname]);

  return (
    <div
      ref={shellRef}
      className="flex min-h-dvh w-full flex-col bg-[var(--g-bg)] text-[var(--g-ink)] lg:flex-row"
    >
      {/* Desktop sharp arena left rail */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-[var(--g-border)] lg:bg-[var(--g-surface)] lg:px-3.5 lg:py-5"
      >
        <NavLink
          to="/home"
          onClick={captureNavFlip}
          className="mb-7 flex min-h-11 items-center rounded-[3px] px-2 focus-visible:outline-offset-4"
        >
          <BrandLogo />
        </NavLink>

        <nav className="flex flex-1 flex-col gap-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={captureNavFlip}
                className={({ isActive }) =>
                  cn(
                    "ui-transition relative flex min-h-11 items-center gap-3 rounded-[3px] px-3 text-sm font-extrabold",
                    isActive
                      ? "bg-[var(--g-surface-muted)] text-[var(--g-ink)]"
                      : "text-[var(--g-ink-muted)] hover:bg-[var(--g-surface-muted)]/60 hover:text-[var(--g-ink)]",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        data-flip-id="nav-rail-pill"
                        aria-hidden="true"
                        className="absolute inset-y-1.5 left-0 w-1 bg-[var(--g-yellow)]"
                      />
                    )}
                    <Icon
                      className={cn(
                        "h-4.5 w-4.5 shrink-0",
                        isActive ? "text-[var(--g-blue-text)]" : "text-current",
                      )}
                      strokeWidth={isActive ? 2.6 : 2.1}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}

          <div className="my-3 border-t border-[var(--g-border)]" />

          {CREATE_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={captureNavFlip}
                className={({ isActive }) =>
                  cn(
                    "ui-transition relative flex min-h-11 items-center gap-3 rounded-[3px] px-3 text-sm font-bold",
                    isActive
                      ? "bg-[var(--g-surface-muted)] text-[var(--g-ink)]"
                      : "text-[var(--g-ink-muted)] hover:bg-[var(--g-surface-muted)]/60 hover:text-[var(--g-ink)]",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        data-flip-id="nav-rail-pill"
                        aria-hidden="true"
                        className="absolute inset-y-1.5 left-0 w-1 bg-[var(--g-green)]"
                      />
                    )}
                    <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={2.2} />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom utility row: language + theme */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--g-border)] pt-3.5">
          <button
            type="button"
            onClick={() => setLangOpen(true)}
            className="ui-transition flex min-h-11 min-w-0 flex-1 cursor-pointer items-center justify-between gap-1.5 rounded-[3px] border border-[var(--g-border-lip)] bg-[var(--g-bg)] px-3 text-left text-sm font-bold text-[var(--g-ink)] hover:border-[var(--g-ink)]"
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
        {/* Compact mobile top bar designed for 360px width */}
        <header className="pt-safe sticky top-0 z-30 flex min-h-13 items-center justify-between gap-2 border-b border-[var(--g-border)] bg-[var(--g-bg)] px-3 py-1 lg:hidden">
          <NavLink to="/home" onClick={captureNavFlip} className="flex min-h-11 shrink-0 items-center">
            <BrandLogo />
          </NavLink>

          <div className="flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLangOpen(true)}
              className="ui-transition inline-flex min-h-11 max-w-28 cursor-pointer items-center gap-1 rounded-[3px] border border-[var(--g-border-lip)] bg-[var(--g-surface)] px-2.5 text-xs font-bold text-[var(--g-ink)] hover:border-[var(--g-ink)] sm:text-sm"
              aria-label={`Change language, current ${langOption.englishName}`}
            >
              <span className="truncate">{langOption.nativeName}</span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--g-ink-muted)]" />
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
        </header>

        {!online && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 border-b border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-4 py-2 text-sm font-bold text-[var(--g-coral-text)]"
          >
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>You are offline. Voice and replies resume when connected.</span>
          </div>
        )}

        <main
          className={cn(
            "mx-auto flex w-full flex-1 flex-col px-4 pt-4 pb-24 sm:px-6 sm:pt-6 lg:px-10 lg:pt-8 lg:pb-10",
            location.pathname === "/codebase" ? "max-w-5xl" : "max-w-3xl",
          )}
        >
          <div ref={mainContentRef} className="flex flex-1 flex-col">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile bottom arena tab bar (44px+ targets, safe-area inset) */}
      <nav
        aria-label="Primary navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[var(--g-border)] bg-[var(--g-surface)] lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 px-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={captureNavFlip}
                className={({ isActive }) =>
                  cn(
                    "ui-transition relative flex min-h-13 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-bold",
                    isActive
                      ? "text-[var(--g-ink)]"
                      : "text-[var(--g-ink-muted)] hover:text-[var(--g-ink)]",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        data-flip-id="nav-bottom-pill"
                        aria-hidden="true"
                        className="absolute inset-x-3 top-0 h-[3px] bg-[var(--g-yellow)]"
                      />
                    )}
                    <Icon
                      className={cn(
                        "h-4.5 w-4.5",
                        isActive ? "text-[var(--g-blue-text)]" : "text-current",
                      )}
                      strokeWidth={isActive ? 2.6 : 2}
                    />
                    <span className="leading-tight">{item.label}</span>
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
