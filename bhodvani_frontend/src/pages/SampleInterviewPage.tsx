import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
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
import { RoundStartOverlay } from "@/components/arena/RoundStartOverlay";
import { VoiceWaveformCanvas } from "@/components/arena/VoiceWaveformCanvas";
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

const MAX_RECORD_SECONDS = 30;

/**
 * Practice interview screen (sample data).
 * - Focus layout: hides bottom nav & desktop rail.
 * - Plays the flat arena Round start wipe once on entry (skippable).
 * - Uses the live full-width reactive waveform canvas when user taps mic.
 * - Never requests mic permission on mount or Home.
 * - No XP, scores, verdicts, or concept states until finish.
 */
export function SampleInterviewPage() {
  const navigate = useNavigate();
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);

  const { copy } = getSampleInterviewCopy(language);
  const langOption = getLanguageOption(language);

  const [showIntro, setShowIntro] = useState(true);
  const [langOpen, setLangOpen] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [micState, setMicState] = useState<PracticeMicState>("idle");
  const [micError, setMicError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [answerCount, setAnswerCount] = useState(0);
  const [learnerReply, setLearnerReply] = useState<string | null>(null);
  const [hintReply, setHintReply] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const procTimer = useRef<number | null>(null);

  useEffect(() => {
    setLearnerReply(null);
    setHintReply(null);
    setAnswerCount(0);
    setDraft("");
    setMicState("idle");
    setMicError(null);
    setSeconds(0);
  }, [language]);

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
    setMicError(null);
    if (micState === "idle") {
      setSeconds(0);
      setMicState("listening");
    } else if (micState === "listening") {
      setMicState("processing");
    }
  };

  const handleMicError = useCallback(() => {
    setMicState("idle");
    setSeconds(0);
    setMicError(copy.micErrorLabel);
  }, [copy.micErrorLabel]);

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    setLearnerReply(cleaned);
    setAnswerCount((c) => c + 1);
    setDraft("");
    setTypeOpen(false);
    setMicError(null);
  };

  const canFinish = answerCount > 0;
  const turnProgressPct = Math.min(100, ((1 + answerCount) / 6) * 100);

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[var(--g-bg)] text-[var(--g-ink)]">
      {showIntro && (
        <RoundStartOverlay
          topic={copy.topic}
          roundLabel={copy.turnLabel}
          skipLabel="Skip"
          onComplete={() => setShowIntro(false)}
        />
      )}

      {/* Top focus bar — Exit, progress, language, theme, Finish */}
      <header className="pt-safe shrink-0 border-b border-[var(--g-border)] bg-[var(--g-bg)]">
        <div className="mx-auto flex min-h-13 w-full max-w-2xl items-center gap-2 px-3 py-1 sm:px-5">
          <GameButton
            variant="ghost"
            size="icon"
            onClick={() => navigate("/home")}
            aria-label={copy.exitLabel}
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.5} />
          </GameButton>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--g-ink-muted)] tabular-nums">
              <span className="truncate">{copy.topic}</span>
              <span className="shrink-0 whitespace-nowrap">{copy.turnLabel}</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden bg-[var(--g-surface-muted)]">
              <div
                className="h-full origin-left bg-[var(--g-blue)] transition-transform duration-300"
                style={{ transform: `scaleX(${turnProgressPct / 100})` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLangOpen(true)}
            className="ui-transition inline-flex min-h-11 max-w-20 shrink-0 cursor-pointer items-center gap-0.5 rounded-[3px] px-2 text-xs font-bold text-[var(--g-ink)] hover:bg-[var(--g-surface-muted)] sm:max-w-none sm:text-sm"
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

      {/* Scrollable question & transcript area */}
      <main ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-3.5 px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-5">
          {/* Plain concepts strip — zero verdicts, only active concept underlined */}
          <ul
            aria-label="Concepts"
            className="flex flex-wrap items-baseline gap-x-4 gap-y-2 text-xs font-bold text-[var(--g-ink-muted)] sm:text-sm"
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

          {/* Sharp flat prompt block */}
          <div
            aria-live="polite"
            className="border-l-4 border-[var(--g-blue)] bg-[var(--g-surface)] p-3.5 sm:p-5"
          >
            <p className="text-xs font-extrabold text-[var(--g-blue-text)]">
              {copy.tutorLabel}
            </p>
            <p className="mt-1.5 text-base font-bold leading-relaxed text-[var(--g-ink)] sm:text-xl">
              {copy.question}
            </p>
          </div>

          {learnerReply && (
            <div className="ml-6 border-l-4 border-[var(--g-yellow)] bg-[var(--g-surface-muted)] px-3.5 py-2.5 sm:px-4 sm:py-3">
              <p className="text-xs font-extrabold text-[var(--g-yellow-text)]">
                {copy.learnerLabel}
              </p>
              <p className="mt-1 text-sm font-semibold leading-relaxed text-[var(--g-ink)] sm:text-base">
                {learnerReply}
              </p>
            </div>
          )}

          {hintReply && (
            <div className="mr-4 border-l-4 border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-3.5 py-2.5 sm:px-4 sm:py-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--g-yellow-text)]">
                <Lightbulb className="h-3.5 w-3.5 shrink-0" strokeWidth={2.6} />
                <span>{copy.hintLabel}</span>
              </p>
              <p className="mt-1 text-sm font-semibold leading-relaxed text-[var(--g-ink)]">
                {hintReply}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 items-stretch gap-2">
            <GameButton
              variant="neutral"
              onClick={() => setHintReply(copy.hintText)}
              className="h-full whitespace-normal text-center"
            >
              {copy.hintLabel}
            </GameButton>
            <GameButton
              variant="neutral"
              onClick={() => setHintReply(copy.dontKnowText)}
              className="h-full whitespace-normal text-center"
            >
              {copy.dontKnowLabel}
            </GameButton>
          </div>
        </div>
      </main>

      {/* Full-width reactive waveform strip flush above thumb controls */}
      <VoiceWaveformCanvas
        active={micState === "listening"}
        processing={micState === "processing"}
        heightClassName="h-20 sm:h-28"
        onMicError={handleMicError}
        className="shrink-0"
      />

      {/* Thumb-reach footer controls */}
      <footer className="pb-safe shrink-0 bg-[var(--g-bg)]">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-2 px-4 pt-2.5 sm:px-6 sm:pt-3">
          {micError && (
            <div
              role="alert"
              className="flex items-center gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3 py-2 text-xs font-bold text-[var(--g-coral-text)]"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{micError}</span>
            </div>
          )}

          {typeOpen ? (
            <form onSubmit={handleSendText} className="flex items-center gap-2">
              <Input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={copy.placeholder}
                maxLength={2000}
                aria-label={copy.placeholder}
                className="min-h-11 flex-1"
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
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setTypeOpen(true)}
                className="ui-transition inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-[3px] px-2 text-xs font-bold text-[var(--g-blue-text)] hover:bg-[var(--g-surface-muted)] sm:text-sm"
              >
                <Keyboard className="h-4 w-4 shrink-0" />
                <span>{copy.typeInsteadLabel}</span>
              </button>

              <GameButton
                variant={micState === "listening" ? "coral" : "blue"}
                size="lg"
                onClick={handleMicToggle}
                disabled={micState === "processing"}
                aria-label={micState === "listening" ? "Stop recording" : copy.tapToSpeakLabel}
                aria-pressed={micState === "listening"}
                className="min-w-36"
              >
                {micState === "listening" ? (
                  <Square className="h-4 w-4 fill-current" />
                ) : (
                  <Mic className="h-4.5 w-4.5" strokeWidth={2.3} />
                )}
                <span className="tabular-nums">
                  {micState === "listening"
                    ? `0:${String(seconds).padStart(2, "0")} / 0:30`
                    : micState === "processing"
                      ? copy.transcribingLabel
                      : copy.tapToSpeakLabel}
                </span>
              </GameButton>

              <span className="hidden text-right text-xs font-semibold text-[var(--g-ink-muted)] sm:inline">
                {copy.sampleNotice}
              </span>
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="arena-display">{copy.finishLabel}?</DialogTitle>
            <DialogDescription>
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
