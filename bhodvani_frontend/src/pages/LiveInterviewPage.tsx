import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Keyboard,
  Loader2,
  Mic,
  Moon,
  RotateCcw,
  Send,
  Square,
  Sun,
  Volume2,
  WifiOff,
  X,
} from "lucide-react";
import { RoundStartOverlay } from "@/components/arena/RoundStartOverlay";
import { VoiceWaveformCanvas } from "@/components/arena/VoiceWaveformCanvas";
import { GameButton } from "@/components/game/GameButton";
import { LanguagePickerSheet } from "@/components/LanguagePickerSheet";
import { RewardCelebration } from "@/components/reward/RewardCelebration";
import { StudyHelperPanel } from "@/components/study/StudyHelperPanel";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useVoiceRecorder, type RecorderErrorKind } from "@/hooks/useVoiceRecorder";
import {
  ApiError,
  createAudioUrlCache,
  getFriendlyErrorMessage,
} from "@/lib/api-client";
import { useApi } from "@/lib/api-context";
import { isTokenExpired } from "@/lib/auth";
import {
  canCompleteSession,
  getCurrentConceptName,
  getCurrentQuestion,
  getTurnsRemaining,
  isExhaustedWithoutAnswer,
  shouldSuggestFinish,
  shouldWarnNoAnswerBeforeLastTurn,
  TurnIdTracker,
} from "@/lib/interview";
import { getLanguageOption, type LanguageCode } from "@/lib/languages";
import { diffProgress, type ProgressDelta } from "@/lib/progress";
import type { ProgressResponse, ReportResponse, TurnKind, TurnResponse } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

/**
 * Live Voice Interview Room (`/interview/:sessionId`).
 * - Focus mode: hides bottom nav and desktop sidebar.
 * - Plays RoundStartOverlay once on entry (skippable, reduced-motion safe).
 * - Tap-to-start / tap-to-stop recording (30s countdown auto-stop), sharing
 *   one MediaStream with VoiceWaveformCanvas.
 * - Editable transcript before sending, plus Type instead, Hint, Not sure yet.
 * - Reuses `clientTurnId` on retry for exact server idempotency.
 * - Caches opening/turn MP3 audio URLs for free replays; revokes on unmount.
 * - Zero scores, XP, or concept states shown during the interview.
 */
