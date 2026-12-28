import { useEffect, useRef } from "react";
import gsap from "gsap";
import {
  Check,
  Flame,
  Home,
  Lock,
  MessageSquareText,
  Play,
  RotateCw,
  User,
  Zap,
} from "lucide-react";
import { BodhvaniMascot } from "@/components/game/BodhvaniMascot";
import { GameButton, LevelNode } from "@/components/game/GameButton";
import { WindingPath } from "@/components/game/WindingPath";
import { cn } from "@/lib/utils";
import { buildHomePath, type GameMockupCopy, REAL_XP_DEMO } from "./mockup-data";

export interface HomeMockupProps {
  copy: GameMockupCopy;
  onStartInterview: () => void;
  onOpenReward: () => void;
}

/**
 * Phase 1 Home Mockup (updated with Phase 2 fixes):
 * - Winding dashed SVG path passes through the EXACT center of each node circle
 *   at every width via WindingPath ResizeObserver measurements.
 * - Larger mascot (86px) positioned neatly beside the current node without
 *   pulling the node off its path center.
 * - Uses only backend-available data: past session, due review, nextTopic, unnamed locks.
 */
export function HomeMockup({ copy, onStartInterview, onOpenReward }: HomeMockupProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pathNodes = buildHomePath(copy);
  const beforePct = (REAL_XP_DEMO.beforeInLevel / 200) * 100;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".home-node-item", {
          opacity: 0,
          scale: 0.9,
          duration: 0.42,
          stagger: 0.06,
          ease: "back.out(1.4)",
          clearProps: "opacity",
        });
        gsap.to(".current-node-ring", {
          scale: 1.12,
          opacity: 0.25,
          duration: 1.1,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });
    }, root);
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      data-game-mock="true"
      className="flex h-dvh w-full flex-col bg-[var(--g-bg)] text-[var(--g-ink)]"
    >
      {/* Top game HUD bar */}
      <header className="pt-safe shrink-0 border-b-2 border-[var(--g-border)] bg-[var(--g-bg)]">
        <div className="mx-auto flex w-full max-w-md flex-col gap-2 px-4 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="inline-flex min-h-9 items-center gap-1.5 rounded-full border-2 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3 text-sm font-bold text-[var(--g-ink)] tabular-nums">
                <Flame className="h-4 w-4 text-[var(--g-coral-text)]" strokeWidth={2.5} />
                <span>{REAL_XP_DEMO.streak}</span>
              </div>
              <div className="inline-flex min-h-9 items-center gap-1.5 rounded-full border-2 border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-3 text-sm font-bold text-[var(--g-ink)] tabular-nums">
                <Zap className="h-4 w-4 text-[var(--g-yellow-text)]" strokeWidth={2.5} />
                <span>{REAL_XP_DEMO.beforeXp} XP</span>
              </div>
            </div>

            <span className="rounded-full border border-[var(--g-border)] bg-[var(--g-surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--g-ink-muted)]">
              {copy.sampleBanner}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="shrink-0 text-xs font-bold text-[var(--g-ink)] tabular-nums">
              {copy.levelLabel} {REAL_XP_DEMO.beforeLevel}
            </span>
            <div
              role="progressbar"
              aria-valuenow={REAL_XP_DEMO.beforeInLevel}
              aria-valuemin={0}
              aria-valuemax={200}
              aria-label={copy.xpToNext}
              className="h-3 flex-1 overflow-hidden rounded-full border border-[var(--g-border)] bg-[var(--g-surface-muted)]"
            >
              <div
                className="h-full origin-left rounded-full bg-[var(--g-green)]"
                style={{ width: `${beforePct}%` }}
              />
            </div>
            <span className="shrink-0 text-xs font-semibold text-[var(--g-ink-muted)] tabular-nums">
              {REAL_XP_DEMO.beforeInLevel}/200
            </span>
          </div>
        </div>
      </header>

      {/* Main scrollable game canvas */}
      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-md flex-col gap-3.5 px-4 py-3">
          {/* Today's revision quest */}
          <section
            aria-label={copy.revisionQuestTitle}
            className="chunky-press-surface flex items-center justify-between gap-3 rounded-2xl border-[var(--g-coral)] border-b-[var(--g-coral-lip)] bg-[var(--g-coral-soft)] p-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--g-coral)] text-[var(--g-on-bright-fill)]">
                <RotateCw className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold text-[var(--g-ink)]">
                  {copy.revisionQuestTitle}
                </h2>
                <p className="text-xs font-medium text-[var(--g-ink-muted)] tabular-nums">
                  {copy.revisionQuestMeta}
                </p>
              </div>
            </div>
            <GameButton
              variant="coral"
              size="sm"
              className="shrink-0"
              onClick={onOpenReward}
            >
              {copy.revisionQuestAction}
            </GameButton>
          </section>

          {/* Winding concept path — SVG trail measured directly through each node center */}
          <section aria-labelledby="mock-path-heading" className="flex flex-col items-center">
            <div className="mb-1.5 flex w-full items-center justify-between">
              <h1 id="mock-path-heading" className="text-lg font-extrabold text-[var(--g-ink)]">
                {copy.pathTitle}
              </h1>
              <span className="text-xs font-semibold text-[var(--g-ink-muted)] tabular-nums">
                {copy.xpToNext}
              </span>
            </div>

            <WindingPath nodeCount={pathNodes.length} className="gap-5 py-3">
              {(registerNode) =>
                pathNodes.map((node, index) => {
                  const isCurrent = node.kind === "current";
                  const isRevise = node.kind === "revise";
                  const isCompleted = node.kind === "completed";
                  const isLocked = node.kind === "locked";

                  return (
                    <div
                      key={node.id}
                      style={{ transform: `translateX(${node.offsetX}px)` }}
                      className="home-node-item relative z-10 flex flex-col items-center gap-1.5"
                    >
                      <div className="relative flex items-center justify-center">
                        {/* Larger mascot sits beside the node without shifting node center */}
                        {isCurrent && (
                          <div className="pointer-events-none absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2">
                            <BodhvaniMascot state="idle" size={88} />
                          </div>
                        )}

                        {isCurrent && (
                          <span
                            aria-hidden="true"
                            className="current-node-ring pointer-events-none absolute -inset-2 rounded-full border-4 border-[var(--g-blue)] opacity-60"
                          />
                        )}

                        <LevelNode
                          ref={registerNode(index)}
                          kind={node.kind}
                          size={isCurrent ? "lg" : "md"}
                          className={isCurrent ? "h-17 w-17" : "h-14 w-14"}
                          aria-label={
                            isLocked
                              ? "Locked future session"
                              : `${node.label ?? ""} (${node.sublabel ?? ""})`
                          }
                          onClick={
                            isCurrent
                              ? onStartInterview
                              : isCompleted
                                ? onOpenReward
                                : undefined
                          }
                        >
                          {isCompleted ? (
                            <Check className="h-6 w-6" strokeWidth={3} />
                          ) : isRevise ? (
                            <RotateCw className="h-5 w-5" strokeWidth={2.75} />
                          ) : isCurrent ? (
                            <Play className="ml-0.5 h-6 w-6 fill-current" />
                          ) : (
                            <Lock className="h-5 w-5" strokeWidth={2.5} />
                          )}
                        </LevelNode>
                      </div>

                      {!isLocked && (
                        <div className="max-w-36 rounded-xl border border-[var(--g-border)] bg-[var(--g-surface)] px-2.5 py-0.5 text-center">
                          <p className="text-xs font-bold leading-snug text-[var(--g-ink)]">
                            {node.label}
                          </p>
                          {node.sublabel && (
                            <p
                              className={cn(
                                "text-[11px] font-semibold leading-tight",
                                isRevise
                                  ? "text-[var(--g-coral-text)]"
                                  : isCompleted
                                    ? "text-[var(--g-green-text)]"
                                    : "text-[var(--g-blue-text)]",
                              )}
                            >
                              {node.sublabel}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              }
            </WindingPath>
          </section>
        </div>
      </main>

      {/* Primary Start button + bottom nav */}
      <div className="pb-safe shrink-0 border-t-2 border-[var(--g-border)] bg-[var(--g-bg)]">
        <div className="mx-auto flex w-full max-w-md flex-col gap-2 px-4 pt-2.5">
          <GameButton variant="blue" size="lg" fullWidth onClick={onStartInterview}>
            <Play className="h-5 w-5 fill-current" />
            <span>
              {copy.startBtn}: {copy.nextTopicTitle}
            </span>
          </GameButton>

          <nav aria-label="Game navigation" className="grid grid-cols-4 pt-0.5">
            {[
              { id: "home", label: copy.navHome, icon: Home, active: true },
              { id: "revise", label: copy.navRevise, icon: RotateCw, active: false },
              { id: "teach", label: copy.navTeach, icon: MessageSquareText, active: false },
              { id: "me", label: copy.navMe, icon: User, active: false },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.id === "me" ? onOpenReward : undefined}
                  className={cn(
                    "flex min-h-12 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold",
                    item.active
                      ? "text-[var(--g-blue-text)]"
                      : "text-[var(--g-ink-muted)] hover:bg-[var(--g-surface-muted)]",
                  )}
                >
                  <Icon className="h-5 w-5" strokeWidth={item.active ? 2.6 : 2} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
