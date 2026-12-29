import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LanguageCode } from "@/lib/languages";

export type ThemeMode = "dark" | "light";
export type AuthNotice = "expired" | "signed_out" | null;

interface AppState {
  theme: ThemeMode;
  language: LanguageCode;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  token: string | null;
  userEmail: string | null;
  userPicture: string | null;
  returnTo: string | null;
  authNotice: AuthNotice;
  onboardingDone: boolean;
  draftTopic: string;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setLanguage: (language: LanguageCode) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setToken: (token: string | null) => void;
  setUserInfo: (info: { email?: string | null; picture?: string | null }) => void;
  setAuthNotice: (notice: AuthNotice) => void;
  setOnboardingDone: (done: boolean) => void;
  setDraftTopic: (topic: string) => void;
  clearAuth: (returnTo?: string | null, notice?: AuthNotice) => void;
  consumeReturnTo: () => string | null;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: "dark",
      language: "en-IN",
      soundEnabled: false,
      hapticsEnabled: false,
      token: null,
      userEmail: null,
      userPicture: null,
      returnTo: null,
      authNotice: null,
      onboardingDone: false,
      draftTopic: "",
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      setLanguage: (language) => set({ language }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setToken: (token) => set({ token, authNotice: null }),
      setUserInfo: ({ email, picture }) =>
        set((state) => ({
          userEmail: email !== undefined ? email : state.userEmail,
          userPicture: picture !== undefined ? picture : state.userPicture,
        })),
      setAuthNotice: (authNotice) => set({ authNotice }),
      setOnboardingDone: (onboardingDone) => set({ onboardingDone }),
      setDraftTopic: (draftTopic) => set({ draftTopic }),
      clearAuth: (returnTo = null, notice = "expired") =>
        set({
          token: null,
          userEmail: null,
          userPicture: null,
          returnTo,
          authNotice: notice,
        }),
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
        userEmail: state.userEmail,
        userPicture: state.userPicture,
        onboardingDone: state.onboardingDone,
        draftTopic: state.draftTopic,
      }),
    },
  ),
);
