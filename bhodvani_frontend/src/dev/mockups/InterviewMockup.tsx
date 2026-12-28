import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowLeft, Keyboard, Lightbulb, Mic, Send, Square, X } from "lucide-react";
import { BodhvaniMascot } from "@/components/game/BodhvaniMascot";
import { GameButton } from "@/components/game/GameButton";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { GameMockupCopy } from "./mockup-data";

type InterviewMicState = "idle" | "listening" | "processing";

const WAVE_PEAKS = [0.4, 0.78, 0.96, 0.54, 0.88, 0.62, 1, 0.72, 0.46, 0.84, 0.6, 0.9];

export interface InterviewMockupProps {
  copy: GameMockupCopy;
  onExit: () => void;
  onFinish: () => void;
}

/**
 * Phase 1 Interview Mockup (updated with Phase 2 fixes):
 * - Larger mascot (124px).
 * - Solid lower border-bottom underline on active concept (Odia-safe).
 * - Learner answer labeled "You" (translated, blue style) and Hint labeled
 *   "Hint" (translated, yellow notebook tip style) — visually distinct!
 * - Zero XP, scores, verdicts, or concept states during the round.
 * - Bottom navigation hidden. Finish disabled until first answer turn.
 */
export function InterviewMockup({ copy, onExit, onFinish }: InterviewMockupProps) {
  const [micState, setMicState] = useState<InterviewMicState>("idle");
  const [seconds, setSeconds] = useState(0);
  const [typeOpen, setTypeOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [answerCount, setAnswerCount] = useState(0);
  const [lastLearnerText, setLastLearnerText] = useState<string | null>(null);
  const [hintText, setHintText] = useState<string | null>(null);
  const [finishOpen, setFinishOpen] = useState(false);

  const waveRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const procTimer = useRef<number | null>(null);

  useEffect(() => {
    const el = waveRef.current;
    if (!el || micState !== "listening") return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".boss-wave-bar").forEach((bar, i) => {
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
        if (s + 1 >= 30) {
          setMicState("processing");
          return 30;
        }
        return s + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [micState]);

  useEffect(() => {
    if (micState !== "processing") return;
    procTimer.current = window.setTimeout(() => {
      setLastLearnerText(copy.simulatedAnswer);
      setAnswerCount((c) => c + 1);
      setMicState("idle");
      setSeconds(0);
    }, 650);
    return () => {
      if (procTimer.current !== null) window.clearTimeout(procTimer.current);
    };
  }, [micState, copy.simulatedAnswer]);

  useEffect(() => {
    if (typeOpen) inputRef.current?.focus();
  }, [typeOpen]);

  useEffect(() => {
    if (scrollRef.current && (lastLearnerText || hintText)) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lastLearnerText, hintText]);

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
    setLastLearnerText(cleaned);
    setAnswerCount((c) => c + 1);
    setDraft("");
    setTypeOpen(false);
  };

  const canFinish = answerCount > 0;
  const turnProgressPct = Math.min(100, ((1 + answerCount) / 6) * 100);

  return (
    <div
      data-game-mock="true"
      className="flex h-dvh w-full flex-col bg-[var(--g-bg)] text-[var(--g-ink)]"
    >
      {/* Focus top bar */}
      <header className="pt-safe shrink-0 border-b-2 border-[var(--g-border)] bg-[var(--g-bg)]">
        <div className="mx-auto flex min-h-14 w-full max-w-md items-center gap-2.5 px-3">
          <GameButton
            variant="ghost"
            size="icon"
            onClick={onExit}
            aria-label={copy.exitLabel}
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.5} />
          </GameButton>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-[var(--g-ink-muted)] tabular-nums">
              <span className="truncate">{copy.nextTopicTitle}</span>
              <span>{copy.turnText}</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full border border-[var(--g-border)] bg-[var(--g-surface-muted)]">
              <div
                className="h-full rounded-full bg-[var(--g-blue)] transition-transform duration-300"
                style={{ width: `${turnProgressPct}%` }}
              />
            </div>
          </div>

          <GameButton
            variant={canFinish ? "green" : "neutral"}
            disabled={!canFinish}
            onClick={() => setFinishOpen(true)}
            className="min-h-11 shrink-0 px-3.5 py-1.5 text-sm"
            title={!canFinish ? copy.finishHint : copy.finishLabel}
          >
            {copy.finishLabel}
          </GameButton>
        </div>
      </header>

      {/* Main scrollable round content */}
      <main
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-4">
          {/* Plain concept names — solid lower border-bottom underline clears Odia matras */}
          <ul
            aria-label="Concepts"
            className="flex flex-wrap items-baseline gap-x-4 gap-y-2 text-sm font-semibold text-[var(--g-ink-muted)]"
          >
            {copy.interviewConcepts.map((name) => {
              const active = name === copy.activeConcept;
              return (
                <li
                  key={name}
                  className={cn(active && "concept-active")}
                >
                  {name}
                </li>
              );
            })}
          </ul>

          {/* Larger mascot + speech bubble */}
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
              <p className="text-base font-bold leading-relaxed text-[var(--g-ink)]">
                {copy.question}
              </p>
            </div>
          </div>

          {/* Learner's answer — distinct blue-bordered reply labeled "You" in selected language */}
          {lastLearnerText && (
            <div className="ml-6 rounded-2xl border-2 border-[var(--g-blue)] bg-[var(--g-blue-soft)] px-4 py-3">
              <p className="text-xs font-extrabold text-[var(--g-blue-text)]">
                {copy.youLabel}
              </p>
              <p className="mt-1 text-sm font-semibold leading-relaxed text-[var(--g-ink)]">
                {lastLearnerText}
              </p>
            </div>
          )}

          {/* Hint / helper reply — distinct warm yellow note with icon labeled "Hint" in selected language */}
          {hintText && (
            <div className="mr-4 rounded-2xl border-2 border-l-[6px] border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-4 py-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--g-yellow-text)]">
                <Lightbulb className="h-3.5 w-3.5 shrink-0" strokeWidth={2.6} />
                <span>{copy.hintLabel}</span>
              </p>
              <p className="mt-1 text-sm font-semibold leading-relaxed text-[var(--g-ink)]">
                {hintText}
              </p>
            </div>
          )}

          {/* Equal-height visible Hint & Not sure yet buttons */}
          <div className="grid grid-cols-2 items-stretch gap-2.5">
            <GameButton
              variant="neutral"
              onClick={() => setHintText(copy.hintReply)}
              className="h-full"
            >
              {copy.hintBtn}
            </GameButton>
            <GameButton
              variant="neutral"
              onClick={() => setHintText(copy.dontKnowReply)}
              className="h-full text-center"
            >
              {copy.dontKnowBtn}
            </GameButton>
          </div>
        </div>
      </main>

      {/* Bottom mic dock (NO bottom nav) */}
      <footer className="pb-safe shrink-0 border-t-2 border-[var(--g-border)] bg-[var(--g-bg)]">
        <div className="mx-auto flex w-full max-w-md flex-col gap-2.5 px-4 pt-3">
          {typeOpen ? (
            <form onSubmit={handleSendText} className="flex items-center gap-2">
              <Input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={copy.typePlaceholder}
                maxLength={2000}
                aria-label={copy.typePlaceholder}
                className="min-h-12 flex-1 rounded-2xl border-2 border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-ink)] placeholder:text-[var(--g-ink-muted)]"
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
                aria-label={copy.closeTextBtn}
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
                        className="boss-wave-bar h-full w-2 origin-bottom rounded-full bg-[var(--g-blue)]"
                      />
                    ))}
                  </div>
                ) : (
                  <p
                    role="status"
                    aria-live="polite"
                    className="text-xs font-bold text-[var(--g-ink-muted)] tabular-nums"
                  >
                    {micState === "processing"
                      ? copy.micProcessing
                      : canFinish
                        ? copy.micIdle
                        : copy.finishHint}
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
                  <span>{copy.typeInsteadBtn}</span>
                </button>

                <GameButton
                  variant={micState === "listening" ? "coral" : "blue"}
                  size="round-lg"
                  onClick={handleMicToggle}
                  disabled={micState === "processing"}
                  aria-label={micState === "listening" ? copy.stopRecordingLabel : copy.micIdle}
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
                    : copy.sampleBanner}
                </span>
              </div>
            </div>
          )}
        </div>
      </footer>

      <Dialog open={finishOpen} onOpenChange={setFinishOpen}>
        <DialogContent className="border-2 border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-ink)]">
          <DialogHeader>
            <DialogTitle>{copy.finishDialogTitle}</DialogTitle>
            <DialogDescription className="text-[var(--g-ink-muted)]">
              {copy.finishDialogBody}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <GameButton variant="neutral">{copy.keepGoingLabel}</GameButton>
            </DialogClose>
            <DialogClose asChild>
              <GameButton variant="green" onClick={onFinish}>
                {copy.finishLabel}
              </GameButton>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
