import { useState, useEffect, memo, useCallback } from "react";
import { cn } from "@/lib/utils";
import { useMonopolyStore } from "@/stores/monopolyStore";
import useGameStore from "@/stores/gameStore";

// =============================================================================
// PRE-CALCULATED CONSTANTS
// =============================================================================
const BAR_COUNT = 7;
const BAR_WIDTH_PERCENT = 100 / (BAR_COUNT + 1);
const BAR_DELAYS = [0, 30, 60, 90, 120, 150, 180] as const;

const SPARKS = [
  { x: -35, y: -45, s: 0.8, d: 0, c: '#fbbf24' },
  { x: 42, y: -38, s: 0.6, d: 20, c: '#f97316' },
  { x: -25, y: -55, s: 0.7, d: 40, c: '#fbbf24' },
  { x: 30, y: -48, s: 0.5, d: 15, c: '#ef4444' },
  { x: -45, y: -32, s: 0.5, d: 35, c: '#f97316' },
  { x: 38, y: -58, s: 0.7, d: 50, c: '#fbbf24' },
  { x: -18, y: -62, s: 0.6, d: 25, c: '#ef4444' },
  { x: 22, y: -42, s: 0.8, d: 10, c: '#f97316' },
] as const;

// Tear drop positions (pre-calculated for smooth animation)
const TEARS = [
  { delay: 0, offsetX: -2 },
  { delay: 800, offsetX: 3 },
  { delay: 1600, offsetX: -1 },
  { delay: 2400, offsetX: 2 },
] as const;

// =============================================================================
// STATIC STYLES - DRAMATIC ANIMATIONS
// =============================================================================
// Animation keyframes moved to src/styles/monopoly-animations.css for performance


// =============================================================================
// CRYING PRISONER SVG COMPONENT - EXTREMELY SAD
// =============================================================================
const CryingPrisoner = memo(function CryingPrisoner({ visible }: { visible: boolean }) {
  if (!visible) return null;
  
  return (
    <div 
      className="absolute bottom-[28%] left-1/2 z-10 jb-gpu"
      style={{ animation: 'jb-prisoner-appear 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards' }}
    >
      <svg width="70" height="90" viewBox="0 0 70 90" fill="none" className="drop-shadow-lg">
        {/* Body - striped prison outfit */}
        <g style={{ animation: 'jb-sob 1.2s ease-in-out infinite' }}>
          {/* Torso with stripes */}
          <rect x="17" y="40" width="36" height="42" rx="5" fill="#1a1a1a" />
          <rect x="17" y="40" width="36" height="6" fill="#f5f5f5" />
          <rect x="17" y="52" width="36" height="6" fill="#f5f5f5" />
          <rect x="17" y="64" width="36" height="6" fill="#f5f5f5" />
          <rect x="17" y="76" width="36" height="6" fill="#f5f5f5" />
          
          {/* Prisoner number badge - clearly visible */}
          <rect x="26" y="44" width="18" height="12" rx="2" fill="#fbbf24" />
          <text x="35" y="53" textAnchor="middle" fill="#1a1a1a" fontSize="9" fontWeight="bold">420</text>
          
          {/* Arms hanging down sadly */}
          <rect x="8" y="42" width="10" height="25" rx="4" fill="#1a1a1a" />
          <rect x="8" y="42" width="10" height="5" fill="#f5f5f5" />
          <rect x="8" y="52" width="10" height="5" fill="#f5f5f5" />
          <rect x="8" y="62" width="10" height="5" fill="#f5f5f5" />
          
          <rect x="52" y="42" width="10" height="25" rx="4" fill="#1a1a1a" />
          <rect x="52" y="42" width="10" height="5" fill="#f5f5f5" />
          <rect x="52" y="52" width="10" height="5" fill="#f5f5f5" />
          <rect x="52" y="62" width="10" height="5" fill="#f5f5f5" />
        </g>
        
        {/* Head - bigger for more expression */}
        <g style={{ animation: 'jb-sob 1.2s ease-in-out infinite', animationDelay: '0.1s' }}>
          {/* Face */}
          <ellipse cx="35" cy="22" rx="16" ry="17" fill="#f4d03f" />
          
          {/* Very sad droopy eyebrows - angled down toward middle */}
          <path d="M22,11 Q27,14 32,13" stroke="#5c4a1f" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M48,11 Q43,14 38,13" stroke="#5c4a1f" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          
          {/* Sad droopy eyes - looking down */}
          <g>
            {/* Left eye - droopy and sad */}
            <ellipse cx="27" cy="20" rx="5" ry="6" fill="white" />
            <ellipse cx="27" cy="22" rx="3" ry="3" fill="#333" />
            <circle cx="26" cy="21" r="1" fill="white" />
            {/* Droopy eyelid */}
            <path d="M22,17 Q27,15 32,17" stroke="#f4d03f" strokeWidth="3" fill="#f4d03f" />
            
            {/* Right eye - droopy and sad */}
            <ellipse cx="43" cy="20" rx="5" ry="6" fill="white" />
            <ellipse cx="43" cy="22" rx="3" ry="3" fill="#333" />
            <circle cx="42" cy="21" r="1" fill="white" />
            {/* Droopy eyelid */}
            <path d="M38,17 Q43,15 48,17" stroke="#f4d03f" strokeWidth="3" fill="#f4d03f" />
          </g>
          
          {/* Heavy tear streams - multiple wavy lines */}
          <path d="M25,25 Q23,30 25,36 Q23,40 25,44" stroke="#60a5fa" strokeWidth="2" fill="none" opacity="0.7" />
          <path d="M28,24 Q26,29 28,34 Q26,38 28,42" stroke="#60a5fa" strokeWidth="1.5" fill="none" opacity="0.5" />
          <path d="M45,25 Q47,30 45,36 Q47,40 45,44" stroke="#60a5fa" strokeWidth="2" fill="none" opacity="0.7" />
          <path d="M42,24 Q44,29 42,34 Q44,38 42,42" stroke="#60a5fa" strokeWidth="1.5" fill="none" opacity="0.5" />
          
          {/* Very sad frowning mouth - big curve down */}
          <path d="M27,32 Q35,26 43,32" stroke="#5c4a1f" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          
          {/* Quivering lower lip */}
          <ellipse cx="35" cy="33" rx="4" ry="1.5" fill="#e6b422" />
        </g>
        
        {/* Animated falling tears - bigger and more */}
        {TEARS.map((tear, i) => (
          <ellipse
            key={i}
            cx={i % 2 === 0 ? 26 + tear.offsetX : 44 + tear.offsetX}
            cy="26"
            rx="2.5"
            ry="4"
            fill="#60a5fa"
            opacity="0.8"
            style={{
              animation: `jb-tear-fall 1s ease-in ${tear.delay}ms infinite`,
            }}
          />
        ))}
        
        {/* Extra tears for more weeping */}
        <ellipse cx="29" cy="28" rx="2" ry="3" fill="#60a5fa" opacity="0.7"
          style={{ animation: 'jb-tear-fall 1.3s ease-in 400ms infinite' }} />
        <ellipse cx="41" cy="28" rx="2" ry="3" fill="#60a5fa" opacity="0.7"
          style={{ animation: 'jb-tear-fall 1.1s ease-in 1200ms infinite' }} />
      </svg>
    </div>
  );
});

