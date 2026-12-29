import { Link, Navigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { GameButton } from "@/components/game/GameButton";
import { RewardCelebration } from "@/components/reward/RewardCelebration";
import { StudyHelperPanel } from "@/components/study/StudyHelperPanel";
import { getFriendlyErrorMessage } from "@/lib/api-client";
import { useApi } from "@/lib/api-context";
import { isTokenExpired } from "@/lib/auth";
import { diffProgress } from "@/lib/progress";
import { useAppStore } from "@/stores/app-store";

/**
 * Completed round report & study helper page (`/report/:sessionId`).
 * Shows real server report data and current XP/level (no invented delta).
 */
export function ReportPage() {
  const { sessionId = "" } = useParams<{ sessionId: string }>();
  const api = useApi();
  const token = useAppStore((s) => s.token);
  const setDraftTopic = useAppStore((s) => s.setDraftTopic);
  const isAuthenticated = Boolean(token) && !isTokenExpired(token);

  const sessionQuery = useQuery({
    queryKey: ["session", sessionId],
    queryFn: ({ signal }) => api.getSession(sessionId, signal),
    enabled: isAuthenticated && Boolean(sessionId),
  });

  const reportQuery = useQuery({
    queryKey: ["report", sessionId],
    queryFn: ({ signal }) => api.getReport(sessionId, signal),
    enabled: isAuthenticated && Boolean(sessionId),
  });

  const progressQuery = useQuery({
    queryKey: ["progress"],
    queryFn: ({ signal }) => api.getProgress(signal),
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <Navigate
        to={`/login?returnTo=${encodeURIComponent(`/report/${sessionId}`)}`}
        replace
      />
    );
  }

  if (sessionQuery.isPending || reportQuery.isPending) {
    return (
      <div className="flex flex-1 items-center justify-center gap-2 py-16 text-sm font-bold text-[var(--g-ink-muted)]">
        <Loader2 className="h-5 w-5 animate-spin text-[var(--g-blue-text)]" />
        <span>Loading report…</span>
      </div>
    );
  }

  const err = sessionQuery.error ?? reportQuery.error;
  if (err || !sessionQuery.data || !reportQuery.data) {
    return (
      <section className="flex flex-1 flex-col items-start justify-center gap-4 py-8">
        <div
          role="alert"
          className="flex w-full max-w-lg items-start gap-2.5 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] p-4 text-sm font-bold text-[var(--g-coral-text)]"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{err ? getFriendlyErrorMessage(err) : "Report not available yet."}</span>
        </div>
        <Link to="/home">
          <GameButton variant="neutral">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to home</span>
          </GameButton>
        </Link>
      </section>
    );
  }

  const session = sessionQuery.data;
  const report = reportQuery.data;
  const delta = progressQuery.data ? diffProgress(null, progressQuery.data) : null;

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div>
        <Link
          to="/me"
          className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-[var(--g-ink-muted)] hover:text-[var(--g-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to profile</span>
        </Link>
      </div>

      <RewardCelebration
        topic={session.topic}
        report={report}
        delta={delta}
        footerActions={
          <div className="flex flex-wrap gap-2.5">
            {report.nextTopic && (
              <Link
                to="/learn"
                onClick={() => setDraftTopic(report.nextTopic ?? "")}
                className="w-full sm:w-auto"
              >
                <GameButton variant="blue" size="lg" fullWidth>
                  <span>Next: {report.nextTopic}</span>
                  <ArrowRight className="h-4 w-4" />
                </GameButton>
              </Link>
            )}
            <Link to="/map" className="w-full sm:w-auto">
              <GameButton variant="neutral" size="lg" fullWidth>
                Learning map
              </GameButton>
            </Link>
          </div>
        }
      />

      <StudyHelperPanel sessionId={session.id} topic={session.topic} />
    </div>
  );
}
