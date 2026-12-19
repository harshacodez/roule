import React, { useRef, useState, useLayoutEffect, useCallback } from "react";
import { animate } from "@/lib/motion";
import { RotateCcw, Star, Shield, Crown } from "lucide-react";

type Tier = "bronze" | "silver" | "gold";

interface TierStyle {
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
  label: string;
  Icon: React.ElementType;
  shakeIntensity: number;
  blastPower: number;
}

const TIER_CONFIG: Record<Tier, TierStyle> = {
  bronze: {
    primary: "#4a2d1f",
    secondary: "#2a1a0f",
    accent: "#cd7f32",
    glow: "rgba(205, 127, 50, 0.4)",
    label: "Common Cache",
    Icon: Shield,
    shakeIntensity: 2,
    blastPower: -200,
  },
  silver: {
    primary: "#3d3d3d",
    secondary: "#1a1a1a",
    accent: "#c0c0c0",
    glow: "rgba(192, 192, 192, 0.5)",
    label: "Rare Vault",
    Icon: Star,
    shakeIntensity: 4,
    blastPower: -280,
  },
  gold: {
    primary: "#5c430d",
    secondary: "#2d1f05",
    accent: "url(#goldGradient)",
    glow: "rgba(255, 215, 0, 0.7)",
    label: "LEGENDARY TREASURE",
    Icon: Crown,
    shakeIntensity: 8,
    blastPower: -450,
  },
};

export interface TieredChestProps {
  tier?: Tier;
  rewardImage?: string;
  rewardTitle?: string;
  rewardSubtitle?: string;
  /** fullscreen = demo page; embedded = results / cards */
  variant?: "fullscreen" | "embedded";
  className?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Parent drives open (e.g. after API); hides built-in claim button */
  hideControls?: boolean;
  /** When false, hides the small tier label under the chest (embedded / modal) */
  showTierLabel?: boolean;
  /** When true, skips the flying reward card (coin + title box) — use when it would cover the chest */
  hideRewardCard?: boolean;
}

