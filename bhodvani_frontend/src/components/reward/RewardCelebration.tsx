import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Award, Check, FastForward, Flame, RotateCcw } from "lucide-react";
import { GameButton } from "@/components/game/GameButton";
import type { ProgressDelta } from "@/lib/progress";
import type { ReportResponse } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export interface RewardCelebrationProps {
  topic: string;
  report: ReportResponse;
  delta: ProgressDelta | null;
  /** Optional slot for next action buttons (e.g. home, next topic, study helper). */
  footerActions?: React.ReactNode;
}

/**
 * Arena Reward Celebration built purely from real backend data:
 * - Rolling XP counter (GSAP numeric tween, exact `beforeXp -> afterXp` when snapshot exists).
 * - Full-screen flat Voltage Gold level-up takeover ONLY when `delta.leveledUp === true`
 *   (skippable via button / click / Escape, < 1.5s, GSAP `autoAlpha` + `display: none`).
 * - Verbatim evidence quote cards fly into place cleanly (whole card/line, never letter-split).
 * - Shows newly unlocked real badges returned by `GET /api/progress` diff.
 * - Never invents XP, badges, or concept evidence.
 */
export function RewardCelebration({
  topic,
  report,
  delta,
  footerActions,
}: RewardCelebrationProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const xpNumRef = useRef<HTMLSpanElement | null>(null);
  const [takeoverVisible, setTakeoverVisible] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  const hasDelta = Boolean(delta && delta.xpEarned > 0);
  const shouldTakeover = Boolean(delta?.leveledUp);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: reduce)", () => {
        setTakeoverVisible(false);
        if (shouldTakeover) {
          gsap.set(".rw-takeover", { autoAlpha: 0, display: "none" });
        }
        if (xpNumRef.current && delta) {
          xpNumRef.current.textContent = String(delta.afterXp);
        }
        if (delta) {
          gsap.set(".rw-bar-fill", { scaleX: delta.afterInLevel / 200 });
        }
        gsap.set(".rw-quote-card, .rw-badge-card, .rw-earned-chip", {
          opacity: 1,
          x: 0,
          y: 0,
        });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        setTakeoverVisible(false);
        const tl = gsap.timeline();
        tlRef.current = tl;

        gsap.set(".rw-quote-card", { opacity: 0, x: -36, y: 12 });
        gsap.set(".rw-badge-card", { opacity: 0, y: 16 });
        gsap.set(".rw-earned-chip", { opacity: hasDelta ? 0 : 1, y: hasDelta ? 10 : 0 });

        if (delta && xpNumRef.current) {
          const counter = { val: hasDelta ? delta.beforeXp : delta.afterXp };
          xpNumRef.current.textContent = String(Math.round(counter.val));

          if (hasDelta) {
            tl.to(
              ".rw-earned-chip",
              { opacity: 1, y: 0, duration: 0.22, ease: "power3.out" },
              0.04,
            );
            tl.to(
              counter,
              {
                val: delta.afterXp,
                duration: 0.8,
                ease: "power3.out",
                onUpdate: () => {
                  if (xpNumRef.current) {
                    xpNumRef.current.textContent = String(Math.round(counter.val));
                  }
                },
              },
              0.08,
            );
          }

          gsap.set(".rw-bar-fill", {
            scaleX: (hasDelta ? delta.beforeInLevel : delta.afterInLevel) / 200,
          });

          if (shouldTakeover) {
            tl.to(".rw-bar-fill", { scaleX: 1, duration: 0.55, ease: "power3.out" }, 0.08);
            tl.set(".rw-takeover", { display: "flex", xPercent: -104, autoAlpha: 1 }, 0.72);
            tl.call(() => setTakeoverVisible(true), undefined, 0.72);
            tl.to(
              ".rw-takeover",
              { xPercent: 0, duration: 0.24, ease: "power4.inOut" },
              0.72,
            );
            tl.to(
              ".rw-takeover",
              { xPercent: 104, autoAlpha: 0, duration: 0.26, ease: "power4.inOut" },
              1.68,
            );
            tl.set(".rw-takeover", { display: "none" }, 1.94);
            tl.call(() => setTakeoverVisible(false), undefined, 1.94);
            tl.fromTo(
              ".rw-bar-fill",
              { scaleX: 0 },
              {
                scaleX: delta.afterInLevel / 200,
                duration: 0.42,
                ease: "power3.out",
                immediateRender: false,
              },
              1.88,
            );
          } else if (hasDelta) {
            tl.to(
              ".rw-bar-fill",
              {
                scaleX: delta.afterInLevel / 200,
                duration: 0.65,
                ease: "power3.out",
              },
              0.12,
            );
          }
        }

        const revealAt = shouldTakeover ? 1.92 : hasDelta ? 0.55 : 0.08;
        tl.to(
          ".rw-quote-card",
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.3,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          },
          revealAt,
        );
        tl.to(
          ".rw-badge-card",
          {
            opacity: 1,
            y: 0,
            duration: 0.26,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          },
          revealAt + 0.14,
        );
      });
    }, root);

    return () => {
      tlRef.current = null;
      mm.revert();
      ctx.revert();
    };
  }, [delta, hasDelta, shouldTakeover, replayKey]);

  const skipAnimation = () => {
    tlRef.current?.progress(1);
    setTakeoverVisible(false);
  };

  useEffect(() => {
    if (!takeoverVisible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skipAnimation();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [takeoverVisible]);

  const understoodCount = report.concepts.filter((c) => c.state === "UNDERSTOOD").length;
  const totalConcepts = report.concepts.length;

  return (
    <div ref={rootRef} className="flex flex-col gap-5">
      {/* Full-screen flat Voltage Gold level-up takeover (ONLY when real level increased) */}
      {shouldTakeover && delta && (
        <div
          role="button"
          tabIndex={takeoverVisible ? 0 : -1}
          aria-hidden={!takeoverVisible}
          aria-label={`Level ${delta.afterLevel} unlocked — Skip`}
          onClick={skipAnimation}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") skipAnimation();
          }}
          className={cn(
            "rw-takeover invisible fixed inset-0 z-50 hidden cursor-pointer flex-col items-center justify-center bg-[var(--g-yellow)] px-6 text-[var(--g-on-bright-fill)]",
            takeoverVisible ? "pointer-events-auto" : "pointer-events-none",
          )}
        >
          <span aria-hidden="true" className="absolute top-6 left-6 h-8 w-8 border-t-4 border-l-4 border-[var(--g-on-bright-fill)]" />
          <span aria-hidden="true" className="absolute top-6 right-6 h-8 w-8 border-t-4 border-r-4 border-[var(--g-on-bright-fill)]" />
          <span aria-hidden="true" className="absolute bottom-6 left-6 h-8 w-8 border-b-4 border-l-4 border-[var(--g-on-bright-fill)]" />
          <span aria-hidden="true" className="absolute right-6 bottom-6 h-8 w-8 border-r-4 border-b-4 border-[var(--g-on-bright-fill)]" />

          <span className="bg-[var(--g-on-bright-fill)] px-3 py-1 text-xs font-extrabold tracking-widest text-[var(--g-yellow)]">
            LEVEL UP
          </span>
          <p className="arena-display mt-4 text-[clamp(3rem,14vw,7rem)] text-[var(--g-on-bright-fill)] tabular-nums">
            LEVEL {delta.afterLevel}
          </p>
          <p className="mt-2 text-sm font-extrabold text-[var(--g-on-bright-fill)] tabular-nums">
            {delta.afterXp} XP · {delta.xpToNextLevel} XP to Level {delta.afterLevel + 1}
          </p>
          <span className="mt-7 inline-flex items-center gap-1.5 border-2 border-[var(--g-on-bright-fill)] px-4 py-2 text-xs font-extrabold">
            <FastForward className="h-3.5 w-3.5" />
            <span>Skip</span>
          </span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--g-border)] pb-4">
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 bg-[var(--g-green)] px-2.5 py-1 text-xs font-extrabold text-[var(--g-on-bright-fill)]">
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
            <span>Round completed</span>
          </span>
          <h1 className="arena-display mt-2.5 text-[clamp(1.75rem,7.5vw,2.9rem)] text-[var(--g-ink)]">
            {topic}
          </h1>
          {totalConcepts > 0 && (
            <p className="mt-1 text-xs font-bold text-[var(--g-ink-muted)] tabular-nums">
              {understoodCount} of {totalConcepts} concepts understood
            </p>
          )}
        </div>

        {(hasDelta || shouldTakeover) && (
          <GameButton
            variant="ghost"
            size="sm"
            onClick={() => setReplayKey((k) => k + 1)}
            aria-label="Replay reward animation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </GameButton>
        )}
      </div>

      {/* Real XP & Level bar (only when server progress is available) */}
      {delta && (
        <div className="grid grid-cols-1 gap-4 border-b border-[var(--g-border)] pb-5 sm:grid-cols-[auto_1fr] sm:items-end sm:gap-7">
          <div>
            <p className="arena-label text-[11px] text-[var(--g-ink-muted)]">
              Total XP
            </p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span
                ref={xpNumRef}
                className="arena-display text-[clamp(2.8rem,12vw,4.5rem)] text-[var(--g-yellow-text)] tabular-nums"
              >
                {delta.afterXp}
              </span>
              <span className="arena-display text-xl text-[var(--g-ink-muted)]">XP</span>
            </div>
            {hasDelta && (
              <span className="rw-earned-chip mt-1 inline-block bg-[var(--g-yellow)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--g-on-bright-fill)] tabular-nums">
                +{delta.xpEarned} XP
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between text-sm font-extrabold tabular-nums">
              <span className="text-[var(--g-ink)]">Level {delta.afterLevel}</span>
              <span className="text-[var(--g-green-text)]">{delta.afterInLevel} / 200</span>
            </div>
            <div className="h-3 w-full overflow-hidden bg-[var(--g-surface-muted)]">
              <div
                className="rw-bar-fill h-full w-full origin-left bg-[var(--g-green)]"
                style={{ transform: `scaleX(${delta.afterInLevel / 200})` }}
              />
            </div>
            <p className="text-xs font-bold text-[var(--g-ink-muted)] tabular-nums">
              {delta.xpToNextLevel} XP to Level {delta.afterLevel + 1}
              {delta.streakIncreased && (
                <span className="ml-2 inline-flex items-center gap-1 text-[var(--g-yellow-text)]">
                  <Flame className="h-3.5 w-3.5" />
                  Streak extended
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Newly unlocked badges (only real server diff) */}
      {delta && delta.newlyUnlockedBadges.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <h2 className="arena-label text-xs text-[var(--g-yellow-text)]">
            Badges unlocked
          </h2>
          <div className="flex flex-wrap gap-2">
            {delta.newlyUnlockedBadges.map((b) => (
              <div
                key={b.code}
                className="rw-badge-card flex items-center gap-2 border border-[var(--g-yellow)] bg-[var(--g-surface)] px-3.5 py-2"
              >
                <Award className="h-4 w-4 text-[var(--g-yellow-text)]" strokeWidth={2.4} />
                <span className="text-xs font-extrabold text-[var(--g-ink)]">{b.title}</span>
                <span className="text-xs font-bold text-[var(--g-ink-muted)] tabular-nums">
                  {b.current}/{b.target}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Concepts in learner's own words */}
      {report.concepts.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="arena-label text-xs text-[var(--g-ink-muted)]">
            In your own words
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {report.concepts.map((c) => {
              const borderCls =
                c.state === "UNDERSTOOD"
                  ? "border-[var(--g-green)]"
                  : c.state === "TAKING_SHAPE"
                    ? "border-[var(--g-yellow)]"
                    : "border-[var(--g-coral)]";
              const stateText =
                c.state === "UNDERSTOOD"
                  ? "Understood"
                  : c.state === "TAKING_SHAPE"
                    ? "Taking shape"
                    : "Revisit";
              const stateColor =
                c.state === "UNDERSTOOD"
                  ? "text-[var(--g-green-text)]"
                  : c.state === "TAKING_SHAPE"
                    ? "text-[var(--g-yellow-text)]"
                    : "text-[var(--g-coral-text)]";
              return (
                <div
                  key={c.name}
                  className={cn("rw-quote-card border-l-4 bg-[var(--g-surface)] p-4", borderCls)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-extrabold text-[var(--g-ink)]">{c.name}</p>
                    <span className={cn("shrink-0 text-[11px] font-extrabold", stateColor)}>
                      {stateText}
                    </span>
                  </div>
                  {c.evidence && (
                    <p className="mt-2 text-sm font-semibold leading-relaxed text-[var(--g-ink)]">
                      &ldquo;{c.evidence}&rdquo;
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recall questions from server report */}
      {report.recallQuestions.length > 0 && (
        <div className="border-t border-[var(--g-border)] pt-4">
          <h2 className="arena-label text-xs text-[var(--g-ink-muted)]">
            Recall questions
          </h2>
          <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-sm font-medium leading-relaxed text-[var(--g-ink)]">
            {report.recallQuestions.map((q, idx) => (
              <li key={idx}>{q}</li>
            ))}
          </ul>
        </div>
      )}

      {footerActions && <div className="pt-1">{footerActions}</div>}
    </div>
  );
}
