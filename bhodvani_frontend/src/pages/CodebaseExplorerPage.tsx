import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import {
  CodebaseExplorerView,
  type ExplorerStage,
} from "@/components/codebase/CodebaseExplorerView";
import { ApiError, getFriendlyErrorMessage } from "@/lib/api-client";
import { useApi } from "@/lib/api-context";
import {
  fetchPublicGitHubTree,
  type GitHubTreeResult,
  parseGitHubRepoUrl,
  type ParsedRepoUrl,
} from "@/lib/codebase/github-tree";
import type { RepoMode } from "@/lib/schemas";
import { useAppStore } from "@/stores/app-store";

const POLL_INTERVAL_MS = 10_000;

/**
 * Live `/codebase` route wired to `POST /api/codebase` and `GET /api/codebase/{jobId}`.
 * - Fetches the public GitHub file tree independently with clean rate-limit fallback.
 * - Polls every 10s while status is `"running"`, stops cleanly on unmount/reset.
 * - Never auto-retries POST /api/codebase (costs Sarvam credits).
 * - Never invents files, counts, or backend reading progress.
 */
export function CodebaseExplorerPage() {
  const api = useApi();
  const language = useAppStore((s) => s.language);
  const token = useAppStore((s) => s.token);

  const [stage, setStage] = useState<ExplorerStage>("paste");
  const [repo, setRepo] = useState<ParsedRepoUrl | null>(null);
  const [mode, setMode] = useState<RepoMode>("EXPLAIN");
  const [markdown, setMarkdown] = useState("");
  const [filesRead, setFilesRead] = useState(0);
  const [filesSkipped, setFilesSkipped] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [treeState, setTreeState] = useState<"idle" | "loading" | "ready" | "fallback">("idle");
  const [treeResult, setTreeResult] = useState<GitHubTreeResult | null>(null);

  const pollTimerRef = useRef<number | null>(null);
  const treeAbortRef = useRef<AbortController | null>(null);
  const pollAbortRef = useRef<AbortController | null>(null);

  const stopAll = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    treeAbortRef.current?.abort();
    treeAbortRef.current = null;
    pollAbortRef.current?.abort();
    pollAbortRef.current = null;
  }, []);

  useEffect(() => stopAll, [stopAll]);

  // Elapsed timer while server analyzes repo
  useEffect(() => {
    if (stage !== "reading") return;
    setElapsedSeconds(0);
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage]);

  const pollJob = useCallback(
    (jobId: string) => {
      pollTimerRef.current = window.setTimeout(async () => {
        const controller = new AbortController();
        pollAbortRef.current = controller;
        try {
          const res = await api.getCodebaseJob(jobId, controller.signal);
          if (res.status === "completed") {
            setMarkdown(res.markdown ?? "");
            setFilesRead(res.filesRead ?? 0);
            setFilesSkipped(res.filesSkipped ?? 0);
            setStage("writing");
            return;
          }
          if (res.status === "failed") {
            setErrorMessage(res.markdown || "Analysis failed on the server.");
            setStage("error");
            return;
          }
          pollJob(jobId);
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") return;
          if (err instanceof ApiError && err.status === 404) {
            setErrorMessage(
              "This analysis job is no longer available (the server may have restarted). Please try again.",
            );
            setStage("error");
            return;
          }
          setErrorMessage(getFriendlyErrorMessage(err));
          setStage("error");
        }
      }, POLL_INTERVAL_MS);
    },
    [api],
  );

  const handleSubmitRepo = async (rawUrl: string, selectedMode: RepoMode) => {
    const parsed = parseGitHubRepoUrl(rawUrl);
    if (!parsed) return;

    stopAll();
    setRepo(parsed);
    setMode(selectedMode);
    setMarkdown("");
    setFilesRead(0);
    setFilesSkipped(0);
    setErrorMessage(null);
    setStage("reading");

    // 1. Fetch public file tree independently (never blocks or affects backend)
    setTreeState("loading");
    setTreeResult(null);
    const treeController = new AbortController();
    treeAbortRef.current = treeController;
    fetchPublicGitHubTree(parsed.owner, parsed.repo, treeController.signal)
      .then((result) => {
        if (treeController.signal.aborted) return;
        setTreeResult(result);
        setTreeState(result.ok ? "ready" : "fallback");
      })
      .catch(() => {
        // Aborted cleanly
      });

    // 2. Start backend analysis job (no auto-retry!)
    try {
      const started = await api.startCodebaseJob({
        url: parsed.cleanUrl,
        mode: selectedMode,
        language,
      });

      if (started.status === "completed") {
        setMarkdown(started.markdown ?? "");
        setFilesRead(started.filesRead ?? 0);
        setFilesSkipped(started.filesSkipped ?? 0);
        setStage("writing");
        return;
      }
      if (started.status === "failed") {
        setErrorMessage(started.markdown || "Analysis failed on the server.");
        setStage("error");
        return;
      }

      pollJob(started.jobId);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError && err.status === 429
          ? "Another repository job is already running for your account. Wait for it to finish, then try again."
          : getFriendlyErrorMessage(err),
      );
      setStage("error");
    }
  };

  const handleReset = () => {
    stopAll();
    setStage("paste");
    setRepo(null);
    setMarkdown("");
    setErrorMessage(null);
    setTreeState("idle");
    setTreeResult(null);
    setElapsedSeconds(0);
  };

  const signInNotice = !token ? (
    <div className="flex flex-wrap items-center justify-between gap-2 border-l-4 border-[var(--g-yellow)] bg-[var(--g-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--g-ink-muted)] sm:text-sm">
      <div className="flex items-center gap-2">
        <Lock className="h-4 w-4 shrink-0 text-[var(--g-yellow-text)]" />
        <span>Sign in to analyze live GitHub repositories.</span>
      </div>
      <Link
        to="/login?returnTo=/codebase"
        className="font-extrabold text-[var(--g-blue-text)] underline underline-offset-4"
      >
        Sign in
      </Link>
    </div>
  ) : undefined;

  return (
    <CodebaseExplorerView
      stage={stage}
      repo={repo}
      mode={mode}
      language={language}
      markdown={markdown}
      filesRead={filesRead}
      filesSkipped={filesSkipped}
      elapsedSeconds={elapsedSeconds}
      errorMessage={errorMessage}
      treeState={treeState}
      treeResult={treeResult}
      disabled={!token}
      onModeChange={setMode}
      onSubmitRepo={handleSubmitRepo}
      onReset={handleReset}
      headerNotice={signInNotice}
    />
  );
}