const TieredChest: React.FC<TieredChestProps> = ({
  tier = "gold",
  rewardImage = "/singlecoin.webp",
  rewardTitle = "Secret Reward",
  rewardSubtitle,
  variant = "fullscreen",
  className = "",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  hideControls = false,
  showTierLabel = true,
  hideRewardCard = false,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const controlled = openProp !== undefined;
  const isOpen = controlled ? openProp : uncontrolledOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!controlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlled, onOpenChange]
  );

  const config = TIER_CONFIG[tier];

  const lidRef = useRef<SVGGElement>(null);
  const lockRef = useRef<SVGGElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const chestRef = useRef<SVGSVGElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const chest = chestRef.current;
    const lid = lidRef.current;
    const lock = lockRef.current;
    const glow = glowRef.current;
    if (!chest || !lid || !lock || !glow) return;

    if (isOpen) {
      const intensity = config.shakeIntensity;
      const shake = animate(chest, {
        x: [-intensity, intensity, 0],
        rotate: [-intensity / 4, intensity / 4, 0],
      }, { duration: 0.08, repeat: tier === "gold" ? 12 : 6 });

      void shake.finished.then(() => {
        animate(lid, {
          y: config.blastPower,
          rotate: tier === "gold" ? -45 : -20,
          opacity: 0,
          scale: 1.3,
        }, { duration: 0.8, easing: [0.22, 1, 0.36, 1] });

        animate(lock, {
          y: -150,
          x: 100,
          rotate: 180,
          opacity: 0,
        }, { duration: 0.6 });

        animate(glow, {
          opacity: [0, 1, 0.8],
          scale: [0.5, tier === "gold" ? 3 : 2, 2.2],
        }, { duration: 1.5 });

        if (!hideRewardCard && cardRef.current) {
          animate(cardRef.current, {
            y: [120, -130, -95],
            opacity: [0, 1, 1],
            scale: [0.15, 1.2, 1],
            rotateY: [0, 540, 720],
          }, { duration: 1.75, easing: [0.16, 1, 0.3, 1], delay: 0.12 });
        }
      });
    } else {
      animate(chest, { x: 0, rotate: 0 }, { duration: 0.25 });
      animate(lid, { y: 0, opacity: 1, rotate: 0, scale: 1 }, { duration: 0.3 });
      animate(lock, { y: 0, x: 0, rotate: 0, opacity: 1 }, { duration: 0.3 });
      if (!hideRewardCard && cardRef.current) {
        animate(cardRef.current, { y: 120, opacity: 0, scale: 0.15, rotateY: 0 }, { duration: 0.2 });
      }
      animate(glow, { opacity: 0, scale: 0.5 }, { duration: 0.2 });
    }
  }, [isOpen, tier, config, hideRewardCard]);

  const outer =
    variant === "embedded"
      ? `relative flex flex-col items-center justify-center text-white ${className}`
      : `flex flex-col items-center justify-center min-h-screen bg-[#020205] text-white p-6 ${className}`;

  const stageClass =
    variant === "embedded"
      ? "relative mx-auto flex aspect-square w-full max-w-[260px] items-center justify-center sm:max-w-[280px] [perspective:1000px]"
      : "relative flex aspect-square w-full max-w-md items-center justify-center [perspective:1000px]";

  const accentColor = config.accent.includes("url") ? "#fbbf24" : config.accent;

  return (
    <div className={outer}>
      <div className={stageClass}>
        {!hideRewardCard ? (
          <div
            ref={cardRef}
            className="pointer-events-none absolute z-[60] h-52 w-40 opacity-0 will-change-transform [transform-style:preserve-3d] sm:h-60 sm:w-44"
          >
            <div
              className="flex h-full w-full flex-col overflow-hidden rounded-2xl border-2 bg-black shadow-2xl [transform-style:preserve-3d] [backface-visibility:hidden]"
              style={{ borderColor: accentColor }}
            >
              <div className="w-full h-1/2 flex items-center justify-center bg-gradient-to-b from-zinc-900 to-black">
                <img src={rewardImage} alt="" className="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-lg" />
              </div>
              <div className="flex-1 flex flex-col items-center justify-center p-2 bg-zinc-900 gap-0.5">
                <config.Icon size={16} className="mb-0.5" style={{ color: accentColor }} />
                <span className="text-[10px] font-bold tracking-widest uppercase text-center leading-tight">
                  {rewardTitle}
                </span>
                {rewardSubtitle ? (
                  <span className="text-center text-[11px] font-bold leading-tight text-amber-200 sm:text-xs">
                    {rewardSubtitle}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        <div
          ref={glowRef}
          className="absolute w-64 h-64 opacity-0 pointer-events-none rounded-full blur-[60px]"
          style={{ background: `radial-gradient(circle, ${config.glow} 0%, transparent 70%)` }}
        />

        <svg ref={chestRef} viewBox="0 -50 500 400" className="w-full h-full z-10 drop-shadow-2xl [filter:drop-shadow(0_0_24px_rgba(251,191,36,0.45))]">
          <defs>
            <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="50%" stopColor="#fff9c4" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="goldBodyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="35%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="goldLidGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="45%" stopColor="#fcd34d" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>

          <g>
            <rect
              x="110"
              y="160"
              width="280"
              height="140"
              fill={tier === "gold" ? "url(#goldBodyGradient)" : config.primary}
              stroke={tier === "gold" ? "#f59e0b" : config.secondary}
              strokeWidth={tier === "gold" ? 3 : 0}
              rx="4"
            />
            <rect
              x="40"
              y="165"
              width="420"
              height="40"
              fill={tier === "gold" ? "url(#goldGradient)" : config.secondary}
              rx="20"
              opacity={tier === "gold" ? 0.95 : 1}
            />
            <rect x="70" y="180" width="25" height="100" fill={tier === "gold" ? "url(#goldGradient)" : config.accent} rx="2" />
            <rect x="405" y="180" width="25" height="100" fill={tier === "gold" ? "url(#goldGradient)" : config.accent} rx="2" />
          </g>

          <g ref={lidRef}>
            <path
              d="M100,180 L100,80 C100,50 120,30 150,30 L350,30 C380,30 400,50 400,80 L400,180 Z"
              fill={tier === "gold" ? "url(#goldLidGradient)" : config.primary}
              stroke={tier === "gold" ? "#fbbf24" : config.secondary}
              strokeWidth={tier === "gold" ? 2 : 2}
            />
            <rect x="235" y="25" width="30" height="155" fill={tier === "gold" ? "url(#goldGradient)" : config.accent} opacity="0.9" />

            <g ref={lockRef}>
              <rect x="190" y="130" width="120" height="100" fill={tier === "gold" ? "url(#goldGradient)" : config.accent} rx="12" />
              <circle cx="250" cy="180" r="15" fill={tier === "gold" ? "#451a03" : "#000"} />
              <rect x="242" y="180" width="16" height="30" fill={tier === "gold" ? "#451a03" : "#000"} rx="4" />
            </g>
          </g>
        </svg>
      </div>

      {!hideControls ? (
        <div className="mt-12 flex flex-col items-center gap-8">
          {!isOpen ? (
            <button
              type="button"
              onClick={() => setOpen(true)}
              style={{
                boxShadow: tier === "gold" ? "0 0 40px rgba(251, 191, 36, 0.3)" : "none",
                background: tier === "gold" ? "linear-gradient(to bottom, #fbbf24, #d97706)" : "#333",
              }}
              className="px-12 py-4 rounded-xl text-black font-black uppercase tracking-[0.3em] hover:scale-110 transition-transform active:scale-95"
            >
              Claim {tier}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-zinc-600 hover:text-white uppercase text-[10px] tracking-widest"
            >
              <RotateCcw size={14} className="inline mr-2" /> Reset
            </button>
          )}

          <div className="text-zinc-500 text-[10px] uppercase tracking-widest font-bold">{config.label}</div>
        </div>
      ) : variant === "embedded" && showTierLabel ? (
        <div className="mt-2 text-center text-[10px] uppercase tracking-widest font-bold text-amber-200/50">
          {config.label}
        </div>
      ) : null}
    </div>
  );
};

export default TieredChest;
