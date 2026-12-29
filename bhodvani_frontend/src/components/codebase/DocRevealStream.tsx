import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { MermaidDiagramReveal } from "@/components/codebase/MermaidDiagramReveal";
import {
  stripInlineMarker,
  TOKEN_CLASS,
  tokenizeCodeLine,
} from "@/lib/codebase/highlight-code";
import {
  countBlockUnits,
  type MarkdownBlock,
} from "@/lib/codebase/markdown-blocks";
import { cn } from "@/lib/utils";

export interface DocRevealStreamProps {
  blocks: MarkdownBlock[];
  paused: boolean;
  skipSignal: number;
  onProgress?: (pct: number) => void;
  onFinished?: () => void;
  className?: string;
}

function renderInlineWords(words: string[], limit: number) {
  return words.slice(0, limit).map((rawWord, idx) => {
    const seg = stripInlineMarker(rawWord);
    const space = idx > 0 ? " " : "";
    if (seg.code) {
      return (
        <span key={idx}>
          {space}
          <code className="rounded-[2px] border border-[var(--g-border)] bg-[var(--g-surface-muted)] px-1 py-0.5 font-mono text-[0.88em] text-[var(--g-yellow-text)]">
            {seg.text}
          </code>
        </span>
      );
    }
    if (seg.bold) {
      return (
        <span key={idx}>
          {space}
          <strong className="font-extrabold text-[var(--g-ink)]">{seg.text}</strong>
        </span>
      );
    }
    return (
      <span key={idx}>
        {space}
        {seg.text}
      </span>
    );
  });
}

/**
 * High-performance progressive Markdown + Code + Mermaid renderer.
 * - Prose reveals WORD BY WORD (safe for all 11 Indian languages).
 * - Code blocks reveal LINE BY LINE with flat arena syntax highlighting.
 * - Mermaid diagrams draw themselves box by box, then line by line.
 * - Auto-scrolls smoothly with writing, STOPS automatically when the user
 *   scrolls up, and offers a quick "Follow" button to re-engage.
 * - Respects Pause, Skip, and prefers-reduced-motion.
 */
