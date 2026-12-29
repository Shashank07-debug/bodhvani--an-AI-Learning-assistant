import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Download,
  FastForward,
  FileText,
  FolderTree,
  GitBranch,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { CodeEditorTree } from "@/components/codebase/CodeEditorTree";
import { DocRevealStream } from "@/components/codebase/DocRevealStream";
import { MermaidDiagramReveal } from "@/components/codebase/MermaidDiagramReveal";
import { GameButton } from "@/components/game/GameButton";
import { Input } from "@/components/ui/input";
import {
  type GitHubTreeResult,
  parseGitHubRepoUrl,
  type ParsedRepoUrl,
} from "@/lib/codebase/github-tree";
import {
  extractMermaidDiagrams,
  parseMarkdownBlocks,
} from "@/lib/codebase/markdown-blocks";
import { getLanguageOption, type LanguageCode } from "@/lib/languages";
import type { RepoMode } from "@/lib/schemas";
import { cn } from "@/lib/utils";

gsap.registerPlugin(Flip);

export type ExplorerStage = "paste" | "reading" | "writing" | "done" | "error";
type MobileTab = "files" | "docs" | "diagram";

export interface CodebaseExplorerViewProps {
  stage: ExplorerStage;
  repo: ParsedRepoUrl | null;
  mode: RepoMode;
  language: LanguageCode;
  markdown: string;
  filesRead: number;
  filesSkipped: number;
  elapsedSeconds: number;
  errorMessage: string | null;
  treeState: "idle" | "loading" | "ready" | "fallback";
  treeResult: GitHubTreeResult | null;
  sampleLabel?: string;
  urlError?: string | null;
  initialUrl?: string;
  disabled?: boolean;
  onModeChange: (mode: RepoMode) => void;
  onSubmitRepo: (rawUrl: string, mode: RepoMode) => void;
  onReset: () => void;
  headerNotice?: React.ReactNode;
}

/**
 * Shared Arena Code Explorer UI (`Paste -> Reading -> Writing -> Diagrams -> Done`).
 * - Mobile (< lg): Files | Docs | Diagram sharp tabs with GSAP Flip pill.
 * - Desktop (lg:): File tree beside docs pane side-by-side.
 * - Never invents files, never claims which file the backend is reading.
 * - Zero gradients, glows, glass, stars, emoji, or mascot.
 */
