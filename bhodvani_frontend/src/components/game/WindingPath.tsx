import type * as React from "react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface WindingPathProps {
  nodeCount: number;
  className?: string;
  children: (registerNode: (index: number) => (el: HTMLElement | null) => void) => React.ReactNode;
}

/**
 * Measures the exact center (cx, cy) of each registered node circle relative to
 * its container and draws a smooth dashed SVG trail right through the center
 * of every node at EVERY viewport width (360, 390, 768, 1440, Indic wrapping).
 */
export function WindingPath({ nodeCount, className, children }: WindingPathProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<(HTMLElement | null)[]>([]);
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

    // Smooth vertical S-curve cubic Bézier segments through every exact center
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

    const ro = new ResizeObserver(() => {
      recompute();
    });
    ro.observe(container);
    for (let i = 0; i < nodeCount; i += 1) {
      const el = nodeRefs.current[i];
      if (el) ro.observe(el);
    }

    const onResize = () => recompute();
    window.addEventListener("resize", onResize);

    // Recompute once fonts finish loading so Indic label wrapping never shifts centres
    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) recompute();
      });
    }

    // One delayed tick catches GSAP entrance animations settling
    const tid = window.setTimeout(recompute, 120);

    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      window.clearTimeout(tid);
    };
  }, [recompute, nodeCount]);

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
          <path
            d={pathData.d}
            stroke="var(--g-path-line)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="10 14"
          />
        </svg>
      )}
      {children(registerNode)}
    </div>
  );
}