export function DocRevealStream({
  blocks,
  paused,
  skipSignal,
  onProgress,
  onFinished,
  className,
}: DocRevealStreamProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const autoScrollRef = useRef(true);
  const [showFollow, setShowFollow] = useState(false);

  const totalUnits = useMemo(
    () => blocks.reduce((sum, b) => sum + countBlockUnits(b), 0),
    [blocks],
  );
  const [revealedUnits, setRevealedUnits] = useState(0);
  const finishedRef = useRef(false);
  const onFinishedRef = useRef(onFinished);
  const onProgressRef = useRef(onProgress);
  onFinishedRef.current = onFinished;
  onProgressRef.current = onProgress;

  const isReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reset when document blocks change
  useEffect(() => {
    finishedRef.current = false;
    autoScrollRef.current = true;
    setShowFollow(false);
    if (blocks.length === 0) {
      setRevealedUnits(0);
      return;
    }
    if (isReduced) {
      setRevealedUnits(totalUnits);
      onProgressRef.current?.(100);
      finishedRef.current = true;
      onFinishedRef.current?.();
      return;
    }
    setRevealedUnits(0);
  }, [blocks, totalUnits, isReduced]);

  // Skip trigger
  useEffect(() => {
    if (skipSignal === 0 || blocks.length === 0) return;
    setRevealedUnits(totalUnits);
    onProgressRef.current?.(100);
    if (!finishedRef.current) {
      finishedRef.current = true;
      onFinishedRef.current?.();
    }
  }, [skipSignal, blocks.length, totalUnits]);

  // Cadenced word/line reveal timer (smooth on mid-range phones)
  useEffect(() => {
    if (blocks.length === 0 || paused || revealedUnits >= totalUnits) return;

    // Speed scales gently for very long docs so user never waits minutes
    const step = totalUnits > 600 ? 4 : totalUnits > 250 ? 2 : 1;
    const intervalMs = totalUnits > 600 ? 28 : 34;

    const id = window.setInterval(() => {
      setRevealedUnits((prev) => Math.min(totalUnits, prev + step));
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [blocks.length, paused, revealedUnits, totalUnits]);

  // Notify parent outside the state updater so React never warns
  useEffect(() => {
    if (blocks.length === 0 || totalUnits === 0) return;
    const pct = Math.min(100, Math.round((revealedUnits / totalUnits) * 100));
    onProgressRef.current?.(pct);
    if (revealedUnits >= totalUnits && !finishedRef.current) {
      finishedRef.current = true;
      onFinishedRef.current?.();
    }
  }, [blocks.length, revealedUnits, totalUnits]);

  // Auto-scroll only when enabled (immediately yields to manual user scroll)
  useEffect(() => {
    if (!autoScrollRef.current || revealedUnits === 0 || revealedUnits >= totalUnits) {
      return;
    }
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [revealedUnits, totalUnits]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom > 64) {
      autoScrollRef.current = false;
      setShowFollow(true);
    } else if (distanceFromBottom <= 24) {
      autoScrollRef.current = true;
      setShowFollow(false);
    }
  };

  const reEngageFollow = () => {
    autoScrollRef.current = true;
    setShowFollow(false);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  // Slice blocks against revealedUnits
  const renderedBlocks = useMemo(() => {
    let budget = revealedUnits;
    const out: { block: MarkdownBlock; localLimit: number; done: boolean }[] = [];
    for (const block of blocks) {
      if (budget <= 0) break;
      const units = countBlockUnits(block);
      if (budget >= units) {
        out.push({ block, localLimit: units, done: true });
        budget -= units;
      } else {
        out.push({ block, localLimit: budget, done: false });
        budget = 0;
      }
    }
    return out;
  }, [blocks, revealedUnits]);

  return (
    <div className={cn("relative flex min-h-0 flex-1 flex-col", className)}>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5"
      >
        <article className="mx-auto flex max-w-3xl flex-col gap-4">
          {renderedBlocks.map(({ block, localLimit, done }) => {
            if (block.type === "heading") {
              const cls =
                block.level === 1
                  ? "arena-display text-2xl sm:text-3xl text-[var(--g-ink)] border-b border-[var(--g-border)] pb-2"
                  : block.level === 2
                    ? "arena-display text-lg sm:text-xl text-[var(--g-ink)] mt-2 border-l-4 border-[var(--g-yellow)] pl-3"
                    : "text-base sm:text-lg font-extrabold text-[var(--g-ink)] mt-1";
              const content = renderInlineWords(block.words, localLimit);
              if (block.level === 1) return <h1 key={block.id} className={cls}>{content}</h1>;
              if (block.level === 2) return <h2 key={block.id} className={cls}>{content}</h2>;
              if (block.level === 3) return <h3 key={block.id} className={cls}>{content}</h3>;
              return <h4 key={block.id} className={cls}>{content}</h4>;
            }

            if (block.type === "paragraph") {
              return (
                <p
                  key={block.id}
                  className="text-sm font-medium leading-relaxed text-[var(--g-ink)] sm:text-base"
                >
                  {renderInlineWords(block.words, localLimit)}
                  {!done && (
                    <span
                      aria-hidden="true"
                      className="ml-1 inline-block h-3.5 w-1.5 translate-y-0.5 bg-[var(--g-yellow)]"
                    />
                  )}
                </p>
              );
            }

            if (block.type === "blockquote") {
              return (
                <blockquote
                  key={block.id}
                  className="border-l-4 border-[var(--g-blue)] bg-[var(--g-surface-muted)] px-4 py-2.5 text-sm font-semibold leading-relaxed text-[var(--g-ink)]"
                >
                  {renderInlineWords(block.words, localLimit)}
                </blockquote>
              );
            }

            if (block.type === "list") {
              let remaining = localLimit;
              const visibleItems: { text: string; words: string[]; showWords: number }[] = [];
              for (const item of block.items) {
                if (remaining <= 0) break;
                const count = Math.min(item.words.length, remaining);
                visibleItems.push({ ...item, showWords: count });
                remaining -= Math.max(1, count);
              }
              const ListTag = block.ordered ? "ol" : "ul";
              return (
                <ListTag
                  key={block.id}
                  className={cn(
                    "flex flex-col gap-1.5 pl-5 text-sm font-medium leading-relaxed text-[var(--g-ink)] sm:text-base",
                    block.ordered ? "list-decimal" : "list-disc",
                  )}
                >
                  {visibleItems.map((it, idx) => (
                    <li key={idx} className="marker:text-[var(--g-blue-text)]">
                      {renderInlineWords(it.words, it.showWords)}
                    </li>
                  ))}
                </ListTag>
              );
            }

            if (block.type === "code") {
              const linesToShow = block.lines.slice(0, localLimit);
              return (
                <div
                  key={block.id}
                  className="overflow-hidden border border-[var(--g-border)] bg-[var(--g-bg)]"
                >
                  <div className="flex items-center justify-between border-b border-[var(--g-border)] bg-[var(--g-surface-muted)] px-3 py-1.5">
                    <span className="font-mono text-[11px] font-bold uppercase text-[var(--g-blue-text)]">
                      {block.language}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--g-ink-muted)] tabular-nums">
                      {linesToShow.length}/{block.lines.length}
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed sm:text-[13px]">
                    <code>
                      {linesToShow.map((line, lineIdx) => {
                        const tokens = tokenizeCodeLine(line, block.language);
                        return (
                          <div key={lineIdx} className="flex gap-3">
                            <span
                              aria-hidden="true"
                              className="w-5 shrink-0 select-none text-right text-[var(--g-ink-muted)]/60 tabular-nums"
                            >
                              {lineIdx + 1}
                            </span>
                            <span className="min-w-0 flex-1 whitespace-pre">
                              {tokens.map((tok, tIdx) => (
                                <span key={tIdx} className={TOKEN_CLASS[tok.kind]}>
                                  {tok.value}
                                </span>
                              ))}
                            </span>
                          </div>
                        );
                      })}
                    </code>
                  </pre>
                </div>
              );
            }

            if (block.type === "mermaid") {
              return (
                <MermaidDiagramReveal
                  key={block.id}
                  code={block.code}
                  index={block.index}
                  skipAnimation={skipSignal > 0}
                />
              );
            }

            return <hr key={block.id} className="border-[var(--g-border)]" />;
          })}
        </article>
      </div>

      {/* Re-engage auto-scroll pill when user scrolled upward */}
      {showFollow && revealedUnits < totalUnits && (
        <button
          type="button"
          onClick={reEngageFollow}
          className="arena-slim-btn absolute right-4 bottom-4 z-20 border border-[var(--g-ink)] bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]"
        >
          <ArrowDown className="h-4 w-4" />
          <span>Follow</span>
        </button>
      )}
    </div>
  );
}
