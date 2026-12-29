import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  Code2,
  Loader2,
  LogIn,
  Play,
} from "lucide-react";
import { DocumentUploadField } from "@/components/documents/DocumentUploadField";
import { GameButton } from "@/components/game/GameButton";
import { LanguagePickerSheet } from "@/components/LanguagePickerSheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, getFriendlyErrorMessage } from "@/lib/api-client";
import { useApi } from "@/lib/api-context";
import { isTokenExpired } from "@/lib/auth";
import { getLanguageOption, type LanguageCode } from "@/lib/languages";
import type { Level, SessionMode } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

const LEVELS: readonly { value: Level; label: string }[] = [
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
];

const TURN_OPTIONS = [4, 6, 8, 10, 12] as const;
const MAX_TOPIC = 200;
const MAX_NOTES = 5000;

/**
 * Start a new learning path (`/learn`).
 * - Creates a session ONLY when the learner taps Start (`POST /api/sessions`).
 * - Never auto-retries POST (costs Sarvam credits).
 * - Preserves all form fields on 429, 502, offline, or expired-login errors.
 */
export function NewSessionPage() {
  const api = useApi();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const token = useAppStore((s) => s.token);
  const globalLanguage = useAppStore((s) => s.language);
  const draftTopic = useAppStore((s) => s.draftTopic);
  const setDraftTopic = useAppStore((s) => s.setDraftTopic);

  const isAuthenticated = Boolean(token) && !isTokenExpired(token);

  const [topic, setTopic] = useState(draftTopic);
  const [notes, setNotes] = useState("");
  const [language, setLanguage] = useState<LanguageCode>(globalLanguage);
  const [level, setLevel] = useState<Level>("BEGINNER");
  const [mode, setMode] = useState<SessionMode>("TUTOR");
  const [maxTurns, setMaxTurns] = useState<number>(6);
  const [langOpen, setLangOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setLanguage(globalLanguage);
  }, [globalLanguage]);

  const sessionsQuery = useQuery({
    queryKey: ["sessions"],
    queryFn: ({ signal }) => api.listSessions(signal),
    enabled: isAuthenticated,
  });

  const activeSessions = (sessionsQuery.data ?? []).filter(
    (s) => s.status === "ACTIVE",
  );

  const langOption = getLanguageOption(language);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTopic = topic.trim();
    if (!cleanedTopic) {
      setErrorMsg("Enter a topic to begin.");
      return;
    }
    if (!navigator.onLine) {
      setErrorMsg("You are offline. Reconnect before starting a session.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const created = await api.createSession({
        topic: cleanedTopic,
        notes: notes.trim() ? notes.trim().slice(0, MAX_NOTES) : undefined,
        language,
        level,
        maxTurns,
        mode,
      });
      if (cleanedTopic === draftTopic.trim()) {
        setDraftTopic("");
      }
      queryClient.setQueryData(["session", created.id], created);
      void queryClient.invalidateQueries({ queryKey: ["sessions"] });
      navigate(`/interview/${created.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setErrorMsg("Daily limit reached (20 sessions per day). Try again tomorrow.");
      } else {
        setErrorMsg(getFriendlyErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="flex flex-1 flex-col gap-5 sm:gap-7">
      <div className="flex items-stretch gap-3.5 border-b border-[var(--g-border)] pb-4 sm:gap-5 sm:pb-5">
        <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-blue)] sm:w-2.5" />
        <div className="min-w-0 flex-1">
          <h1 className="arena-display text-[clamp(1.85rem,7.8vw,3.1rem)] text-[var(--g-ink)]">
            Start a new path
          </h1>
          <p className="mt-1.5 max-w-xl text-sm font-medium leading-relaxed text-[var(--g-ink-muted)] sm:text-base">
            Enter a topic to begin a voice interview in your language.
          </p>
        </div>
      </div>

      {/* Continue existing active sessions */}
      {isAuthenticated && activeSessions.length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 className="arena-label text-xs text-[var(--g-ink-muted)]">
            Active rounds
          </h2>
          <ul className="flex flex-col gap-2">
            {activeSessions.slice(0, 3).map((s) => (
              <li key={s.id}>
                <Link
                  to={`/interview/${s.id}`}
                  className="ui-transition flex min-h-12 items-center justify-between gap-3 border-l-4 border-[var(--g-yellow)] bg-[var(--g-surface)] px-3.5 py-2.5 hover:bg-[var(--g-surface-muted)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-[var(--g-ink)]">
                      {s.topic}
                    </p>
                    <p className="text-[11px] font-semibold text-[var(--g-ink-muted)] tabular-nums">
                      {getLanguageOption(s.language).nativeName} · {s.maxTurns} turns
                    </p>
                  </div>
                  <Play className="h-4 w-4 shrink-0 fill-current text-[var(--g-blue-text)]" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!isAuthenticated && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-[var(--g-yellow)] bg-[var(--g-surface)] px-4 py-3 text-sm">
          <p className="font-semibold text-[var(--g-ink-muted)]">
            Sign in to start a live voice interview, or try the practice round.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link to="/login?returnTo=/learn">
              <GameButton variant="blue" size="sm">
                <LogIn className="h-4 w-4" />
                <span>Sign in</span>
              </GameButton>
            </Link>
            <Link to="/interview/sample">
              <GameButton variant="neutral" size="sm">
                <span>Practice round</span>
              </GameButton>
            </Link>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="new-topic" className="arena-label text-xs text-[var(--g-ink-muted)]">
              Topic
            </label>
            <span className="text-[11px] font-semibold text-[var(--g-ink-muted)] tabular-nums">
              {topic.length} / {MAX_TOPIC}
            </span>
          </div>
          <Input
            id="new-topic"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            maxLength={MAX_TOPIC}
            placeholder="e.g. Photosynthesis, Binary search, UPI"
            required
            disabled={!isAuthenticated || submitting}
            className="min-h-12"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="new-notes" className="arena-label text-xs text-[var(--g-ink-muted)]">
              Notes (optional)
            </label>
            <span className="text-[11px] font-semibold text-[var(--g-ink-muted)] tabular-nums">
              {notes.length} / {MAX_NOTES}
            </span>
          </div>
          <Textarea
            id="new-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value.slice(0, MAX_NOTES))}
            maxLength={MAX_NOTES}
            rows={4}
            placeholder="Paste textbook paragraphs, key points, or syllabus notes."
            disabled={!isAuthenticated || submitting}
          />
          <DocumentUploadField
            language={language}
            disabled={!isAuthenticated || submitting}
            onTextReady={(text, name) => {
              setNotes(text);
              if (!topic.trim()) {
                setTopic(name.replace(/\.[^.]+$/, "").slice(0, MAX_TOPIC));
              }
            }}
          />
        </div>

        {/* Mode toggle */}
        <div className="flex flex-col gap-1.5">
          <span className="arena-label text-xs text-[var(--g-ink-muted)]">Mode</span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { value: "TUTOR", label: "Tutor me" },
                { value: "TEACH", label: "I'll teach it" },
              ] as const
            ).map((opt) => {
              const active = mode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMode(opt.value)}
                  disabled={!isAuthenticated || submitting}
                  aria-pressed={active}
                  className={cn(
                    "ui-transition flex min-h-11 cursor-pointer items-center justify-center rounded-[3px] border px-3 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-50",
                    active
                      ? "border-[var(--g-yellow)] bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]"
                      : "border-[var(--g-border-lip)] bg-[var(--g-surface)] text-[var(--g-ink)] hover:border-[var(--g-ink)]",
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Level */}
        <div className="flex flex-col gap-1.5">
          <span className="arena-label text-xs text-[var(--g-ink-muted)]">Level</span>
          <div className="grid grid-cols-3 gap-2">
            {LEVELS.map((opt) => {
              const active = level === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setLevel(opt.value)}
                  disabled={!isAuthenticated || submitting}
                  aria-pressed={active}
                  className={cn(
                    "ui-transition flex min-h-11 cursor-pointer items-center justify-center rounded-[3px] border px-2 text-xs font-extrabold sm:text-sm disabled:cursor-not-allowed disabled:opacity-50",
                    active
                      ? "border-[var(--g-blue)] bg-[var(--g-blue)] text-[var(--g-on-dark-fill)]"
                      : "border-[var(--g-border-lip)] bg-[var(--g-surface)] text-[var(--g-ink)] hover:border-[var(--g-ink)]",
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Language & Length */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <span className="arena-label text-xs text-[var(--g-ink-muted)]">Language</span>
            <button
              type="button"
              onClick={() => setLangOpen(true)}
              disabled={!isAuthenticated || submitting}
              className="ui-transition flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[3px] border border-[var(--g-border-lip)] bg-[var(--g-surface)] px-3.5 text-sm font-bold text-[var(--g-ink)] hover:border-[var(--g-ink)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="truncate">{langOption.nativeName}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--g-ink-muted)]" />
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="arena-label text-xs text-[var(--g-ink-muted)]">Turns</span>
            <div className="flex items-center gap-1.5">
              {TURN_OPTIONS.map((n) => {
                const active = maxTurns === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setMaxTurns(n)}
                    disabled={!isAuthenticated || submitting}
                    aria-pressed={active}
                    className={cn(
                      "ui-transition flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-[3px] border text-sm font-extrabold tabular-nums disabled:cursor-not-allowed disabled:opacity-50",
                      active
                        ? "border-[var(--g-yellow)] bg-[var(--g-surface-muted)] text-[var(--g-ink)]"
                        : "border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-ink-muted)] hover:border-[var(--g-border-lip)]",
                    )}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3.5 py-2.5 text-xs font-bold text-[var(--g-coral-text)] sm:text-sm"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
          <GameButton
            type="submit"
            variant="blue"
            size="lg"
            disabled={!isAuthenticated || submitting || !topic.trim()}
            className="w-full sm:w-auto sm:px-7"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Starting…</span>
              </>
            ) : (
              <>
                <span>Start round</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </GameButton>

          <Link to="/codebase" className="w-full sm:w-auto">
            <GameButton type="button" variant="neutral" size="lg" fullWidth>
              <Code2 className="h-4 w-4" />
              <span>Code explorer</span>
            </GameButton>
          </Link>
        </div>
      </form>

      <LanguagePickerSheet
        open={langOpen}
        onOpenChange={setLangOpen}
        value={language}
        onSelect={setLanguage}
      />
    </section>
  );
}
