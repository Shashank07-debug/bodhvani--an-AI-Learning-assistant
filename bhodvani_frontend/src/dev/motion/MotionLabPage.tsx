import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { LanguageCode } from "@/lib/languages";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";
import { getArenaCopy } from "./arena-data";
import { RewardArenaScene } from "./RewardArenaScene";
import { RoundStartScene } from "./RoundStartScene";
import { VoiceCanvasScene } from "./VoiceCanvasScene";

type ArenaScene = "round-start" | "voice" | "reward";

const SCENE_TABS: { id: ArenaScene; num: string; label: string }[] = [
  { id: "round-start", num: "01", label: "Round start" },
  { id: "voice", num: "02", label: "Voice" },
  { id: "reward", num: "03", label: "Reward" },
];

const LANG_OPTIONS: { code: LanguageCode; label: string }[] = [
  { code: "en-IN", label: "EN" },
  { code: "hi-IN", label: "हिं" },
  { code: "ta-IN", label: "தமி" },
  { code: "od-IN", label: "ଓଡ଼ି" },
];

/**
 * Dev-only Arena Motion Lab (`/dev/motion`).
 * Dark-first competitive college arena style: expanded heavy Anek display type,
 * sharp corners, slim buttons, flat color blocks, ZERO mascot, ZERO gradients/glows/stars.
 * Houses ONLY Round start, Voice (local Web Audio canvas), and Reward.
 */
export function MotionLabPage() {
  const [params, setParams] = useSearchParams();
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const [roundReplayKey, setRoundReplayKey] = useState(0);

  const qScene = params.get("scene");
  const scene: ArenaScene =
    qScene === "voice" || qScene === "reward" ? qScene : "round-start";

  useEffect(() => {
    const qLang = params.get("lang") as LanguageCode | null;
    if (qLang && LANG_OPTIONS.some((l) => l.code === qLang)) {
      setLanguage(qLang);
    }
  }, [params, setLanguage]);

  const setScene = (next: ArenaScene) => {
    const copy = new URLSearchParams(params);
    copy.set("scene", next);
    setParams(copy, { replace: true });
    if (next === "round-start") {
      setRoundReplayKey((k) => k + 1);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "1") setScene("round-start");
      else if (e.key === "2") setScene("voice");
      else if (e.key === "3") setScene("reward");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const copy = getArenaCopy(language);

  return (
    <div data-arena="true" className="flex min-h-dvh w-full flex-col bg-[var(--a-bg)] text-[var(--a-ink)]">
      {/* Sharp dark arena control bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--a-rule)] bg-[var(--a-bg)]">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-3 py-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:px-8 sm:py-1.5">
          <div className="flex items-center gap-1 overflow-x-auto">
            {SCENE_TABS.map((tab) => {
              const active = scene === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScene(tab.id)}
                  className={cn(
                    "inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[3px] px-2.5 text-xs font-extrabold transition-colors sm:px-3.5 sm:text-sm",
                    active
                      ? "bg-[var(--a-ink)] text-[var(--a-on-bright)]"
                      : "text-[var(--a-ink-muted)] hover:bg-[var(--a-surface)] hover:text-[var(--a-ink)]",
                  )}
                >
                  <span className="tabular-nums opacity-70">{tab.num}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-1 border-t border-[var(--a-rule)] pt-1 sm:justify-end sm:border-t-0 sm:pt-0">
            <span className="arena-label pl-1 text-[10px] text-[var(--a-ink-muted)] sm:hidden">
              Bodhvani Arena
            </span>
            <div className="flex items-center gap-1">
              {LANG_OPTIONS.map((lang) => {
                const active = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLanguage(lang.code)}
                    className={cn(
                      "inline-flex min-h-11 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-[3px] border px-2 text-xs font-bold transition-colors",
                      active
                        ? "border-[var(--a-yellow)] bg-[var(--a-yellow)] text-[var(--a-on-bright)]"
                        : "border-transparent text-[var(--a-ink-muted)] hover:border-[var(--a-rule-strong)] hover:text-[var(--a-ink)]",
                    )}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col">
        {scene === "round-start" && (
          <RoundStartScene
            copy={copy}
            autoPlayKey={roundReplayKey}
            onContinueToVoice={() => setScene("voice")}
          />
        )}
        {scene === "voice" && <VoiceCanvasScene copy={copy} />}
        {scene === "reward" && (
          <RewardArenaScene
            copy={copy}
            onReplayRoundStart={() => setScene("round-start")}
          />
        )}
      </main>
    </div>
  );
}
