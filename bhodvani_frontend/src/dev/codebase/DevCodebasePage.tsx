import { useEffect, useRef, useState } from "react";
import {
  CodebaseExplorerView,
  type ExplorerStage,
} from "@/components/codebase/CodebaseExplorerView";
import {
  type GitHubTreeResult,
  parseGitHubRepoUrl,
  type ParsedRepoUrl,
} from "@/lib/codebase/github-tree";
import type { RepoMode } from "@/lib/schemas";
import { useAppStore } from "@/stores/app-store";
import {
  getSampleCodebaseMarkdown,
  SAMPLE_REPO_FILES_READ,
  SAMPLE_REPO_FILES_SKIPPED,
  SAMPLE_REPO_URL,
  SAMPLE_TREE_NODES,
} from "./sample-codebase";

/**
 * Dev-only `/dev/codebase` route using clearly labeled SAMPLE data.
 * Zero calls to Bodhvani's backend or Sarvam AI (zero credits spent).
 * Completely tree-shaken from production builds via literal `import.meta.env.DEV`.
 */
export function DevCodebasePage() {
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);

  const [stage, setStage] = useState<ExplorerStage>("paste");
  const [repo, setRepo] = useState<ParsedRepoUrl | null>(null);
  const [mode, setMode] = useState<RepoMode>("EXPLAIN");
  const [markdown, setMarkdown] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [treeState, setTreeState] = useState<"idle" | "loading" | "ready" | "fallback">("idle");
  const [treeResult, setTreeResult] = useState<GitHubTreeResult | null>(null);

  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  useEffect(() => {
    if (stage !== "reading") return;
    setElapsedSeconds(0);
    const id = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [stage]);

  const handleSubmit = (rawUrl: string, selectedMode: RepoMode) => {
    const parsed = parseGitHubRepoUrl(rawUrl) ?? parseGitHubRepoUrl(SAMPLE_REPO_URL);
    if (!parsed) return;

    clearTimer();
    setRepo(parsed);
    setMode(selectedMode);
    setMarkdown("");
    setStage("reading");
    setTreeState("loading");

    // Simulate folder-by-folder tree arrival then completed docs reveal (zero API calls)
    window.setTimeout(() => {
      setTreeResult({
        ok: true,
        nodes: SAMPLE_TREE_NODES,
        totalEntries: 9,
        truncated: false,
      });
      setTreeState("ready");
    }, 350);

    timerRef.current = window.setTimeout(() => {
      setMarkdown(getSampleCodebaseMarkdown(language));
      setStage("writing");
    }, 1800);
  };

  const handleReset = () => {
    clearTimer();
    setStage("paste");
    setRepo(null);
    setMarkdown("");
    setTreeState("idle");
    setTreeResult(null);
  };

  const langBar = (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--g-border)] pb-2 text-xs">
      <span className="font-bold text-[var(--g-yellow-text)]">
        Sample preview
      </span>
      <div className="flex items-center gap-1">
        {(
          [
            { code: "en-IN", label: "EN" },
            { code: "hi-IN", label: "हिं" },
          ] as const
        ).map((l) => (
          <button
            key={l.code}
            type="button"
            onClick={() => setLanguage(l.code)}
            className={
              language === l.code
                ? "min-h-9 cursor-pointer rounded-[2px] bg-[var(--g-yellow)] px-2.5 font-extrabold text-[var(--g-on-bright-fill)]"
                : "min-h-9 cursor-pointer rounded-[2px] border border-[var(--g-border)] px-2.5 font-bold text-[var(--g-ink-muted)] hover:text-[var(--g-ink)]"
            }
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--g-bg)] px-4 py-4 text-[var(--g-ink)] sm:px-6 sm:py-6">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
        <CodebaseExplorerView
          stage={stage}
          repo={repo}
          mode={mode}
          language={language}
          markdown={markdown}
          filesRead={SAMPLE_REPO_FILES_READ}
          filesSkipped={SAMPLE_REPO_FILES_SKIPPED}
          elapsedSeconds={elapsedSeconds}
          errorMessage={null}
          treeState={treeState}
          treeResult={treeResult}
          sampleLabel="SAMPLE"
          initialUrl={SAMPLE_REPO_URL}
          onModeChange={setMode}
          onSubmitRepo={handleSubmit}
          onReset={handleReset}
          headerNotice={langBar}
        />
      </div>
    </div>
  );
}
