import { useEffect, useRef } from "react";
import gsap from "gsap";
import { FastForward } from "lucide-react";

export interface RoundStartOverlayProps {
  topic: string;
  roundLabel: string;
  skipLabel: string;
  onComplete: () => void;
}

/**
 * Full-screen flat arena round start wipe.
 * Multi-slab cobalt + gold wipe, heavy expanded Anek topic slamming in
 * word by word (never letter-by-letter for Indic scripts).
 * Skippable anytime via Skip button or Escape. Reduced-motion safe.
 */
export function RoundStartOverlay({
  topic,
  roundLabel,
  skipLabel,
  onComplete,
}: RoundStartOverlayProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const doneRef = useRef(false);

  const words = topic.trim().split(/\s+/).filter(Boolean);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    tlRef.current?.kill();
    onComplete();
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".rs-slab-gold, .rs-slab-blue", { xPercent: 105 });
        gsap.fromTo(
          root,
          { opacity: 1 },
          {
            opacity: 0,
            duration: 0.16,
            delay: 0.12,
            ease: "power1.out",
            onComplete: finish,
          },
        );
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(".rs-slab-gold", { xPercent: -102 });
        gsap.set(".rs-slab-blue", { xPercent: -102 });
        gsap.set(".rs-stage", { opacity: 1 });
        gsap.set(".rs-code", { opacity: 0, y: 12 });
        gsap.set(".rs-rule", { scaleY: 0, transformOrigin: "top center" });
        gsap.set(".rs-word", { opacity: 0, y: 38, scale: 1.08 });

        const tl = gsap.timeline({ onComplete: finish });
        tlRef.current = tl;

        tl.to(".rs-slab-gold", { xPercent: 0, duration: 0.2, ease: "power3.inOut" }, 0)
          .to(".rs-slab-blue", { xPercent: 0, duration: 0.22, ease: "power3.inOut" }, 0.04)
          .to(".rs-slab-blue", { xPercent: 104, duration: 0.24, ease: "power4.inOut" }, 0.3)
          .to(".rs-slab-gold", { xPercent: 104, duration: 0.24, ease: "power4.inOut" }, 0.34)
          .to(".rs-code", { opacity: 1, y: 0, duration: 0.18, ease: "power2.out" }, 0.44)
          .to(".rs-rule", { scaleY: 1, duration: 0.2, ease: "power3.out" }, 0.46)
          .to(
            ".rs-word",
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.22,
              stagger: 0.09,
              ease: "power4.out",
            },
            0.48,
          )
          .to(".rs-topic-wrap", { y: 3, duration: 0.05, ease: "power2.in" }, 0.72)
          .to(".rs-topic-wrap", { y: 0, duration: 0.1, ease: "power2.out" }, 0.77)
          .to(
            root,
            {
              yPercent: -102,
              duration: 0.28,
              ease: "power4.inOut",
            },
            1.15,
          );
      });
    }, root);

    return () => {
      tlRef.current = null;
      mm.revert();
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${roundLabel}: ${topic}`}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[var(--g-bg)] px-5 text-[var(--g-ink)]"
    >
      {/* Flat wipe slabs (zero gradients, zero glows) */}
      <div
        aria-hidden="true"
        className="rs-slab-gold pointer-events-none fixed inset-0 z-10 bg-[var(--g-yellow)]"
      />
      <div
        aria-hidden="true"
        className="rs-slab-blue pointer-events-none fixed inset-0 z-20 flex items-center justify-center bg-[var(--g-blue)]"
      >
        <span className="arena-display px-4 text-center text-3xl text-white sm:text-5xl">
          {roundLabel}
        </span>
      </div>

      <div className="rs-stage relative z-0 flex w-full max-w-2xl flex-col gap-5">
        <span className="rs-code inline-block self-start bg-[var(--g-blue)] px-2.5 py-1 text-xs font-extrabold text-white tabular-nums">
          {roundLabel}
        </span>

        <div className="rs-topic-wrap flex items-stretch gap-4">
          <div aria-hidden="true" className="rs-rule w-2.5 shrink-0 bg-[var(--g-yellow)]" />
          <h2 className="arena-display flex flex-wrap gap-x-4 gap-y-1 text-[clamp(2.2rem,10vw,4.75rem)] text-[var(--g-ink)]">
            {words.map((word, idx) => (
              <span key={`${word}-${idx}`} className="overflow-hidden py-0.5">
                <span className="rs-word inline-block">{word}</span>
              </span>
            ))}
          </h2>
        </div>
      </div>

      <button
        type="button"
        onClick={finish}
        className="arena-slim-btn pb-safe fixed right-4 bottom-5 z-30 border border-[var(--g-ink)] bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]"
      >
        <FastForward className="h-4 w-4" />
        <span>{skipLabel}</span>
      </button>
    </div>
  );
}
