import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Check, Lock, LogIn, Play, RotateCw } from "lucide-react";
import { GameButton } from "@/components/game/GameButton";
import { WindingPath } from "@/components/game/WindingPath";
import { useApi } from "@/lib/api-context";
import { isTokenExpired } from "@/lib/auth";
import { getLanguageOption } from "@/lib/languages";
import { getReviewDayForStage } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

type MapFilter = "all" | "active" | "completed" | "revise";

interface MapItem {
  id: string;
  kind: "completed" | "revise" | "current" | "locked";
  title: string;
  subtitle?: string;
  to?: string;
}

/**
 * Learning Map (`/map`) — full winding track built solely from real
 * backend sessions and due reviews. Never invents fake curriculum nodes.
 */
export function LearningMapPage() {
  const api = useApi();
  const token = useAppStore((s) => s.token);
  const isAuthenticated = Boolean(token) && !isTokenExpired(token);
  const [filter, setFilter] = useState<MapFilter>("all");

  const sessionsQuery = useQuery({
    queryKey: ["sessions"],
    queryFn: ({ signal }) => api.listSessions(signal),
    enabled: isAuthenticated,
  });

  const reviewsQuery = useQuery({
    queryKey: ["reviews-due"],
    queryFn: ({ signal }) => api.listDueReviews(signal),
    enabled: isAuthenticated,
  });

  const allItems = useMemo<MapItem[]>(() => {
    const items: MapItem[] = [];
    for (const s of sessionsQuery.data ?? []) {
      if (s.status === "COMPLETED") {
        items.push({
          id: `c-${s.id}`,
          kind: "completed",
          title: s.topic,
          subtitle: `${getLanguageOption(s.language).nativeName} · Completed`,
          to: `/report/${s.id}`,
        });
      }
    }
    for (const r of reviewsQuery.data ?? []) {
      items.push({
        id: `r-${r.sessionId}-${r.concept}`,
        kind: "revise",
        title: r.concept,
        subtitle: `Day ${getReviewDayForStage(r.stage)} review · ${r.topic}`,
        to: "/revise",
      });
    }
    for (const s of sessionsQuery.data ?? []) {
      if (s.status === "ACTIVE") {
        items.push({
          id: `a-${s.id}`,
          kind: "current",
          title: s.topic,
          subtitle: `${getLanguageOption(s.language).nativeName} · In progress`,
          to: `/interview/${s.id}`,
        });
      }
    }
    return items;
  }, [sessionsQuery.data, reviewsQuery.data]);

  const filtered = useMemo(() => {
    const base =
      filter === "all"
        ? allItems
        : allItems.filter((it) =>
            filter === "active"
              ? it.kind === "current"
              : filter === "completed"
                ? it.kind === "completed"
                : it.kind === "revise",
          );
    if (filter === "all") {
      return [
        ...base,
        { id: "future-1", kind: "locked" as const, title: "" },
        { id: "future-2", kind: "locked" as const, title: "" },
      ];
    }
    return base;
  }, [allItems, filter]);

  if (!isAuthenticated) {
    return (
      <section className="flex flex-1 flex-col gap-5">
        <div className="flex items-stretch gap-3.5 border-b border-[var(--g-border)] pb-4">
          <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-blue)] sm:w-2.5" />
          <div>
            <h1 className="arena-display text-[clamp(1.85rem,7.8vw,3rem)] text-[var(--g-ink)]">
              Learning map
            </h1>
            <p className="mt-1 text-sm font-medium text-[var(--g-ink-muted)]">
              Sign in to see every completed topic, active round, and due review on one map.
            </p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <Link to="/login?returnTo=/map">
            <GameButton variant="blue">
              <LogIn className="h-4 w-4" />
              <span>Log in</span>
            </GameButton>
          </Link>
          <Link to="/interview/sample">
            <GameButton variant="neutral">Practice round</GameButton>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-1 flex-col gap-5">
      <div className="flex items-stretch gap-3.5 border-b border-[var(--g-border)] pb-4">
        <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-blue)] sm:w-2.5" />
        <div className="min-w-0 flex-1">
          <h1 className="arena-display text-[clamp(1.85rem,7.8vw,3rem)] text-[var(--g-ink)]">
            Learning map
          </h1>
          <p className="mt-1 text-sm font-medium text-[var(--g-ink-muted)]">
            Built from your real rounds and due reviews.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter map nodes">
        {(
          [
            { id: "all", label: "All" },
            { id: "active", label: "Active" },
            { id: "completed", label: "Completed" },
            { id: "revise", label: "Due review" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            aria-pressed={filter === tab.id}
            className={cn(
              "ui-transition min-h-11 cursor-pointer rounded-[3px] border px-3 text-xs font-extrabold",
              filter === tab.id
                ? "border-[var(--g-yellow)] bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]"
                : "border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-ink)] hover:border-[var(--g-border-lip)]",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-1 flex-col items-start justify-center gap-3 py-6">
          <p className="text-sm font-semibold text-[var(--g-ink-muted)]">
            Nothing here yet for this filter.
          </p>
          <Link to="/learn">
            <GameButton variant="blue">Start a new path</GameButton>
          </Link>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center py-2">
          <WindingPath nodeCount={filtered.length} animateDraw className="gap-5 py-2">
            {(registerNode) =>
              filtered.map((node, i) => {
                const offsetX = i % 3 === 0 ? -24 : i % 3 === 1 ? 26 : -6;
                const isLocked = node.kind === "locked";
                const boxCls =
                  node.kind === "completed"
                    ? "border-2 border-[var(--g-green)] bg-[var(--g-green)] text-[var(--g-on-bright-fill)] h-14 w-14"
                    : node.kind === "revise"
                      ? "border-2 border-[var(--g-coral)] bg-[var(--g-coral)] text-[var(--g-on-bright-fill)] h-14 w-14"
                      : node.kind === "current"
                        ? "border-2 border-[var(--g-yellow)] bg-[var(--g-blue)] text-[var(--g-on-dark-fill)] h-16 w-16"
                        : "border border-[var(--g-border)] bg-[var(--g-locked)] text-[var(--g-locked-icon)] h-12 w-12";

                return (
                  <div
                    key={node.id}
                    style={{ transform: `translateX(${offsetX}px)` }}
                    className="relative z-10 flex items-center gap-3"
                  >
                    {isLocked || !node.to ? (
                      <div
                        ref={registerNode(i)}
                        aria-hidden="true"
                        className={cn(
                          "arena-node-burst inline-flex items-center justify-center rounded-[4px]",
                          boxCls,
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
                          "arena-node-burst inline-flex items-center justify-center rounded-[4px]",
                          boxCls,
                        )}
                      >
                        {node.kind === "completed" ? (
                          <Check className="h-5 w-5" strokeWidth={3} />
                        ) : node.kind === "revise" ? (
                          <RotateCw className="h-5 w-5" strokeWidth={2.5} />
                        ) : (
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        )}
                      </Link>
                    )}

                    {!isLocked && (
                      <div className="max-w-44 min-w-0 border-l-2 border-[var(--g-border-lip)] bg-[var(--g-surface)] px-2.5 py-1">
                        <p className="truncate text-xs font-extrabold text-[var(--g-ink)]">
                          {node.title}
                        </p>
                        {node.subtitle && (
                          <p className="truncate text-[11px] font-semibold text-[var(--g-ink-muted)]">
                            {node.subtitle}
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
    </section>
  );
}
