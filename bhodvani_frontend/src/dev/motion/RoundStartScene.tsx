import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, FastForward, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ArenaCopy } from "./arena-data";

export interface RoundStartSceneProps {
  copy: ArenaCopy;
  onContinueToVoice: () => void;
  autoPlayKey?: number;
}

/**
 * Signature Animation #2: ROUND START
 * Multi-slab flat color wipe + heavy expanded Anek topic slamming in WORD BY WORD
 * (never letter-by-letter, keeping Hindi/Tamil/Odia conjuncts & matras intact).
 * Strictly transform + opacity. Skippable anytime. Reduced-motion safe.
 */
export function RoundStartScene({
  copy,
  onContinueToVoice,
  autoPlayKey = 0,
}: RoundStartSceneProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [playCount, setPlayCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".rs-wipe-blue, .rs-wipe-gold", { xPercent: 105, opacity: 0 });
        gsap.set(".rs-word, .rs-meta, .rs-accent-bar, .rs-prompt", {
          opacity: 1,
          y: 0,
          scale: 1,
          scaleY: 1,
        });
        gsap.fromTo(
          ".rs-stage",
          { opacity: 0 },
          { opacity: 1, duration: 0.16, ease: "power1.out" },
        );
        setIsPlaying(false);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        setIsPlaying(true);

        const tl = gsap.timeline({
          onComplete: () => setIsPlaying(false),
        });
        tlRef.current = tl;

        // Initial positions (transform & opacity only)
        gsap.set(".rs-wipe-blue", { xPercent: -102, opacity: 1 });
        gsap.set(".rs-wipe-gold", { xPercent: -102, opacity: 1 });
        gsap.set(".rs-word", { opacity: 0, y: 42, scale: 1.12 });
        gsap.set(".rs-meta", { opacity: 0, y: 12 });
        gsap.set(".rs-accent-bar", { scaleY: 0, transformOrigin: "top center" });
        gsap.set(".rs-prompt", { opacity: 0, y: 20 });

        // 1. Bold flat arena slab wipe sweeps across viewport
        tl.to(
          ".rs-wipe-gold",
          { xPercent: 0, duration: 0.24, ease: "power3.inOut" },
          0,
        )
          .to(
            ".rs-wipe-blue",
            { xPercent: 0, duration: 0.26, ease: "power3.inOut" },
            0.05,
          )
          // Snap slab cleanly off to the right revealing dark arena stage
          .to(
            ".rs-wipe-blue",
            { xPercent: 102, duration: 0.28, ease: "power4.inOut" },
            0.34,
          )
          .to(
            ".rs-wipe-gold",
            { xPercent: 102, duration: 0.28, ease: "power4.inOut" },
            0.38,
          )
          // 2. Round code ticks in
          .to(
            ".rs-meta",
            { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" },
            0.48,
          )
          // 3. Heavy expanded topic slams in WORD BY WORD (never letter-by-letter!)
          .to(
            ".rs-word",
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.24,
              stagger: 0.1,
              ease: "power4.out",
            },
            0.52,
          )
          // Hard micro-impact shudder on the stage container
          .to(
            ".rs-title-block",
            { y: 4, duration: 0.05, ease: "power2.in" },
            0.78,
          )
          .to(
            ".rs-title-block",
            { y: 0, duration: 0.12, ease: "power2.out" },
            0.83,
          )
          // 4. Vertical cobalt rule locks beside topic
          .to(
            ".rs-accent-bar",
            { scaleY: 1, duration: 0.24, ease: "power3.out" },
            0.74,
          )
          // 5. Prompt block settles in cleanly
          .to(
            ".rs-prompt",
            { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" },
            0.96,
          );
      });
    }, root);

    return () => {
      tlRef.current = null;
      mm.revert();
      ctx.revert();
    };
  }, [playCount, autoPlayKey, copy.topicWords]);

  const skip = () => {
    tlRef.current?.progress(1);
    setIsPlaying(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isPlaying) {
        skip();
      } else if (e.key.toLowerCase() === "r") {
        setPlayCount((c) => c + 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isPlaying]);

  return (
    <div
      ref={rootRef}
      className="relative flex min-h-0 flex-1 w-full flex-col overflow-hidden bg-[var(--a-bg)]"
    >
      {/* Flat full-stage color block wipe slabs (zero gradients, zero glows) */}
      <div
        aria-hidden="true"
        className="rs-wipe-gold pointer-events-none absolute inset-0 z-30 bg-[var(--a-yellow)]"
      />
      <div
        aria-hidden="true"
        className="rs-wipe-blue pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-[var(--a-blue)]"
      >
        <span className="arena-display px-6 text-center text-4xl text-white sm:text-6xl">
          {copy.roundCode}
        </span>
      </div>

      {/* Skip control (always accessible while animating) */}
      {isPlaying && (
        <button
          type="button"
          onClick={skip}
          className="arena-slim-btn fixed right-4 bottom-5 z-50 border-2 border-[var(--a-ink)] bg-[var(--a-yellow)] text-[var(--a-on-bright)]"
        >
          <FastForward className="h-4 w-4" />
          <span>{copy.skip}</span>
        </button>
      )}

      {/* Main arena stage */}
      <div className="rs-stage mx-auto flex w-full max-w-5xl flex-1 flex-col justify-between gap-5 px-4 py-4 sm:gap-8 sm:px-8 sm:py-8">
        {/* Top meta bar */}
        <div className="rs-meta flex items-center justify-between gap-2 border-b border-[var(--a-rule)] pb-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-block shrink-0 whitespace-nowrap bg-[var(--a-blue)] px-2.5 py-1 text-xs font-extrabold text-white tabular-nums">
              {copy.roundCode}
            </span>
            <span className="arena-label truncate text-xs text-[var(--a-ink-muted)]">
              {copy.roundSub}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setPlayCount((c) => c + 1)}
            className="arena-slim-btn shrink-0 border border-[var(--a-rule-strong)] bg-[var(--a-surface)] text-[var(--a-ink)] hover:border-[var(--a-ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{copy.replay}</span>
          </button>
        </div>

        {/* Centerpiece: heavy expanded Anek topic slamming in WORD BY WORD */}
        <div className="flex flex-col gap-5 sm:gap-7">
          <div className="rs-title-block relative flex items-stretch gap-3.5 sm:gap-6">
            <div
              aria-hidden="true"
              className="rs-accent-bar w-2 shrink-0 bg-[var(--a-yellow)] sm:w-3.5"
            />
            <div className="min-w-0 flex-1">
              <h1 className="arena-display flex flex-col items-start text-[clamp(2.2rem,9.8vw,6rem)] text-[var(--a-ink)]">
                {copy.topicWords.map((word, idx) => (
                  <span key={`${word}-${idx}`} className="overflow-hidden py-0.5">
                    <span className="rs-word inline-block">{word}</span>
                  </span>
                ))}
              </h1>

              {/* Plain concepts strip — zero verdicts, active concept underlined */}
              <ul
                aria-label="Concepts"
                className="rs-meta mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-2 text-sm font-bold text-[var(--a-ink-muted)] sm:mt-5 sm:gap-x-5"
              >
                {copy.concepts.map((name) => {
                  const active = name === copy.activeConcept;
                  return (
                    <li
                      key={name}
                      className={cn(
                        active &&
                          "inline-block border-b-[3px] border-[var(--a-blue-ink)] pb-1.5 text-[var(--a-ink)]",
                      )}
                    >
                      {name}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Prompt block */}
          <div className="rs-prompt border-l-4 border-[var(--a-blue)] bg-[var(--a-surface)] p-4 sm:p-6">
            <p className="arena-label text-xs text-[var(--a-blue-ink)]">
              {copy.promptLabel}
            </p>
            <p className="mt-1.5 max-w-3xl text-base font-bold leading-relaxed text-[var(--a-ink)] sm:mt-2 sm:text-2xl">
              {copy.promptBody}
            </p>
          </div>
        </div>

        {/* Bottom action row */}
        <div className="rs-prompt flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--a-rule)] pt-3.5">
          <span className="text-xs font-semibold text-[var(--a-ink-muted)] tabular-nums">
            {copy.sampleTag}
          </span>

          <button
            type="button"
            onClick={onContinueToVoice}
            className="arena-slim-btn shrink-0 border border-[var(--a-blue)] bg-[var(--a-blue)] px-5 text-white hover:bg-[#1f4ae6]"
          >
            <span>{copy.beginCue}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
