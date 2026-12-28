import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import {
  ArrowLeft,
  ChevronDown,
  Keyboard,
  Lightbulb,
  Mic,
  Moon,
  Send,
  Square,
  Sun,
  X,
} from "lucide-react";
import { BodhvaniMascot } from "@/components/game/BodhvaniMascot";
import { GameButton } from "@/components/game/GameButton";
import { LanguagePickerSheet } from "@/components/LanguagePickerSheet";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getSampleInterviewCopy } from "@/data/sample-interview";
import { getLanguageOption } from "@/lib/languages";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

type PracticeMicState = "idle" | "listening" | "processing";

const WAVE_PEAKS = [0.4, 0.78, 0.96, 0.54, 0.88, 0.62, 1, 0.72, 0.46, 0.84, 0.6, 0.9];
const MAX_RECORD_SECONDS = 30;

/**
 * Practice interview screen (sample data, zero API calls).
 * - Focus layout: hides bottom nav and desktop sidebar.
 * - No XP, scores, verdicts, or concept states during the round.
 * - Tap to start, tap to stop mic (never requests mic on Home/landing).
 */
export function SampleInterviewPage() {
  const navigate = useNavigate();
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);

  const { copy } = getSampleInterviewCopy(language);
  const langOption = getLanguageOption(language);

  const [langOpen, setLangOpen] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [micState, setMicState] = useState<PracticeMicState>("idle");
  const [seconds, setSeconds] = useState(0);
  const [answerCount, setAnswerCount] = useState(0);
  const [learnerReply, setLearnerReply] = useState<string | null>(null);
  const [hintReply, setHintReply] = useState<string | null>(null);

  const waveRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const procTimer = useRef<number | null>(null);

  useEffect(() => {
    setLearnerReply(null);
    setHintReply(null);
    setAnswerCount(0);
    setDraft("");
    setMicState("idle");
    setSeconds(0);
  }, [language]);

  useEffect(() => {
    const el = waveRef.current;
    if (!el || micState !== "listening") return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".practice-wave-bar").forEach((bar, i) => {
          const peak = WAVE_PEAKS[i % WAVE_PEAKS.length] ?? 0.7;
          gsap.fromTo(
            bar,
            { scaleY: 0.25 },
            {
              scaleY: peak,
              duration: 0.34 + (i % 4) * 0.06,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
              delay: i * 0.04,
            },
          );
        });
      });
    }, el);
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [micState]);

  useEffect(() => {
    if (micState !== "listening") return;
    const id = window.setInterval(() => {
      setSeconds((s) => {
        if (s + 1 >= MAX_RECORD_SECONDS) {
          setMicState("processing");
          return MAX_RECORD_SECONDS;
        }
        return s + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [micState]);

  useEffect(() => {
    if (micState !== "processing") return;
    procTimer.current = window.setTimeout(() => {
      setLearnerReply(copy.simulatedTranscript);
      setAnswerCount((c) => c + 1);
      setMicState("idle");
      setSeconds(0);
    }, 650);
    return () => {
      if (procTimer.current !== null) window.clearTimeout(procTimer.current);
    };
  }, [micState, copy.simulatedTranscript]);

  useEffect(() => {
    if (typeOpen) inputRef.current?.focus();
  }, [typeOpen]);

  useEffect(() => {
    if (scrollRef.current && (learnerReply || hintReply)) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [learnerReply, hintReply]);

  const handleMicToggle = () => {
    if (micState === "idle") {
      setSeconds(0);
      setMicState("listening");
    } else if (micState === "listening") {
      setMicState("processing");
    }
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    setLearnerReply(cleaned);
    setAnswerCount((c) => c + 1);
    setDraft("");
    setTypeOpen(false);
  };

  const canFinish = answerCount > 0;
  const turnProgressPct = Math.min(100, ((1 + answerCount) / 6) * 100);

  return (
    <div className="flex h-dvh w-full flex-col bg-[var(--g-bg)] text-[var(--g-ink)]">
      <header className="pt-safe shrink-0 border-b-2 border-[var(--g-border)] bg-[var(--g-bg)]">
        <div className="mx-auto flex min-h-14 w-full max-w-2xl items-center gap-2 px-3 sm:px-5">
          <GameButton
            variant="ghost"
            size="icon"
            onClick={() => navigate("/home")}
            aria-label={copy.exitLabel}
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.5} />
          </GameButton>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-[var(--g-ink-muted)] tabular-nums">
              <span className="truncate">{copy.topic}</span>
              <span>{copy.turnLabel}</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full border border-[var(--g-border)] bg-[var(--g-surface-muted)]">
              <div
                className="h-full rounded-full bg-[var(--g-blue)] transition-transform duration-300"
                style={{ width: `${turnProgressPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLangOpen(true)}
            className="ui-transition inline-flex min-h-11 max-w-20 cursor-pointer items-center gap-0.5 rounded-xl px-2 text-xs font-bold text-[var(--g-ink)] hover:bg-[var(--g-surface-muted)] sm:max-w-none sm:text-sm"
            aria-label={`Change language, current ${langOption.englishName}`}
          >
            <span className="truncate">{langOption.nativeName}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--g-ink-muted)]" />
          </button>

          <GameButton
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          >
            {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </GameButton>

          <GameButton
            variant={canFinish ? "green" : "neutral"}
            size="sm"
            disabled={!canFinish}
            onClick={() => setFinishOpen(true)}
          >
            {copy.finishLabel}
          </GameButton>
        </div>
      </header>

      <main ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 py-5 sm:px-6">
          <ul
            aria-label="Concepts"
            className="flex flex-wrap items-baseline gap-x-4 gap-y-2 text-sm font-semibold text-[var(--g-ink-muted)]"
          >
            {copy.concepts.map((concept) => (
              <li
                key={concept}
                className={cn(concept === copy.activeConcept && "concept-active")}
              >
                {concept}
              </li>
            ))}
          </ul>

          <div className="flex flex-col items-center gap-2 pt-1">
            <BodhvaniMascot
              state={
                micState === "listening"
                  ? "listening"
                  : micState === "processing"
                    ? "thinking"
                    : "idle"
              }
              size={124}
            />

            <div
              aria-live="polite"
              className="chunky-press-surface w-full rounded-2xl border-[var(--g-border)] border-b-[var(--g-border-lip)] bg-[var(--g-surface)] p-4"
            >
              <p className="text-base font-bold leading-relaxed text-[var(--g-ink)] sm:text-lg">
                {copy.question}
              </p>
            </div>
          </div>

          {learnerReply && (
            <div className="ml-6 rounded-2xl border-2 border-[var(--g-blue)] bg-[var(--g-blue-soft)] px-4 py-3">
              <p className="text-xs font-extrabold text-[var(--g-blue-text)]">
                {copy.learnerLabel}
              </p>
              <p className="mt-1 text-sm font-semibold leading-relaxed text-[var(--g-ink)]">
                {learnerReply}
              </p>
            </div>
          )}

          {hintReply && (
            <div className="mr-4 rounded-2xl border-2 border-l-[6px] border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-4 py-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--g-yellow-text)]">
                <Lightbulb className="h-3.5 w-3.5 shrink-0" strokeWidth={2.6} />
                <span>{copy.hintLabel}</span>
              </p>
              <p className="mt-1 text-sm font-semibold leading-relaxed text-[var(--g-ink)]">
                {hintReply}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 items-stretch gap-2.5">
            <GameButton
              variant="neutral"
              onClick={() => setHintReply(copy.hintText)}
              className="h-full"
            >
              {copy.hintLabel}
            </GameButton>
            <GameButton
              variant="neutral"
              onClick={() => setHintReply(copy.dontKnowText)}
              className="h-full text-center"
            >
              {copy.dontKnowLabel}
            </GameButton>
          </div>
        </div>
      </main>

      <footer className="pb-safe shrink-0 border-t-2 border-[var(--g-border)] bg-[var(--g-bg)]">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-2.5 px-4 pt-3 sm:px-6">
          {typeOpen ? (
            <form onSubmit={handleSendText} className="flex items-center gap-2">
              <Input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={copy.placeholder}
                maxLength={2000}
                aria-label={copy.placeholder}
                className="min-h-12 flex-1 rounded-2xl border-2 border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-ink)]"
              />
              <GameButton
                type="submit"
                variant="blue"
                size="icon"
                disabled={!draft.trim()}
                aria-label={copy.sendLabel}
              >
                <Send className="h-4.5 w-4.5" />
              </GameButton>
              <GameButton
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setTypeOpen(false)}
                aria-label={copy.hideKeyboardLabel}
              >
                <X className="h-5 w-5" />
              </GameButton>
            </form>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-6 w-full max-w-xs items-center justify-center">
                {micState === "listening" ? (
                  <div
                    ref={waveRef}
                    className="flex h-6 w-full items-end justify-center gap-1.5"
                    aria-hidden="true"
                  >
                    {WAVE_PEAKS.map((_, idx) => (
                      <span
                        key={idx}
                        className="practice-wave-bar h-full w-2 origin-bottom rounded-full bg-[var(--g-blue)]"
                      />
                    ))}
                  </div>
                ) : (
                  <p
                    role="status"
                    aria-live="polite"
                    className="text-xs font-bold text-[var(--g-ink-muted)] tabular-nums"
                  >
                    {micState === "processing" ? copy.transcribingLabel : copy.tapToSpeakLabel}
                  </p>
                )}
              </div>

              <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTypeOpen(true)}
                  className="inline-flex min-h-11 max-w-full cursor-pointer items-center gap-1.5 justify-self-start rounded-xl px-2 text-left text-xs font-bold leading-tight text-[var(--g-blue-text)] hover:bg-[var(--g-blue-soft)] sm:text-sm"
                >
                  <Keyboard className="h-4.5 w-4.5 shrink-0" />
                  <span>{copy.typeInsteadLabel}</span>
                </button>

                <GameButton
                  variant={micState === "listening" ? "coral" : "blue"}
                  size="round-lg"
                  onClick={handleMicToggle}
                  disabled={micState === "processing"}
                  aria-label={micState === "listening" ? "Stop recording" : copy.tapToSpeakLabel}
                  aria-pressed={micState === "listening"}
                >
                  {micState === "listening" ? (
                    <Square className="h-7 w-7 fill-current" />
                  ) : (
                    <Mic className="h-8 w-8" strokeWidth={2.4} />
                  )}
                </GameButton>

                <span className="justify-self-end text-right text-xs font-bold text-[var(--g-ink-muted)] tabular-nums">
                  {micState === "listening"
                    ? `0:${String(seconds).padStart(2, "0")} / 0:30`
                    : copy.sampleNotice}
                </span>
              </div>
            </div>
          )}
        </div>
      </footer>

      <LanguagePickerSheet
        open={langOpen}
        onOpenChange={setLangOpen}
        value={language}
        onSelect={setLanguage}
      />

      <Dialog open={finishOpen} onOpenChange={setFinishOpen}>
        <DialogContent className="border-2 border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-ink)]">
          <DialogHeader>
            <DialogTitle>{copy.finishLabel}?</DialogTitle>
            <DialogDescription className="text-[var(--g-ink-muted)]">
              Finish this practice round and return to your home path.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <GameButton variant="neutral">Keep going</GameButton>
            </DialogClose>
            <DialogClose asChild>
              <GameButton variant="green" onClick={() => navigate("/home")}>
                {copy.finishLabel}
              </GameButton>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
