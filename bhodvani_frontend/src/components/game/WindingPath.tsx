import type * as React from "react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

export interface WindingPathProps {
  nodeCount: number;
  activeIndex?: number;
  animateDraw?: boolean;
  className?: string;
  children: (registerNode: (index: number) => (el: HTMLElement | null) => void) => React.ReactNode;
}

/**
 * Sharp arena track connecting registered nodes through their exact centers
 * at every width (360, 390, 768, 1440).
 * When `animateDraw` is enabled:
 *   1. GSAP draws the SVG track line from start to finish.
 *   2. Scrolls the current node gently into view if needed.
 *   3. Bursts unlocked nodes open using transform + opacity only.
 */
export function WindingPath({
  nodeCount,
  activeIndex = 0,
  animateDraw = false,
  className,
  children,
}: WindingPathProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<(HTMLElement | null)[]>([]);
  const strokeRef = useRef<SVGPathElement | null>(null);
  const hasAnimatedRef = useRef(false);
  const [pathData, setPathData] = useState<{ d: string; width: number; height: number } | null>(
    null,
  );

  const registerNode = useCallback(
    (index: number) => (el: HTMLElement | null) => {
      nodeRefs.current[index] = el;
    },
    [],
  );

  const recompute = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    if (containerRect.width === 0 || containerRect.height === 0) return;

    const points: { x: number; y: number }[] = [];
    for (let i = 0; i < nodeCount; i += 1) {
      const el = nodeRefs.current[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      points.push({
        x: r.left - containerRect.left + r.width / 2,
        y: r.top - containerRect.top + r.height / 2,
      });
    }

    if (points.length < 2) {
      setPathData(null);
      return;
    }

    const first = points[0]!;
    let d = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1]!;
      const curr = points[i]!;
      const midY = (prev.y + curr.y) / 2;
      d += ` C ${prev.x.toFixed(1)} ${midY.toFixed(1)}, ${curr.x.toFixed(1)} ${midY.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }

    setPathData({
      d,
      width: Math.round(containerRect.width),
      height: Math.round(containerRect.height),
    });
  }, [nodeCount]);

  useLayoutEffect(() => {
    recompute();
    const container = containerRef.current;
    if (!container) return;

    const ro = new ResizeObserver(() => recompute());
    ro.observe(container);
    for (let i = 0; i < nodeCount; i += 1) {
      const el = nodeRefs.current[i];
      if (el) ro.observe(el);
    }

    const onResize = () => recompute();
    window.addEventListener("resize", onResize);

    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) recompute();
      });
    }

    const tid = window.setTimeout(recompute, 120);

    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      window.clearTimeout(tid);
    };
  }, [recompute, nodeCount]);

  // GSAP path draw-self + travel to current level + burst unlocked nodes
  useEffect(() => {
    if (!animateDraw || !pathData || hasAnimatedRef.current) return;
    const pathEl = strokeRef.current;
    const container = containerRef.current;
    if (!pathEl || !container) return;

    hasAnimatedRef.current = true;
    const totalLen = pathEl.getTotalLength();
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(pathEl, { strokeDasharray: "none", strokeDashoffset: 0 });
        gsap.set(".arena-node-burst", { scale: 1, opacity: 1 });
        gsap.set(".arena-node-ring", { opacity: 0, scale: 1 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(pathEl, {
          strokeDasharray: totalLen,
          strokeDashoffset: totalLen,
        });
        gsap.set(".arena-node-burst", { scale: 0.72, opacity: 0.35 });
        gsap.set(".arena-node-ring", { opacity: 0, scale: 0.8 });

        const tl = gsap.timeline();

        // 1. Path draws itself crisply down the track
        tl.to(pathEl, {
          strokeDashoffset: 0,
          duration: 0.65,
          ease: "power2.inOut",
        });

        // 2. Travel gently to current node if outside viewport
        tl.call(() => {
          const target = nodeRefs.current[activeIndex];
          if (!target) return;
          const rect = target.getBoundingClientRect();
          const outOfView = rect.top < 72 || rect.bottom > window.innerHeight - 96;
          if (outOfView) {
            target.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }, undefined, 0.45);

        // 3. Burst unlocked nodes open (sharp scale pop + flat corner ring pulse)
        tl.to(
          ".arena-node-burst",
          {
            scale: 1,
            opacity: 1,
            duration: 0.34,
            stagger: 0.08,
            ease: "back.out(1.8)",
          },
          0.32,
        );

        tl.fromTo(
          ".arena-node-ring",
          { opacity: 0.9, scale: 0.92 },
          {
            opacity: 0,
            scale: 1.55,
            duration: 0.48,
            ease: "power3.out",
          },
          0.46,
        );
      });
    }, container);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [animateDraw, pathData, activeIndex]);

  return (
    <div ref={containerRef} className={cn("relative flex w-full flex-col items-center", className)}>
      {pathData && (
        <svg
          aria-hidden="true"
          width={pathData.width}
          height={pathData.height}
          viewBox={`0 0 ${pathData.width} ${pathData.height}`}
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          fill="none"
        >
          {/* Base muted track */}
          <path
            d={pathData.d}
            stroke="var(--g-path-line)"
            strokeWidth="4"
            strokeLinecap="square"
            opacity="0.45"
          />
          {/* Animated cobalt arena draw-self line */}
          <path
            ref={strokeRef}
            d={pathData.d}
            stroke="var(--g-blue)"
            strokeWidth="4"
            strokeLinecap="square"
          />
        </svg>
      )}
      {children(registerNode)}
    </div>
  );
}
