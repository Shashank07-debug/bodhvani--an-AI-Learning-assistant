import { cn } from "@/lib/utils";

export interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Sharp geometric Bodhvani arena emblem — 3 flat acoustic bars inside a cobalt
 * frame + heavy expanded Anek wordmark. Zero mascot, gradients, glows, or emoji.
 */
export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="4" fill="#2B59FF" />
        <rect x="14" y="28" width="8" height="18" fill="#FFFFFF" />
        <rect x="28" y="14" width="8" height="36" fill="#FFC531" />
        <rect x="42" y="22" width="8" height="28" fill="#FFFFFF" />
      </svg>
      {!compact && (
        <span className="arena-display text-lg uppercase tracking-tight text-[var(--g-ink)]">
          Bodhvani
        </span>
      )}
    </span>
  );
}
