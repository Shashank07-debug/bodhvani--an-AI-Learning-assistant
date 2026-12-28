import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import type { LanguageCode } from "@/lib/languages";
import { useAppStore } from "@/stores/app-store";
import { HomeMockup } from "./HomeMockup";
import { InterviewMockup } from "./InterviewMockup";
import { RewardMockup } from "./RewardMockup";
import { getGameMockupCopy } from "./mockup-data";

type MockScreen = "home" | "interview" | "reward";

const MOCK_LANGS: { code: LanguageCode; label: string }[] = [
  { code: "en-IN", label: "EN" },
  { code: "hi-IN", label: "हिं" },
  { code: "ta-IN", label: "தமி" },
  { code: "od-IN", label: "ଓଡ଼ି" },
];

/**
 * Dev-only Phase 1 Mockup Hub (`/dev/mockups`).
 * Supports `?screen=home|interview|reward&lang=en-IN|hi-IN|ta-IN|od-IN&theme=light|dark&chrome=0`.
 * Excluded from production builds via literal `import.meta.env.DEV` guard.
 */
export function MockupsHubPage() {
  const [params, setParams] = useSearchParams();
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);

  const screenParam = params.get("screen");
  const screen: MockScreen =
    screenParam === "interview" || screenParam === "reward" ? screenParam : "home";
  const hideChrome = params.get("chrome") === "0";

  // Sync URL query params for deterministic dev preview / screenshots
  useEffect(() => {
    const qTheme = params.get("theme");
    if (qTheme === "light" || qTheme === "dark") {
      setTheme(qTheme);
    }
    const qLang = params.get("lang") as LanguageCode | null;
    if (qLang && MOCK_LANGS.some((l) => l.code === qLang)) {
      setLanguage(qLang);
    }
  }, [params, setTheme, setLanguage]);

  const setScreen = (next: MockScreen) => {
    const copy = new URLSearchParams(params);
    copy.set("screen", next);
    setParams(copy, { replace: true });
  };

  const copy = getGameMockupCopy(language);

  return (
    <div className="min-h-dvh w-full">
      {!hideChrome && (
        <div
          data-game-mock="true"
          className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--g-border)] bg-[var(--g-surface-muted)] px-3 py-1.5 text-xs"
        >
          <div className="flex items-center gap-1">
            {(["home", "interview", "reward"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScreen(s)}
                className={
                  screen === s
                    ? "min-h-9 cursor-pointer rounded-lg bg-[var(--g-blue)] px-2.5 font-bold text-[var(--g-on-dark-fill)]"
                    : "min-h-9 cursor-pointer rounded-lg px-2.5 font-semibold text-[var(--g-ink-muted)] hover:bg-[var(--g-surface)]"
                }
              >
                {s[0]?.toUpperCase()}
                {s.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {MOCK_LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                className={
                  language === l.code
                    ? "min-h-9 cursor-pointer rounded-lg border border-[var(--g-blue)] bg-[var(--g-blue-soft)] px-2 font-bold text-[var(--g-ink)]"
                    : "min-h-9 cursor-pointer rounded-lg px-2 font-semibold text-[var(--g-ink-muted)] hover:bg-[var(--g-surface)]"
                }
              >
                {l.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[var(--g-ink)] hover:bg-[var(--g-surface)]"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      )}

      {screen === "home" && (
        <HomeMockup
          copy={copy}
          onStartInterview={() => setScreen("interview")}
          onOpenReward={() => setScreen("reward")}
        />
      )}
      {screen === "interview" && (
        <InterviewMockup
          copy={copy}
          onExit={() => setScreen("home")}
          onFinish={() => setScreen("reward")}
        />
      )}
      {screen === "reward" && (
        <RewardMockup copy={copy} onNext={() => setScreen("home")} />
      )}
    </div>
  );
}
