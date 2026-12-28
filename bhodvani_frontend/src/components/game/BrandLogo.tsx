import { cn } from "@/lib/utils";

export interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Original flat Bodhvani logo — mini mascot tile + bold Anek wordmark.
 * Zero gradients, glows, stars, or emoji.
 */
export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="16" fill="#2B59FF" />
        <path
          d="M32 14C32 8 38 4 44 6C44 12 39 15 32 14Z"
          fill="#2FA84F"
          stroke="#1B1D29"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <rect
          x="13"
          y="16"
          width="38"
          height="36"
          rx="14"
          fill="#FFC531"
          stroke="#1B1D29"
          strokeWidth="3"
        />
        <rect
          x="20"
          y="25"
          width="24"
          height="17"
          rx="7"
          fill="#FFFFFF"
          stroke="#1B1D29"
          strokeWidth="2.5"
        />
        <circle cx="27.5" cy="33" r="2.2" fill="#1B1D29" />
        <circle cx="36.5" cy="33" r="2.2" fill="#1B1D29" />
        <path
          d="M28.5 37.5C30 39.5 34 39.5 35.5 37.5"
          stroke="#1B1D29"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <span className="text-xl font-extrabold tracking-tight text-[var(--g-ink)]">
          Bodhvani
        </span>
      )}
    </span>
  );
}
