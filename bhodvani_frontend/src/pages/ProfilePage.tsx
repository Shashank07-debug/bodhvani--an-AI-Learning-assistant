import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, LogIn, LogOut, User } from "lucide-react";
import { GameButton } from "@/components/game/GameButton";
import { useApi } from "@/lib/api-context";
import { isTokenExpired } from "@/lib/auth";
import { getLanguageOption } from "@/lib/languages";
import { useAppStore } from "@/stores/app-store";

/**
 * Arena Profile (`/me`) — real sign-out & account state in Phase 3.
 * (Full badge shelf, streak calendar, and portfolio arrive in Phase 5/6.)
 */
export function ProfilePage() {
  const api = useApi();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const token = useAppStore((s) => s.token);
  const clearAuth = useAppStore((s) => s.clearAuth);
  const language = useAppStore((s) => s.language);

  const isAuthenticated = Boolean(token) && !isTokenExpired(token);

  const profileQuery = useQuery({
    queryKey: ["profile"],
    queryFn: ({ signal }) => api.getProfile(signal),
    enabled: isAuthenticated,
  });

  const handleSignOut = () => {
    clearAuth(null, "signed_out");
    queryClient.clear();
    navigate("/login", { replace: true });
  };

  if (!isAuthenticated) {
    return (
      <section className="flex flex-1 flex-col justify-between gap-5 sm:justify-start sm:gap-8">
        <div className="flex items-stretch gap-3.5 border-b border-[var(--g-border)] pb-4 sm:gap-5 sm:pb-6">
          <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-green)] sm:w-2.5" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="mb-1 inline-flex h-11 w-11 items-center justify-center rounded-[3px] bg-[var(--g-green)] text-[var(--g-on-bright-fill)]">
              <User className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <h1 className="arena-display text-[clamp(1.85rem,8vw,3.2rem)] text-[var(--g-ink)]">
              Your profile
            </h1>
            <p className="max-w-xl text-sm font-medium leading-relaxed text-[var(--g-ink-muted)] sm:text-base">
              Sign in to track your streak, XP, badges, and completed topics.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:max-w-md sm:flex-row">
          <Link to="/login?returnTo=/me" className="w-full sm:w-auto">
            <GameButton variant="blue" size="lg" fullWidth>
              <LogIn className="h-4 w-4" />
              <span>Sign in with Google</span>
            </GameButton>
          </Link>
          <Link to="/home" className="w-full sm:w-auto">
            <GameButton variant="neutral" size="lg" fullWidth>
              <span>Back to home</span>
            </GameButton>
          </Link>
        </div>
      </section>
    );
  }

  const preferredLang = getLanguageOption(
    profileQuery.data?.preferredLanguage ?? language,
  );

  return (
    <section className="flex flex-1 flex-col justify-between gap-5 sm:justify-start sm:gap-7">
      <div className="flex items-stretch gap-3.5 border-b border-[var(--g-border)] pb-4 sm:gap-5 sm:pb-6">
        <div aria-hidden="true" className="w-2 shrink-0 bg-[var(--g-green)] sm:w-2.5" />
        <div className="min-w-0 flex-1">
          <h1 className="arena-display text-[clamp(1.85rem,8vw,3.2rem)] text-[var(--g-ink)]">
            Your profile
          </h1>
          <p className="mt-1.5 truncate text-sm font-bold text-[var(--g-ink-muted)]">
            {profileQuery.data?.email ?? "Signed in"}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 border border-[var(--g-border)] bg-[var(--g-surface)] p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-bold text-[var(--g-ink-muted)]">Language</span>
          <span className="font-extrabold text-[var(--g-ink)]">{preferredLang.nativeName}</span>
        </div>
      </div>

      <div className="flex w-full flex-col gap-2.5 sm:max-w-lg sm:flex-row">
        <Link to="/onboarding" className="w-full sm:w-auto">
          <GameButton variant="neutral" size="lg" fullWidth>
            <span>Change language & topic</span>
            <ArrowRight className="h-4 w-4" />
          </GameButton>
        </Link>
        <GameButton variant="coral" size="lg" onClick={handleSignOut}>
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </GameButton>
      </div>
    </section>
  );
}
