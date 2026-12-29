import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, LogOut, User } from "lucide-react";
import { useApi } from "@/lib/api-context";
import { getInitialFromEmail, isTokenExpired } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

export interface AccountControlsProps {
  canInstall?: boolean;
  onInstall?: () => void;
  className?: string;
}

/**
 * Top-right account controls rendered on every main screen (hidden in interviews).
 * - Signed out: crisp `Log in` and `Sign up` links keeping the current `returnTo`.
 * - Signed in: `44×44` square avatar using Google token `picture` (if HTTPS & valid),
 *   falling back to the first letter of the email, with dropdown showing email,
 *   `My profile`, optional `Install app`, and `Sign out`.
 */
export function AccountControls({
  canInstall = false,
  onInstall,
  className,
}: AccountControlsProps) {
  const api = useApi();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const token = useAppStore((s) => s.token);
  const storedEmail = useAppStore((s) => s.userEmail);
  const storedPicture = useAppStore((s) => s.userPicture);
  const setUserInfo = useAppStore((s) => s.setUserInfo);
  const clearAuth = useAppStore((s) => s.clearAuth);

  const isAuthenticated = Boolean(token) && !isTokenExpired(token);

  const [menuOpen, setMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const profileQuery = useQuery({
    queryKey: ["profile"],
    queryFn: ({ signal }) => api.getProfile(signal),
    enabled: isAuthenticated && !storedEmail,
    staleTime: 5 * 60_000,
  });

  const email = profileQuery.data?.email ?? storedEmail;

  useEffect(() => {
    if (profileQuery.data?.email && !storedEmail) {
      setUserInfo({ email: profileQuery.data.email });
    }
  }, [profileQuery.data?.email, storedEmail, setUserInfo]);

  useEffect(() => {
    setImgFailed(false);
  }, [storedPicture]);

  // Close dropdown on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleSignOut = () => {
    setMenuOpen(false);
    clearAuth(null, "signed_out");
    queryClient.clear();
    navigate("/login", { replace: true });
  };

  if (!isAuthenticated) {
    const currentReturn = encodeURIComponent(`${location.pathname}${location.search}`);
    return (
      <div className={cn("flex shrink-0 items-center gap-1.5", className)}>
        <Link
          to={`/login?returnTo=${currentReturn}`}
          className="ui-transition inline-flex min-h-11 shrink-0 items-center justify-center rounded-[3px] border border-[var(--g-border-lip)] bg-[var(--g-surface)] px-2.5 text-xs font-extrabold whitespace-nowrap text-[var(--g-ink)] hover:border-[var(--g-ink)] sm:px-3.5 sm:text-sm"
        >
          Log in
        </Link>
        <Link
          to={`/signup?returnTo=${currentReturn}`}
          className="ui-transition inline-flex min-h-11 shrink-0 items-center justify-center rounded-[3px] border border-[var(--g-blue)] bg-[var(--g-blue)] px-2.5 text-xs font-extrabold whitespace-nowrap text-[var(--g-on-dark-fill)] hover:bg-[#1f4ae6] sm:px-3.5 sm:text-sm"
        >
          Sign up
        </Link>
      </div>
    );
  }

  const showImg = Boolean(storedPicture && !imgFailed);
  const initial = getInitialFromEmail(email);

  return (
    <div ref={containerRef} className={cn("relative shrink-0", className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={email ? `Account menu for ${email}` : "Account menu"}
        className="ui-transition inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[3px] border-2 border-[var(--g-yellow)] bg-[var(--g-surface-muted)] text-sm font-extrabold text-[var(--g-ink)] hover:bg-[var(--g-yellow)] hover:text-[var(--g-on-bright-fill)]"
      >
        {showImg ? (
          <img
            src={storedPicture!}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden="true">{initial}</span>
        )}
      </button>

      {menuOpen && (
        <div
          role="menu"
          aria-label="Account options"
          className="absolute right-0 z-50 mt-2 w-60 max-w-[calc(100vw-1.5rem)] border-2 border-[var(--g-border-lip)] bg-[var(--g-surface)] text-[var(--g-ink)]"
        >
          <div className="border-b border-[var(--g-border)] px-3.5 py-2.5">
            <p className="text-[11px] font-bold text-[var(--g-ink-muted)]">Signed in</p>
            <p className="truncate text-sm font-extrabold text-[var(--g-ink)]">
              {email ?? "Account"}
            </p>
          </div>

          <div className="flex flex-col py-1">
            <Link
              to="/me"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center gap-2.5 px-3.5 text-sm font-bold text-[var(--g-ink)] hover:bg-[var(--g-surface-muted)]"
            >
              <User className="h-4 w-4 shrink-0 text-[var(--g-blue-text)]" />
              <span>My profile</span>
            </Link>

            {canInstall && onInstall && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onInstall();
                }}
                className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 px-3.5 text-left text-sm font-bold text-[var(--g-ink)] hover:bg-[var(--g-surface-muted)]"
              >
                <Download className="h-4 w-4 shrink-0 text-[var(--g-green-text)]" />
                <span>Install app</span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 border-t border-[var(--g-border)] px-3.5 text-left text-sm font-extrabold text-[var(--g-coral-text)] hover:bg-[var(--g-coral-soft)]"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
