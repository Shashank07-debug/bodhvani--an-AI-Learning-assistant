import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Check,
  Flame,
  LogIn,
  LogOut,
  Play,
  RotateCcw,
  Trash2,
  User,
} from "lucide-react";
import { GameButton } from "@/components/game/GameButton";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getFriendlyErrorMessage } from "@/lib/api-client";
import { useApi } from "@/lib/api-context";
import { isTokenExpired } from "@/lib/auth";
import { getLanguageOption } from "@/lib/languages";
import { formatIstDate, toIstDateKey } from "@/lib/progress";
import type { SessionResponse } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

type ProfileTab = "overview" | "badges" | "portfolio" | "history";

function buildLast28DayKeys(): string[] {
  const keys: string[] = [];
  const now = new Date();
  for (let i = 27; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * 86_400_000);
    const key = toIstDateKey(d.toISOString());
    if (key) keys.push(key);
  }
  return keys;
}

/**
 * Full Arena Profile (`/me`):
 * - Overview: email, real XP/level/streak, honest 28-day completed-session calendar, sign out.
 * - Badges: all 8 real server badges with exact current/target progress.
 * - Portfolio: completed topics with verbatim understood quotes & toRevisit concepts.
 * - History: all sessions with Resume/Report and confirmed Delete (`DELETE /api/sessions/{id}`).
 */
