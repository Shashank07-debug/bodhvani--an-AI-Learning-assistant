import { Link } from "react-router-dom";
import { BodhvaniMascot, type MascotState } from "@/components/game/BodhvaniMascot";
import { GameButton } from "@/components/game/GameButton";
import { WindingPath } from "@/components/game/WindingPath";
import { Check, Lock, Play, PlusCircle, RotateCw } from "lucide-react";

export interface GameReadyPageProps {
  title: string;
  description: string;
  mascotState: MascotState;
  primaryCtaLabel: string;
  primaryCtaTo: string;
  secondaryCtaLabel?: string;
  secondaryCtaTo?: string;
  showStarterPath?: boolean;
}

/**
 * Clean learner-facing empty/ready screen for routes awaiting live API wiring.
 * Zero developer text, zero "Phase X" labels, zero fake XP/badges/streaks.
 */
export function GameReadyPage({
  title,
  description,
  mascotState,
  primaryCtaLabel,
  primaryCtaTo,
  secondaryCtaLabel,
  secondaryCtaTo,
  showStarterPath = false,
}: GameReadyPageProps) {
  const starterNodes = [
    { id: "start", kind: "current" as const, offsetX: -24 },
    { id: "locked-1", kind: "locked" as const, offsetX: 32 },
    { id: "locked-2", kind: "locked" as const, offsetX: -16 },
  ];

  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-3.5 text-center sm:gap-5 sm:py-4">
      <BodhvaniMascot state={mascotState} size={104} className="sm:h-32 sm:w-32" />

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-extrabold text-[var(--g-ink)] sm:text-3xl">{title}</h1>
        <p className="text-sm font-medium text-[var(--g-ink-muted)] sm:text-base">{description}</p>
      </div>

      {showStarterPath && (
        <WindingPath nodeCount={starterNodes.length} className="my-0.5 gap-3 py-0.5 sm:gap-6 sm:py-2">
          {(registerNode) =>
            starterNodes.map((node, i) => (
              <div
                key={node.id}
                style={{ transform: `translateX(${node.offsetX}px)` }}
                className={
                  i === 2
                    ? "relative z-10 hidden items-center justify-center sm:flex"
                    : "relative z-10 flex items-center justify-center"
                }
              >
                <div
                  ref={registerNode(i)}
                  aria-hidden="true"
                  className={
                    node.kind === "current"
                      ? "chunky-node-surface flex h-16 w-16 items-center justify-center rounded-full border-[var(--g-blue)] border-b-[var(--g-blue-lip)] bg-[var(--g-blue)] text-[var(--g-on-dark-fill)]"
                      : "chunky-node-surface flex h-13 w-13 items-center justify-center rounded-full border-[var(--g-locked)] border-b-[var(--g-locked-lip)] bg-[var(--g-locked)] text-[var(--g-locked-icon)]"
                  }
                >
                  {node.kind === "current" ? (
                    <Play className="ml-0.5 h-6 w-6 fill-current" />
                  ) : node.id === "done" ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <Lock className="h-5 w-5" />
                  )}
                </div>
              </div>
            ))
          }
        </WindingPath>
      )}

      <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
        <Link to={primaryCtaTo} className="w-full sm:w-auto">
          <GameButton variant="blue" size="lg" fullWidth>
            {primaryCtaTo === "/learn" ? (
              <PlusCircle className="h-5 w-5" />
            ) : primaryCtaTo === "/revise" ? (
              <RotateCw className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5 fill-current" />
            )}
            <span>{primaryCtaLabel}</span>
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
