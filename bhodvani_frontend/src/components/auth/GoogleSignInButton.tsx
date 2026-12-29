import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { getFriendlyErrorMessage } from "@/lib/api-client";
import { useApi } from "@/lib/api-context";
import { decodeGoogleIdTokenClaims } from "@/lib/auth";
import { env } from "@/lib/env";
import { useAppStore } from "@/stores/app-store";

interface GoogleAccountsId {
  initialize(config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }): void;
  renderButton(
    parent: HTMLElement,
    options: {
      theme?: "outline" | "filled_blue" | "filled_black";
      size?: "large" | "medium" | "small";
      shape?: "rectangular" | "pill";
      text?: "signin_with" | "continue_with";
      width?: number;
    },
  ): void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

const GIS_SRC = "https://accounts.google.com/gsi/client";

function loadGisScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.google?.accounts?.id) return Promise.resolve();

  const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SRC}"]`);
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("GIS load failed")), { once: true });
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("GIS load failed"));
    document.head.appendChild(script);
  });
}

export interface GoogleSignInButtonProps {
  onSuccess: () => void;
}

/**
 * Real Google Identity Services sign-in button wired to `POST /api/auth/google`.
 * - Never fakes login when `VITE_GOOGLE_CLIENT_ID` is missing.
 * - Matches dark/light arena themes via GIS button configuration.
 */
export function GoogleSignInButton({ onSuccess }: GoogleSignInButtonProps) {
  const api = useApi();
  const theme = useAppStore((s) => s.theme);
  const setToken = useAppStore((s) => s.setToken);
  const setUserInfo = useAppStore((s) => s.setUserInfo);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  const [status, setStatus] = useState<"idle" | "loading" | "submitting" | "error">(
    env.googleClientId ? "loading" : "idle",
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!env.googleClientId) return;
    let cancelled = false;
    setStatus("loading");
    setErrorMsg(null);

    loadGisScript()
      .then(() => {
        if (cancelled) return;
        const idApi = window.google?.accounts?.id;
        const el = containerRef.current;
        if (!idApi || !el) {
          setStatus("error");
          setErrorMsg("Google sign-in could not start. Refresh and try again.");
          return;
        }

        idApi.initialize({
          client_id: env.googleClientId,
          auto_select: false,
          cancel_on_tap_outside: true,
          callback: async (response) => {
            const idToken = response.credential;
            if (!idToken) {
              setStatus("error");
              setErrorMsg("Google sign-in was cancelled. Please try again.");
              return;
            }
            setStatus("submitting");
            setErrorMsg(null);
            try {
              const res = await api.loginWithGoogle(idToken);
              const claims = decodeGoogleIdTokenClaims(idToken);
              setUserInfo({ email: claims.email, picture: claims.picture });
              setToken(res.token);
              onSuccessRef.current();
            } catch (err) {
              setStatus("error");
              setErrorMsg(getFriendlyErrorMessage(err));
            }
          },
        });

        el.innerHTML = "";
        const width = Math.min(340, Math.max(200, el.clientWidth || 280));
        idApi.renderButton(el, {
          theme: theme === "dark" ? "filled_black" : "outline",
          size: "large",
          shape: "rectangular",
          text: "continue_with",
          width,
        });
        setStatus("idle");
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("error");
          setErrorMsg("Could not load Google sign-in. Check your connection.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [api, setToken, setUserInfo, theme]);

  if (!env.googleClientId) {
    return (
      <div
        role="status"
        className="border-l-4 border-[var(--g-yellow)] bg-[var(--g-surface)] px-4 py-3 text-xs font-semibold leading-relaxed text-[var(--g-ink-muted)] sm:text-sm"
      >
        <p className="font-extrabold text-[var(--g-ink)]">Google sign-in not configured</p>
        <p className="mt-1">
          Set <code className="font-mono text-[var(--g-yellow-text)]">VITE_GOOGLE_CLIENT_ID</code> in your environment to enable sign-in.
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3">
      {status === "submitting" && (
        <div
          role="status"
          className="flex min-h-11 items-center gap-2 border border-[var(--g-border)] bg-[var(--g-surface)] px-4 text-sm font-bold text-[var(--g-ink)]"
        >
          <Loader2 className="h-4 w-4 animate-spin text-[var(--g-blue-text)]" />
          <span>Signing you in…</span>
        </div>
      )}

      <div
        ref={containerRef}
        className={status === "submitting" ? "pointer-events-none opacity-50" : "min-h-11 w-full"}
      />

      {status === "loading" && (
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--g-ink-muted)]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>Loading Google sign-in…</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3.5 py-2.5 text-xs font-bold text-[var(--g-coral-text)]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
