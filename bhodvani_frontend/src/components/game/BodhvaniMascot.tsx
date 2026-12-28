import { useEffect, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

export type MascotState =
  | "idle"
  | "listening"
  | "thinking"
  | "teaching"
  | "celebrating";

export interface BodhvaniMascotProps {
  state: MascotState;
  size?: number;
  className?: string;
  label?: string;
}

const STATE_LABELS: Record<MascotState, string> = {
  idle: "Bodhvani buddy ready",
  listening: "Bodhvani buddy listening",
  thinking: "Bodhvani buddy thinking",
  teaching: "Bodhvani buddy learning from you",
  celebrating: "Bodhvani buddy celebrating",
};

/**
 * Original Bodhvani study buddy mascot — flat geometric SVG only.
 * A rounded marigold voice-notebook tile with blue ear-pads, green leaf
 * bookmark tab, crisp white face window, and stubby blue feet.
 * Zero gradients, glows, stars, emoji, or Duolingo resemblance.
 * All 5 states animated exclusively with GSAP (transform & opacity only)
 * and guarded with gsap.matchMedia() for prefers-reduced-motion.
 */
export function BodhvaniMascot({
  state,
  size = 112,
  className,
  label,
}: BodhvaniMascotProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (state === "idle") {
          gsap.to(".mascot-body", {
            y: -3,
            duration: 1.6,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
          gsap.to(".mascot-leaf", {
            rotation: 4,
            transformOrigin: "50% 95%",
            duration: 1.9,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
        } else if (state === "listening") {
          gsap.to(".mascot-body", {
            y: -2,
            scale: 1.03,
            transformOrigin: "50% 60%",
            duration: 0.7,
            ease: "power2.inOut",
            repeat: -1,
            yoyo: true,
          });
          gsap.fromTo(
            ".mascot-wave",
            { opacity: 0.3, scale: 0.92, transformOrigin: "50% 50%" },
            {
              opacity: 1,
              scale: 1.08,
              duration: 0.6,
              ease: "power1.inOut",
              stagger: 0.14,
              repeat: -1,
              yoyo: true,
            },
          );
        } else if (state === "thinking") {
          gsap.to(".mascot-body", {
            rotation: -3,
            transformOrigin: "50% 85%",
            duration: 1.1,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
          gsap.fromTo(
            ".mascot-think-dot",
            { y: 2, opacity: 0.35 },
            {
              y: -3,
              opacity: 1,
              duration: 0.48,
              stagger: 0.14,
              ease: "power1.inOut",
              repeat: -1,
              yoyo: true,
            },
          );
        } else if (state === "teaching") {
          gsap.to(".mascot-body", {
            y: -2,
            rotation: 2.5,
            transformOrigin: "50% 85%",
            duration: 1.2,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
          gsap.fromTo(
            ".mascot-arm-right",
            { rotation: -6, transformOrigin: "20% 85%" },
            {
              rotation: 8,
              duration: 0.9,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            },
          );
        } else if (state === "celebrating") {
          gsap.fromTo(
            ".mascot-body",
            { y: 4, scale: 0.96, transformOrigin: "50% 85%" },
            {
              y: -8,
              scale: 1.04,
              duration: 0.36,
              ease: "power2.out",
              yoyo: true,
              repeat: 2,
            },
          );
          gsap.fromTo(
            ".mascot-arm-left",
            { rotation: 16, transformOrigin: "90% 80%" },
            {
              rotation: -14,
              duration: 0.28,
              ease: "power2.out",
              yoyo: true,
              repeat: 3,
            },
          );
          gsap.fromTo(
            ".mascot-arm-right",
            { rotation: -16, transformOrigin: "10% 80%" },
            {
              rotation: 14,
              duration: 0.28,
              ease: "power2.out",
              yoyo: true,
              repeat: 3,
            },
          );
          gsap.fromTo(
            ".mascot-confetti",
            { y: 8, opacity: 0, scale: 0.5, transformOrigin: "50% 50%" },
            {
              y: -4,
              opacity: 1,
              scale: 1,
              duration: 0.45,
              stagger: 0.05,
              ease: "back.out(1.7)",
            },
          );
        }
      });
    }, svg);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [state]);

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      role="img"
      aria-label={label ?? STATE_LABELS[state]}
      className={cn("shrink-0 select-none overflow-visible", className)}
    >
      {/* Flat geometric confetti when celebrating (NO stars, NO emoji) */}
      {state === "celebrating" && (
        <g aria-hidden="true">
          <rect
            className="mascot-confetti"
            x="16"
            y="18"
            width="9"
            height="5"
            rx="2"
            fill="#2B59FF"
            transform="rotate(-24 16 18)"
          />
          <circle className="mascot-confetti" cx="108" cy="22" r="4" fill="#2FA84F" />
          <rect
            className="mascot-confetti"
            x="104"
            y="42"
            width="8"
            height="5"
            rx="2"
            fill="#FF6257"
            transform="rotate(28 104 42)"
          />
          <rect
            className="mascot-confetti"
            x="12"
            y="44"
            width="8"
            height="5"
            rx="2"
            fill="#FFC531"
            stroke="#1B1D29"
            strokeWidth="1.5"
            transform="rotate(18 12 44)"
          />
          <circle className="mascot-confetti" cx="30" cy="12" r="3.5" fill="#FF6257" />
          <circle className="mascot-confetti" cx="96" cy="12" r="3.5" fill="#2B59FF" />
        </g>
      )}

      {/* Flat sound arcs when listening */}
      {state === "listening" && (
        <g aria-hidden="true" strokeLinecap="round">
          <path
            className="mascot-wave"
            d="M14 54C10 61 10 73 14 80"
            stroke="#2B59FF"
            strokeWidth="4"
          />
          <path
            className="mascot-wave"
            d="M7 48C1 59 1 75 7 86"
            stroke="#2B59FF"
            strokeWidth="3.5"
            opacity="0.7"
          />
          <path
            className="mascot-wave"
            d="M114 54C118 61 118 73 114 80"
            stroke="#2B59FF"
            strokeWidth="4"
          />
          <path
            className="mascot-wave"
            d="M121 48C127 59 127 75 121 86"
            stroke="#2B59FF"
            strokeWidth="3.5"
            opacity="0.7"
          />
        </g>
      )}

      {/* Flat thought bubbles when thinking (3 simple dots, NO emoji) */}
      {state === "thinking" && (
        <g aria-hidden="true">
          <circle
            className="mascot-think-dot"
            cx="94"
            cy="24"
            r="4"
            fill="#2B59FF"
            stroke="#1B1D29"
            strokeWidth="2"
          />
          <circle
            className="mascot-think-dot"
            cx="106"
            cy="19"
            r="5"
            fill="#FFFFFF"
            stroke="#1B1D29"
            strokeWidth="2.2"
          />
          <circle
            className="mascot-think-dot"
            cx="119"
            cy="13"
            r="4"
            fill="#2FA84F"
            stroke="#1B1D29"
            strokeWidth="2"
          />
        </g>
      )}

      {/* Flat grounding pill */}
      <ellipse cx="64" cy="112" rx="30" ry="5" fill="#1B1D29" fillOpacity="0.14" />

      <g className="mascot-body">
        {/* Stubby blue feet */}
        <rect
          x="42"
          y="99"
          width="15"
          height="11"
          rx="5.5"
          fill="#2B59FF"
          stroke="#1B1D29"
          strokeWidth="3"
        />
        <rect
          x="71"
          y="99"
          width="15"
          height="11"
          rx="5.5"
          fill="#2B59FF"
          stroke="#1B1D29"
          strokeWidth="3"
        />

        {/* Celebrating arms raised cheerfully outward */}
        {state === "celebrating" && (
          <>
            <rect
              className="mascot-arm-left"
              x="10"
              y="32"
              width="14"
              height="28"
              rx="7"
              fill="#FFC531"
              stroke="#1B1D29"
              strokeWidth="3"
              transform="rotate(-32 17 46)"
            />
            <rect
              className="mascot-arm-right"
              x="104"
              y="32"
              width="14"
              height="28"
              rx="7"
              fill="#FFC531"
              stroke="#1B1D29"
              strokeWidth="3"
              transform="rotate(32 111 46)"
            />
          </>
        )}

        {/* Teaching state: holding a tiny flat coral pencil & open notebook */}
        {state === "teaching" && (
          <g className="mascot-arm-right" aria-hidden="true">
            <rect
              x="100"
              y="56"
              width="14"
              height="24"
              rx="7"
              fill="#FFC531"
              stroke="#1B1D29"
              strokeWidth="3"
              transform="rotate(-20 107 68)"
            />
            <g transform="rotate(24 114 48)">
              <rect
                x="110"
                y="26"
                width="9"
                height="32"
                rx="3"
                fill="#FF6257"
                stroke="#1B1D29"
                strokeWidth="2.5"
              />
              <path
                d="M110 55L114.5 64L119 55H110Z"
                fill="#FFFFFF"
                stroke="#1B1D29"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}

        {/* Green leaf bookmark tab */}
        <g className="mascot-leaf">
          <path
            d="M64 31C64 18 75 11 86 14C86 25 77 32 64 31Z"
            fill="#2FA84F"
            stroke="#1B1D29"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M64 31C68 25 73 21 79 18"
            stroke="#1B1D29"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>

        {/* Blue ear-pads */}
        <rect
          x="20"
          y="54"
          width="14"
          height="26"
          rx="7"
          fill="#2B59FF"
          stroke="#1B1D29"
          strokeWidth="3"
        />
        <rect
          x="94"
          y="54"
          width="14"
          height="26"
          rx="7"
          fill="#2B59FF"
          stroke="#1B1D29"
          strokeWidth="3"
        />

        {/* Headband */}
        <path
          d="M27 56C27 36 43 26 64 26C85 26 101 36 101 56"
          stroke="#1B1D29"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Main rounded voice-notebook tile */}
        <rect
          x="29"
          y="31"
          width="70"
          height="71"
          rx="26"
          fill="#FFC531"
          stroke="#1B1D29"
          strokeWidth="3.2"
        />

        {/* Flat bottom bevel stripe */}
        <path
          d="M34 84C38 94 49 99 64 99C79 99 90 94 94 84C92 89 82 93 64 93C46 93 36 89 34 84Z"
          fill="#E5A910"
        />

        {/* White notebook face card */}
        <rect
          x="40"
          y="46"
          width="48"
          height="36"
          rx="14"
          fill="#FFFFFF"
          stroke="#1B1D29"
          strokeWidth="2.8"
        />

        {/* Subtle coral cheeks */}
        <ellipse cx="47" cy="69" rx="3.8" ry="2.3" fill="#FF6257" fillOpacity="0.55" />
        <ellipse cx="81" cy="69" rx="3.8" ry="2.3" fill="#FF6257" fillOpacity="0.55" />

        {/* Expressive state face */}
        {state === "celebrating" ? (
          <g>
            <path
              d="M50 61C52.5 56 56.5 56 59 61"
              stroke="#1B1D29"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M69 61C71.5 56 75.5 56 78 61"
              stroke="#1B1D29"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M55 68C55 75 73 75 73 68H55Z"
              fill="#FF6257"
              stroke="#1B1D29"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </g>
        ) : state === "listening" ? (
          <g>
            <circle cx="54.5" cy="60" r="4.5" fill="#1B1D29" />
            <circle cx="73.5" cy="60" r="4.5" fill="#1B1D29" />
            <circle cx="56" cy="58.5" r="1.6" fill="#FFFFFF" />
            <circle cx="75" cy="58.5" r="1.6" fill="#FFFFFF" />
            <circle cx="64" cy="72" r="3.4" fill="#1B1D29" />
            <path
              d="M50 52.5C53 51 56 51 58.5 52.5"
              stroke="#1B1D29"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M69.5 52.5C72 51 75 51 78 52.5"
              stroke="#1B1D29"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        ) : state === "thinking" ? (
          <g>
            {/* Glancing upward right */}
            <circle cx="56.5" cy="58.5" r="4" fill="#1B1D29" />
            <circle cx="75.5" cy="58.5" r="4" fill="#1B1D29" />
            <circle cx="57.8" cy="57.2" r="1.4" fill="#FFFFFF" />
            <circle cx="76.8" cy="57.2" r="1.4" fill="#FFFFFF" />
            {/* Flat pensive line mouth */}
            <path
              d="M58 72H70"
              stroke="#1B1D29"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M69.5 51.5C72.5 50 76 50.5 78.5 52"
              stroke="#1B1D29"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        ) : state === "teaching" ? (
          <g>
            {/* Curious round glasses frame */}
            <circle
              cx="54.5"
              cy="60"
              r="7.2"
              fill="none"
              stroke="#2B59FF"
              strokeWidth="2.2"
            />
            <circle
              cx="73.5"
              cy="60"
              r="7.2"
              fill="none"
              stroke="#2B59FF"
              strokeWidth="2.2"
            />
            <path d="M61.7 60H66.3" stroke="#2B59FF" strokeWidth="2.2" />
            <circle cx="54.5" cy="60" r="3.4" fill="#1B1D29" />
            <circle cx="73.5" cy="60" r="3.4" fill="#1B1D29" />
            <circle cx="55.7" cy="58.8" r="1.2" fill="#FFFFFF" />
            <circle cx="74.7" cy="58.8" r="1.2" fill="#FFFFFF" />
            {/* Eager smile */}
            <path
              d="M58 71.5C60.5 75.5 67.5 75.5 70 71.5"
              stroke="#1B1D29"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
        ) : (
          <g>
            <circle cx="54.5" cy="61" r="4" fill="#1B1D29" />
            <circle cx="73.5" cy="61" r="4" fill="#1B1D29" />
            <circle cx="56" cy="59.6" r="1.4" fill="#FFFFFF" />
            <circle cx="75" cy="59.6" r="1.4" fill="#FFFFFF" />
            <path
              d="M57.5 70C60 74.5 68 74.5 70.5 70"
              stroke="#1B1D29"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Small ruled notebook dash */}
        <path
          d="M54 90H74"
          stroke="#1B1D29"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeOpacity="0.28"
        />
      </g>
    </svg>
  );
}
