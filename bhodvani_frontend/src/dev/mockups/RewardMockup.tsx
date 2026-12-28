import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Award, Check, Flame, Play, RotateCcw, Zap } from "lucide-react";
import { BodhvaniMascot } from "@/components/game/BodhvaniMascot";
import { GameButton } from "@/components/game/GameButton";
import {
  type GameMockupCopy,
  REAL_BADGES_DEMO,
  REAL_XP_DEMO,
} from "./mockup-data";

export interface RewardMockupProps {
  copy: GameMockupCopy;
  onNext: () => void;
}

/**
 * Phase 1 Reward Mockup (updated with Phase 2 fixes):
 * - Matches exact real XP rules (340 -> 500 XP, Level 2 -> 3).
 * - Shows "100/200" AND "100 XP to Level 4" (translated) beside the level bar.
 * - Concept quotes are exact verbatim substrings from `copy.simulatedAnswer`.
 * - GSAP 800ms XP count-up, 500ms badge pop, skippable <1.5s Level-up banner.
 */
export function RewardMockup({ copy, onNext }: RewardMockupProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const xpValueRef = useRef<HTMLSpanElement | null>(null);
  const earnedRef = useRef<HTMLSpanElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const ratioRef = useRef<HTMLSpanElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const [displayLevel, setDisplayLevel] = useState<number>(REAL_XP_DEMO.afterLevel);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  const unlockedBadges = REAL_BADGES_DEMO.filter((b) => b.unlocked);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (xpValueRef.current) xpValueRef.current.textContent = String(REAL_XP_DEMO.afterXp);
        if (earnedRef.current) earnedRef.current.textContent = `+${REAL_XP_DEMO.earnedXp} XP`;
        if (ratioRef.current) ratioRef.current.textContent = `${REAL_XP_DEMO.afterInLevel}/200`;
        if (barFillRef.current) {
          gsap.set(barFillRef.current, { scaleX: REAL_XP_DEMO.afterInLevel / 200 });
        }
        setDisplayLevel(REAL_XP_DEMO.afterLevel);
        setShowLevelUp(false);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const counter = { xp: REAL_XP_DEMO.beforeXp, earned: 0 };
        setDisplayLevel(REAL_XP_DEMO.beforeLevel);
        setShowLevelUp(false);

        const tl = gsap.timeline();
        tlRef.current = tl;

        tl.to(
          counter,
          {
            xp: REAL_XP_DEMO.afterXp,
            earned: REAL_XP_DEMO.earnedXp,
            duration: 0.8,
            ease: "power2.out",
            onUpdate: () => {
              const curXp = Math.round(counter.xp);
              if (xpValueRef.current) xpValueRef.current.textContent = String(curXp);
              if (earnedRef.current) {
                earnedRef.current.textContent = `+${Math.round(counter.earned)} XP`;
              }
              if (ratioRef.current) {
                ratioRef.current.textContent = `${curXp % 200}/200`;
              }
            },
          },
          0,
        );

        if (barFillRef.current) {
          tl.fromTo(
            barFillRef.current,
            { scaleX: REAL_XP_DEMO.beforeInLevel / 200 },
            { scaleX: 1, duration: 0.55, ease: "power2.out" },
            0,
          );
        }

        tl.call(
          () => {
            setDisplayLevel(REAL_XP_DEMO.afterLevel);
            setShowLevelUp(true);
          },
          undefined,
          0.56,
        );

        if (barFillRef.current) {
          tl.fromTo(
            barFillRef.current,
            { scaleX: 0 },
            { scaleX: REAL_XP_DEMO.afterInLevel / 200, duration: 0.5, ease: "power2.out" },
            0.62,
          );
        }

        tl.from(
          ".reward-badge-card",
          {
            scale: 0.82,
            opacity: 0,
            duration: 0.5,
            stagger: 0.1,
            ease: "back.out(1.6)",
            clearProps: "transform,opacity",
          },
          0.45,
        );

        tl.call(() => setShowLevelUp(false), undefined, 1.45);
      });
    }, root);

    return () => {
      tlRef.current = null;
      mm.revert();
      ctx.revert();
    };
  }, [replayKey]);

  const skipLevelUp = () => {
    tlRef.current?.progress(1);
    setDisplayLevel(REAL_XP_DEMO.afterLevel);
    setShowLevelUp(false);
  };

  return (
    <div
      ref={rootRef}
      data-game-mock="true"
      className="relative flex h-dvh w-full flex-col bg-[var(--g-bg)] text-[var(--g-ink)]"
    >
      {showLevelUp && (
        <button
          type="button"
          onClick={skipLevelUp}
          className="fixed inset-x-4 top-4 z-50 mx-auto flex max-w-md cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-[var(--g-yellow-lip)] bg-[var(--g-yellow)] px-4 py-3 text-left text-[var(--g-on-bright-fill)]"
        >
          <div className="flex items-center gap-2.5">
            <Zap className="h-5 w-5 fill-current" />
            <span className="text-base font-extrabold">{copy.levelUpTitle}</span>
          </div>
          <span className="rounded-lg bg-[var(--g-on-bright-fill)] px-2.5 py-1 text-xs font-bold text-[var(--g-yellow)]">
            {copy.skipLabel}
          </span>
        </button>
      )}

      <header className="pt-safe shrink-0 border-b-2 border-[var(--g-border)] bg-[var(--g-bg)]">
        <div className="mx-auto flex min-h-14 w-full max-w-md items-center justify-between gap-2 px-4">
          <span className="rounded-full border border-[var(--g-border)] bg-[var(--g-surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--g-ink-muted)]">
            {copy.sampleBanner}
          </span>

          <GameButton
            variant="ghost"
            size="sm"
            onClick={() => setReplayKey((k) => k + 1)}
            className="text-xs font-bold"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{copy.replayLabel}</span>
          </GameButton>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-4">
          <section className="flex flex-col items-center gap-2 text-center">
            <BodhvaniMascot state="celebrating" size={120} />
            <h1 className="text-2xl font-extrabold text-[var(--g-ink)]">{copy.rewardTitle}</h1>

            <div className="mt-1 inline-flex items-baseline gap-2 rounded-2xl border-2 border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-4 py-2">
              <Zap className="h-5 w-5 self-center text-[var(--g-yellow-text)]" strokeWidth={2.6} />
              <span
                ref={earnedRef}
                className="text-2xl font-extrabold text-[var(--g-ink)] tabular-nums"
              >
                +{REAL_XP_DEMO.earnedXp} XP
              </span>
            </div>
          </section>

          {/* Level bar with explicit "100/200" AND "100 XP to Level 4" */}
          <section className="chunky-press-surface flex flex-col gap-2.5 rounded-2xl border-[var(--g-border)] border-b-[var(--g-border-lip)] bg-[var(--g-surface)] p-4">
            <div className="flex items-center justify-between text-sm font-extrabold">
              <span className="tabular-nums">
                {copy.levelLabel} {displayLevel}
              </span>
              <span className="text-[var(--g-green-text)] tabular-nums">
                <span ref={xpValueRef}>{REAL_XP_DEMO.afterXp}</span> XP
              </span>
            </div>

            <div className="h-4 w-full overflow-hidden rounded-full border-2 border-[var(--g-border)] bg-[var(--g-surface-muted)]">
              <div
                ref={barFillRef}
                className="h-full origin-left rounded-full bg-[var(--g-green)]"
                style={{ transform: `scaleX(${REAL_XP_DEMO.afterInLevel / 200})` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs font-bold tabular-nums">
              <span ref={ratioRef} className="text-[var(--g-ink)]">
                {REAL_XP_DEMO.afterInLevel}/200
              </span>
              <span className="text-[var(--g-ink-muted)]">{copy.afterXpToNext}</span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="rounded-xl bg-[var(--g-surface-muted)] px-2 py-2">
                <p className="text-sm font-extrabold text-[var(--g-ink)] tabular-nums">
                  +{REAL_XP_DEMO.answersXp}
                </p>
                <p className="text-[11px] font-semibold text-[var(--g-ink-muted)]">
                  {copy.xpAnswersLabel}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--g-surface-muted)] px-2 py-2">
                <p className="text-sm font-extrabold text-[var(--g-ink)] tabular-nums">
                  +{REAL_XP_DEMO.completionXp}
                </p>
                <p className="text-[11px] font-semibold text-[var(--g-ink-muted)]">
                  {copy.xpCompleteLabel}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--g-green-soft)] px-2 py-2">
                <p className="text-sm font-extrabold text-[var(--g-ink)] tabular-nums">
                  +{REAL_XP_DEMO.understoodXp}
                </p>
                <p className="text-[11px] font-semibold text-[var(--g-ink)]">
                  {copy.xpUnderstoodLabel}
                </p>
              </div>
            </div>
          </section>

          {/* Exact verbatim quotes from the learner's sample answer */}
          <section className="flex flex-col gap-2.5">
            <h2 className="text-sm font-extrabold text-[var(--g-ink)]">
              {copy.understoodHeading}
            </h2>

            {copy.evidenceItems.map((item) => (
              <div
                key={item.concept}
                className="rounded-2xl border-2 border-[var(--g-green)] bg-[var(--g-green-soft)] p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--g-green)] text-[var(--g-on-bright-fill)]">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  <p className="text-sm font-extrabold text-[var(--g-ink)]">{item.concept}</p>
                </div>
                <p className="mt-1.5 text-sm font-medium text-[var(--g-ink)]">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
            ))}

            <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3.5 py-2.5">
              <span className="text-sm font-bold text-[var(--g-ink)]">
                {copy.reviewLaterConcept}
              </span>
              <span className="text-xs font-bold text-[var(--g-coral-text)]">
                {copy.reviewLaterHeading}
              </span>
            </div>
          </section>

          {/* Real unlocked badges only */}
          <section className="flex flex-col gap-2.5">
            <h2 className="text-sm font-extrabold text-[var(--g-ink)]">{copy.badgesHeading}</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {unlockedBadges.map((badge) => (
                <div
                  key={badge.code}
                  className="reward-badge-card chunky-press-surface flex items-center gap-2.5 rounded-2xl border-[var(--g-yellow)] border-b-[var(--g-yellow-lip)] bg-[var(--g-yellow-soft)] p-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]">
                    {badge.code === "STREAK_3" ? (
                      <Flame className="h-5 w-5" strokeWidth={2.5} />
                    ) : (
                      <Award className="h-5 w-5" strokeWidth={2.5} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-[var(--g-ink)]">
                      {badge.title}
                    </p>
                    <p className="text-[11px] font-semibold text-[var(--g-ink-muted)] tabular-nums">
                      {badge.current}/{badge.target}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="pb-safe shrink-0 border-t-2 border-[var(--g-border)] bg-[var(--g-bg)]">
        <div className="mx-auto w-full max-w-md px-4 pt-3">
          <GameButton variant="blue" size="lg" fullWidth onClick={onNext}>
            <Play className="h-5 w-5 fill-current" />
            <span>{copy.nextActionBtn}</span>
          </GameButton>
        </div>
      </footer>
    </div>
  );
}
