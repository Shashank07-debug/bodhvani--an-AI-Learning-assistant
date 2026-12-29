import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { AUTH_EXPIRED_EVENT, ApiProvider } from "@/lib/api-context";
import { isTokenExpired } from "@/lib/auth";
import { applyLanguageFont } from "@/lib/languages";
import { GameReadyPage } from "@/pages/GameReadyPage";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { OnboardingPage } from "@/pages/OnboardingPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { SampleInterviewPage } from "@/pages/SampleInterviewPage";
import { useAppStore } from "@/stores/app-store";

const NewSessionPage = React.lazy(() =>
  import("@/pages/NewSessionPage").then((m) => ({
    default: m.NewSessionPage,
  })),
);

const LiveInterviewPage = React.lazy(() =>
  import("@/pages/LiveInterviewPage").then((m) => ({
    default: m.LiveInterviewPage,
  })),
);

const CodebaseExplorerPage = React.lazy(() =>
  import("@/pages/CodebaseExplorerPage").then((m) => ({
    default: m.CodebaseExplorerPage,
  })),
);

const DevCodebasePage = import.meta.env.DEV
  ? React.lazy(() =>
      import("@/dev/codebase/DevCodebasePage").then((m) => ({
        default: m.DevCodebasePage,
      })),
    )
  : null;

const MockupsHubPage = import.meta.env.DEV
  ? React.lazy(() =>
      import("@/dev/mockups/MockupsHubPage").then((m) => ({ default: m.MockupsHubPage })),
    )
  : null;

const MotionLabPage = import.meta.env.DEV
  ? React.lazy(() =>
      import("@/dev/motion/MotionLabPage").then((m) => ({ default: m.MotionLabPage })),
    )
  : null;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
    mutations: {
      retry: false,
    },
  },
});

function ThemeAndScriptSync() {
  const theme = useAppStore((s) => s.theme);
  const language = useAppStore((s) => s.language);

  React.useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      const color = getComputedStyle(document.documentElement)
        .getPropertyValue("--g-bg")
        .trim();
      if (color) {
        metaTheme.setAttribute("content", color);
      }
    }
  }, [theme]);

  React.useEffect(() => {
    applyLanguageFont(language);
  }, [language]);

  return null;
}

function AuthSessionListener() {
  const navigate = useNavigate();

  React.useEffect(() => {
    // Clear expired persisted tokens proactively on startup
    const state = useAppStore.getState();
    if (state.token && isTokenExpired(state.token)) {
      const current = `${window.location.pathname}${window.location.search}`;
      const returnTo =
        current === "/" || current.startsWith("/login") ? null : current;
      state.clearAuth(returnTo, "expired");
      queryClient.clear();
    }

    const onExpired = (e: Event) => {
      const detail = (e as CustomEvent<{ returnTo?: string | null }>).detail;
      queryClient.clear();
      const target = detail?.returnTo
        ? `/login?returnTo=${encodeURIComponent(detail.returnTo)}`
        : "/login";
      navigate(target, { replace: true });
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [navigate]);

  return null;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ApiProvider>
        <ThemeAndScriptSync />
        <BrowserRouter>
          <AuthSessionListener />
          <Routes>
            {/* Auth & Onboarding (focus arena layouts, zero bottom nav) */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />

            {/* Focus interview layout — hides bottom nav & desktop rail */}
            <Route path="/interview/sample" element={<SampleInterviewPage />} />
            <Route
              path="/interview/:sessionId"
              element={
                <React.Suspense
                  fallback={
                    <p className="min-h-dvh bg-[var(--g-bg)] p-6 text-sm text-[var(--g-ink-muted)]">
                      Loading…
                    </p>
                  }
                >
                  <LiveInterviewPage />
                </React.Suspense>
              }
            />

            {/* Dev-only mockups (tree-shaken in production builds) */}
            {import.meta.env.DEV && MockupsHubPage && (
              <Route
                path="/dev/mockups"
                element={
                  <React.Suspense
                    fallback={
                      <p className="min-h-dvh bg-[var(--g-bg)] p-6 text-sm text-[var(--g-ink-muted)]">
                        Loading…
                      </p>
                    }
                  >
                    <MockupsHubPage />
                  </React.Suspense>
                }
              />
            )}

            {/* Dev-only competitive arena motion lab (tree-shaken in production builds) */}
            {import.meta.env.DEV && MotionLabPage && (
              <Route
                path="/dev/motion"
                element={
                  <React.Suspense
                    fallback={
                      <p className="min-h-dvh bg-[#0c0e14] p-6 text-sm text-[#9ba3b5]">
                        Loading…
                      </p>
                    }
                  >
                    <MotionLabPage />
                  </React.Suspense>
                }
              />
            )}

            {/* Dev-only Code explorer sample preview (tree-shaken in production builds) */}
            {import.meta.env.DEV && DevCodebasePage && (
              <Route
                path="/dev/codebase"
                element={
                  <React.Suspense
                    fallback={
                      <p className="min-h-dvh bg-[var(--g-bg)] p-6 text-sm text-[var(--g-ink-muted)]">
                        Loading…
                      </p>
                    }
                  >
                    <DevCodebasePage />
                  </React.Suspense>
                }
              />
            )}

            {/* Main arena shell routes (clean learner copy, zero dev labels, zero fake data) */}
            <Route element={<AppShell />}>
              <Route index element={<Navigate to="/home" replace />} />
              <Route path="/home" element={<HomePage />} />
              <Route
                path="/revise"
                element={
                  <GameReadyPage
                    title="Revision"
                    description="No concepts are due right now. Finish a topic to unlock spaced review quests."
                    accent="coral"
                    icon="revise"
                    primaryCtaLabel="Back to home"
                    primaryCtaTo="/home"
                    secondaryCtaLabel="Start a new path"
                    secondaryCtaTo="/learn"
                  />
                }
              />
              <Route
                path="/teach"
                element={
                  <GameReadyPage
                    title="Teach it back"
                    description="Flip the roles and explain a topic to Bodhvani in your own words."
                    accent="yellow"
                    icon="teach"
                    primaryCtaLabel="Start a new path"
                    primaryCtaTo="/learn"
                    secondaryCtaLabel="Back to home"
                    secondaryCtaTo="/home"
                  />
                }
              />
              <Route path="/me" element={<ProfilePage />} />
              <Route
                path="/learn"
                element={
                  <React.Suspense
                    fallback={
                      <p className="py-8 text-sm font-semibold text-[var(--g-ink-muted)]">
                        Loading…
                      </p>
                    }
                  >
                    <NewSessionPage />
                  </React.Suspense>
                }
              />
              <Route
                path="/codebase"
                element={
                  <React.Suspense
                    fallback={
                      <p className="py-8 text-sm font-semibold text-[var(--g-ink-muted)]">
                        Loading…
                      </p>
                    }
                  >
                    <CodebaseExplorerPage />
                  </React.Suspense>
                }
              />
              <Route path="/code" element={<Navigate to="/codebase" replace />} />
            </Route>

            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </BrowserRouter>
      </ApiProvider>
    </QueryClientProvider>
  );
}

export default App;
