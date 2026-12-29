import { useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import { GitBranch, RotateCcw } from "lucide-react";
import { useAppStore } from "@/stores/app-store";
import { cn } from "@/lib/utils";

export interface MermaidDiagramRevealProps {
  code: string;
  index: number;
  skipAnimation?: boolean;
  onComplete?: () => void;
  className?: string;
}

/**
 * Lazily renders a Mermaid diagram with `securityLevel: "strict"` and animates
 * it with GSAP: boxes first (nodes/clusters scale + fade in), then lines
 * (SVG strokeDashoffset draw). Falls back cleanly to source if parsing fails.
 */
export function MermaidDiagramReveal({
  code,
  index,
  skipAnimation = false,
  onComplete,
  className,
}: MermaidDiagramRevealProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const theme = useAppStore((s) => s.theme);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let cancelled = false;
    setFailed(false);

    async function renderDiagram() {
      try {
        const mod = await import("mermaid");
        const mermaid = mod.default;
        const isDark = theme === "dark";

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          themeVariables: {
            background: isDark ? "#151822" : "#FFFFFF",
            primaryColor: isDark ? "#1D212E" : "#E6ECFF",
            primaryTextColor: isDark ? "#F5F7FA" : "#0C0E14",
            primaryBorderColor: "#2B59FF",
            secondaryColor: isDark ? "#132B1C" : "#E2F5E6",
            secondaryTextColor: isDark ? "#F5F7FA" : "#0C0E14",
            secondaryBorderColor: "#2FA84F",
            tertiaryColor: isDark ? "#2D240C" : "#FFF3CC",
            tertiaryTextColor: isDark ? "#F5F7FA" : "#0C0E14",
            tertiaryBorderColor: "#FFC531",
            lineColor: isDark ? "#6E8EFF" : "#1E42C7",
            fontFamily: "Anek Latin, system-ui, sans-serif",
            edgeLabelBackground: isDark ? "#0C0E14" : "#F4F6FA",
          },
          flowchart: {
            curve: "linear",
            htmlLabels: false,
          },
        });

        const uniqueId = `bodhvani-mmd-${reactId}-${index}-${replayKey}`;
        const result = await mermaid.render(uniqueId, code.trim());
        if (!cancelled) {
          setSvgMarkup(result.svg);
        }
      } catch {
        if (!cancelled) {
          setFailed(true);
          setSvgMarkup(null);
          onCompleteRef.current?.();
        }
      }
    }

    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [code, theme, reactId, index, replayKey]);

  // Animate box by box, then line by line via GSAP
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !svgMarkup) return;

    const svg = host.querySelector("svg");
    if (!svg) {
      onCompleteRef.current?.();
      return;
    }
    svg.style.maxWidth = "100%";
    svg.style.height = "auto";

    const nodes = Array.from(
      svg.querySelectorAll<SVGGElement>(".node, .actor, .cluster, .entityBox"),
    );
    const edgePaths = Array.from(
      svg.querySelectorAll<SVGGeometryElement>(
        ".edgePath path, .flowchart-link, .messageLine0, .messageLine1, path.transition",
      ),
    );
    const edgeLabels = Array.from(svg.querySelectorAll<SVGElement>(".edgeLabel"));

    const reduced =
      skipAnimation || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      nodes.forEach((n) => {
        n.style.opacity = "1";
      });
      edgePaths.forEach((p) => {
        p.style.strokeDasharray = "";
        p.style.strokeDashoffset = "";
      });
      edgeLabels.forEach((l) => {
        l.style.opacity = "1";
      });
      onCompleteRef.current?.();
      return;
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Prepare boxes hidden
        gsap.set(nodes, {
          opacity: 0,
          scale: 0.86,
          transformOrigin: "center center",
        });

        // Prepare edges ready for stroke drawing
        const lengths: number[] = [];
        edgePaths.forEach((p) => {
          let len = 120;
          try {
            len = Math.max(1, p.getTotalLength());
          } catch {}
          lengths.push(len);
          gsap.set(p, {
            strokeDasharray: len,
            strokeDashoffset: len,
          });
        });
        gsap.set(edgeLabels, { opacity: 0 });

        const tl = gsap.timeline({
          onComplete: () => onCompleteRef.current?.(),
        });

        // Step 1: Boxes appear one by one
        if (nodes.length > 0) {
          tl.to(nodes, {
            opacity: 1,
            scale: 1,
            duration: 0.28,
            stagger: 0.12,
            ease: "power3.out",
          });
        }

        // Step 2: Connecting lines draw themselves one by one
        if (edgePaths.length > 0) {
          tl.to(
            edgePaths,
            {
              strokeDashoffset: 0,
              duration: 0.32,
              stagger: 0.1,
              ease: "power2.inOut",
            },
            nodes.length > 0 ? "-=0.05" : 0,
          );
        }

        // Step 3: Edge labels fade in neatly
        if (edgeLabels.length > 0) {
          tl.to(
            edgeLabels,
            {
              opacity: 1,
              duration: 0.18,
              stagger: 0.05,
              ease: "power1.out",
            },
            "-=0.1",
          );
        }
      });
    }, host);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [svgMarkup, skipAnimation, replayKey]);

  if (failed) {
    return (
      <div
        className={cn(
          "border border-[var(--g-border)] bg-[var(--g-surface-muted)] p-3 font-mono text-xs text-[var(--g-ink-muted)]",
          className,
        )}
      >
        <p className="mb-1.5 font-sans text-[11px] font-bold text-[var(--g-ink-muted)]">
          Diagram source
        </p>
        <pre className="overflow-x-auto whitespace-pre-wrap">{code}</pre>
      </div>
    );
  }

  return (
    <figure
      className={cn(
        "border border-[var(--g-border)] bg-[var(--g-surface)]",
        className,
      )}
    >
      <figcaption className="flex items-center justify-between gap-2 border-b border-[var(--g-border)] bg-[var(--g-surface-muted)] px-3 py-1.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[var(--g-ink)]">
          <GitBranch className="h-3.5 w-3.5 text-[var(--g-blue-text)]" />
          <span>Diagram {index + 1}</span>
        </span>
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-[2px] px-2 text-[11px] font-bold text-[var(--g-ink-muted)] hover:bg-[var(--g-surface)] hover:text-[var(--g-ink)]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Replay</span>
        </button>
      </figcaption>
      <div
        ref={hostRef}
        className="flex min-h-36 w-full items-center justify-center overflow-x-auto p-3 sm:p-5"
        // Safe: SVG originates from Mermaid with securityLevel: "strict" and htmlLabels: false
        dangerouslySetInnerHTML={svgMarkup ? { __html: svgMarkup } : undefined}
      />
    </figure>
  );
}
