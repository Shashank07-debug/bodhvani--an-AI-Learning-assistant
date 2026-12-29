import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Flame,
  Lock,
  LogIn,
  Play,
  RotateCcw,
  RotateCw,
  WifiOff,
} from "lucide-react";
import { GameButton } from "@/components/game/GameButton";
import { WindingPath } from "@/components/game/WindingPath";
import { getFriendlyErrorMessage } from "@/lib/api-client";
import { useApi } from "@/lib/api-context";
import { buildHomePathNodes, isTokenExpired } from "@/lib/auth";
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

/**
 * Live Arena Home (`/home`).
 * - Signed out: honest starter path + Sign in + Practice round (zero fake stats).
 * - Signed in: loads ONLY real server data from `/api/progress`, `/api/sessions`,
 *   `/api/reviews/due`, and `/api/profile/portfolio`.
 * - Distinct loading, empty, error, offline, and populated states.
 */
export function HomePage() {
  const api = useApi();
  const online = useOnline();
  const token = useAppStore((s) => s.token);
  const draftTopic = useAppStore((s) => s.draftTopic);

  const isAuthenticated = Boolean(token) && !isTokenExpired(token);

  const progressQuery = useQuery({
    queryKey: ["progress"],
    queryFn: ({ signal }) => api.getProgress(signal),
    enabled: isAuthenticated && online,
  });

  const sessionsQuery = useQuery({
    queryKey: ["sessions"],
    queryFn: ({ signal }) => api.listSessions(signal),
    enabled: isAuthenticated && online,
  });

  const reviewsQuery = useQuery({
    queryKey: ["reviews-due"],
    queryFn: ({ signal }) => api.listDueReviews(signal),
    enabled: isAuthenticated && online,
  });

  const portfolioQuery = useQuery({
    queryKey: ["portfolio"],
    queryFn: ({ signal }) => api.getPortfolio(signal),
    enabled: isAuthenticated && online,
  });

  const completedDatesByTopic = useMemo(() => {
    const map = new Map<string, string>();
    for (const t of portfolioQuery.data?.topics ?? []) {
      map.set(t.topic.toLowerCase(), t.completedAt);
    }
    return map;
  }, [portfolioQuery.data]);

  const pathNodes = useMemo(
    () =>
      buildHomePathNodes({
        sessions: sessionsQuery.data ?? [],
        dueReviews: reviewsQuery.data ?? [],
        completedDatesByTopic,
      }),
    [sessionsQuery.data, reviewsQuery.data, completedDatesByTopic],
  );

  // --- SIGNED OUT STATE (honest starter path, zero fake XP/streaks/badges) ---
  if (!isAuthenticated) {
    const starterNodes = [
      { id: "start", kind: "current" as const, offsetX: -28 },
      { id: "locked-1", kind: "locked" as const, offsetX: 34 },
      { id: "locked-2", kind: "locked" as const, offsetX: -20 },
    ];
    return (
      <section className="flex flex-1 flex-col justify-between gap-5 sm:justify-start sm:gap-8">
        <div className="flex items-stretch gap-3.5 border-b border-[var(--g-border)] pb-4 sm:gap-5 sm:pb-6">
          <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-blue)] sm:w-2.5" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2">
            <h1 className="arena-display text-[clamp(1.85rem,8vw,3.4rem)] text-[var(--g-ink)]">
              Ready to learn?
            </h1>
            <p className="max-w-xl text-sm font-medium leading-relaxed text-[var(--g-ink-muted)] sm:text-base">
              Pick any topic, explain it aloud in your language, and build your learning path.
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center py-1 sm:flex-none sm:py-4">
          <WindingPath
            nodeCount={starterNodes.length}
            activeIndex={0}
            animateDraw
            className="gap-5 py-1 sm:gap-7 sm:py-2"
          >
            {(registerNode) =>
              starterNodes.map((node, i) => {
                const isCurrent = node.kind === "current";
                return (
                  <div
                    key={node.id}
                    style={{ transform: `translateX(${node.offsetX}px)` }}
                    className={cn(
                      "relative z-10 flex items-center gap-3",
                      i === 2 && "hidden sm:flex",
                    )}
                  >
                    <div className="relative flex items-center justify-center">
                      {isCurrent && (
                        <span
                          aria-hidden="true"
                          className="arena-node-ring pointer-events-none absolute inset-0 rounded-[4px] border-2 border-[var(--g-yellow)]"
                        />
                      )}
                      {isCurrent ? (
                        <Link
                          ref={registerNode(i)}
                          to="/interview/sample"
                          aria-label="Try a practice round"
                          className="arena-node-burst inline-flex h-16 w-16 items-center justify-center rounded-[4px] border-2 border-[var(--g-yellow)] bg-[var(--g-blue)] text-[var(--g-on-dark-fill)] transition-transform duration-100 active:scale-95 sm:h-18 sm:w-18"
                        >
                          <Play className="ml-0.5 h-6 w-6 fill-current" />
                        </Link>
                      ) : (
                        <div
                          ref={registerNode(i)}
                          aria-hidden="true"
                          className="arena-node-burst inline-flex h-13 w-13 items-center justify-center rounded-[4px] border border-[var(--g-border)] bg-[var(--g-locked)] text-[var(--g-locked-icon)] sm:h-14 sm:w-14"
                        >
                          <Lock className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    {isCurrent && (
                      <span className="inline-block border-l-2 border-[var(--g-yellow)] bg-[var(--g-surface)] px-2.5 py-1 text-xs font-extrabold whitespace-nowrap text-[var(--g-ink)]">
                        Practice round
                      </span>
                    )}
                  </div>
                );
              })
            }
          </WindingPath>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:max-w-xl sm:flex-row">
          <Link to="/login?returnTo=/home" className="w-full sm:w-auto">
            <GameButton variant="blue" size="lg" fullWidth>
              <LogIn className="h-4 w-4" />
              <span>Log in</span>
            </GameButton>
          </Link>
          <Link to="/signup?returnTo=/home" className="w-full sm:w-auto">
            <GameButton variant="green" size="lg" fullWidth>
              <span>Sign up</span>
            </GameButton>
          </Link>
          <Link to="/interview/sample" className="w-full sm:w-auto">
            <GameButton variant="neutral" size="lg" fullWidth>
              <span>Practice round</span>
            </GameButton>
          </Link>
        </div>
      </section>
    );
  }

  const isLoading =
    online &&
    (progressQuery.isPending || sessionsQuery.isPending || reviewsQuery.isPending) &&
    !progressQuery.data;

  const firstError =
    progressQuery.error ??
    sessionsQuery.error ??
    reviewsQuery.error ??
    portfolioQuery.error ??
    null;

  const refetchAll = () => {
    void progressQuery.refetch();
    void sessionsQuery.refetch();
    void reviewsQuery.refetch();
    void portfolioQuery.refetch();
  };

  // --- OFFLINE STATE ---
  if (!online && !progressQuery.data) {
    return (
      <section className="flex flex-1 flex-col items-start justify-center gap-4 py-8">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-[3px] bg-[var(--g-coral)] text-[var(--g-on-bright-fill)]">
          <WifiOff className="h-6 w-6" />
        </div>
        <h1 className="arena-display text-2xl text-[var(--g-ink)] sm:text-3xl">
          You are offline
        </h1>
        <p className="max-w-md text-sm font-medium text-[var(--g-ink-muted)]">
          Reconnect to load your XP, streak, due reviews, and learning path.
        </p>
        <Link to="/interview/sample">
          <GameButton variant="neutral">Try a practice round</GameButton>
        </Link>
      </section>
    );
  }

  // --- LOADING SKELETON (layout-matched, CLS = 0) ---
  if (isLoading) {
    return (
      <section aria-busy="true" aria-label="Loading home" className="flex flex-1 flex-col gap-5">
        <div className="grid grid-cols-3 gap-2">
          <div className="h-16 bg-[var(--g-surface)]" />
          <div className="h-16 bg-[var(--g-surface)]" />
          <div className="h-16 bg-[var(--g-surface)]" />
        </div>
        <div className="h-2.5 w-full bg-[var(--g-surface)]" />
        <div className="flex flex-1 flex-col items-center justify-center gap-6 py-4">
          <div className="h-16 w-16 rounded-[4px] bg-[var(--g-surface)]" />
          <div className="h-14 w-14 translate-x-7 rounded-[4px] bg-[var(--g-surface)]" />
          <div className="h-14 w-14 -translate-x-5 rounded-[4px] bg-[var(--g-surface)]" />
        </div>
        <div className="h-12 w-full bg-[var(--g-surface)]" />
      </section>
    );
  }

  // --- ERROR STATE ---
  if (firstError && !progressQuery.data) {
    return (
      <section className="flex flex-1 flex-col items-start justify-center gap-4 py-8">
        <div
          role="alert"
          className="flex w-full max-w-lg items-start gap-2.5 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] p-4 text-sm font-bold text-[var(--g-coral-text)]"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{getFriendlyErrorMessage(firstError)}</span>
        </div>
        <GameButton variant="blue" onClick={refetchAll}>
          <RotateCcw className="h-4 w-4" />
          <span>Retry</span>
        </GameButton>
      </section>
    );
  }

  const progress = progressQuery.data;
  const sessions = sessionsQuery.data ?? [];
  const dueReviews = reviewsQuery.data ?? [];
  const xpInLevel = progress ? 200 - progress.xpToNextLevel : 0;
  const levelPct = progress ? Math.max(0, Math.min(100, (xpInLevel / 200) * 100)) : 0;
  const activeSession = sessions.find((s) => s.status === "ACTIVE");
  const isEmpty = sessions.length === 0 && dueReviews.length === 0;
  const firstActiveIdx = Math.max(
    0,
    pathNodes.findIndex((n) => n.kind === "current" || n.kind === "revise"),
  );

  return (
    <section className="flex flex-1 flex-col gap-4 sm:gap-6">
      {/* Real server HUD strip */}
      {progress && (
        <div className="flex flex-col gap-2.5 border-b border-[var(--g-border)] pb-4">
          <div className="grid grid-cols-3 gap-2 tabular-nums">
            <div
              className={cn(
                "border px-3 py-2",
                progress.studiedToday
                  ? "border-[var(--g-yellow)] bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]"
                  : "border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-ink)]",
              )}
            >
              <div className="flex items-center gap-1 text-[11px] font-bold opacity-80">
                <Flame className="h-3.5 w-3.5 shrink-0" />
                <span>Streak</span>
              </div>
              <p className="arena-display mt-0.5 text-xl">{progress.streak}</p>
            </div>

            <div className="border border-[var(--g-border)] bg-[var(--g-surface)] px-3 py-2">
              <p className="text-[11px] font-bold text-[var(--g-ink-muted)]">XP</p>
              <p className="arena-display mt-0.5 text-xl text-[var(--g-yellow-text)]">
                {progress.xp}
              </p>
            </div>

            <div className="border border-[var(--g-border)] bg-[var(--g-surface)] px-3 py-2">
              <p className="text-[11px] font-bold text-[var(--g-ink-muted)]">Level</p>
              <p className="arena-display mt-0.5 text-xl text-[var(--g-green-text)]">
                {progress.level}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-[var(--g-ink-muted)] tabular-nums">
              <span>Level {progress.level}</span>
              <span>
                {xpInLevel} / 200 · {progress.xpToNextLevel} XP to Level {progress.level + 1}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden bg-[var(--g-surface-muted)]">
              <div
                className="h-full origin-left bg-[var(--g-green)] transition-transform duration-300"
                style={{ transform: `scaleX(${levelPct / 100})` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Partial error notice if a secondary query failed */}
      {firstError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3.5 py-2.5 text-xs font-bold text-[var(--g-coral-text)]"
        >
          <div className="flex min-w-0 items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{getFriendlyErrorMessage(firstError)}</span>
          </div>
          <button
            type="button"
            onClick={refetchAll}
            className="min-h-8 shrink-0 cursor-pointer underline underline-offset-4"
          >
            Retry
          </button>
        </div>
      )}

      {/* Revision quest strip (only when real due reviews exist) */}
      {dueReviews.length > 0 && (
        <Link
          to="/revise"
          className="ui-transition flex min-h-12 items-center justify-between gap-3 border-l-4 border-[var(--g-coral)] bg-[var(--g-surface)] px-3.5 py-2.5 hover:bg-[var(--g-surface-muted)]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <RotateCw className="h-4.5 w-4.5 shrink-0 text-[var(--g-coral-text)]" />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-[var(--g-ink)] tabular-nums">
                {dueReviews.length} review{dueReviews.length === 1 ? "" : "s"} due today
              </p>
              <p className="truncate text-xs font-medium text-[var(--g-ink-muted)]">
                {dueReviews[0]?.concept}
                {dueReviews.length > 1 ? ` +${dueReviews.length - 1} more` : ""}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--g-coral-text)]" />
        </Link>
      )}

      {/* Draft topic carried over from onboarding (never auto-creates a session) */}
      {draftTopic && isEmpty && (
        <div className="flex items-center justify-between gap-3 border-l-4 border-[var(--g-blue)] bg-[var(--g-surface)] px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[var(--g-blue-text)]">Draft topic saved</p>
            <p className="truncate text-sm font-extrabold text-[var(--g-ink)]">{draftTopic}</p>
          </div>
          <Link to="/learn">
            <GameButton variant="blue" size="sm">
              Open
            </GameButton>
          </Link>
        </div>
      )}

      {/* Honest empty state vs live winding learning path */}
      {isEmpty ? (
        <div className="flex flex-1 flex-col items-start justify-center gap-3 py-4">
          <h2 className="arena-display text-2xl text-[var(--g-ink)]">
            Your path starts here
          </h2>
          <p className="max-w-md text-sm font-medium leading-relaxed text-[var(--g-ink-muted)]">
            No completed sessions yet. Start a topic or try a practice round to unlock your first node.
          </p>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center py-2">
          <WindingPath
            nodeCount={pathNodes.length}
            activeIndex={firstActiveIdx}
            animateDraw
            className="gap-5 py-1 sm:gap-6"
          >
            {(registerNode) =>
              pathNodes.map((node, i) => {
                const offsetX = i % 3 === 0 ? -24 : i % 3 === 1 ? 28 : -8;
                const isCurrent = node.kind === "current";
                const isRevise = node.kind === "revise";
                const isDone = node.kind === "completed";
                const isLocked = node.kind === "locked";

                const nodeBoxClass = isCurrent
                  ? "border-2 border-[var(--g-yellow)] bg-[var(--g-blue)] text-[var(--g-on-dark-fill)] h-16 w-16"
                  : isRevise
                    ? "border-2 border-[var(--g-coral)] bg-[var(--g-coral)] text-[var(--g-on-bright-fill)] h-14 w-14"
                    : isDone
                      ? "border-2 border-[var(--g-green)] bg-[var(--g-green)] text-[var(--g-on-bright-fill)] h-14 w-14"
                      : "border border-[var(--g-border)] bg-[var(--g-locked)] text-[var(--g-locked-icon)] h-12 w-12";

                return (
                  <div
                    key={node.id}
                    style={{ transform: `translateX(${offsetX}px)` }}
                    className="relative z-10 flex items-center gap-3"
                  >
                    <div className="relative flex items-center justify-center">
                      {isCurrent && (
                        <span
                          aria-hidden="true"
                          className="arena-node-ring pointer-events-none absolute inset-0 rounded-[4px] border-2 border-[var(--g-yellow)]"
                        />
                      )}
                      {isLocked || !node.to ? (
                        <div
                          ref={registerNode(i)}
                          aria-hidden="true"
                          className={cn(
                            "arena-node-burst inline-flex items-center justify-center rounded-[4px]",
                            nodeBoxClass,
                          )}
                        >
                          <Lock className="h-4.5 w-4.5" />
                        </div>
                      ) : (
                        <Link
                          ref={registerNode(i)}
                          to={node.to}
                          aria-label={node.title}
                          className={cn(
                            "arena-node-burst inline-flex items-center justify-center rounded-[4px] transition-transform duration-100 active:scale-95",
                            nodeBoxClass,
                          )}
                        >
                          {isDone ? (
                            <Check className="h-5 w-5" strokeWidth={3} />
                          ) : isRevise ? (
                            <RotateCw className="h-5 w-5" strokeWidth={2.5} />
                          ) : (
                            <Play className="ml-0.5 h-5 w-5 fill-current" />
                          )}
                        </Link>
                      )}
                    </div>

                    {!isLocked && (
                      <div className="max-w-44 min-w-0 border-l-2 border-[var(--g-border-lip)] bg-[var(--g-surface)] px-2.5 py-1">
                        <p className="truncate text-xs font-extrabold text-[var(--g-ink)]">
                          {node.title}
                        </p>
                        {node.meta && (
                          <p className="truncate text-[11px] font-semibold text-[var(--g-ink-muted)]">
                            {node.meta}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            }
          </WindingPath>
        </div>
      )}

      {/* Thumb-reach primary actions */}
      <div className="flex w-full flex-col gap-2.5 sm:max-w-lg sm:flex-row">
        {activeSession ? (
          <Link to={`/interview/${activeSession.id}`} className="w-full sm:w-auto">
            <GameButton variant="blue" size="lg" fullWidth>
              <span className="truncate">Continue: {activeSession.topic}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </GameButton>
          </Link>
        ) : (
          <Link to="/learn" className="w-full sm:w-auto">
            <GameButton variant="blue" size="lg" fullWidth>
              <span>Start a new path</span>
              <ArrowRight className="h-4 w-4" />
            </GameButton>
          </Link>
        )}

        <Link to="/interview/sample" className="w-full sm:w-auto">
          <GameButton variant="neutral" size="lg" fullWidth>
            <span>Try a practice round</span>
          </GameButton>
        </Link>
      </div>
    </section>
  );
}
