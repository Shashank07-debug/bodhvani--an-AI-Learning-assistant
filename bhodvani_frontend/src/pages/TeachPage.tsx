import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  Loader2,
  LogIn,
  MessageSquareText,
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
import type { Level } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

const LEVELS: readonly { value: Level; label: string }[] = [
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
];

/**
 * Teach it back (`/teach`) — role-flipped Socratic mode (`mode: "TEACH"`).
 * The learner teaches Bodhvani's curious student in their chosen language.
 * Creates a session ONLY when the learner taps Start teaching.
 */
export function TeachPage() {
  const api = useApi();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const token = useAppStore((s) => s.token);
  const globalLanguage = useAppStore((s) => s.language);
  const isAuthenticated = Boolean(token) && !isTokenExpired(token);

  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [language, setLanguage] = useState<LanguageCode>(globalLanguage);
  const [level, setLevel] = useState<Level>("BEGINNER");
  const [maxTurns, setMaxTurns] = useState(6);
  const [langOpen, setLangOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sessionsQuery = useQuery({
    queryKey: ["sessions"],
    queryFn: ({ signal }) => api.listSessions(signal),
    enabled: isAuthenticated,
  });

  const teachSessions = (sessionsQuery.data ?? []).filter((s) => s.mode === "TEACH");
  const langOption = getLanguageOption(language);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = topic.trim();
    if (!cleaned || submitting) return;
    if (!navigator.onLine) {
      setErrorMsg("You are offline. Reconnect to start teaching.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const created = await api.createSession({
        topic: cleaned,
        notes: notes.trim() ? notes.trim().slice(0, 5000) : undefined,
        language,
        level,
        maxTurns,
        mode: "TEACH",
      });
      queryClient.setQueryData(["session", created.id], created);
      void queryClient.invalidateQueries({ queryKey: ["sessions"] });
      navigate(`/interview/${created.id}`);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError && err.status === 429
          ? "Daily limit reached (20 sessions per day). Try again tomorrow."
          : getFriendlyErrorMessage(err),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="flex flex-1 flex-col gap-5 sm:gap-7">
      <div className="flex items-stretch gap-3.5 border-b border-[var(--g-border)] pb-4">
        <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-yellow)] sm:w-2.5" />
        <div className="min-w-0 flex-1">
          <span className="mb-1.5 inline-flex items-center gap-1.5 bg-[var(--g-yellow)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--g-on-bright-fill)]">
            <MessageSquareText className="h-3.5 w-3.5" />
            <span>Roles flipped</span>
          </span>
          <h1 className="arena-display text-[clamp(1.85rem,7.8vw,3.1rem)] text-[var(--g-ink)]">
            Teach it back
          </h1>
          <p className="mt-1.5 max-w-xl text-sm font-medium leading-relaxed text-[var(--g-ink-muted)] sm:text-base">
            You play the teacher. Explain a concept aloud while a curious student asks follow-up questions.
          </p>
        </div>
      </div>

      {!isAuthenticated && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-[var(--g-yellow)] bg-[var(--g-surface)] px-4 py-3 text-sm">
          <p className="font-semibold text-[var(--g-ink-muted)]">
            Log in or sign up to start a teach-it-back session.
          </p>
          <div className="flex gap-2">
            <Link to="/login?returnTo=/teach">
              <GameButton variant="blue" size="sm">
                <LogIn className="h-4 w-4" />
                <span>Log in</span>
              </GameButton>
            </Link>
            <Link to="/signup?returnTo=/teach">
              <GameButton variant="neutral" size="sm">
                <span>Sign up</span>
              </GameButton>
            </Link>
          </div>
        </div>
      )}

      <form onSubmit={handleStart} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="teach-topic" className="arena-label text-xs text-[var(--g-ink-muted)]">
            Topic to teach
          </label>
          <Input
            id="teach-topic"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            maxLength={200}
            placeholder="e.g. Recursion, Demand & supply, Mitosis"
            required
            disabled={!isAuthenticated || submitting}
            className="min-h-12"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="teach-notes" className="arena-label text-xs text-[var(--g-ink-muted)]">
              Reference notes (optional)
            </label>
            <span className="text-[11px] font-semibold text-[var(--g-ink-muted)] tabular-nums">
              {notes.length} / 5000
            </span>
          </div>
          <Textarea
            id="teach-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value.slice(0, 5000))}
            rows={3}
            maxLength={5000}
            placeholder="Paste notes or upload a file below so the student asks grounded questions."
            disabled={!isAuthenticated || submitting}
          />
          <DocumentUploadField
            language={language}
            disabled={!isAuthenticated || submitting}
            onTextReady={(text, name) => {
              setNotes(text);
              if (!topic.trim()) {
                setTopic(name.replace(/\.[^.]+$/, "").slice(0, 120));
              }
            }}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <span className="arena-label text-xs text-[var(--g-ink-muted)]">Language</span>
            <button
              type="button"
              onClick={() => setLangOpen(true)}
              disabled={!isAuthenticated || submitting}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[3px] border border-[var(--g-border-lip)] bg-[var(--g-surface)] px-3 text-sm font-bold text-[var(--g-ink)] disabled:opacity-50"
            >
              <span className="truncate">{langOption.nativeName}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--g-ink-muted)]" />
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="arena-label text-xs text-[var(--g-ink-muted)]">Depth</span>
            <div className="grid grid-cols-3 gap-1">
              {LEVELS.map((l) => (
                <button
                  key={l.value}
                  type="button"
                  disabled={!isAuthenticated || submitting}
                  aria-pressed={level === l.value}
                  onClick={() => setLevel(l.value)}
                  className={cn(
                    "min-h-11 cursor-pointer rounded-[3px] border px-1 text-[11px] font-extrabold disabled:opacity-50",
                    level === l.value
                      ? "border-[var(--g-yellow)] bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]"
                      : "border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-ink)]",
                  )}
                >
                  {l.label.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="arena-label text-xs text-[var(--g-ink-muted)]">Turns</span>
            <div className="grid grid-cols-3 gap-1">
              {[4, 6, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={!isAuthenticated || submitting}
                  aria-pressed={maxTurns === n}
                  onClick={() => setMaxTurns(n)}
                  className={cn(
                    "min-h-11 cursor-pointer rounded-[3px] border text-sm font-extrabold tabular-nums disabled:opacity-50",
                    maxTurns === n
                      ? "border-[var(--g-blue)] bg-[var(--g-blue)] text-[var(--g-on-dark-fill)]"
                      : "border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-ink)]",
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3.5 py-2.5 text-xs font-bold text-[var(--g-coral-text)]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <GameButton
          type="submit"
          variant="yellow"
          size="lg"
          disabled={!isAuthenticated || submitting || !topic.trim()}
          className="w-full sm:w-auto sm:self-start sm:px-7"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Starting…</span>
            </>
          ) : (
            <>
              <span>Start teaching</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </GameButton>
      </form>

      {isAuthenticated && teachSessions.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-[var(--g-border)] pt-4">
          <h2 className="arena-label text-xs text-[var(--g-ink-muted)]">
            Past teach sessions
          </h2>
          <ul className="flex flex-col gap-2">
            {teachSessions.slice(0, 5).map((s) => (
              <li key={s.id}>
                <Link
                  to={s.status === "COMPLETED" ? `/report/${s.id}` : `/interview/${s.id}`}
                  className="flex min-h-12 items-center justify-between gap-3 border-l-4 border-[var(--g-yellow)] bg-[var(--g-surface)] px-3.5 py-2.5 hover:bg-[var(--g-surface-muted)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-[var(--g-ink)]">{s.topic}</p>
                    <p className="text-[11px] font-semibold text-[var(--g-ink-muted)]">
                      {getLanguageOption(s.language).nativeName} ·{" "}
                      {s.status === "COMPLETED" ? "View report" : "Resume"}
                    </p>
                  </div>
                  <Play className="h-4 w-4 shrink-0 text-[var(--g-yellow-text)]" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <LanguagePickerSheet
        open={langOpen}
        onOpenChange={setLangOpen}
        value={language}
        onSelect={setLanguage}
      />
    </section>
  );
}
