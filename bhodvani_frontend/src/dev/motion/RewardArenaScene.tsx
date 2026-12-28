import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, Award, Check, FastForward, Flame, RotateCcw } from "lucide-react";
import { ARENA_BADGES, ARENA_XP, type ArenaCopy } from "./arena-data";

export interface RewardArenaSceneProps {
  copy: ArenaCopy;
  onReplayRoundStart: () => void;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/**
 * Signature Animation #4: REWARD
 * 1. Rolling XP digit odometer reels (340 -> 500 XP via GSAP yPercent transforms).
 * 2. Full-screen flat Voltage Gold (#FFC531) Level-up takeover (LEVEL 3), skippable.
 * 3. Learner's verbatim quotes fly into place by card/line (never letter-split).
 * Uses real ProgressService.java XP math & real badges only.
 */
export function RewardArenaScene({ copy, onReplayRoundStart }: RewardArenaSceneProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const [takeoverVisible, setTakeoverVisible] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const targetStr = String(ARENA_XP.afterXp).padStart(3, "0"); // "500"
      const startStr = String(ARENA_XP.beforeXp).padStart(3, "0"); // "340"

      mm.add("(prefers-reduced-motion: reduce)", () => {
        setTakeoverVisible(false);
        gsap.set(".rw-takeover", { autoAlpha: 0, xPercent: 105, display: "none" });
        const stepPct = 100 / reelDigits.length; // 5% per digit (20 digits total)
        for (let i = 0; i < 3; i += 1) {
          const digit = Number(targetStr[i]);
          gsap.set(`.xp-reel-${i}`, { yPercent: -digit * stepPct });
        }
        gsap.set(".rw-bar-fill", { scaleX: ARENA_XP.afterInLevel / 200 });
        gsap.set(".rw-earned-chip, .rw-quote-card, .rw-badge-row", {
          opacity: 1,
          x: 0,
          y: 0,
        });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        setTakeoverVisible(false);
        const stepPct = 100 / reelDigits.length; // 5% per digit (20 digits total)

        // Initial reel positions at 340
        for (let i = 0; i < 3; i += 1) {
          const startDigit = Number(startStr[i]);
          gsap.set(`.xp-reel-${i}`, { yPercent: -startDigit * stepPct });
        }
        gsap.set(".rw-bar-fill", { scaleX: ARENA_XP.beforeInLevel / 200 });
        gsap.set(".rw-earned-chip", { opacity: 0, y: 16 });
        gsap.set(".rw-quote-card", { opacity: 0, x: -56, y: 18 });
        gsap.set(".rw-badge-row", { opacity: 0, y: 20 });
        gsap.set(".rw-takeover", { xPercent: -105, autoAlpha: 1, display: "flex" });
        gsap.set(".rw-takeover-word", { opacity: 0, y: 36 });

        const tl = gsap.timeline();
        tlRef.current = tl;

        // 1. Earned chip drops in
        tl.to(
          ".rw-earned-chip",
          { opacity: 1, y: 0, duration: 0.24, ease: "power3.out" },
          0.05,
        );

        // 2. Odometer digit reels roll smoothly from 340 -> 500
        //    (each digit is 5% of the 20-digit reel: 3->5 = -25%, 4->10(0) = -50%, 0->10(0) = -50%)
        tl.to(
          ".xp-reel-0",
          { yPercent: -5 * stepPct, duration: 0.72, ease: "power3.inOut" },
          0.12,
        );
        tl.to(
          ".xp-reel-1",
          { yPercent: -10 * stepPct, duration: 0.8, ease: "power3.inOut" },
          0.14,
        );
        tl.to(
          ".xp-reel-2",
          { yPercent: -10 * stepPct, duration: 0.82, ease: "power3.inOut" },
          0.16,
        );

        // Level 2 bar races to 200/200
        tl.to(
          ".rw-bar-fill",
          { scaleX: 1, duration: 0.62, ease: "power3.out" },
          0.12,
        );

        // 3. Full-screen flat Voltage Gold Level-Up takeover
        tl.call(() => setTakeoverVisible(true), undefined, 0.88);
        tl.fromTo(
          ".rw-takeover",
          { xPercent: -105, autoAlpha: 1 },
          {
            xPercent: 0,
            autoAlpha: 1,
            duration: 0.26,
            ease: "power4.inOut",
            immediateRender: false,
          },
          0.88,
        );
        tl.to(
          ".rw-takeover-word",
          {
            opacity: 1,
            y: 0,
            duration: 0.22,
            stagger: 0.08,
            ease: "power4.out",
          },
          1.06,
        );
        // Hold briefly, then sweep out right and hide cleanly
        tl.fromTo(
          ".rw-takeover",
          { xPercent: 0, autoAlpha: 1 },
          {
            xPercent: 105,
            autoAlpha: 0,
            duration: 0.28,
            ease: "power4.inOut",
            immediateRender: false,
          },
          1.85,
        );
        tl.set(".rw-takeover", { display: "none", visibility: "hidden" }, 2.13);
        tl.call(() => setTakeoverVisible(false), undefined, 2.13);

        // Settle Level 3 progress bar to 100/200
        tl.fromTo(
          ".rw-bar-fill",
          { scaleX: 0 },
          {
            scaleX: ARENA_XP.afterInLevel / 200,
            duration: 0.42,
            ease: "power3.out",
            immediateRender: false,
          },
          2.05,
        );

        // 4. Learner's verbatim quotes fly into place cleanly (whole card/line!)
        tl.to(
          ".rw-quote-card",
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.34,
            stagger: 0.12,
            ease: "power3.out",
          },
          2.1,
        );

        // 5. Real unlocked badges lock into place
        tl.to(
          ".rw-badge-row",
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            stagger: 0.08,
            ease: "power3.out",
          },
          2.28,
        );
      });
    }, root);

    return () => {
      tlRef.current = null;
      mm.revert();
      ctx.revert();
    };
  }, [replayKey]);

  const skipToSummary = () => {
    tlRef.current?.progress(1);
    setTakeoverVisible(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && takeoverVisible) {
        skipToSummary();
      } else if (e.key.toLowerCase() === "r") {
        setReplayKey((k) => k + 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [takeoverVisible]);

  // Render reel with digits 0-9 repeated twice so rolling 4 -> 0 wraps smoothly forward
  const reelDigits = [...DIGITS, ...DIGITS];

  return (
    <div
      ref={rootRef}
      className="relative flex min-h-0 flex-1 w-full flex-col overflow-hidden bg-[var(--a-bg)]"
    >
      {/* Full-screen flat Voltage Gold LEVEL 3 takeover (11.6:1 ink contrast, zero glow) */}
      <div
        role="button"
        tabIndex={takeoverVisible ? 0 : -1}
        aria-hidden={!takeoverVisible}
        aria-label={`${copy.levelWord} 3 — ${copy.skip}`}
        onClick={skipToSummary}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") skipToSummary();
        }}
        className={`rw-takeover invisible fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[var(--a-yellow)] px-6 text-[var(--a-on-bright)] will-change-transform ${takeoverVisible ? "pointer-events-auto" : "pointer-events-none"}`}
      >
        {/* Sharp geometric arena corner ticks */}
        <span aria-hidden="true" className="absolute top-6 left-6 h-8 w-8 border-t-4 border-l-4 border-[var(--a-on-bright)]" />
        <span aria-hidden="true" className="absolute top-6 right-6 h-8 w-8 border-t-4 border-r-4 border-[var(--a-on-bright)]" />
        <span aria-hidden="true" className="absolute bottom-6 left-6 h-8 w-8 border-b-4 border-l-4 border-[var(--a-on-bright)]" />
        <span aria-hidden="true" className="absolute right-6 bottom-6 h-8 w-8 border-r-4 border-b-4 border-[var(--a-on-bright)]" />

        <span className="rw-takeover-word bg-[var(--a-on-bright)] px-3 py-1 text-xs font-extrabold tracking-widest text-[var(--a-yellow)]">
          {copy.levelUpTag}
        </span>

        <div className="rw-takeover-word mt-4 flex items-baseline gap-4">
          <span className="arena-display text-[clamp(3.2rem,14vw,7.5rem)] text-[var(--a-on-bright)]">
            {copy.levelWord}
          </span>
          <span className="arena-display text-[clamp(4.4rem,18vw,9.5rem)] text-[var(--a-on-bright)] tabular-nums">
            3
          </span>
        </div>

        <p className="rw-takeover-word mt-3 text-sm font-extrabold text-[var(--a-on-bright)] tabular-nums">
          500 XP — {copy.toNextLevel}
        </p>

        <span className="rw-takeover-word mt-8 inline-flex items-center gap-1.5 border-2 border-[var(--a-on-bright)] px-4 py-2 text-xs font-extrabold">
          <FastForward className="h-3.5 w-3.5" />
          <span>{copy.skip}</span>
        </span>
      </div>

      {/* Always-reachable Skip pill while animation runs before takeover */}
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-4 sm:gap-6 sm:px-8 sm:py-7">
        {/* Header & controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--a-rule)] pb-3.5">
          <div>
            <span className="arena-label inline-block bg-[var(--a-green)] px-2.5 py-1 text-xs text-[var(--a-on-bright)]">
              {copy.rewardHeading}
            </span>
            <p className="mt-2 text-xs font-semibold text-[var(--a-ink-muted)] tabular-nums">
              {copy.sampleTag} — 340 → 500 XP
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={skipToSummary}
              className="arena-slim-btn border border-[var(--a-rule-strong)] bg-transparent text-[var(--a-ink-muted)] hover:text-[var(--a-ink)]"
            >
              <FastForward className="h-3.5 w-3.5" />
              <span>{copy.skip}</span>
            </button>
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="arena-slim-btn border border-[var(--a-rule-strong)] bg-[var(--a-surface)] text-[var(--a-ink)] hover:border-[var(--a-ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{copy.replay}</span>
            </button>
          </div>
        </div>

        {/* Hero XP Odometer + Level bar */}
        <div className="grid grid-cols-1 gap-4 border-b border-[var(--a-rule)] pb-5 md:grid-cols-[auto_1fr] md:items-end md:gap-8">
          <div>
            <p className="arena-label text-xs text-[var(--a-ink-muted)]">
              {copy.xpEarnedLabel}
            </p>

            {/* Rolling mechanical 3-digit odometer */}
            <div className="mt-1 flex items-baseline gap-2">
              <div
                aria-label={`${ARENA_XP.afterXp} XP`}
                className="inline-flex h-[1.08em] items-start overflow-hidden text-[clamp(3.2rem,13vw,5.8rem)] leading-[1.08] font-extrabold text-[var(--a-yellow)] tabular-nums"
                style={{ fontVariationSettings: '"wdth" 125, "wght" 800' }}
              >
                {[0, 1, 2].map((colIdx) => (
                  <div key={colIdx} className="relative h-[1.08em] shrink-0 overflow-hidden">
                    <div className={`xp-reel-${colIdx} flex flex-col will-change-transform`}>
                      {reelDigits.map((d, rIdx) => (
                        <span
                          key={rIdx}
                          className="block h-[1.08em] shrink-0 min-w-[0.68em] text-center leading-[1.08]"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <span className="arena-display text-2xl text-[var(--a-ink-muted)] sm:text-3xl">
                XP
              </span>
            </div>

            <span className="rw-earned-chip mt-2 inline-block bg-[var(--a-yellow)] px-2.5 py-1 text-xs font-extrabold text-[var(--a-on-bright)] tabular-nums">
              +{ARENA_XP.earnedXp} XP
            </span>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between text-sm font-extrabold tabular-nums">
              <span className="text-[var(--a-ink)]">
                {copy.levelWord} 3
              </span>
              <span className="text-[var(--a-green-ink)]">100 / 200</span>
            </div>
            <div className="h-4 w-full overflow-hidden bg-[var(--a-surface-2)]">
              <div className="rw-bar-fill h-full w-full origin-left bg-[var(--a-green)]" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--a-ink-muted)] tabular-nums">
              <span>{copy.toNextLevel}</span>
              <span>
                +{ARENA_XP.answersXp} ({copy.breakdownAnswers}) · +{ARENA_XP.completionXp} ({copy.breakdownComplete}) · +{ARENA_XP.understoodXp} ({copy.breakdownUnderstood})
              </span>
            </div>
          </div>
        </div>

        {/* Quotes fly into place */}
        <div className="flex flex-col gap-3">
          <h2 className="arena-label text-xs text-[var(--a-green-ink)]">
            {copy.quotesHeading}
          </h2>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {copy.quotes.map((item) => (
              <div
                key={item.concept}
                className="rw-quote-card border-l-4 border-[var(--a-green)] bg-[var(--a-surface)] p-4"
              >
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[var(--a-green-ink)]" strokeWidth={3} />
                  <span className="text-sm font-extrabold text-[var(--a-ink)]">
                    {item.concept}
                  </span>
                </div>
                <p className="mt-2 text-base font-bold leading-relaxed text-[var(--a-ink)]">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
            ))}
          </div>

          <div className="rw-quote-card flex items-center justify-between border-l-4 border-[var(--a-coral)] bg-[var(--a-surface)] px-4 py-3">
            <span className="text-sm font-bold text-[var(--a-ink)]">{copy.revisitConcept}</span>
            <span className="arena-label text-xs text-[var(--a-coral)]">
              {copy.revisitHeading}
            </span>
          </div>
        </div>

        {/* Real badges shelf */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--a-rule)] pt-5">
          <div className="flex flex-wrap items-center gap-2.5">
            {ARENA_BADGES.map((b) => (
              <div
                key={b.code}
                className="rw-badge-row flex items-center gap-2.5 border border-[var(--a-yellow)] bg-[var(--a-surface)] px-3.5 py-2"
              >
                {b.code === "STREAK_3" ? (
                  <Flame className="h-4 w-4 text-[var(--a-yellow)]" strokeWidth={2.5} />
                ) : (
                  <Award className="h-4 w-4 text-[var(--a-yellow)]" strokeWidth={2.5} />
                )}
                <span className="text-xs font-extrabold text-[var(--a-ink)]">
                  {b.title}
                </span>
                <span className="text-xs font-bold text-[var(--a-ink-muted)] tabular-nums">
                  {b.current}/{b.target}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onReplayRoundStart}
            className="arena-slim-btn border border-[var(--a-blue)] bg-[var(--a-blue)] px-5 text-white hover:bg-[#1f4ae6]"
          >
            <span>{copy.nextRoundBtn}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
