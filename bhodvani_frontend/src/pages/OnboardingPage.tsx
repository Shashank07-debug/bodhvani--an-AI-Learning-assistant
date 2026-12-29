import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { BrandLogo } from "@/components/game/BrandLogo";
import { GameButton } from "@/components/game/GameButton";
import { Input } from "@/components/ui/input";
import { useApi } from "@/lib/api-context";
import { isTokenExpired } from "@/lib/auth";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

const TOPIC_SUGGESTIONS = [
  "Photosynthesis",
  "Binary search",
  "How UPI works",
  "HTTP vs HTTPS",
  "Newton's laws",
] as const;

/**
 * Arena 2-step Onboarding (`/onboarding`).
 * Step 1: Pick a language (saves `PATCH /api/profile` when online — zero AI credits).
 * Step 2: Pick a first topic as a local draft. NEVER calls `POST /api/sessions`.
 */
export function OnboardingPage() {
  const navigate = useNavigate();
  const api = useApi();

  const token = useAppStore((s) => s.token);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const draftTopic = useAppStore((s) => s.draftTopic);
  const setDraftTopic = useAppStore((s) => s.setDraftTopic);
  const setOnboardingDone = useAppStore((s) => s.setOnboardingDone);

  const [step, setStep] = useState<1 | 2>(1);
  const [topic, setTopic] = useState(draftTopic);
  const [savingLang, setSavingLang] = useState(false);

  useEffect(() => {
    setTopic(draftTopic);
  }, [draftTopic]);

  if (!token || isTokenExpired(token)) {
    return <Navigate to="/login?returnTo=/onboarding" replace />;
  }

  const handleSelectLanguage = (code: LanguageCode) => {
    setLanguage(code);
  };

  const handleContinueFromLanguage = async () => {
    setSavingLang(true);
    try {
      if (navigator.onLine) {
        await api.updateProfile(language);
      }
    } catch {
      // Keep language saved locally if offline or transient error
    } finally {
      setSavingLang(false);
      setStep(2);
    }
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = topic.trim().slice(0, 200);
    setDraftTopic(cleaned);
    setOnboardingDone(true);
    navigate("/home", { replace: true });
  };

  const handleSkipToHome = () => {
    setOnboardingDone(true);
    navigate("/home", { replace: true });
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[var(--g-bg)] text-[var(--g-ink)]">
      {/* Compact top progress header */}
      <header className="pt-safe shrink-0 border-b border-[var(--g-border)] px-4 py-2 sm:px-8">
        <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-3">
          <BrandLogo compact />
          <div className="flex flex-1 items-center gap-1.5">
            <div className="h-1.5 flex-1 bg-[var(--g-yellow)]" />
            <div
              className={cn(
                "h-1.5 flex-1 transition-colors",
                step === 2 ? "bg-[var(--g-yellow)]" : "bg-[var(--g-surface-muted)]",
              )}
            />
          </div>
          <span className="text-xs font-extrabold text-[var(--g-ink-muted)] tabular-nums">
            {step} / 2
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-between gap-5 px-4 py-5 sm:py-8">
        {step === 1 ? (
          <>
            <div className="flex flex-col gap-4">
              <div className="flex items-stretch gap-3">
                <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-blue)]" />
                <div>
                  <h1 className="arena-display text-[clamp(1.75rem,7vw,2.6rem)] text-[var(--g-ink)]">
                    Pick your language
                  </h1>
                  <p className="mt-1 text-sm font-medium text-[var(--g-ink-muted)]">
                    You can switch anytime before or during a round.
                  </p>
                </div>
              </div>

              <ul
                role="radiogroup"
                aria-label="Languages"
                className="grid grid-cols-2 gap-2 sm:grid-cols-3"
              >
                {LANGUAGES.map((lang) => {
                  const active = lang.code === language;
                  return (
                    <li key={lang.code}>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => handleSelectLanguage(lang.code)}
                        className={cn(
                          "ui-transition flex min-h-14 w-full cursor-pointer flex-col items-start justify-center rounded-[3px] border px-3 py-2 text-left",
                          active
                            ? "border-[var(--g-yellow)] bg-[var(--g-surface-muted)] text-[var(--g-ink)]"
                            : "border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-ink)] hover:border-[var(--g-border-lip)]",
                        )}
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <span className="truncate text-base font-extrabold leading-snug">
                            {lang.nativeName}
                          </span>
                          {active && (
                            <Check
                              className="h-4 w-4 shrink-0 text-[var(--g-yellow-text)]"
                              strokeWidth={3}
                            />
                          )}
                        </div>
                        <span className="text-[11px] font-semibold text-[var(--g-ink-muted)]">
                          {lang.englishName}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="pb-safe flex items-center justify-between gap-3 pt-2">
              <GameButton variant="ghost" onClick={handleSkipToHome}>
                Skip
              </GameButton>
              <GameButton
                variant="blue"
                size="lg"
                onClick={handleContinueFromLanguage}
                disabled={savingLang}
                className="flex-1 sm:flex-none sm:px-8"
              >
                <span>{savingLang ? "Saving…" : "Continue"}</span>
                <ArrowRight className="h-4 w-4" />
              </GameButton>
            </div>
          </>
        ) : (
          <form onSubmit={handleFinish} className="flex flex-1 flex-col justify-between gap-5">
            <div className="flex flex-col gap-4">
              <div className="flex items-stretch gap-3">
                <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-green)]" />
                <div>
                  <h1 className="arena-display text-[clamp(1.75rem,7vw,2.6rem)] text-[var(--g-ink)]">
                    What do you want to learn first?
                  </h1>
                  <p className="mt-1 text-sm font-medium text-[var(--g-ink-muted)]">
                    This is saved as a draft only. Nothing starts until you confirm.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="onboarding-topic"
                  className="arena-label text-xs text-[var(--g-ink-muted)]"
                >
                  First topic
                </label>
                <Input
                  id="onboarding-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  maxLength={200}
                  placeholder="e.g. Photosynthesis, Binary search, GST basics"
                  className="min-h-12"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {TOPIC_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setTopic(s)}
                    className={cn(
                      "ui-transition min-h-11 cursor-pointer rounded-[3px] border px-3 text-xs font-bold",
                      topic.trim() === s
                        ? "border-[var(--g-yellow)] bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]"
                        : "border-[var(--g-border-lip)] bg-[var(--g-surface)] text-[var(--g-ink)] hover:border-[var(--g-ink)]",
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="pb-safe flex items-center justify-between gap-2.5 pt-2">
              <GameButton type="button" variant="neutral" onClick={() => setStep(1)}>
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </GameButton>
              <GameButton
                type="submit"
                variant="green"
                size="lg"
                className="flex-1 sm:flex-none sm:px-7"
              >
                <span>{topic.trim() ? "Save draft & go home" : "Go home"}</span>
                <ArrowRight className="h-4 w-4" />
              </GameButton>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
