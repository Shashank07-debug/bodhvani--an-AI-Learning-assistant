import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { ApiProvider } from "@/lib/api-context";
import { applyLanguageFont } from "@/lib/languages";
import { PhasePlaceholderPage } from "@/pages/PhasePlaceholderPage";
import { StylePreviewPage } from "@/pages/StylePreviewPage";
import { useAppStore } from "@/stores/app-store";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
    mutations: {
      // Never auto-retry mutations because AI calls cost credits.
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
      const styles = getComputedStyle(document.documentElement);
      const token = theme === "dark" ? "--sky-indigo" : "--paper";
      const color = styles.getPropertyValue(token).trim();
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

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <ApiProvider>
          <ThemeAndScriptSync />
          <BrowserRouter>
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<StylePreviewPage />} />
                <Route
                  path="/home"
                  element={
                    <PhasePlaceholderPage
                      title="Home"
                      phase="Coming in Phase 6"
                      description="Streak flame, XP and level, due revisions, active session resume, and your personal constellation sky."
                    />
                  }
                />
                <Route
                  path="/learn"
                  element={
                    <PhasePlaceholderPage
                      title="New quest"
                      phase="Coming in Phase 3"
                      description="Start a new Tutor or Teach-it-back session from a topic, notes, or an uploaded PDF, DOCX, image, TXT, or MD file."
                    />
                  }
                />
                <Route
                  path="/revise"
                  element={
                    <PhasePlaceholderPage
                      title="Revise"
                      phase="Coming in Phase 6"
                      description="Spaced-repetition due cards with quick voice or text quizzes and mastery celebrations."
                    />
                  }
                />
                <Route
                  path="/me"
                  element={
                    <PhasePlaceholderPage
                      title="Me"
                      phase="Coming in Phase 6"
                      description="Badges with progress, your constellation portfolio, session history with delete confirmation, settings, and sign out."
                    />
                  }
                />
                <Route
                  path="/code"
                  element={
                    <PhasePlaceholderPage
                      title="Code explorer"
                      phase="Coming in Phase 7"
                      description="Explore public GitHub repositories, track job progress, read rendered docs, and download Markdown."
                    />
                  }
                />
                <Route path="*" element={<StylePreviewPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ApiProvider>
      </QueryClientProvider>
    </MotionConfig>
  );
}
export default App;
