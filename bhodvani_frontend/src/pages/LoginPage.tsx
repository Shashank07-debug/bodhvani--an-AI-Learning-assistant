import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, ArrowRight, Mail, Moon, Sun } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { BrandLogo } from "@/components/game/BrandLogo";
import { GameButton } from "@/components/game/GameButton";
import { Input } from "@/components/ui/input";
import { getFriendlyErrorMessage } from "@/lib/api-client";
import { useApi } from "@/lib/api-context";
import { sanitizeReturnTo } from "@/lib/auth";
import { useAppStore } from "@/stores/app-store";

export interface LoginPageProps {
  mode?: "login" | "signup";
}

/**
 * Arena Log in (`/login`) & Sign up (`/signup`) page.
 * - Both use real Google Identity Services (`POST /api/auth/google`), which
 *   creates an account automatically on first sign-in on the backend.
 * - Preserves `returnTo` query/store path and handles expired token notices.
 * - Dev-only Email OTP form sits strictly behind literal `import.meta.env.DEV`.
 */
export function LoginPage({ mode = "login" }: LoginPageProps) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const queryClient = useQueryClient();
  const api = useApi();

  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const authNotice = useAppStore((s) => s.authNotice);
  const onboardingDone = useAppStore((s) => s.onboardingDone);
  const consumeReturnTo = useAppStore((s) => s.consumeReturnTo);
  const setToken = useAppStore((s) => s.setToken);

  const isSignup = mode === "signup";
  const returnToParam = params.get("returnTo");
  const switchQuery = returnToParam
    ? `?returnTo=${encodeURIComponent(returnToParam)}`
    : "";

  // Dev-only OTP state (never compiled into production)
  const [otpOpen, setOtpOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [otpStep, setOtpStep] = useState<"email" | "code">("email");
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);

  const completeSignIn = () => {
    queryClient.clear();
    const fromStore = consumeReturnTo();
    const target = sanitizeReturnTo(returnToParam ?? fromStore, "");

    if (isSignup || (!onboardingDone && (!target || target === "/home" || target === "/"))) {
      navigate("/onboarding", { replace: true });
      return;
    }
    navigate(target || "/home", { replace: true });
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpBusy(true);
    setOtpError(null);
    try {
      await api.sendOtp(email.trim());
      setOtpStep("code");
    } catch (err) {
      setOtpError(getFriendlyErrorMessage(err));
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpBusy(true);
    setOtpError(null);
    try {
      const res = await api.verifyOtp(email.trim(), code.trim());
      setToken(res.token);
      completeSignIn();
    } catch (err) {
      setOtpError(getFriendlyErrorMessage(err));
    } finally {
      setOtpBusy(false);
    }
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[var(--g-bg)] text-[var(--g-ink)]">
      <header className="pt-safe flex min-h-14 items-center justify-between border-b border-[var(--g-border)] px-4 py-1.5 sm:px-8">
        <Link to="/home" className="flex min-h-11 items-center">
          <BrandLogo />
        </Link>
        <GameButton
          variant="neutral"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        >
          {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </GameButton>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-between gap-6 px-4 py-6 sm:justify-center sm:py-10">
        <div className="flex flex-col gap-5">
          {authNotice === "expired" && (
            <div
              role="status"
              className="flex items-start gap-2.5 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3.5 py-2.5 text-sm font-bold text-[var(--g-coral-text)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Your session expired. Log in again to continue.</span>
            </div>
          )}

          {authNotice === "signed_out" && (
            <div
              role="status"
              className="border-l-4 border-[var(--g-blue)] bg-[var(--g-surface)] px-3.5 py-2.5 text-sm font-bold text-[var(--g-ink)]"
            >
              You signed out.
            </div>
          )}

          <div className="flex items-stretch gap-3.5">
            <div
              aria-hidden="true"
              className={
                isSignup
                  ? "w-2 shrink-0 bg-[var(--g-green)]"
                  : "w-2 shrink-0 bg-[var(--g-yellow)]"
              }
            />
            <div>
              <h1 className="arena-display text-[clamp(2rem,9vw,3rem)] text-[var(--g-ink)]">
                {isSignup ? "Create your account" : "Log in"}
              </h1>
              <p className="mt-2 text-sm font-medium leading-relaxed text-[var(--g-ink-muted)] sm:text-base">
                {isSignup
                  ? "Continue with Google to start your learning path in 11 Indian languages."
                  : "Explain concepts aloud in 11 Indian languages. Track real XP, streaks, and revisions."}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 border border-[var(--g-border)] bg-[var(--g-surface)] p-4 sm:p-5">
            <GoogleSignInButton onSuccess={completeSignIn} />

            <p className="text-xs font-medium text-[var(--g-ink-muted)]">
              {isSignup ? (
                <>
                  Already have an account?{" "}
                  <Link
                    to={`/login${switchQuery}`}
                    className="font-extrabold text-[var(--g-blue-text)] underline underline-offset-4"
                  >
                    Log in
                  </Link>
                </>
              ) : (
                <>
                  New to Bodhvani?{" "}
                  <Link
                    to={`/signup${switchQuery}`}
                    className="font-extrabold text-[var(--g-blue-text)] underline underline-offset-4"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </p>

            {/* Dev-only Email OTP fallback (strictly removed from production builds) */}
            {import.meta.env.DEV && (
              <div className="border-t border-[var(--g-border)] pt-3">
                {!otpOpen ? (
                  <button
                    type="button"
                    onClick={() => setOtpOpen(true)}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-xs font-bold text-[var(--g-ink-muted)] hover:text-[var(--g-ink)]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Use local email code (dev only)</span>
                  </button>
                ) : otpStep === "email" ? (
                  <form onSubmit={handleSendOtp} className="flex flex-col gap-2.5">
                    <label htmlFor="dev-otp-email" className="text-xs font-bold text-[var(--g-ink-muted)]">
                      Local email (dev only)
                    </label>
                    <Input
                      id="dev-otp-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                    {otpError && (
                      <p role="alert" className="text-xs font-bold text-[var(--g-coral-text)]">
                        {otpError}
                      </p>
                    )}
                    <GameButton type="submit" variant="neutral" disabled={otpBusy || !email.trim()}>
                      {otpBusy ? "Sending…" : "Send code"}
                    </GameButton>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="flex flex-col gap-2.5">
                    <label htmlFor="dev-otp-code" className="text-xs font-bold text-[var(--g-ink-muted)]">
                      6-digit code for {email}
                    </label>
                    <Input
                      id="dev-otp-code"
                      inputMode="numeric"
                      pattern="\d{6}"
                      maxLength={6}
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="123456"
                      className="font-mono tracking-widest"
                    />
                    {otpError && (
                      <p role="alert" className="text-xs font-bold text-[var(--g-coral-text)]">
                        {otpError}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <GameButton
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setOtpStep("email");
                          setOtpError(null);
                        }}
                      >
                        Back
                      </GameButton>
                      <GameButton
                        type="submit"
                        variant="blue"
                        fullWidth
                        disabled={otpBusy || code.length !== 6}
                      >
                        {otpBusy ? "Verifying…" : "Verify"}
                      </GameButton>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="pb-safe flex flex-col gap-2.5">
          <Link to="/interview/sample" className="w-full">
            <GameButton variant="neutral" size="lg" fullWidth>
              <span>Try a practice round</span>
              <ArrowRight className="h-4 w-4" />
            </GameButton>
          </Link>
          <Link
            to="/home"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 text-xs font-bold text-[var(--g-ink-muted)] hover:text-[var(--g-ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to home</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