// =============================================================================
// PRISON BAR COMPONENT
// =============================================================================
const PrisonBar = memo(function PrisonBar({ index, active }: { index: number; active: boolean }) {
  return (
    <div
      className="jb-gpu absolute h-full"
      style={{
        width: `${BAR_WIDTH_PERCENT}%`,
        left: `${(index + 0.5) * BAR_WIDTH_PERCENT}%`,
        animation: active ? `jb-drop 0.5s cubic-bezier(0.34,1.56,0.64,1) ${BAR_DELAYS[index]}ms forwards` : 'none',
        transform: active ? undefined : 'translateY(-120%)',
      }}
    >
      <div className="w-2.5 sm:w-3 h-full mx-auto rounded-sm shadow-xl relative"
        style={{ background: 'linear-gradient(90deg, #404040, #6b6b6b 30%, #8b8b8b 50%, #6b6b6b 70%, #404040)' }}>
        {/* Metallic shine */}
        <div className="absolute left-0.5 top-0 w-0.5 h-full bg-white/20 rounded-full" />
        {/* Rivets */}
        {[8, 25, 50, 75, 92].map(pos => (
          <div key={pos} className="absolute left-1/2 -translate-x-1/2 w-2 h-2 rounded-full shadow-inner"
            style={{ top: `${pos}%`, background: 'radial-gradient(circle at 30% 30%, #8b8b8b, #404040)' }} />
        ))}
      </div>
    </div>
  );
});

// =============================================================================
// OTHER SUB-COMPONENTS
// =============================================================================

const CrossBars = memo(function CrossBars({ active }: { active: boolean }) {
  if (!active) return null;
  const style = { background: 'linear-gradient(180deg, #404040, #7a7a7a 50%, #404040)' };
  return (
    <>
      <div className="absolute top-[18%] left-[4%] right-[4%] h-2.5 sm:h-3 rounded-sm shadow-lg jb-gpu"
        style={{ ...style, animation: 'jb-drop 0.5s cubic-bezier(0.34,1.56,0.64,1) 200ms forwards', transform: 'translateY(-120%)' }} />
      <div className="absolute top-[82%] left-[4%] right-[4%] h-2.5 sm:h-3 rounded-sm shadow-lg jb-gpu"
        style={{ ...style, animation: 'jb-drop 0.5s cubic-bezier(0.34,1.56,0.64,1) 240ms forwards', transform: 'translateY(-120%)' }} />
    </>
  );
});