export function LiveInterviewPage() {
  const { sessionId = "" } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const api = useApi();

  const token = useAppStore((s) => s.token);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);

  const isAuthenticated = Boolean(token) && !isTokenExpired(token);

  const [showIntro, setShowIntro] = useState(true);
  const [langOpen, setLangOpen] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [trackedKinds, setTrackedKinds] = useState<Map<string, TurnKind>>(
    () => new Map(),
  );
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingKind, setPendingKind] = useState<TurnKind | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isChangingLang, setIsChangingLang] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryableTurn, setRetryableTurn] = useState<{
    kind: TurnKind;
    answer?: string;
  } | null>(null);
  const [completedReport, setCompletedReport] = useState<ReportResponse | null>(
    null,
  );
  const [progressDelta, setProgressDelta] = useState<ProgressDelta | null>(null);
  const setDraftTopic = useAppStore((s) => s.setDraftTopic);
  const [online, setOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );

  const turnIdTrackerRef = useRef(new TurnIdTracker());
  const audioCacheRef = useRef(createAudioUrlCache());
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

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

  // Revoke all cached MP3 Blob URLs and stop audio on unmount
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

  const sessionQuery = useQuery({
    queryKey: ["session", sessionId],
    queryFn: ({ signal }) => api.getSession(sessionId, signal),
    enabled: isAuthenticated && Boolean(sessionId),
  });

  const turnsQuery = useQuery({
    queryKey: ["turns", sessionId],
    queryFn: ({ signal }) => api.listTurns(sessionId, signal),
    enabled: isAuthenticated && Boolean(sessionId),
  });

  const session = sessionQuery.data;
  const turns: TurnResponse[] = turnsQuery.data ?? [];

  const currentQuestion = useMemo(
    () => (session ? getCurrentQuestion(session, turns) : ""),
    [session, turns],
  );
  const activeConcept = useMemo(() => getCurrentConceptName(turns), [turns]);
  const turnsRemaining = session ? getTurnsRemaining(session, turns) : 0;
  const canFinish = canCompleteSession(turns, trackedKinds);
  const warnLastTurn = session
    ? shouldWarnNoAnswerBeforeLastTurn(session, turns, trackedKinds)
    : false;
  const exhaustedNoAnswer = session
    ? isExhaustedWithoutAnswer(session, turns, trackedKinds)
    : false;
  const suggestFinish = shouldSuggestFinish(turns, trackedKinds);
  const lastTurn = turns[turns.length - 1] ?? null;

  // Transcribe recorded clip into the editable transcript box
  const handleRecorded = useCallback(
    async (clip: { blob: Blob; filename: string }) => {
      if (!navigator.onLine) {
        setErrorMsg("You are offline. Reconnect or type your answer below.");
        setTypeOpen(true);
        return;
      }
      setIsTranscribing(true);
      setErrorMsg(null);
      try {
        const res = await api.transcribeAudio(sessionId, clip.blob, clip.filename);
        const transcript = res.transcript.trim();
        setDraft((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
        setTypeOpen(true);
        if (!transcript) {
          setErrorMsg("We didn't catch that. Try speaking again or type your answer.");
        }
      } catch (err) {
        setErrorMsg(getFriendlyErrorMessage(err));
        setTypeOpen(true);
      } finally {
        setIsTranscribing(false);
      }
    },
    [api, sessionId],
  );

  const handleRecorderError = useCallback((kind: RecorderErrorKind) => {
    if (kind === "denied") {
      setErrorMsg("Microphone access denied. Allow mic access in your browser or type instead.");
    } else if (kind === "unsupported") {
      setErrorMsg("Audio recording is not supported in this browser. Type your answer instead.");
    } else {
      setErrorMsg("Recording failed. Try again or type your answer instead.");
    }
    setTypeOpen(true);
  }, []);

  const recorder = useVoiceRecorder({
    maxSeconds: 30,
    onRecorded: handleRecorded,
    onError: handleRecorderError,
  });

  useEffect(() => {
    if (typeOpen) inputRef.current?.focus();
  }, [typeOpen]);

  useEffect(() => {
    if (scrollRef.current && turns.length > 0) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [turns.length]);

  const stopPlayback = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    setAudioPlaying(false);
  };

  const handlePlayQuestionAudio = async () => {
    if (!session) return;
    if (audioPlaying) {
      stopPlayback();
      return;
    }
    setErrorMsg(null);

    const cacheKey = lastTurn ? `turn:${lastTurn.turnId}` : `open:${session.id}`;
    let objectUrl = audioCacheRef.current.get(cacheKey);

    if (!objectUrl) {
      if (!navigator.onLine) {
        setErrorMsg("You are offline. Reconnect to play audio.");
        return;
      }
      setAudioLoading(true);
      try {
        const blob = lastTurn
          ? await api.fetchTurnAudio(session.id, lastTurn.turnId)
          : await api.fetchOpeningAudio(session.id);
        objectUrl = audioCacheRef.current.set(cacheKey, blob);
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
      el.src = objectUrl;
      el.onended = () => setAudioPlaying(false);
      el.onerror = () => {
        setAudioPlaying(false);
        setErrorMsg("Could not play audio on this device.");
      };
      await el.play();
      setAudioPlaying(true);
    } catch {
      setAudioPlaying(false);
      setErrorMsg("Tap play again to start audio.");
    }
  };

  const submitTurn = async (kind: TurnKind, answerText?: string, isRetry = false) => {
    if (!session || isSubmitting) return;
    const cleaned = answerText?.trim();
    if (kind === "ANSWER" && !cleaned) return;
    if (!navigator.onLine) {
      setErrorMsg("You are offline. Your answer is saved here — retry when back online.");
      setRetryableTurn({ kind, answer: cleaned });
      return;
    }

    // If user switches to a different turn type/text after a failed retry, rotate ID
    if (
      !isRetry &&
      retryableTurn &&
      (retryableTurn.kind !== kind || (retryableTurn.answer ?? "") !== (cleaned ?? ""))
    ) {
      turnIdTrackerRef.current.reset();
    }

    const clientTurnId = turnIdTrackerRef.current.getOrCreate();
    setIsSubmitting(true);
    setPendingKind(kind);
    setErrorMsg(null);
    stopPlayback();

    try {
      const res = await api.submitTurn(session.id, {
        clientTurnId,
        kind,
        answer: kind === "ANSWER" ? cleaned : undefined,
      });

      // Success: clear draft, clear retry state, rotate clientTurnId for next turn
      turnIdTrackerRef.current.reset();
      setRetryableTurn(null);
      if (kind === "ANSWER") {
        setDraft("");
        setTypeOpen(false);
      }
      setTrackedKinds((prev) => {
        const next = new Map(prev);
        next.set(res.turnId, kind);
        return next;
      });
      queryClient.setQueryData<TurnResponse[]>(["turns", session.id], (old = []) => {
        if (old.some((t) => t.turnId === res.turnId)) return old;
        return [...old, res];
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        void sessionQuery.refetch();
        void turnsQuery.refetch();
        setErrorMsg("This round changed state. Refreshed with the latest turns.");
        setRetryableTurn(null);
        turnIdTrackerRef.current.reset();
      } else {
        setErrorMsg(
          err instanceof ApiError && err.status === 429
            ? "Rate limit reached. Your answer is kept — retry shortly."
            : getFriendlyErrorMessage(err),
        );
        // Preserve draft and keep exact same clientTurnId for safe idempotent retry
        setRetryableTurn({ kind, answer: cleaned });
      }
    } finally {
      setIsSubmitting(false);
      setPendingKind(null);
    }
  };

  const handleLanguageChange = async (nextLang: LanguageCode) => {
    if (!session || nextLang === session.language) return;
    setIsChangingLang(true);
    setErrorMsg(null);
    try {
      const updated = await api.changeSessionLanguage(session.id, nextLang);
      queryClient.setQueryData(["session", session.id], updated);
    } catch (err) {
      setErrorMsg(getFriendlyErrorMessage(err));
    } finally {
      setIsChangingLang(false);
    }
  };

  const handleComplete = async () => {
    if (!session || isCompleting) return;
    setIsCompleting(true);
    setErrorMsg(null);
    stopPlayback();

    let beforeProgress: ProgressResponse | null = null;
    try {
      beforeProgress = await api.getProgress();
    } catch {
      beforeProgress = queryClient.getQueryData<ProgressResponse>(["progress"]) ?? null;
    }

    try {
      const report = await api.completeSession(session.id);
      let afterProgress: ProgressResponse | null = null;
      try {
        afterProgress = await api.getProgress();
        queryClient.setQueryData(["progress"], afterProgress);
      } catch {
        afterProgress = null;
      }

      setProgressDelta(diffProgress(beforeProgress, afterProgress));
      setCompletedReport(report);
      setFinishOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["sessions"] });
      void queryClient.invalidateQueries({ queryKey: ["progress"] });
      void queryClient.invalidateQueries({ queryKey: ["reviews-due"] });
      void queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    } catch (err) {
      setFinishOpen(false);
      if (err instanceof ApiError && err.status === 409) {
        setErrorMsg("Send at least one answer before finishing this round.");
      } else {
        setErrorMsg(getFriendlyErrorMessage(err));
      }
    } finally {
      setIsCompleting(false);
    }
  };

  // --- AUTH GUARD (keeps exact return path) ---
  if (!isAuthenticated) {
    return (
      <Navigate
        to={`/login?returnTo=${encodeURIComponent(`/interview/${sessionId}`)}`}
        replace
      />
    );
  }

  // --- LOADING ---
  if (sessionQuery.isPending || turnsQuery.isPending) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-3 bg-[var(--g-bg)] px-4 text-[var(--g-ink)]">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--g-blue-text)]" />
        <p className="text-sm font-bold text-[var(--g-ink-muted)]">Loading round…</p>
      </div>
    );
  }

  // --- LOAD ERROR ---
  if (sessionQuery.error || !session) {
    return (
      <div className="flex h-dvh flex-col items-start justify-center gap-4 bg-[var(--g-bg)] px-6 text-[var(--g-ink)]">
        <div
          role="alert"
          className="flex w-full max-w-md items-start gap-2.5 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] p-4 text-sm font-bold text-[var(--g-coral-text)]"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            {sessionQuery.error
              ? getFriendlyErrorMessage(sessionQuery.error)
              : "Session not found."}
          </span>
        </div>
        <div className="flex gap-2">
          <Link to="/learn">
            <GameButton variant="blue">Start a new path</GameButton>
          </Link>
          <Link to="/home">
            <GameButton variant="neutral">Home</GameButton>
          </Link>
        </div>
      </div>
    );
  }

  // --- REAL REWARD CELEBRATION + STUDY HELPER AFTER COMPLETION ---
  if (completedReport) {
    return (
      <div className="flex min-h-dvh flex-col bg-[var(--g-bg)] text-[var(--g-ink)]">
        <header className="pt-safe border-b border-[var(--g-border)] px-4 py-2 sm:px-8">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
            <Link
              to="/home"
              className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-[var(--g-ink-muted)] hover:text-[var(--g-ink)]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Home</span>
            </Link>
            <Link
              to="/map"
              className="inline-flex min-h-11 items-center text-xs font-bold text-[var(--g-blue-text)] hover:underline"
            >
              Learning map
            </Link>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-5 sm:px-6 sm:py-7">
          <RewardCelebration
            topic={session.topic}
            report={completedReport}
            delta={progressDelta}
            footerActions={
              <div className="flex flex-wrap gap-2.5">
                {completedReport.nextTopic ? (
                  <Link
                    to="/learn"
                    onClick={() => setDraftTopic(completedReport.nextTopic ?? "")}
                    className="w-full sm:w-auto"
                  >
                    <GameButton variant="blue" size="lg" fullWidth>
                      <span>Next: {completedReport.nextTopic}</span>
                      <ArrowRight className="h-4 w-4" />
                    </GameButton>
                  </Link>
                ) : (
                  <Link to="/home" className="w-full sm:w-auto">
                    <GameButton variant="blue" size="lg" fullWidth>
                      <span>Back to home</span>
                      <ArrowRight className="h-4 w-4" />
                    </GameButton>
                  </Link>
                )}
                <Link to="/revise" className="w-full sm:w-auto">
                  <GameButton variant="neutral" size="lg" fullWidth>
                    <span>Revision quests</span>
                  </GameButton>
                </Link>
              </div>
            }
          />

          <StudyHelperPanel sessionId={session.id} topic={session.topic} />
        </main>
      </div>
    );
  }

  const langOption = getLanguageOption(session.language);
  const completedCount = turns.length;
  const currentTurnDisplay = Math.min(session.maxTurns, completedCount + 1);
  const progressRatio = Math.min(1, currentTurnDisplay / Math.max(1, session.maxTurns));
  const roundEnded = session.status !== "ACTIVE" || exhaustedNoAnswer || suggestFinish;
  const micDisabled = isTranscribing || isSubmitting || exhaustedNoAnswer || session.status !== "ACTIVE";

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[var(--g-bg)] text-[var(--g-ink)]">
      {showIntro && (
        <RoundStartOverlay
          topic={session.topic}
          roundLabel={`Turn ${currentTurnDisplay} of ${session.maxTurns}`}
          skipLabel="Skip"
          onComplete={() => setShowIntro(false)}
        />
      )}

      {/* Focus top bar — Exit, progress, language, theme, Finish */}
      <header className="pt-safe shrink-0 border-b border-[var(--g-border)] bg-[var(--g-bg)]">
        <div className="mx-auto flex min-h-13 w-full max-w-2xl items-center gap-2 px-3 py-1 sm:px-5">
          <GameButton
            variant="ghost"
            size="icon"
            onClick={() => {
              recorder.cancel();
              stopPlayback();
              navigate("/home");
            }}
            aria-label="Exit"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.5} />
          </GameButton>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--g-ink-muted)] tabular-nums">
              <span className="truncate">{session.topic}</span>
              <span className="shrink-0 whitespace-nowrap">
                {currentTurnDisplay} / {session.maxTurns}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden bg-[var(--g-surface-muted)]">
              <div
                className="h-full origin-left bg-[var(--g-blue)] transition-transform duration-300"
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>
          </div>

          <button
            type="button"
            disabled={isChangingLang || session.status !== "ACTIVE"}
            onClick={() => setLangOpen(true)}
            className="ui-transition inline-flex min-h-11 max-w-20 shrink-0 cursor-pointer items-center gap-0.5 rounded-[3px] px-2 text-xs font-bold text-[var(--g-ink)] hover:bg-[var(--g-surface-muted)] disabled:opacity-50 sm:max-w-none sm:text-sm"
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
            disabled={!canFinish || isCompleting}
            onClick={() => setFinishOpen(true)}
          >
            Finish
          </GameButton>
        </div>
      </header>

      {!online && (
        <div
          role="status"
          className="flex shrink-0 items-center gap-2 border-b border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-4 py-1.5 text-xs font-bold text-[var(--g-coral-text)]"
        >
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>Offline — your typed answer stays safe until you reconnect.</span>
        </div>
      )}

      {/* Main prompt & transcript area */}
      <main ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-3.5 px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-5">
          {/* Plain concepts strip — ZERO states/verdicts during interview */}
          <div className="flex flex-wrap items-center gap-3">
            {session.mode === "TEACH" && (
              <span className="inline-block bg-[var(--g-yellow)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--g-on-bright-fill)]">
                Teach it back
              </span>
            )}
            {session.concepts.length > 0 && (
              <ul
                aria-label="Concepts"
                className="flex flex-wrap items-baseline gap-x-4 gap-y-2 text-xs font-bold text-[var(--g-ink-muted)] sm:text-sm"
              >
                {session.concepts.map((concept) => (
                  <li
                    key={concept}
                    className={cn(concept === activeConcept && "concept-active")}
                  >
                    {concept}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Last turn reply & neutral feedback */}
          {lastTurn && (
            <div className="flex flex-col gap-2.5">
              {lastTurn.answer && (
                <div className="ml-6 border-l-4 border-[var(--g-yellow)] bg-[var(--g-surface-muted)] px-3.5 py-2.5">
                  <p className="text-xs font-extrabold text-[var(--g-yellow-text)]">You</p>
                  <p className="mt-1 text-sm font-semibold leading-relaxed text-[var(--g-ink)]">
                    {lastTurn.answer}
                  </p>
                </div>
              )}
              {lastTurn.feedback && (
                <div className="mr-4 border-l-4 border-[var(--g-border-lip)] bg-[var(--g-surface)] px-3.5 py-2.5">
                  <p className="text-xs font-extrabold text-[var(--g-ink-muted)]">
                    {session.mode === "TEACH" ? "Student" : "Tutor"}
                  </p>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-[var(--g-ink)]">
                    {lastTurn.feedback}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Active question card with audio replay */}
          {currentQuestion && !exhaustedNoAnswer && (
            <div
              aria-live="polite"
              className="flex flex-col gap-3 border-l-4 border-[var(--g-blue)] bg-[var(--g-surface)] p-3.5 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-[var(--g-blue-text)]">
                  {session.mode === "TEACH" ? "Question from student" : "Question"}
                </p>
                <button
                  type="button"
                  onClick={handlePlayQuestionAudio}
                  disabled={audioLoading}
                  className="ui-transition inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[3px] border border-[var(--g-border-lip)] bg-[var(--g-bg)] px-2.5 text-xs font-bold text-[var(--g-ink)] hover:border-[var(--g-ink)] disabled:opacity-50"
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
              <p className="text-base font-bold leading-relaxed text-[var(--g-ink)] sm:text-xl">
                {currentQuestion}
              </p>
            </div>
          )}

          {/* Warning before the last turn if no ANSWER exists yet */}
          {warnLastTurn && (
            <div
              role="alert"
              className="flex items-start gap-2 border-l-4 border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-3.5 py-2.5 text-xs font-bold text-[var(--g-ink)] sm:text-sm"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--g-yellow-text)]" />
              <span>
                This is your last turn. Send at least one answer so you can finish this round.
              </span>
            </div>
          )}

          {/* Turns exhausted with zero ANSWER turns (completing would return 409) */}
          {exhaustedNoAnswer && (
            <div
              role="alert"
              className="flex flex-col gap-3 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] p-4 text-sm text-[var(--g-coral-text)]"
            >
              <p className="font-bold">
                This round ended without an answer, so it cannot be completed.
              </p>
              <Link to="/learn">
                <GameButton variant="blue" size="sm">
                  Start a new round
                </GameButton>
              </Link>
            </div>
          )}

          {/* Server signalled FINISH after at least one answer */}
          {suggestFinish && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-l-4 border-[var(--g-green)] bg-[var(--g-green-soft)] px-3.5 py-3 text-sm text-[var(--g-green-text)]">
              <span className="font-bold">All turns complete. Ready to wrap up?</span>
              <GameButton
                variant="green"
                size="sm"
                onClick={() => setFinishOpen(true)}
              >
                Finish round
              </GameButton>
            </div>
          )}

          {/* Hint / Not sure yet actions while round is active */}
          {!roundEnded && (
            <div className="grid grid-cols-2 items-stretch gap-2">
              <GameButton
                variant="neutral"
                disabled={isSubmitting || isTranscribing || turnsRemaining === 0}
                onClick={() => submitTurn("HINT")}
                className="h-full whitespace-normal text-center"
              >
                {isSubmitting && pendingKind === "HINT" ? "Loading…" : "Hint"}
              </GameButton>
              <GameButton
                variant="neutral"
                disabled={isSubmitting || isTranscribing || turnsRemaining === 0}
                onClick={() => submitTurn("DONT_KNOW")}
                className="h-full whitespace-normal text-center"
              >
                {isSubmitting && pendingKind === "DONT_KNOW" ? "Loading…" : "Not sure yet"}
              </GameButton>
            </div>
          )}
        </div>
      </main>

      {/* Full-width reactive waveform sharing the SINGLE MediaRecorder stream */}
      <VoiceWaveformCanvas
        active={recorder.isRecording}
        processing={isTranscribing || isSubmitting}
        externalStream={recorder.stream}
        heightClassName="h-18 sm:h-24"
        className="shrink-0"
      />

      {/* Thumb-reach footer controls */}
      <footer className="pb-safe shrink-0 bg-[var(--g-bg)]">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-2 px-4 pt-2.5 sm:px-6 sm:pt-3">
          {errorMsg && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3 py-2 text-xs font-bold text-[var(--g-coral-text)]"
            >
              <div className="flex min-w-0 items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              {retryableTurn && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => submitTurn(retryableTurn.kind, retryableTurn.answer, true)}
                  className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 underline underline-offset-4"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          )}

          {typeOpen ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitTurn("ANSWER", draft);
              }}
              className="flex items-center gap-2"
            >
              <Input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Edit or type your answer"
                maxLength={2000}
                aria-label="Your answer"
                disabled={isSubmitting}
                className="min-h-11 flex-1"
              />
              <GameButton
                type="submit"
                variant="blue"
                size="icon"
                disabled={isSubmitting || !draft.trim() || exhaustedNoAnswer}
                aria-label="Send answer"
              >
                {isSubmitting && pendingKind === "ANSWER" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4.5 w-4.5" />
                )}
              </GameButton>
              <GameButton
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setTypeOpen(false)}
                aria-label="Close text input"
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
                <span>Type instead</span>
              </button>

              <GameButton
                variant={recorder.isRecording ? "coral" : "blue"}
                size="lg"
                onClick={() => {
                  setErrorMsg(null);
                  if (recorder.isRecording) recorder.stop();
                  else void recorder.start();
                }}
                disabled={micDisabled}
                aria-label={recorder.isRecording ? "Stop recording" : "Tap to speak"}
                aria-pressed={recorder.isRecording}
                className="min-w-40"
              >
                {isTranscribing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Transcribing…</span>
                  </>
                ) : recorder.isRecording ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    <span className="tabular-nums">
                      Stop · {recorder.remainingSeconds}s
                    </span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4.5 w-4.5" strokeWidth={2.3} />
                    <span>Tap to speak</span>
                  </>
                )}
              </GameButton>

              <span className="hidden text-right text-xs font-semibold text-[var(--g-ink-muted)] tabular-nums sm:inline">
                {turnsRemaining} left
              </span>
            </div>
          )}
        </div>
      </footer>

      <LanguagePickerSheet
        open={langOpen}
        onOpenChange={setLangOpen}
        value={session.language as LanguageCode}
        onSelect={handleLanguageChange}
        description="Applies to upcoming replies in this round."
      />

      <Dialog open={finishOpen} onOpenChange={setFinishOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="arena-display">Finish this round?</DialogTitle>
            <DialogDescription>
              End the interview now and see what you explained in your own words.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <GameButton variant="neutral" disabled={isCompleting}>
                Keep going
              </GameButton>
            </DialogClose>
            <GameButton
              variant="green"
              disabled={isCompleting}
              onClick={handleComplete}
            >
              {isCompleting ? "Finishing…" : "Finish"}
            </GameButton>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