export function ProfilePage() {
  const api = useApi();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const token = useAppStore((s) => s.token);
  const clearAuth = useAppStore((s) => s.clearAuth);
  const language = useAppStore((s) => s.language);
  const isAuthenticated = Boolean(token) && !isTokenExpired(token);

  const [tab, setTab] = useState<ProfileTab>("overview");
  const [deleteTarget, setDeleteTarget] = useState<SessionResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const portfolioQuery = useQuery({
    queryKey: ["portfolio"],
    queryFn: ({ signal }) => api.getPortfolio(signal),
    enabled: isAuthenticated,
  });

  const sessionsQuery = useQuery({
    queryKey: ["sessions"],
    queryFn: ({ signal }) => api.listSessions(signal),
    enabled: isAuthenticated,
  });

  const activeDateKeys = useMemo(() => {
    const set = new Set<string>();
    for (const t of portfolioQuery.data?.topics ?? []) {
      const k = toIstDateKey(t.completedAt);
      if (k) set.add(k);
    }
    return set;
  }, [portfolioQuery.data]);

  const calendarDays = useMemo(() => buildLast28DayKeys(), []);

  const handleSignOut = () => {
    clearAuth(null, "signed_out");
    queryClient.clear();
    navigate("/login", { replace: true });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.deleteSession(deleteTarget.id);
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["sessions"] });
      void queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      void queryClient.invalidateQueries({ queryKey: ["progress"] });
      void queryClient.invalidateQueries({ queryKey: ["reviews-due"] });
    } catch (err) {
      setDeleteError(getFriendlyErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <section className="flex flex-1 flex-col justify-between gap-5 sm:justify-start sm:gap-8">
        <div className="flex items-stretch gap-3.5 border-b border-[var(--g-border)] pb-4 sm:gap-5 sm:pb-6">
          <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-green)] sm:w-2.5" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="mb-1 inline-flex h-11 w-11 items-center justify-center rounded-[3px] bg-[var(--g-green)] text-[var(--g-on-bright-fill)]">
              <User className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <h1 className="arena-display text-[clamp(1.85rem,8vw,3.2rem)] text-[var(--g-ink)]">
              Your profile
            </h1>
            <p className="max-w-xl text-sm font-medium leading-relaxed text-[var(--g-ink-muted)] sm:text-base">
              Log in or sign up to track your streak, XP, badges, portfolio, and session history.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:max-w-md sm:flex-row">
          <Link to="/login?returnTo=/me" className="w-full sm:w-auto">
            <GameButton variant="blue" size="lg" fullWidth>
              <LogIn className="h-4 w-4" />
              <span>Log in</span>
            </GameButton>
          </Link>
          <Link to="/signup?returnTo=/me" className="w-full sm:w-auto">
            <GameButton variant="neutral" size="lg" fullWidth>
              <span>Sign up</span>
            </GameButton>
          </Link>
        </div>
      </section>
    );
  }

  const portfolio = portfolioQuery.data;
  const progress = portfolio?.progress;
  const sessions = sessionsQuery.data ?? [];
  const preferredLang = getLanguageOption(portfolio?.preferredLanguage ?? language);

  return (
    <section className="flex flex-1 flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--g-border)] pb-4">
        <div className="flex items-stretch gap-3.5 min-w-0">
          <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-green)] sm:w-2.5" />
          <div className="min-w-0">
            <h1 className="arena-display text-[clamp(1.85rem,8vw,3rem)] text-[var(--g-ink)]">
              Your profile
            </h1>
            <p className="mt-1 truncate text-sm font-bold text-[var(--g-ink-muted)]">
              {portfolio?.email ?? "Signed in"}
            </p>
          </div>
        </div>
        <GameButton variant="coral" size="sm" onClick={handleSignOut}>
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </GameButton>
      </div>

      {/* Sharp arena tabs */}
      <div
        role="tablist"
        aria-label="Profile sections"
        className="grid grid-cols-4 border border-[var(--g-border)] bg-[var(--g-surface)]"
      >
        {(
          [
            { id: "overview", label: "Overview" },
            { id: "badges", label: "Badges" },
            { id: "portfolio", label: "Portfolio" },
            { id: "history", label: "History" },
          ] as const
        ).map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn(
                "ui-transition min-h-11 cursor-pointer border-b-[3px] px-1 text-xs font-extrabold sm:text-sm",
                active
                  ? "border-[var(--g-yellow)] text-[var(--g-ink)]"
                  : "border-transparent text-[var(--g-ink-muted)] hover:text-[var(--g-ink)]",
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {(portfolioQuery.error || sessionsQuery.error) && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] p-3.5 text-sm font-bold text-[var(--g-coral-text)]"
        >
          <span>{getFriendlyErrorMessage(portfolioQuery.error ?? sessionsQuery.error)}</span>
          <GameButton
            variant="neutral"
            size="sm"
            onClick={() => {
              void portfolioQuery.refetch();
              void sessionsQuery.refetch();
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </GameButton>
        </div>
      )}

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="flex flex-col gap-5">
          {progress && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 tabular-nums">
              <div className="border border-[var(--g-border)] bg-[var(--g-surface)] p-3">
                <p className="text-[11px] font-bold text-[var(--g-ink-muted)]">Level</p>
                <p className="arena-display mt-0.5 text-2xl text-[var(--g-green-text)]">
                  {progress.level}
                </p>
              </div>
              <div className="border border-[var(--g-border)] bg-[var(--g-surface)] p-3">
                <p className="text-[11px] font-bold text-[var(--g-ink-muted)]">XP</p>
                <p className="arena-display mt-0.5 text-2xl text-[var(--g-yellow-text)]">
                  {progress.xp}
                </p>
              </div>
              <div className="border border-[var(--g-border)] bg-[var(--g-surface)] p-3">
                <p className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--g-ink-muted)]">
                  <Flame className="h-3.5 w-3.5 text-[var(--g-yellow-text)]" />
                  <span>Streak</span>
                </p>
                <p className="arena-display mt-0.5 text-2xl text-[var(--g-ink)]">
                  {progress.streak}
                  <span className="ml-1 text-xs font-semibold text-[var(--g-ink-muted)]">
                    best {progress.longestStreak}
                  </span>
                </p>
              </div>
              <div className="border border-[var(--g-border)] bg-[var(--g-surface)] p-3">
                <p className="text-[11px] font-bold text-[var(--g-ink-muted)]">Mastered</p>
                <p className="arena-display mt-0.5 text-2xl text-[var(--g-blue-text)]">
                  {portfolio?.conceptsUnderstood ?? 0}
                </p>
              </div>
            </div>
          )}

          {/* Honest 28-day completed-session calendar */}
          <div className="flex flex-col gap-2.5 border border-[var(--g-border)] bg-[var(--g-surface)] p-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="arena-label text-xs text-[var(--g-ink)]">Last 28 days</h2>
              <span className="text-[11px] font-semibold text-[var(--g-ink-muted)]">
                Completed rounds
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5" role="img" aria-label="28-day completed rounds calendar">
              {calendarDays.map((key) => {
                const active = activeDateKeys.has(key);
                return (
                  <div
                    key={key}
                    title={`${key}${active ? " — completed round" : ""}`}
                    className={cn(
                      "h-7 rounded-[2px] border",
                      active
                        ? "border-[var(--g-green)] bg-[var(--g-green)]"
                        : "border-[var(--g-border)] bg-[var(--g-bg)]",
                    )}
                  />
                );
              })}
            </div>
            <p className="text-[11px] font-medium text-[var(--g-ink-muted)]">
              Shows dates with completed rounds. Review-only days are not yet returned by the server.
            </p>
          </div>

          <div className="flex items-center justify-between border border-[var(--g-border)] bg-[var(--g-surface)] px-4 py-3 text-sm">
            <span className="font-bold text-[var(--g-ink-muted)]">Language</span>
            <span className="font-extrabold text-[var(--g-ink)]">{preferredLang.nativeName}</span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link to="/onboarding">
              <GameButton variant="neutral">
                <span>Change language & topic</span>
                <ArrowRight className="h-4 w-4" />
              </GameButton>
            </Link>
            <Link to="/map">
              <GameButton variant="blue">Learning map</GameButton>
            </Link>
          </div>
        </div>
      )}

      {/* BADGES */}
      {tab === "badges" && (
        <div className="flex flex-col gap-3">
          {progress && progress.badges.length > 0 ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {progress.badges.map((b) => {
                const pct = b.target > 0 ? Math.min(100, (b.current / b.target) * 100) : 0;
                return (
                  <div
                    key={b.code}
                    className={cn(
                      "flex flex-col gap-2.5 border p-4",
                      b.unlocked
                        ? "border-[var(--g-yellow)] bg-[var(--g-surface)]"
                        : "border-[var(--g-border)] bg-[var(--g-surface)] opacity-80",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Award
                          className={cn(
                            "h-4.5 w-4.5 shrink-0",
                            b.unlocked ? "text-[var(--g-yellow-text)]" : "text-[var(--g-ink-muted)]",
                          )}
                        />
                        <span className="text-sm font-extrabold text-[var(--g-ink)]">
                          {b.title}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[var(--g-ink-muted)] tabular-nums">
                        {b.current}/{b.target}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden bg-[var(--g-surface-muted)]">
                      <div
                        className={cn(
                          "h-full origin-left",
                          b.unlocked ? "bg-[var(--g-yellow)]" : "bg-[var(--g-blue)]",
                        )}
                        style={{ transform: `scaleX(${pct / 100})` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="py-6 text-sm font-medium text-[var(--g-ink-muted)]">
              No badge progress yet. Complete your first round to unlock badges.
            </p>
          )}
        </div>
      )}

      {/* PORTFOLIO */}
      {tab === "portfolio" && (
        <div className="flex flex-col gap-4">
          {portfolio && portfolio.topics.length > 0 ? (
            portfolio.topics.map((t, idx) => (
              <article
                key={`${t.topic}-${idx}`}
                className="flex flex-col gap-3 border border-[var(--g-border)] border-l-4 border-l-[var(--g-green)] bg-[var(--g-surface)] p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="arena-display text-lg text-[var(--g-ink)]">{t.topic}</h2>
                  <span className="text-xs font-semibold text-[var(--g-ink-muted)]">
                    {getLanguageOption(t.language).nativeName} ·{" "}
                    {formatIstDate(t.completedAt) ?? "Completed"}
                  </span>
                </div>

                {t.understood.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {t.understood.map((u) => (
                      <div key={u.name} className="bg-[var(--g-bg)] px-3 py-2">
                        <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--g-green-text)]">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          <span>{u.name}</span>
                        </p>
                        {u.evidence && (
                          <p className="mt-1 text-sm font-medium text-[var(--g-ink)]">
                            &ldquo;{u.evidence}&rdquo;
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {t.toRevisit.length > 0 && (
                  <p className="text-xs font-bold text-[var(--g-coral-text)]">
                    To revisit: {t.toRevisit.join(", ")}
                  </p>
                )}
              </article>
            ))
          ) : (
            <div className="flex flex-col items-start gap-3 py-6">
              <p className="text-sm font-medium text-[var(--g-ink-muted)]">
                Your portfolio builds automatically as you complete rounds.
              </p>
              <Link to="/learn">
                <GameButton variant="blue">Start a new path</GameButton>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* HISTORY WITH DELETE CONFIRMATION */}
      {tab === "history" && (
        <div className="flex flex-col gap-2.5">
          {sessions.length > 0 ? (
            sessions.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 border border-[var(--g-border)] bg-[var(--g-surface)] px-3.5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-[var(--g-ink)]">{s.topic}</p>
                  <p className="text-[11px] font-semibold text-[var(--g-ink-muted)]">
                    {getLanguageOption(s.language).nativeName} ·{" "}
                    {s.mode === "TEACH" ? "Teach it back" : "Tutor"} ·{" "}
                    {formatIstDate(s.createdAt) ?? ""}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Link to={s.status === "COMPLETED" ? `/report/${s.id}` : `/interview/${s.id}`}>
                    <GameButton variant="neutral" size="sm">
                      {s.status === "ACTIVE" && <Play className="h-3.5 w-3.5 fill-current" />}
                      <span>{s.status === "COMPLETED" ? "Report" : "Resume"}</span>
                    </GameButton>
                  </Link>
                  <GameButton
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${s.topic}`}
                    onClick={() => {
                      setDeleteError(null);
                      setDeleteTarget(s);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-[var(--g-coral-text)]" />
                  </GameButton>
                </div>
              </div>
            ))
          ) : (
            <p className="py-6 text-sm font-medium text-[var(--g-ink-muted)]">
              No sessions yet.
            </p>
          )}
        </div>
      )}

      {/* Delete confirmation dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="arena-display">Delete session?</DialogTitle>
            <DialogDescription>
              This permanently removes{" "}
              <strong className="text-[var(--g-ink)]">{deleteTarget?.topic}</strong>, its turns,
              and its report from your account.
            </DialogDescription>
          </DialogHeader>
          {deleteError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3 py-2 text-xs font-bold text-[var(--g-coral-text)]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{deleteError}</span>
            </div>
          )}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <GameButton variant="neutral" disabled={deleting}>
                Cancel
              </GameButton>
            </DialogClose>
            <GameButton variant="coral" disabled={deleting} onClick={handleConfirmDelete}>
              {deleting ? "Deleting…" : "Delete"}
            </GameButton>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