const Sparks = memo(function Sparks({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="absolute bottom-[18%] left-1/2 -translate-x-1/2 w-0 h-0 z-30">
      {SPARKS.map((s, i) => (
        <div key={i} className="absolute w-1.5 h-1.5 rounded-full jb-gpu"
          style={{
            '--tx': `${s.x}px`, '--ty': `${s.y + 60}px`,
            backgroundColor: s.c, boxShadow: `0 0 8px 2px ${s.c}`,
            transform: `scale(${s.s})`,
            animation: `jb-spark 0.6s ease-out ${s.d}ms forwards`,
          } as React.CSSProperties} />
      ))}
      {/* Big flash burst */}
      <div className="absolute w-16 h-16 rounded-full jb-gpu"
        style={{ 
          background: 'radial-gradient(circle, rgba(251,191,36,0.9) 0%, rgba(249,115,22,0.6) 40%, transparent 70%)',
          animation: 'jb-flash-burst 0.35s ease-out forwards' 
        }} />
    </div>
  );
});

const HeavyPadlock = memo(function HeavyPadlock({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="absolute bottom-[12%] left-1/2 -translate-x-1/2 z-25 jb-gpu"
      style={{ animation: 'jb-lock-slam 0.45s cubic-bezier(0.34,1.56,0.64,1) forwards' }}>
      <svg width="55" height="70" viewBox="0 0 100 120" fill="none" className="drop-shadow-2xl">
        {/* Shackle */}
        <path d="M25,52 L25,28 C25,12 35,2 50,2 C65,2 75,12 75,28 L75,52"
          stroke="url(#heavyShackle)" strokeWidth="10" strokeLinecap="round" fill="none" />
        {/* Body */}
        <rect x="18" y="46" width="64" height="55" rx="6" fill="url(#heavyBody)" />
        {/* Keyhole plate */}
        <ellipse cx="50" cy="74" rx="8" ry="10" fill="#1a1a1a" />
        <circle cx="50" cy="70" r="4" fill="#000" />
        <rect x="47" y="70" width="6" height="12" fill="#000" />
        {/* Red warning light */}
        <circle cx="50" cy="54" r="4" fill="#ef4444">
          <animate attributeName="opacity" values="1;0.3;1" dur="0.5s" repeatCount="indefinite" />
        </circle>
        {/* Shine */}
        <rect x="22" y="50" width="4" height="45" rx="2" fill="white" opacity="0.15" />
        <defs>
          <linearGradient id="heavyShackle" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3d3d3d" />
            <stop offset="30%" stopColor="#6b6b6b" />
            <stop offset="50%" stopColor="#8a8a8a" />
            <stop offset="70%" stopColor="#6b6b6b" />
            <stop offset="100%" stopColor="#3d3d3d" />
          </linearGradient>
          <linearGradient id="heavyBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5a5a5a" />
            <stop offset="30%" stopColor="#4a4a4a" />
            <stop offset="70%" stopColor="#3a3a3a" />
            <stop offset="100%" stopColor="#2a2a2a" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
});

// =============================================================================
// MAIN COMPONENT
// =============================================================================
function JailIndicator() {
  const showJailIndicator = useMonopolyStore((s) => s.showJailIndicator);
  const jailIndicatorPlayerId = useMonopolyStore((s) => s.jailIndicatorPlayer);
  const jailedPlayerName = useGameStore((s) => {
    if (!jailIndicatorPlayerId) return "Player";
    const player = s.players.find((p) => p.uid === jailIndicatorPlayerId);
    return player?.name || "Unknown";
  });
  
  const [isVisible, setIsVisible] = useState(false);
  const [animPhase, setAnimPhase] = useState(0);
  const [playerName, setPlayerName] = useState("Player");

  const resetAnimation = useCallback(() => {
    setIsVisible(false);
    setAnimPhase(0);
    const store = useMonopolyStore.getState();
    store.setShowJailIndicator(false);
    store.setJailIndicatorPlayer(null);
  }, []);

  useEffect(() => {
    if (!showJailIndicator) return;

    setPlayerName(jailedPlayerName);

    setIsVisible(true);
    setAnimPhase(1);

    const t1 = setTimeout(() => setAnimPhase(2), 400);
    const t2 = setTimeout(() => setAnimPhase(3), 700);
    const t3 = setTimeout(() => resetAnimation(), 4000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [showJailIndicator, jailedPlayerName, resetAnimation]);

  if (!isVisible) return null;

  const showBars = animPhase >= 1;
  const showLock = animPhase >= 2;
  const showStamp = animPhase >= 3;

  return (
    <>
      {/* Animation keyframes loaded from src/styles/monopoly-animations.css */}
      {/* Overlay above all board content (tokens 52/58, jail bars 55) so jail animation is never covered */}
      <div 
        className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden rounded-lg isolate"
        style={{ zIndex: 100 }}
      >
        
        {/* Dramatic dark gradient overlay with red tint */}
        <div 
          className="absolute inset-0 jb-gpu"
          style={{ 
            background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.75) 0%, rgba(20,0,0,0.9) 100%)',
            animation: 'jb-fade-in 0.3s ease-out forwards' 
          }} 
        />
        
        {/* Red siren pulse effect */}
        <div 
          className="absolute inset-0 jb-gpu"
          style={{ 
            background: 'radial-gradient(ellipse at center, rgba(239,68,68,0.15) 0%, transparent 70%)',
            animation: 'jb-siren 0.8s ease-in-out infinite'
          }}
        />

        {/* Prison cell container */}
        <div className={cn(
          "relative w-[60%] aspect-[3/4] max-w-[220px] jb-gpu rounded-lg overflow-hidden shadow-2xl",
          showStamp && "animate-[jb-slam_0.4s_ease-in-out]"
        )}>
          
          {/* Stone/Brick wall background */}
          <div className="absolute inset-0 jb-gpu"
            style={{ 
              background: 'linear-gradient(180deg, #3d3833 0%, #2a2520 40%, #1a1815 100%)',
              animation: 'jb-fade-in 0.25s ease-out forwards'
            }}>
            {/* Brick texture */}
            <svg className="absolute inset-0 w-full h-full opacity-20" preserveAspectRatio="none">
              <defs>
                <pattern id="bricks" x="0" y="0" width="40" height="20" patternUnits="userSpaceOnUse">
                  <rect x="0" y="0" width="38" height="8" fill="#000" fillOpacity="0.3" rx="1" />
                  <rect x="20" y="10" width="38" height="8" fill="#000" fillOpacity="0.3" rx="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#bricks)" />
            </svg>
            {/* Cracks */}
            <svg className="absolute inset-0 w-full h-full opacity-30">
              <path d="M20,0 L25,30 L18,60 L28,100" stroke="#0a0a0a" strokeWidth="1" fill="none" />
              <path d="M80,0 L75,25 L82,55 L72,100" stroke="#0a0a0a" strokeWidth="1" fill="none" />
            </svg>
          </div>

          {/* Dim spotlight on prisoner */}
          <div 
            className="absolute top-[30%] left-1/2 -translate-x-1/2 w-32 h-40 rounded-full jb-gpu"
            style={{ 
              background: 'radial-gradient(ellipse, rgba(255,200,100,0.15) 0%, transparent 70%)',
              animation: showLock ? 'jb-fade-in 0.5s ease-out forwards' : 'none',
              opacity: showLock ? undefined : 0
            }}
          />

          {/* Crying prisoner */}
          <CryingPrisoner visible={showLock} />

          {/* Prison bars */}
          {BAR_DELAYS.map((_, i) => (
            <PrisonBar key={i} index={i} active={showBars} />
          ))}
          
          <CrossBars active={showBars} />
          <HeavyPadlock active={showLock} />
          <Sparks active={showLock} />

          {/* JAILED! stamp - big and dramatic */}
          {showStamp && (
            <div 
              className="absolute top-[20%] left-1/2 z-40 jb-gpu border-[5px] border-red-600 px-4 py-2 sm:px-6 sm:py-3 rounded-xl text-xl sm:text-2xl font-black uppercase tracking-widest text-red-600 shadow-2xl"
              style={{ 
                background: 'linear-gradient(135deg, rgba(0,0,0,0.8) 0%, rgba(30,0,0,0.9) 100%)',
                animation: 'jb-stamp 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards',
                textShadow: '0 0 20px rgba(239,68,68,0.5)'
              }}
            >
              JAILED!
            </div>
          )}

          {/* Player name tag - bouncy entrance */}
          {showStamp && (
            <div 
              className="absolute bottom-3 left-1/2 z-40 jb-gpu"
              style={{ animation: 'jb-name-bounce 0.5s cubic-bezier(0.34,1.56,0.64,1) 100ms forwards' }}
            >
              <div className="bg-gradient-to-b from-stone-800 to-stone-900 border-2 border-stone-500 px-4 py-1.5 rounded-lg shadow-xl text-center">
                <div className="text-stone-400 text-[9px] uppercase tracking-widest font-semibold">Prisoner</div>
                <div className="text-white font-bold text-sm">{playerName}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default memo(JailIndicator);