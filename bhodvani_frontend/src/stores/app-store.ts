import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LanguageCode } from "@/lib/languages";

export type ThemeMode = "dark" | "light";

interface AppState {
  theme: ThemeMode;
  language: LanguageCode;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  token: string | null;
  returnTo: string | null;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setLanguage: (language: LanguageCode) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setToken: (token: string | null) => void;
  clearAuth: (returnTo?: string | null) => void;
  consumeReturnTo: () => string | null;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: "light",
      language: "en-IN",
      soundEnabled: false,
      hapticsEnabled: false,
      token: null,
      returnTo: null,
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      setLanguage: (language) => set({ language }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setToken: (token) => set({ token }),
      clearAuth: (returnTo = null) => set({ token: null, returnTo }),
      consumeReturnTo: () => {
        const dest = get().returnTo;
        set({ returnTo: null });
        return dest;
      },
    }),
    {
      name: "bodhvani-preferences",
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        soundEnabled: state.soundEnabled,
        hapticsEnabled: state.hapticsEnabled,
        token: state.token,
      }),
    },
  ),
);
