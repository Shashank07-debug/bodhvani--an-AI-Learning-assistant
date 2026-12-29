import { Link } from "react-router-dom";
import {
  ArrowRight,
  Code2,
  Lock,
  MessageSquareText,
  Play,
  PlusCircle,
  RotateCw,
  User,
} from "lucide-react";
import { GameButton } from "@/components/game/GameButton";
import { WindingPath } from "@/components/game/WindingPath";
import { cn } from "@/lib/utils";

export type ArenaAccent = "blue" | "green" | "yellow" | "coral";
export type ArenaPageIcon = "play" | "revise" | "teach" | "profile" | "learn" | "code";

export interface GameReadyPageProps {
  title: string;
  description: string;
  accent: ArenaAccent;
  icon: ArenaPageIcon;
  primaryCtaLabel: string;
  primaryCtaTo: string;
  secondaryCtaLabel?: string;
  secondaryCtaTo?: string;
  showStarterPath?: boolean;
}

const ACCENT_BG: Record<ArenaAccent, string> = {
  blue: "bg-[var(--g-blue)] text-[var(--g-on-dark-fill)]",
  green: "bg-[var(--g-green)] text-[var(--g-on-bright-fill)]",
  yellow: "bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]",
  coral: "bg-[var(--g-coral)] text-[var(--g-on-bright-fill)]",
};

const ACCENT_STRIPE: Record<ArenaAccent, string> = {
  blue: "bg-[var(--g-blue)]",
  green: "bg-[var(--g-green)]",
  yellow: "bg-[var(--g-yellow)]",
  coral: "bg-[var(--g-coral)]",
};

function renderPageIcon(icon: ArenaPageIcon) {
  switch (icon) {
    case "revise":
      return <RotateCw className="h-6 w-6" strokeWidth={2.5} />;
    case "teach":
      return <MessageSquareText className="h-6 w-6" strokeWidth={2.5} />;
    case "profile":
      return <User className="h-6 w-6" strokeWidth={2.5} />;
    case "learn":
      return <PlusCircle className="h-6 w-6" strokeWidth={2.5} />;
    case "code":
      return <Code2 className="h-6 w-6" strokeWidth={2.5} />;
    default:
      return <Play className="ml-0.5 h-6 w-6 fill-current" />;
  }
}

/**
 * Arena Home & empty states for real routes.
 * - Zero mascot, zero puffy cards, zero developer text.
 * - Zero fake XP, badges, streaks, or invented curriculum.
 * - Home draws its starter track path via GSAP, travels to the active node,
 *   and bursts unlocked nodes open.
 * - Sized tightly for 360x640 first so primary actions stay in thumb reach.
 */
export function GameReadyPage({
  title,
  description,
  accent,
  icon,
  primaryCtaLabel,
  primaryCtaTo,
  secondaryCtaLabel,
  secondaryCtaTo,
  showStarterPath = false,
}: GameReadyPageProps) {
  const starterNodes = [
    { id: "start", kind: "current" as const, offsetX: -28 },
    { id: "locked-1", kind: "locked" as const, offsetX: 34 },
    { id: "locked-2", kind: "locked" as const, offsetX: -20 },
  ];

  return (
    <section className="flex flex-1 flex-col justify-between gap-5 sm:justify-start sm:gap-8">
      {/* Bold flat arena header with vertical color stripe */}
      <div className="flex items-stretch gap-3.5 border-b border-[var(--g-border)] pb-4 sm:gap-5 sm:pb-6">
        <div
          aria-hidden="true"
          className={cn("w-2 shrink-0 sm:w-2.5", ACCENT_STRIPE[accent])}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2">
          {!showStarterPath && (
            <div
              aria-hidden="true"
              className={cn(
                "mb-1 inline-flex h-11 w-11 items-center justify-center rounded-[3px]",
                ACCENT_BG[accent],
              )}
            >
              {renderPageIcon(icon)}
            </div>
          )}
          <h1 className="arena-display text-[clamp(1.85rem,8vw,3.4rem)] text-[var(--g-ink)]">
            {title}
          </h1>
          <p className="max-w-xl text-sm font-medium leading-relaxed text-[var(--g-ink-muted)] sm:text-base">
            {description}
          </p>
        </div>
      </div>

      {/* Starter path on Home — honest single practice round + unnamed locked slots */}
      {showStarterPath ? (
        <div className="flex flex-1 flex-col items-center justify-center py-1 sm:flex-none sm:py-4">
          <WindingPath
            nodeCount={starterNodes.length}
            activeIndex={0}
            animateDraw
            className="gap-5 py-1 sm:gap-7 sm:py-2"
          >
            {(registerNode) =>
              starterNodes.map((node, i) => {
                const isCurrent = node.kind === "current";
                return (
                  <div
                    key={node.id}
                    style={{ transform: `translateX(${node.offsetX}px)` }}
                    className={cn(
                      "relative z-10 flex items-center gap-3",
                      i === 2 && "hidden sm:flex",
                    )}
                  >
                    <div className="relative flex items-center justify-center">
                      {isCurrent && (
                        <span
                          aria-hidden="true"
                          className="arena-node-ring pointer-events-none absolute inset-0 rounded-[4px] border-2 border-[var(--g-yellow)]"
                        />
                      )}
                      {isCurrent ? (
                        <Link
                          ref={registerNode(i)}
                          to={primaryCtaTo}
                          aria-label={primaryCtaLabel}
                          className="arena-node-burst inline-flex h-16 w-16 items-center justify-center rounded-[4px] border-2 border-[var(--g-yellow)] bg-[var(--g-blue)] text-[var(--g-on-dark-fill)] transition-transform duration-100 active:scale-95 sm:h-18 sm:w-18"
                        >
                          <Play className="ml-0.5 h-6 w-6 fill-current" />
                        </Link>
                      ) : (
                        <div
                          ref={registerNode(i)}
                          aria-hidden="true"
                          className="arena-node-burst inline-flex h-13 w-13 items-center justify-center rounded-[4px] border border-[var(--g-border)] bg-[var(--g-locked)] text-[var(--g-locked-icon)] sm:h-14 sm:w-14"
                        >
                          <Lock className="h-5 w-5" />
                        </div>
                      )}
                    </div>

                    {isCurrent && (
                      <span className="inline-block border-l-2 border-[var(--g-yellow)] bg-[var(--g-surface)] px-2.5 py-1 text-xs font-extrabold text-[var(--g-ink)] whitespace-nowrap">
                        Practice round
                      </span>
                    )}
                  </div>
                );
              })
            }
          </WindingPath>
        </div>
      ) : (
        <div className="flex-1 sm:hidden" />
      )}

      {/* Primary actions kept cleanly inside thumb reach on 360x640 */}
      <div className="flex w-full flex-col gap-2.5 sm:max-w-lg sm:flex-row">
        <Link to={primaryCtaTo} className="w-full sm:w-auto">
          <GameButton
            variant={accent === "coral" ? "coral" : accent === "green" ? "green" : "blue"}
            size="lg"
            fullWidth
          >
            <span>{primaryCtaLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </GameButton>
        </Link>

        {secondaryCtaLabel && secondaryCtaTo && (
          <Link to={secondaryCtaTo} className="w-full sm:w-auto">
            <GameButton variant="neutral" size="lg" fullWidth>
              <span>{secondaryCtaLabel}</span>
            </GameButton>
          </Link>
        )}
      </div>
    </section>
  );
}