export function CodebaseExplorerView({
  stage,
  repo,
  mode,
  language,
  markdown,
  filesRead,
  filesSkipped,
  elapsedSeconds,
  errorMessage,
  treeState,
  treeResult,
  sampleLabel,
  urlError,
  initialUrl = "",
  disabled = false,
  onModeChange,
  onSubmitRepo,
  onReset,
  headerNotice,
}: CodebaseExplorerViewProps) {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [localUrlError, setLocalUrlError] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>("files");
  const [paused, setPaused] = useState(false);
  const [skipSignal, setSkipSignal] = useState(0);
  const [revealPct, setRevealPct] = useState(0);
  const [revealComplete, setRevealComplete] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const tabFlipRef = useRef<Flip.FlipState | null>(null);
  const langOption = getLanguageOption(language);

  useEffect(() => {
    setUrlInput(initialUrl);
  }, [initialUrl]);

  const blocks = useMemo(
    () => (markdown ? parseMarkdownBlocks(markdown) : []),
    [markdown],
  );
  const diagrams = useMemo(() => extractMermaidDiagrams(blocks), [blocks]);

  // Reset reveal state when starting a new repo or receiving new markdown
  useEffect(() => {
    if (stage === "reading" || stage === "paste") {
      setPaused(false);
      setSkipSignal(0);
      setRevealPct(0);
      setRevealComplete(false);
      setMobileTab("files");
    } else if (stage === "writing") {
      setPaused(false);
      setRevealComplete(false);
      setMobileTab("docs");
    }
  }, [stage]);

  // Smooth GSAP Flip animation when switching mobile Files | Docs | Diagram tabs
  const switchMobileTab = (next: MobileTab) => {
    if (next === mobileTab) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && rootRef.current) {
      const pill = rootRef.current.querySelector('[data-flip-id="cb-tab-bar"]');
      if (pill) tabFlipRef.current = Flip.getState(pill);
    }
    setMobileTab(next);
  };

  useEffect(() => {
    const state = tabFlipRef.current;
    tabFlipRef.current = null;
    if (!state || !rootRef.current) return;
    const ctx = gsap.context(() => {
      Flip.from(state, {
        duration: 0.22,
        ease: "power3.out",
        targets: '[data-flip-id="cb-tab-bar"]',
      });
    }, rootRef);
    return () => ctx.revert();
  }, [mobileTab]);

  // Subtle arena settle when input morphs into repo header
  useEffect(() => {
    if (stage === "paste" || !headerRef.current) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: -8 },
          { opacity: 1, y: 0, duration: 0.24, ease: "power3.out", clearProps: "transform" },
        );
      });
    }, rootRef);
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [stage === "paste", repo?.owner, repo?.repo]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseGitHubRepoUrl(urlInput);
    if (!parsed) {
      setLocalUrlError("Paste a public GitHub URL like https://github.com/owner/repo");
      return;
    }
    setLocalUrlError(null);
    onSubmitRepo(parsed.cleanUrl, mode);
  };

  const handleCopy = async () => {
    if (!markdown) return;
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError("Clipboard permission blocked. Use Download .md instead.");
    }
  };

  const handleDownload = () => {
    if (!markdown) return;
    const slug = repo ? `${repo.owner}-${repo.repo}-${mode.toLowerCase()}` : "bodhvani-codebase";
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const combinedUrlError = localUrlError ?? urlError;
  const isDoneState = stage === "done" || revealComplete;
  const showControls = (stage === "writing" || stage === "done") && blocks.length > 0 && !isDoneState;

  return (
    <div ref={rootRef} className="flex min-h-0 flex-1 flex-col gap-3 sm:gap-4">
      {headerNotice}

      {/* STAGE 1: PASTE REPO URL */}
      {stage === "paste" ? (
        <section className="flex flex-1 flex-col justify-between gap-5 sm:justify-start sm:gap-7">
          <div className="flex items-stretch gap-3.5 border-b border-[var(--g-border)] pb-4 sm:gap-5 sm:pb-5">
            <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-green)] sm:w-2.5" />
            <div className="min-w-0 flex-1">
              {sampleLabel && (
                <span className="mb-2 inline-block bg-[var(--g-yellow)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--g-on-bright-fill)]">
                  {sampleLabel}
                </span>
              )}
              <h1 className="arena-display text-[clamp(1.85rem,7.8vw,3.2rem)] text-[var(--g-ink)]">
                Code explorer
              </h1>
              <p className="mt-1.5 max-w-xl text-sm font-medium leading-relaxed text-[var(--g-ink-muted)] sm:text-base">
                Paste a public GitHub repository to generate a walkthrough and diagram in{" "}
                <strong className="font-bold text-[var(--g-ink)]">{langOption.nativeName}</strong>.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="repo-url-input"
                className="arena-label text-xs text-[var(--g-ink-muted)]"
              >
                GitHub repository URL
              </label>
              <Input
                id="repo-url-input"
                type="url"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (localUrlError) setLocalUrlError(null);
                }}
                placeholder="https://github.com/owner/repo"
                autoComplete="off"
                spellCheck={false}
                disabled={disabled}
                className="min-h-12 font-mono text-sm sm:text-base"
              />
              {combinedUrlError && (
                <p role="alert" className="text-xs font-bold text-[var(--g-coral-text)]">
                  {combinedUrlError}
                </p>
              )}
            </div>

            {/* Sharp mode toggle */}
            <div className="flex flex-col gap-2">
              <span className="arena-label text-xs text-[var(--g-ink-muted)]">
                Output
              </span>
              <div className="grid grid-cols-2 gap-2 sm:max-w-sm">
                {(["EXPLAIN", "DOCS"] as const).map((m) => {
                  const active = mode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onModeChange(m)}
                      disabled={disabled}
                      aria-pressed={active}
                      className={cn(
                        "ui-transition flex min-h-11 cursor-pointer items-center justify-center rounded-[3px] border px-3 text-sm font-extrabold",
                        active
                          ? "border-[var(--g-yellow)] bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]"
                          : "border-[var(--g-border-lip)] bg-[var(--g-surface)] text-[var(--g-ink)] hover:border-[var(--g-ink)]",
                      )}
                    >
                      {m === "EXPLAIN" ? "Explain" : "Documentation"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-1 sm:max-w-xs">
              <GameButton
                type="submit"
                variant="blue"
                size="lg"
                fullWidth
                disabled={disabled || !urlInput.trim()}
              >
                <span>Open repository</span>
                <ArrowRight className="h-4 w-4" />
              </GameButton>
            </div>
          </form>
        </section>
      ) : (
        /* STAGES 2–5: REPO HEADER + CODE EDITOR SHELL */
        <section className="flex min-h-0 flex-1 flex-col gap-2.5 sm:gap-3">
          {/* Morphed repo header (owner / name) */}
          <div
            ref={headerRef}
            className="flex shrink-0 flex-wrap items-center justify-between gap-2 border border-[var(--g-border)] border-l-4 border-l-[var(--g-blue)] bg-[var(--g-surface)] px-3 py-2.5 sm:px-4"
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {sampleLabel && (
                  <span className="bg-[var(--g-yellow)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--g-on-bright-fill)]">
                    {sampleLabel}
                  </span>
                )}
                <span className="font-mono text-xs font-semibold text-[var(--g-ink-muted)]">
                  {repo?.owner ?? "repository"} /
                </span>
                <span className="arena-display truncate text-base text-[var(--g-ink)] sm:text-lg">
                  {repo?.repo ?? "project"}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[var(--g-ink-muted)] tabular-nums">
                <span className="text-[var(--g-blue-text)]">
                  {mode === "EXPLAIN" ? "Explain" : "Docs"}
                </span>
                <span>·</span>
                <span>{langOption.nativeName}</span>
                {stage === "reading" && (
                  <>
                    <span>·</span>
                    <span className="text-[var(--g-yellow-text)]">
                      Reading ({elapsedSeconds}s)
                    </span>
                  </>
                )}
                {stage === "writing" && !isDoneState && (
                  <>
                    <span>·</span>
                    <span className="text-[var(--g-green-text)]">
                      Writing {revealPct}%
                    </span>
                  </>
                )}
                {isDoneState && (
                  <>
                    <span>·</span>
                    <span className="text-[var(--g-green-text)]">
                      {filesRead} read · {filesSkipped} skipped
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {showControls && (
                <>
                  <GameButton
                    variant="neutral"
                    size="sm"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Resume writing" : "Pause writing"}
                  >
                    {paused ? <Play className="h-3.5 w-3.5 fill-current" /> : <Pause className="h-3.5 w-3.5" />}
                    <span>{paused ? "Resume" : "Pause"}</span>
                  </GameButton>
                  <GameButton
                    variant="yellow"
                    size="sm"
                    onClick={() => {
                      setPaused(false);
                      setSkipSignal((s) => s + 1);
                    }}
                  >
                    <FastForward className="h-3.5 w-3.5" />
                    <span>Skip</span>
                  </GameButton>
                </>
              )}
              <GameButton variant="ghost" size="sm" onClick={onReset}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New repo</span>
              </GameButton>
            </div>
          </div>

          {/* Slim reveal progress bar while reading or writing */}
          {(stage === "reading" || (stage === "writing" && !isDoneState)) && (
            <div className="h-1 w-full shrink-0 overflow-hidden bg-[var(--g-surface-muted)]">
              <div
                className={cn(
                  "h-full origin-left transition-transform duration-200",
                  stage === "reading" ? "bg-[var(--g-yellow)]" : "bg-[var(--g-green)]",
                )}
                style={{
                  transform: `scaleX(${stage === "reading" ? Math.min(0.88, 0.14 + elapsedSeconds * 0.018) : revealPct / 100})`,
                }}
              />
            </div>
          )}

          {/* Error state banner */}
          {stage === "error" && (
            <div
              role="alert"
              className="flex flex-col gap-3 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] p-4 text-sm text-[var(--g-coral-text)]"
            >
              <div className="flex items-start gap-2 font-bold">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage ?? "Unable to analyze this repository."}</span>
              </div>
              <div>
                <GameButton variant="neutral" size="sm" onClick={onReset}>
                  Try another URL
                </GameButton>
              </div>
            </div>
          )}

          {/* Mobile sharp tab bar: Files | Docs | Diagram */}
          {stage !== "error" && (
            <div
              role="tablist"
              aria-label="Explorer views"
              className="grid shrink-0 grid-cols-3 border border-[var(--g-border)] bg-[var(--g-surface)] lg:hidden"
            >
              {(
                [
                  { id: "files", label: "Files", icon: FolderTree },
                  { id: "docs", label: "Docs", icon: FileText },
                  {
                    id: "diagram",
                    label: diagrams.length > 0 ? `Diagram (${diagrams.length})` : "Diagram",
                    icon: GitBranch,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = mobileTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchMobileTab(tab.id)}
                    className={cn(
                      "ui-transition relative flex min-h-11 cursor-pointer items-center justify-center gap-1.5 px-2 text-xs font-extrabold",
                      active ? "text-[var(--g-ink)]" : "text-[var(--g-ink-muted)]",
                    )}
                  >
                    {active && (
                      <span
                        data-flip-id="cb-tab-bar"
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[3px] bg-[var(--g-yellow)]"
                      />
                    )}
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Main editor split pane (desktop side-by-side, mobile tabbed) */}
          {stage !== "error" && (
            <div className="grid min-h-[340px] flex-1 grid-cols-1 gap-3 lg:min-h-[460px] lg:grid-cols-[260px_1fr]">
              {/* Left tree pane */}
              <CodeEditorTree
                treeState={treeState}
                treeResult={treeResult}
                scanning={stage === "reading"}
                className={cn(
                  "min-h-[320px] lg:flex",
                  mobileTab === "files" ? "flex" : "hidden",
                )}
              />

              {/* Right Docs / Reading status / Diagram pane */}
              <div
                className={cn(
                  "flex min-h-[320px] flex-col overflow-hidden border border-[var(--g-border)] bg-[var(--g-surface)] lg:flex",
                  mobileTab === "files" ? "hidden" : "flex",
                )}
              >
                <div className="hidden shrink-0 items-center justify-between border-b border-[var(--g-border)] bg-[var(--g-surface-muted)] px-3 py-2 lg:flex">
                  <span className="arena-label text-[11px] text-[var(--g-ink)]">
                    {mode === "EXPLAIN" ? "Walkthrough" : "Documentation"}
                  </span>
                  {diagrams.length > 0 && (
                    <span className="text-[11px] font-bold text-[var(--g-ink-muted)] tabular-nums">
                      {diagrams.length} diagram{diagrams.length > 1 ? "s" : ""}
                    </span>
                  )}
                </div>

                {/* While reading: honest server progress state */}
                {stage === "reading" && (
                  <div className="flex flex-1 flex-col items-start justify-center gap-3 p-5 sm:p-8">
                    <span className="inline-block bg-[var(--g-yellow)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--g-on-bright-fill)] tabular-nums">
                      {elapsedSeconds}s
                    </span>
                    <h2 className="arena-display text-xl text-[var(--g-ink)] sm:text-2xl">
                      Analyzing repository…
                    </h2>
                    <p className="max-w-md text-sm font-medium leading-relaxed text-[var(--g-ink-muted)]">
                      Bodhvani reads the repository on the server and prepares your{" "}
                      {mode === "EXPLAIN" ? "walkthrough" : "documentation"} in{" "}
                      {langOption.nativeName}. Large repos can take a minute.
                    </p>
                  </div>
                )}

                {/* Docs view (desktop always shows docs; mobile shows when Docs tab active) */}
                {stage !== "reading" && (
                  <div
                    className={cn(
                      "min-h-0 flex-1 flex-col lg:flex",
                      mobileTab === "docs" ? "flex" : "hidden",
                    )}
                  >
                    <DocRevealStream
                      blocks={blocks}
                      paused={paused}
                      skipSignal={skipSignal}
                      onProgress={setRevealPct}
                      onFinished={() => setRevealComplete(true)}
                    />
                  </div>
                )}

                {/* Mobile-only Diagram tab view */}
                {stage !== "reading" && (
                  <div
                    className={cn(
                      "min-h-0 flex-1 overflow-y-auto p-3 sm:p-4 lg:hidden",
                      mobileTab === "diagram" ? "block" : "hidden",
                    )}
                  >
                    {diagrams.length === 0 ? (
                      <p className="p-2 text-sm font-medium text-[var(--g-ink-muted)]">
                        No diagrams were included in this document.
                      </p>
                    ) : (
                      <div className="flex flex-col gap-4">
                        {diagrams.map((d) => (
                          <MermaidDiagramReveal
                            key={d.id}
                            code={d.code}
                            index={d.index}
                            skipAnimation={skipSignal > 0}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Completion bar: exact backend filesRead / filesSkipped + copy & download .md */}
          {isDoneState && markdown && (
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border border-[var(--g-green)] bg-[var(--g-surface)] px-3 py-2.5 sm:px-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold tabular-nums">
                <span className="inline-flex items-center gap-1 bg-[var(--g-green)] px-2 py-0.5 text-[var(--g-on-bright-fill)]">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  <span>Done</span>
                </span>
                <span className="text-[var(--g-ink)]">{filesRead} read</span>
                <span className="text-[var(--g-ink-muted)]">·</span>
                <span className="text-[var(--g-ink-muted)]">{filesSkipped} skipped</span>
              </div>

              <div className="flex flex-col items-end gap-1">
                <div className="flex items-center gap-2">
                  <GameButton variant="neutral" size="sm" onClick={handleCopy}>
                    {copied ? <Check className="h-3.5 w-3.5 text-[var(--g-green-text)]" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? "Copied" : "Copy .md"}</span>
                  </GameButton>
                  <GameButton variant="green" size="sm" onClick={handleDownload}>
                    <Download className="h-3.5 w-3.5" />
                    <span>Download .md</span>
                  </GameButton>
                </div>
                {copyError && (
                  <p role="alert" className="text-[11px] font-bold text-[var(--g-coral-text)]">
                    {copyError}
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
