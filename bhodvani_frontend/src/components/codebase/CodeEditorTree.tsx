import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { AlertCircle, ChevronDown, ChevronRight, FileCode2, Folder, FolderOpen } from "lucide-react";
import type { GitHubTreeResult, RepoTreeNode } from "@/lib/codebase/github-tree";
import { cn } from "@/lib/utils";

export interface CodeEditorTreeProps {
  treeState: "idle" | "loading" | "ready" | "fallback";
  treeResult: GitHubTreeResult | null;
  scanning: boolean;
  className?: string;
}

/**
 * Code-editor-style repository file tree.
 * - Unfolds folder by folder with GSAP (transform + opacity only).
 * - Displays a crisp flat scan line while Bodhvani analyzes the repo.
 * - Honest labeling: shows the public GitHub tree without pretending to know
 *   which exact file the backend is currently reading.
 * - Falls back cleanly when GitHub API is rate-limited or unreachable.
 */
export function CodeEditorTree({
  treeState,
  treeResult,
  scanning,
  className,
}: CodeEditorTreeProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const scanLineRef = useRef<HTMLDivElement | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [revealedCount, setRevealedCount] = useState(0);

  const flatRows = useMemo(() => {
    if (!treeResult || !treeResult.ok) return [];
    const out: RepoTreeNode[] = [];
    const walk = (list: RepoTreeNode[]) => {
      for (const n of list) {
        out.push(n);
        if (n.type === "dir" && !collapsed.has(n.path)) {
          walk(n.children);
        }
      }
    };
    walk(treeResult.nodes);
    return out;
  }, [treeResult, collapsed]);

  // Reset reveal progression when a new tree arrives
  useEffect(() => {
    if (treeState !== "ready" || !treeResult?.ok) {
      setRevealedCount(0);
      return;
    }

    const total = flatRows.length;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealedCount(total);
      return;
    }

    setRevealedCount(0);
    // Unfold folder-by-folder smoothly (fast cadence for large repos)
    const stepMs = total > 80 ? 22 : total > 35 ? 36 : 55;
    let current = 0;
    const id = window.setInterval(() => {
      current += Math.max(1, total > 90 ? 3 : 1);
      if (current >= total) {
        setRevealedCount(total);
        window.clearInterval(id);
      } else {
        setRevealedCount(current);
      }
    }, stepMs);

    return () => window.clearInterval(id);
  }, [treeState, treeResult]);

  // Keep newly expanded subfolders immediately visible
  const visibleRows = useMemo(() => {
    if (revealedCount >= flatRows.length) return flatRows;
    return flatRows.slice(0, revealedCount);
  }, [flatRows, revealedCount]);

  // Horizontal scan line sweep matched to real viewport height while backend works
  useEffect(() => {
    const line = scanLineRef.current;
    const root = rootRef.current;
    const viewport = viewportRef.current;
    if (!line || !root || !viewport || !scanning) return;

    const mm = gsap.matchMedia();
    let tween: gsap.core.Tween | null = null;

    const runSweep = () => {
      tween?.kill();
      const travel = Math.max(120, viewport.clientHeight - 4);
      tween = gsap.fromTo(
        line,
        { y: 0, opacity: 0.95 },
        {
          y: travel,
          duration: 2.1,
          ease: "none",
          repeat: -1,
        },
      );
    };

    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        runSweep();
      });
    }, root);

    const ro = new ResizeObserver(() => {
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        runSweep();
      }
    });
    ro.observe(viewport);

    return () => {
      ro.disconnect();
      tween?.kill();
      mm.revert();
      ctx.revert();
    };
  }, [scanning]);

  const toggleFolder = (path: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
    // Ensure toggled children show immediately
    setRevealedCount(flatRows.length + 200);
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative flex min-h-0 flex-col overflow-hidden border border-[var(--g-border)] bg-[var(--g-surface)]",
        className,
      )}
    >
      {/* Editor pane header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--g-border)] bg-[var(--g-surface-muted)] px-3 py-2">
        <span className="arena-label text-[11px] text-[var(--g-ink)]">
          Files
        </span>
        {treeState === "ready" && treeResult?.ok && (
          <span className="text-[11px] font-bold text-[var(--g-ink-muted)] tabular-nums">
            {treeResult.truncated
              ? `${treeResult.nodes.length}+ items`
              : `${treeResult.totalEntries} items`}
          </span>
        )}
      </div>

      {/* Tree viewport with flat scan line overlay while backend works */}
      <div
        ref={viewportRef}
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 font-mono text-xs"
      >
        {scanning && (
          <div
            ref={scanLineRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 bg-[var(--g-yellow)] opacity-90"
          />
        )}

        {treeState === "loading" && (
          <div className="flex flex-col gap-2 p-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-5 bg-[var(--g-surface-muted)]"
                style={{ width: `${55 + ((i * 13) % 35)}%` }}
              />
            ))}
          </div>
        )}

        {treeState === "fallback" && (
          <div className="flex flex-col gap-2 p-3 font-sans text-xs text-[var(--g-ink-muted)]">
            <div className="flex items-start gap-2 text-[var(--g-yellow-text)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="font-bold">
                {treeResult && !treeResult.ok && treeResult.reason === "rate_limited"
                  ? "GitHub file tree is temporarily rate-limited."
                  : treeResult && !treeResult.ok && treeResult.reason === "not_found"
                    ? "Public file tree not found on GitHub."
                    : "Could not load the file tree from GitHub."}
              </span>
            </div>
            <p className="leading-relaxed">
              Bodhvani still reads the repository on the server when analysis runs.
            </p>
          </div>
        )}

        {treeState === "ready" && treeResult?.ok && visibleRows.length > 0 && (
          <ul role="tree" aria-label="Repository files" className="flex flex-col">
            {visibleRows.map((node) => {
              const isDir = node.type === "dir";
              const isClosed = isDir && collapsed.has(node.path);
              return (
                <li key={node.path} role="treeitem" aria-expanded={isDir ? !isClosed : undefined}>
                  <button
                    type="button"
                    onClick={() => isDir && toggleFolder(node.path)}
                    disabled={!isDir}
                    style={{ paddingLeft: `${8 + Math.min(node.depth, 6) * 14}px` }}
                    className={cn(
                      "flex min-h-8 w-full items-center gap-1.5 rounded-[2px] pr-2 text-left leading-tight",
                      isDir
                        ? "cursor-pointer font-bold text-[var(--g-ink)] hover:bg-[var(--g-surface-muted)]"
                        : "cursor-default text-[var(--g-ink-muted)]",
                    )}
                  >
                    {isDir ? (
                      <>
                        {isClosed ? (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--g-ink-muted)]" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--g-ink-muted)]" />
                        )}
                        {isClosed ? (
                          <Folder className="h-3.5 w-3.5 shrink-0 text-[var(--g-yellow-text)]" />
                        ) : (
                          <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[var(--g-yellow-text)]" />
                        )}
                      </>
                    ) : (
                      <>
                        <span className="w-3.5 shrink-0" />
                        <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[var(--g-blue-text)]" />
                      </>
                    )}
                    <span className="truncate">{node.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Honest provenance footer */}
      <div className="shrink-0 border-t border-[var(--g-border)] bg-[var(--g-bg)] px-3 py-1.5 text-[11px] font-medium text-[var(--g-ink-muted)]">
        {scanning
          ? "Tree from GitHub · Server reads repo directly"
          : treeResult?.ok && treeResult.truncated
            ? "Showing top files from GitHub"
            : "Public tree via GitHub"}
      </div>
    </div>
  );
}
