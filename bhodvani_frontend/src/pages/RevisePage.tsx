import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Loader2,
  LogIn,
  Mic,
  RotateCcw,
  RotateCw,
  Send,
  Square,
  Volume2,
  WifiOff,
} from "lucide-react";
import { VoiceWaveformCanvas } from "@/components/arena/VoiceWaveformCanvas";
import { GameButton } from "@/components/game/GameButton";
import { Input } from "@/components/ui/input";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import { createAudioUrlCache, getFriendlyErrorMessage } from "@/lib/api-client";
import { useApi } from "@/lib/api-context";
import { isTokenExpired } from "@/lib/auth";
import { getLanguageOption } from "@/lib/languages";
import { formatIstDate, groupDueReviewsByDay, type ReviewDayBucket } from "@/lib/progress";
import type { DueReview, ReviewResult } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

function useOnline(): boolean {
  const [online, setOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  useEffect(() => {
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

const DAY_BUCKETS: readonly ReviewDayBucket[] = [1, 3, 7];

/**
 * Spaced Revision Quests (`/revise` — Days 1, 3, and 7).
 * - Groups real `GET /api/reviews/due` items by server `stage` (0→1, 1→3, 2→7).
 * - Never invents future review dates or upcoming items (logged in BACKEND_REQUESTS.md #6).
 * - Fetches a quiz question ONLY when learner taps Start review (`POST /api/reviews/question`).
 * - Supports voice (reusing review's `sessionId`) or text answer before grading (`POST /api/reviews`).
 */
export function RevisePage() {
  const api = useApi();
  const queryClient = useQueryClient();
  const online = useOnline();
  const token = useAppStore((s) => s.token);
  const isAuthenticated = Boolean(token) && !isTokenExpired(token);

  const [selectedDay, setSelectedDay] = useState<ReviewDayBucket | "all">("all");
  const [activeReview, setActiveReview] = useState<DueReview | null>(null);
  const [question, setQuestion] = useState<string | null>(null);
  const [answerDraft, setAnswerDraft] = useState("");
  const [loadingQ, setLoadingQ] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [grading, setGrading] = useState(false);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const audioCacheRef = useRef(createAudioUrlCache());
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current.src = "";
        audioElRef.current = null;
      }
      cache.clear();
    };
  }, []);

  const dueQuery = useQuery({
    queryKey: ["reviews-due"],
    queryFn: ({ signal }) => api.listDueReviews(signal),
    enabled: isAuthenticated && online,
  });

  const dueReviews = dueQuery.data ?? [];
  const grouped = useMemo(() => groupDueReviewsByDay(dueReviews), [dueReviews]);

  const stopAudio = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    setAudioPlaying(false);
  };

  const recorder = useVoiceRecorder({
    maxSeconds: 30,
    onRecorded: async (clip) => {
      if (!activeReview) return;
      if (!navigator.onLine) {
        setErrorMsg("You are offline. Type your answer instead.");
        return;
      }
      setTranscribing(true);
      setErrorMsg(null);
      try {
        const res = await api.transcribeAudio(
          activeReview.sessionId,
          clip.blob,
          clip.filename,
        );
        const text = res.transcript.trim();
        setAnswerDraft((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
      } catch (err) {
        setErrorMsg(getFriendlyErrorMessage(err));
      } finally {
        setTranscribing(false);
      }
    },
    onError: (kind) => {
      setErrorMsg(
        kind === "denied"
          ? "Microphone access denied. Type your answer instead."
          : "Recording failed. Type your answer instead.",
      );
    },
  });

  const startReview = async (review: DueReview) => {
    if (!navigator.onLine) {
      setErrorMsg("You are offline. Reconnect to start a review.");
      return;
    }
    stopAudio();
    setActiveReview(review);
    setQuestion(null);
    setAnswerDraft("");
    setResult(null);
    setErrorMsg(null);
    setLoadingQ(true);

    try {
      const res = await api.getReviewQuestion({
        sessionId: review.sessionId,
        concept: review.concept,
      });
      setQuestion(res.question);
    } catch (err) {
      setErrorMsg(getFriendlyErrorMessage(err));
    } finally {
      setLoadingQ(false);
    }
  };

  const handlePlayQuestion = async () => {
    if (!activeReview || !question) return;
    if (audioPlaying) {
      stopAudio();
      return;
    }
    const key = `${activeReview.sessionId}:${activeReview.concept}`;
    let url = audioCacheRef.current.get(key);
    if (!url) {
      setAudioLoading(true);
      try {
        const blob = await api.speak(activeReview.sessionId, {
          text: question.slice(0, 2500),
          style: "TEACHER",
        });
        url = audioCacheRef.current.set(key, blob);
      } catch (err) {
        setErrorMsg(getFriendlyErrorMessage(err));
        setAudioLoading(false);
        return;
      } finally {
        setAudioLoading(false);
      }
    }
    try {
      const el = audioElRef.current ?? new Audio();
      audioElRef.current = el;
      el.src = url;
      el.onended = () => setAudioPlaying(false);
      await el.play();
      setAudioPlaying(true);
    } catch {
      setAudioPlaying(false);
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReview || !question || !answerDraft.trim() || grading) return;
    if (!navigator.onLine) {
      setErrorMsg("You are offline. Your answer is kept — retry when connected.");
      return;
    }
    setGrading(true);
    setErrorMsg(null);
    stopAudio();

    try {
      const res = await api.submitReview({
        sessionId: activeReview.sessionId,
        concept: activeReview.concept,
        question,
        answer: answerDraft.trim(),
      });
      setResult(res);
      void queryClient.invalidateQueries({ queryKey: ["reviews-due"] });
      void queryClient.invalidateQueries({ queryKey: ["progress"] });
    } catch (err) {
      setErrorMsg(getFriendlyErrorMessage(err));
    } finally {
      setGrading(false);
    }
  };

  const closeQuiz = () => {
    recorder.cancel();
    stopAudio();
    setActiveReview(null);
    setQuestion(null);
    setAnswerDraft("");
    setResult(null);
    setErrorMsg(null);
  };

  // --- SIGNED OUT ---
  if (!isAuthenticated) {
    return (
      <section className="flex flex-1 flex-col justify-between gap-5 sm:justify-start sm:gap-8">
        <div className="flex items-stretch gap-3.5 border-b border-[var(--g-border)] pb-4 sm:gap-5 sm:pb-6">
          <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-coral)] sm:w-2.5" />
          <div className="min-w-0 flex-1">
            <h1 className="arena-display text-[clamp(1.85rem,8vw,3.2rem)] text-[var(--g-ink)]">
              Revision
            </h1>
            <p className="mt-1.5 max-w-xl text-sm font-medium leading-relaxed text-[var(--g-ink-muted)] sm:text-base">
              Sign in to review concepts on Day 1, Day 3, and Day 7 schedules.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2.5 sm:max-w-md sm:flex-row">
          <Link to="/login?returnTo=/revise" className="w-full sm:w-auto">
            <GameButton variant="blue" size="lg" fullWidth>
              <LogIn className="h-4 w-4" />
              <span>Log in</span>
            </GameButton>
          </Link>
          <Link to="/signup?returnTo=/revise" className="w-full sm:w-auto">
            <GameButton variant="neutral" size="lg" fullWidth>
              <span>Sign up</span>
            </GameButton>
          </Link>
        </div>
      </section>
    );
  }

  // --- ACTIVE QUIZ VIEW ---
  if (activeReview) {
    return (
      <section className="flex flex-1 flex-col gap-4">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--g-border)] pb-3">
          <div className="min-w-0">
            <span className="inline-block bg-[var(--g-coral)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--g-on-bright-fill)]">
              Day {activeReview.stage <= 0 ? 1 : activeReview.stage === 1 ? 3 : 7}
            </span>
            <h1 className="arena-display mt-1 truncate text-xl text-[var(--g-ink)] sm:text-2xl">
              {activeReview.concept}
            </h1>
            <p className="truncate text-xs font-semibold text-[var(--g-ink-muted)]">
              {activeReview.topic} · {getLanguageOption(activeReview.language).nativeName}
            </p>
          </div>
          <GameButton variant="ghost" size="sm" onClick={closeQuiz}>
            Back
          </GameButton>
        </div>

        {loadingQ && (
          <div className="flex items-center gap-2 py-8 text-sm font-bold text-[var(--g-ink-muted)]">
            <Loader2 className="h-5 w-5 animate-spin text-[var(--g-blue-text)]" />
            <span>Preparing question…</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3.5 py-2.5 text-xs font-bold text-[var(--g-coral-text)] sm:text-sm"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {question && !result && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2.5 border-l-4 border-[var(--g-blue)] bg-[var(--g-surface)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[var(--g-blue-text)]">
                  Recall prompt
                </span>
                <button
                  type="button"
                  disabled={audioLoading}
                  onClick={handlePlayQuestion}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[3px] border border-[var(--g-border-lip)] bg-[var(--g-bg)] px-2.5 text-xs font-bold text-[var(--g-ink)]"
                >
                  {audioLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : audioPlaying ? (
                    <Square className="h-3 w-3 fill-current" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  <span>{audioPlaying ? "Stop" : "Listen"}</span>
                </button>
              </div>
              <p className="text-base font-bold leading-relaxed text-[var(--g-ink)] sm:text-lg">
                {question}
              </p>
            </div>

            <VoiceWaveformCanvas
              active={recorder.isRecording}
              processing={transcribing}
              externalStream={recorder.stream}
              heightClassName="h-18"
            />

            <form onSubmit={handleSubmitAnswer} className="flex flex-col gap-3">
              <Input
                value={answerDraft}
                onChange={(e) => setAnswerDraft(e.target.value)}
                maxLength={2000}
                placeholder="Speak or type your answer"
                aria-label="Your review answer"
                disabled={grading}
                className="min-h-12"
              />
              <div className="flex flex-wrap gap-2">
                <GameButton
                  type="button"
                  variant={recorder.isRecording ? "coral" : "neutral"}
                  disabled={transcribing || grading}
                  onClick={() => {
                    if (recorder.isRecording) recorder.stop();
                    else void recorder.start();
                  }}
                >
                  {transcribing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : recorder.isRecording ? (
                    <Square className="h-4 w-4 fill-current" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                  <span className="tabular-nums">
                    {transcribing
                      ? "Transcribing…"
                      : recorder.isRecording
                        ? `Stop · ${recorder.remainingSeconds}s`
                        : "Speak"}
                  </span>
                </GameButton>
                <GameButton
                  type="submit"
                  variant="blue"
                  disabled={grading || transcribing || !answerDraft.trim()}
                  className="flex-1 sm:flex-none"
                >
                  {grading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>{grading ? "Checking…" : "Check answer"}</span>
                </GameButton>
              </div>
            </form>
          </div>
        )}

        {result && (
          <div
            className={cn(
              "flex flex-col gap-3 border-l-4 bg-[var(--g-surface)] p-4",
              result.correct ? "border-[var(--g-green)]" : "border-[var(--g-coral)]",
            )}
          >
            <div className="flex items-center gap-2">
              {result.correct ? (
                <span className="inline-flex items-center gap-1 bg-[var(--g-green)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--g-on-bright-fill)]">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  <span>{result.mastered ? "Mastered" : "Good recall"}</span>
                </span>
              ) : (
                <span className="bg-[var(--g-coral)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--g-on-bright-fill)]">
                  Not yet
                </span>
              )}
            </div>
            <p className="text-sm font-semibold leading-relaxed text-[var(--g-ink)]">
              {result.feedback}
            </p>
            {result.nextDueAt && (
              <p className="text-xs font-bold text-[var(--g-ink-muted)]">
                Next review: {formatIstDate(result.nextDueAt) ?? result.nextDueAt}
              </p>
            )}
            <div className="pt-1">
              <GameButton variant="blue" onClick={closeQuiz}>
                <span>Done</span>
                <ArrowRight className="h-4 w-4" />
              </GameButton>
            </div>
          </div>
        )}
      </section>
    );
  }

  const visibleDays =
    selectedDay === "all" ? DAY_BUCKETS : ([selectedDay] as const);

  return (
    <section className="flex flex-1 flex-col gap-5">
      <div className="flex items-stretch gap-3.5 border-b border-[var(--g-border)] pb-4">
        <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-coral)] sm:w-2.5" />
        <div className="min-w-0 flex-1">
          <h1 className="arena-display text-[clamp(1.85rem,7.8vw,3.1rem)] text-[var(--g-ink)]">
            Revision
          </h1>
          <p className="mt-1 text-sm font-medium text-[var(--g-ink-muted)]">
            Spaced recall quests for Days 1, 3, and 7. Upcoming items appear here once due.
          </p>
        </div>
      </div>

      {/* Day filter bar */}
      <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Revision day filter">
        {(["all", 1, 3, 7] as const).map((day) => {
          const active = selectedDay === day;
          const count = day === "all" ? dueReviews.length : grouped[day].length;
          return (
            <button
              key={String(day)}
              type="button"
              onClick={() => setSelectedDay(day)}
              aria-pressed={active}
              className={cn(
                "ui-transition flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-[3px] border px-2 text-xs font-extrabold tabular-nums",
                active
                  ? "border-[var(--g-yellow)] bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]"
                  : "border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-ink)] hover:border-[var(--g-border-lip)]",
              )}
            >
              <span>{day === "all" ? "All" : `Day ${day}`}</span>
              <span className="text-[10px] opacity-80">{count}</span>
            </button>
          );
        })}
      </div>

      {!online && (
        <div className="flex items-center gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3.5 py-2.5 text-sm font-bold text-[var(--g-coral-text)]">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>You are offline. Reconnect to load due reviews.</span>
        </div>
      )}

      {online && dueQuery.isPending && (
        <div aria-busy="true" className="flex flex-col gap-2.5">
          <div className="h-18 bg-[var(--g-surface)]" />
          <div className="h-18 bg-[var(--g-surface)]" />
        </div>
      )}

      {online && dueQuery.error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] p-3.5 text-sm font-bold text-[var(--g-coral-text)]"
        >
          <span>{getFriendlyErrorMessage(dueQuery.error)}</span>
          <GameButton variant="neutral" size="sm" onClick={() => void dueQuery.refetch()}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </GameButton>
        </div>
      )}

      {online && !dueQuery.isPending && !dueQuery.error && dueReviews.length === 0 && (
        <div className="flex flex-1 flex-col items-start justify-center gap-3 py-6">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-[3px] bg-[var(--g-green)] text-[var(--g-on-bright-fill)]">
            <RotateCw className="h-5 w-5" />
          </div>
          <h2 className="arena-display text-xl text-[var(--g-ink)]">All caught up</h2>
          <p className="max-w-md text-sm font-medium text-[var(--g-ink-muted)]">
            No concepts are due right now. Finish a round to schedule Day 1, 3, and 7 reviews for concepts you want to revisit.
          </p>
          <Link to="/learn">
            <GameButton variant="blue">Start a new path</GameButton>
          </Link>
        </div>
      )}

      {online && !dueQuery.isPending && !dueQuery.error && dueReviews.length > 0 && (
        <div className="flex flex-col gap-5">
          {visibleDays.map((day) => {
            const list = grouped[day];
            if (list.length === 0 && selectedDay === "all") return null;
            return (
              <div key={day} className="flex flex-col gap-2">
                <h2 className="arena-label text-xs text-[var(--g-ink-muted)]">
                  Day {day} · {list.length} due
                </h2>
                {list.length === 0 ? (
                  <p className="border border-[var(--g-border)] bg-[var(--g-surface)] px-3.5 py-3 text-xs font-semibold text-[var(--g-ink-muted)]">
                    No Day {day} reviews due right now.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {list.map((r) => (
                      <li key={`${r.sessionId}-${r.concept}`}>
                        <div className="flex items-center justify-between gap-3 border border-[var(--g-border)] border-l-4 border-l-[var(--g-coral)] bg-[var(--g-surface)] px-3.5 py-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-extrabold text-[var(--g-ink)]">
                              {r.concept}
                            </p>
                            <p className="truncate text-xs font-medium text-[var(--g-ink-muted)]">
                              {r.topic} · {getLanguageOption(r.language).nativeName}
                            </p>
                          </div>
                          <GameButton
                            variant="coral"
                            size="sm"
                            onClick={() => void startReview(r)}
                          >
                            Start
                          </GameButton>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
