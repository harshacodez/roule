import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useUserStore } from "@/stores/userStore";
import { getCardDetails, getThemedDisplayNameForName } from "@/data/monopolyThemes";
import ReactCountryFlag from "react-country-flag";
import { Building2, TrendingUp, Trophy, Home, Hotel } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMonopolyStore } from "@/stores/monopolyStore";
import useGameStore from "@/stores/gameStore";
import { useShallow } from "zustand/react/shallow";
import { message } from "@/proto/generated";
import { SocketSender } from "@/helpers/sockets";
import { calculateRent } from "@/components/boards/boardhelpers/calculateRent";

// =============================================================================
// AUCTION CONFIGURATION
// =============================================================================
const AUCTION_CONFIG = {
  auctionDuration: 10,        // Visual timer duration in seconds
  bidIncrements: [2, 10, 50, 100],  // Available bid button amounts
  splinterCount: 10,          // Wood splinter particles
};

import { memo } from "react";

function AuctionInner() {
  // ─── GRANULAR SELECTORS (primitives / stable refs) ─────────────────────
  // Selecting the whole auctionStatus object can trigger "getSnapshot should be cached"
  // if the store replaces it with a new object reference. Select primitives instead.
  // ─────────────────────────────────────────────────────────────────────
  const isActive = useMonopolyStore((s) => s.auctionStatus.isActive)
  const currentBid = useMonopolyStore((s) => s.auctionStatus.currentBid)
  const currentBidPlayer = useMonopolyStore((s) => s.auctionStatus.currentBidPlayer)
  const bidPosition = useMonopolyStore((s) => s.auctionStatus.bidPosition)
  const auctionStatusStatus = useMonopolyStore((s) => s.auctionStatus.status)
  const auctionWinner = useMonopolyStore((s) => s.auctionStatus.winner)
  const gamePlayers = useGameStore(useShallow((s) => s.players))
  
  // ---------------------------------------------------------------------------
  // 1. DATA LAYER - FROM MONOPOLY STORE (no timeLeft - backend handles timing)
  // ---------------------------------------------------------------------------
  const realUserId = useUserStore((s) => s.user?.id);
  const userId = realUserId || "local_player";

  // Auction state from monopolyStore - NO timeLeft (backend controls actual timing)
  const isWinning = currentBidPlayer === userId;
  const themeId = useMonopolyStore((s) => s.theme) || "default";
  const cardDetails = getCardDetails(bidPosition, themeId) || { name: "Property", price: 0, icon: "US", subtype: "city" };
  const displayName = getThemedDisplayNameForName(themeId, cardDetails.name);
  // Only show rent details for actual country/city cards, not properties (airports, utilities) or special cards
  const isCity = cardDetails.icon && cardDetails.icon !== 'property' && cardDetails.icon !== 'special' && cardDetails.icon !== 'corner';

  // ---------------------------------------------------------------------------
  // 2. LOCAL VISUAL TIMER (purely for display - backend handles actual timing)
  // ---------------------------------------------------------------------------
  const [displayTimeLeft, setDisplayTimeLeft] = useState(AUCTION_CONFIG.auctionDuration);
  const previousBidRef = useRef(currentBid);

  // Reset timer when auction starts
  useEffect(() => {
    if (isActive) {
      setDisplayTimeLeft(AUCTION_CONFIG.auctionDuration);
      setStage('bidding');
    }
  }, [isActive]);

  // Reset timer when a new bid is placed
  useEffect(() => {
    if (currentBid !== previousBidRef.current && isActive) {
      // New bid placed - reset timer
      setDisplayTimeLeft(AUCTION_CONFIG.auctionDuration);
    }
    previousBidRef.current = currentBid;
  }, [currentBid, isActive]);

  // Countdown the visual timer
  useEffect(() => {
    if (!isActive || displayTimeLeft <= 0) return;
    
    const timer = setInterval(() => {
      setDisplayTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);
    
    return () => clearInterval(timer);
  }, [isActive, displayTimeLeft]);

  // TENSION STATE: Last 3 seconds (Subtle visual effect)
  const isCritical = displayTimeLeft <= 3 && displayTimeLeft > 0 && isActive;

  const getBidderName = (id: string) => {
    if (id === userId) return "YOU";
    const player = gamePlayers.find(p => p.uid === id);
    if (player?.name) return player.name;
    return `Player ${id.slice(0, 4)}`;
  };

  const placeBid = useCallback((increment: number) => {
    const newBid = currentBid + increment;

    const msg = message.Message.create({
      monopoly: {
        actionType: "AUCTION_BID_REQUEST",
        auction: {
          bid: newBid,
          playerUid: userId,
          bidPosition: bidPosition,
        }
      }
    })

    SocketSender(msg);
  }, [currentBid, bidPosition, userId]);

  const handleBidClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    const inc = Number(e.currentTarget.dataset.increment);
    if (!Number.isFinite(inc)) return;
    placeBid(inc);
  }, [placeBid]);

  // ---------------------------------------------------------------------------
  // 3. ANIMATION SEQUENCER
  // ---------------------------------------------------------------------------
  type SequenceStage = 'bidding' | 'windup' | 'impact';
  const [stage, setStage] = useState<SequenceStage>('bidding');
  const [bidBump, setBidBump] = useState(false);
  const [shouldShow, setShouldShow] = useState(false);

  // Pre-calculate physics for splinter particles
  const splinters = useMemo(() => {
    return Array.from({ length: AUCTION_CONFIG.splinterCount }).map((_, i) => {
      const angle = (Math.random() - 0.5) * 70 * (Math.PI / 180);
      const velocity = Math.random() * 100 + 60;
      return {
        id: i,
        x: `${Math.sin(angle) * velocity}px`,
        y: `${-Math.cos(angle) * velocity - Math.random() * 40}px`,
        rotation: Math.random() * 720 - 360 + 'deg',
        size: Math.random() * 0.5 + 0.3,
        delay: Math.random() * 0.02 + 's',
      };
    });
  }, []);

  // Bid bump animation
  useEffect(() => {
    if (currentBid > 0 && stage === 'bidding') {
      setBidBump(true);
      const t = setTimeout(() => setBidBump(false), 150);
      return () => clearTimeout(t);
    }
  }, [currentBid, stage]);

  // Show auction when it becomes active
  useEffect(() => {
    if (isActive) {
      setShouldShow(true);
      setStage('bidding'); // Reset to bidding stage when auction starts
    }
  }, [isActive]);

  // Handle auction expiration logic
  useEffect(() => {
    if (auctionStatusStatus === 'expired') {
      if (auctionWinner && auctionWinner !== '') {
        // CASE A: Winner exists -> Play "SOLD!" animation
        setStage('windup');
        
        // Transition to impact (hammer slam)
        const impactTimer = setTimeout(() => {
          setStage('impact');
        }, 350); 
        
        // Hide component after animation (reduced to 2s total)
        const hideTimer = setTimeout(() => {
          setShouldShow(false);
          setStage('bidding');
        }, 2000); 
        
        return () => {
          clearTimeout(impactTimer);
          clearTimeout(hideTimer);
        };
      } else {
        // CASE B: No winner -> Close immediately
        setShouldShow(false);
        setStage('bidding');
      }
    }
  }, [auctionStatusStatus, auctionWinner]);

  // ---------------------------------------------------------------------------
  // 4. RENDER
  // ---------------------------------------------------------------------------
  
  // Timer visual Math aligned with SVG viewBox
  const radius = 54; 
  const circumference = 2 * Math.PI * radius;
  const percent = Math.max(displayTimeLeft, 0) / AUCTION_CONFIG.auctionDuration;
  const strokeDashoffset = circumference - (percent * circumference);

  // Only render when shouldShow is true (controlled by events, not just isActive)
  if (!shouldShow) return null;

  const isImpact = stage === 'impact';

  return (
     <>
     {
          shouldShow && (
            <>
              {/* Backdrop above tokens (z 58) so auction is never covered; subtle dim focuses attention */}
              <div
                className="fixed inset-0 z-[109] bg-black/50 backdrop-blur-[2px] animate-in fade-in duration-200 pointer-events-auto"
                aria-hidden
              />
              <div className="fixed inset-0 z-[110] flex items-center justify-center p-0 sm:p-4 overflow-hidden pointer-events-none">
          
      {/* Container Shake Wrapper */}
      <div className={cn(
        "w-[95%] max-w-sm relative transition-all duration-100 pointer-events-auto",
        isImpact && "animate-shake-violent"
      )}>

        {/* ====================================================================
            LAYER A: THE TABLE & EPIC HAMMER
           ==================================================================== */}
        {stage !== 'bidding' && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-end pb-12 pointer-events-none">
            
            {/* 1. TABLE SURFACE */}
            <div className="absolute bottom-32 w-[90%] h-8 rounded-sm bg-[#3d2817] shadow-2xl border-t-4 border-[#5c3a21]">
              <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.webp')]" />
            </div>

            {/* 2. THE SLEEK GAVEL */}
            <div className={cn(
              "absolute bottom-[150px] left-[calc(50%-240px)] z-40 origin-[3%_50%] transition-transform will-change-transform",
              stage === 'windup' && "duration-300 ease-out -rotate-[55deg] opacity-100",
              isImpact && "duration-100 ease-[cubic-bezier(0.7,0,0.84,0)] rotate-0 animate-heavy-stop opacity-100"
            )}>
              <EpicGavel />
            </div>

            {/* 3. PARTICLES & EFFECTS */}
            <div className="absolute bottom-[160px] left-[calc(50%-50px)] w-0 h-0 z-50">
                 {/* Wood Splinters */}
                 {isImpact && splinters.map((s) => (
                   <div key={s.id} className="absolute w-0.5 h-2 rounded-[1px] animate-splinter-fly"
                     style={{
                       '--x-end': s.x, '--y-end': s.y, '--rot-end': s.rotation,
                       transform: `scale(${s.size})`, animationDelay: s.delay,
                       background: `linear-gradient(to bottom, #a0694a, #5c3a21)`,
                     } as React.CSSProperties}
                   />
                 ))}
                 
                 {/* Impact Flash */}
                 {isImpact && <div className="absolute w-5 h-5 -translate-x-1/2 -translate-y-1/2 bg-amber-200/70 rounded-full animate-impact-flash" />}
                 
                 {/* Shockwave */}
                 {isImpact && <div className="absolute w-20 h-4 -translate-x-1/2 bg-[#8b5a36]/25 blur-lg rounded-full animate-shockwave" />}
            </div>

            {/* 4. "SOLD!" STAMP */}
            <div className={cn(
              "absolute bottom-24 z-50 border-8 px-8 py-2 sm:px-10 sm:py-3 rounded-xl text-5xl sm:text-6xl font-black uppercase -rotate-6 tracking-widest mix-blend-hard-light backdrop-blur-[1px] shadow-2xl bg-background/10",
              isWinning ? "border-primary text-primary" : "border-destructive text-destructive",
              isImpact ? "animate-stamp-slam opacity-100" : "opacity-0 scale-[3]"
            )} style={{ animationDelay: '100ms' }}>
              SOLD!
            </div>
          </div>
        )}

        {/* ====================================================================
            LAYER B: MAIN AUCTION CARD
           ==================================================================== */}
        <div className={cn(
          "bg-card border-2 rounded-3xl shadow-2xl overflow-hidden flex flex-col relative transition-all duration-500 delay-100",
          isCritical ? "border-destructive/70 shadow-[0_0_15px_rgba(239,68,68,0.3)]" : "border-border",
          stage !== 'bidding' && "brightness-[0.2] grayscale-[0.9] blur-[4px] scale-95 origin-bottom"
        )}>
          
          {/* Subtle Tension Background Overlay */}
          {isCritical && <div className="absolute inset-0 bg-destructive/5 z-0 animate-pulse-slow" />}

          {/* Top Badge */}
          <div className="absolute top-4 left-4 z-10">
             <div className="bg-background/95 backdrop-blur border border-border text-foreground px-3 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1">
                <Building2 className="w-3 h-3 text-primary" />
                ${cardDetails.price?.toLocaleString() || 0}
             </div>
          </div>

          {/* Timer Circle Area */}
          <div className="relative h-44 sm:h-48 bg-muted/20 flex flex-col items-center justify-center border-b border-border z-10">
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
              
              {/* SVG Ring */}
              <svg 
                className="absolute inset-0 w-full h-full -rotate-90 transform"
                viewBox="0 0 120 120"
              >
                {/* Track */}
                <circle 
                  cx="60" cy="60" r={radius} 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  fill="transparent" 
                  className="text-muted/30" 
                />
                {/* Progress */}
                <circle 
                  cx="60" cy="60" r={radius} 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray={circumference} 
                  strokeDashoffset={strokeDashoffset} 
                  strokeLinecap="round" 
                  className={cn(
                    "transition-all ease-linear duration-1000",
                    isCritical ? "text-destructive" : "text-primary"
                  )} 
                />
              </svg>
              
              {/* Center Icon */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-card rounded-full flex items-center justify-center overflow-hidden shadow-sm border border-border relative z-10">
                {isCity ? <ReactCountryFlag countryCode={cardDetails.icon} svg className="w-12 h-12 sm:w-16 sm:h-16 object-cover opacity-90" /> : <Building2 className="w-8 h-8 sm:w-10 sm:h-10 text-muted-foreground" />}
              </div>
              
              {/* Countdown Number */}
              <div className={cn(
                "absolute -bottom-3 bg-card border-2 px-3 py-0.5 rounded-lg font-black tabular-nums shadow-lg z-20 transition-all duration-300",
                isCritical 
                  ? "text-2xl text-destructive border-destructive/80 scale-105 animate-pulse-slow" 
                  : "text-lg text-foreground border-border"
              )}>
                {Math.max(displayTimeLeft, 0)}s
              </div>
            </div>
            <h2 className="mt-5 text-lg sm:text-xl font-bold text-card-foreground tracking-tight">{displayName}</h2>
          </div>

          {/* Controls Area */}
          <div className="p-4 sm:p-6 flex flex-col items-center gap-3 sm:gap-4 z-10">
            <div className="w-full flex justify-between items-center px-2">
              <div className="flex flex-col">
                <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider">Current Bid</span>
                <div className={cn("text-3xl sm:text-4xl font-black tracking-tighter transition-transform duration-100 origin-left", bidBump ? "scale-110 text-primary" : "scale-100 text-foreground")}>
                  ${currentBid.toLocaleString()}
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider">Winning</span>
                <div className="flex items-center justify-end gap-2 mt-1">
                  {isWinning ? (
                    <span className="flex items-center gap-1.5 text-primary-foreground font-bold bg-primary px-2 py-1 rounded-md text-xs sm:text-sm shadow-sm">
                      <Trophy className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> YOU
                    </span>
                  ) : (
                    <span className="font-bold text-secondary-foreground bg-secondary px-2 py-1 rounded-md text-xs sm:text-sm max-w-[120px] sm:max-w-[150px] truncate border border-border">
                      {getBidderName(currentBidPlayer)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Rent Grid - Beautiful Icon-Based Layout */}
            {isCity && cardDetails.price && cardDetails.price > 0 && (
              <div className="w-full rounded-xl overflow-hidden bg-gradient-to-br from-muted/40 to-background/20 border border-border/30 p-2">
                <div className="grid grid-cols-6 gap-1.5">
                  {[
                    { level: 0, houses: 0 }, //BASE RENT
                    { level: 1, houses: 1 },
                    { level: 2, houses: 2 },
                    { level: 3, houses: 3 },
                    { level: 4, houses: 4 },
                    { level: 5, houses: 0 }, // Hotel
                  ].map(({ level, houses }) => {
                    const rent = calculateRent(cardDetails.price || 0, level);
                    const isHotel = level === 5;
                    
                    return (
                      <div
                        key={level}
                        className={cn(
                          "flex flex-col items-center justify-center py-2.5 px-1 rounded-xl transition-all",
                          isHotel 
                            ? "bg-gradient-to-b from-amber-500/25 via-amber-500/15 to-amber-600/10 border border-amber-500/50 shadow-lg shadow-amber-500/20" 
                            : "bg-gradient-to-b from-background/80 to-background/40 border border-border/30 hover:border-primary/30 hover:shadow-md"
                        )}
                      >
                        {/* Icon Area */}
                        <div className={cn(
                          "flex items-center justify-center mb-1.5",
                          isHotel ? "text-amber-400" : level === 0 ? "text-primary" : "text-muted-foreground"
                        )}>
                          {isHotel ? (
                            <Hotel className="w-5 h-5 drop-shadow-sm" />
                          ) : level === 0 ? (
                            // Base rent - show house with a subtle glow/ring
                            <div className="relative">
                              <div className="absolute inset-0 bg-primary/20 rounded-full blur-sm scale-150" />
                              <Home className="w-4 h-4 relative" />
                            </div>
                          ) : (
                            <div className="relative">
                              <Home className="w-4 h-4" />
                              {houses > 0 && (
                                <span className="absolute -top-1.5 -right-2.5 text-[8px] font-black text-primary-foreground bg-primary rounded-full w-3.5 h-3.5 flex items-center justify-center shadow-sm">
                                  {houses}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        
                        {/* Price */}
                        <span className={cn(
                          "text-xs font-bold tabular-nums",
                          isHotel ? "text-amber-400" : "text-foreground"
                        )}>
                          ${rent}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bid Buttons */}
            <div className="grid grid-cols-4 gap-2 sm:gap-3 w-full">
              {AUCTION_CONFIG.bidIncrements.map((increment, i) => {
                 const isPrimary = i >= 2;
                 return (
                  <button
                    key={increment}
                    disabled={stage !== 'bidding'}
                    data-increment={increment}
                    onClick={handleBidClick}
                    className={cn(
                      "relative group h-12 sm:h-14 rounded-xl font-bold transition-all active:scale-95 flex flex-col items-center justify-center border-b-4", 
                      isPrimary 
                        ? "col-span-2 bg-secondary border-primary/50 text-primary-foreground hover:bg-primary/90" 
                        : "col-span-2 bg-secondary border-primary/50 text-secondary-foreground hover:bg-primary/90", 
                      stage !== 'bidding' && "opacity-50 cursor-not-allowed border-transparent"
                    )}>
                    <span className="text-[10px] font-medium opacity-70 uppercase">Raise</span>
                    <div className="flex items-center gap-0.5 text-base sm:text-lg leading-none"><TrendingUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-60" />${increment}</div>
                  </button>
                )
              })}
            </div>

          
          </div>
        </div>
      </div>

      {/* Animation keyframes moved to src/styles/monopoly-animations.css for performance */}
    </div>
      </>
      )
     }
     </>
  );
}

export default memo(AuctionInner)

// --- SLEEK AUCTIONEER'S GAVEL ---
function EpicGavel() {
  return (
    <svg width="280" height="90" viewBox="0 0 280 90" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-2xl">
      <defs>
        <linearGradient id="rosewood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6b3a2a" />
          <stop offset="30%" stopColor="#4a251a" />
          <stop offset="70%" stopColor="#3d1f15" />
          <stop offset="100%" stopColor="#2a1610" />
        </linearGradient>
        <linearGradient id="rosewood-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5a3020" />
          <stop offset="50%" stopColor="#3a1a10" />
          <stop offset="100%" stopColor="#2a1008" />
        </linearGradient>
        <linearGradient id="leather" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a2a2a" />
          <stop offset="30%" stopColor="#1a1a1a" />
          <stop offset="50%" stopColor="#333" />
          <stop offset="70%" stopColor="#1a1a1a" />
          <stop offset="100%" stopColor="#222" />
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c9a227" />
          <stop offset="25%" stopColor="#f0d860" />
          <stop offset="50%" stopColor="#d4a537" />
          <stop offset="75%" stopColor="#a67c00" />
          <stop offset="100%" stopColor="#c9a227" />
        </linearGradient>
        <linearGradient id="silver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8e8e8" />
          <stop offset="50%" stopColor="#b0b0b0" />
          <stop offset="100%" stopColor="#808080" />
        </linearGradient>
        <pattern id="woodGrain" patternUnits="userSpaceOnUse" width="4" height="20">
          <path d="M0,0 Q2,10 0,20 M2,0 Q4,10 2,20" stroke="#2a1610" strokeOpacity="0.15" strokeWidth="0.5" fill="none"/>
        </pattern>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      {/* === HANDLE === */}
      <path d="M8,42 C4,42 4,48 8,48 L160,50 L160,40 L8,42 Z" fill="url(#rosewood)" />
      <path d="M8,42 C4,42 4,48 8,48 L160,50 L160,40 L8,42 Z" fill="url(#woodGrain)" />
      <ellipse cx="8" cy="45" rx="6" ry="5" fill="url(#gold)" filter="url(#glow)" />
      <ellipse cx="8" cy="45" rx="3" ry="2.5" fill="url(#rosewood-dark)" />
      <rect x="14" y="41" width="6" height="8" rx="1" fill="url(#gold)" />
      <rect x="24" y="40.5" width="55" height="9" rx="2" fill="url(#leather)" />
      <g stroke="#444" strokeWidth="0.5" strokeOpacity="0.6">
        <path d="M28,41 L33,49 M36,41 L41,49 M44,41 L49,49 M52,41 L57,49 M60,41 L65,49 M68,41 L73,49" />
        <path d="M33,41 L28,49 M41,41 L36,49 M49,41 L44,49 M57,41 L52,49 M65,41 L60,49 M73,41 L68,49" />
      </g>
      <rect x="82" y="40" width="4" height="10" rx="1" fill="url(#gold)" />
      <rect x="155" y="38" width="8" height="14" rx="1" fill="url(#gold)" />
      
      {/* === HEAD === */}
      <g transform="translate(163, 10)">
        <rect x="0" y="5" width="55" height="60" rx="4" fill="url(#rosewood-dark)" />
        <rect x="0" y="5" width="55" height="60" rx="4" fill="url(#woodGrain)" />
        <path d="M4,5 L51,5 L55,9 L55,5 L4,5 Z" fill="#5a3020" opacity="0.5" />
        <path d="M4,65 L51,65 L55,61 L55,65 L4,65 Z" fill="#1a0a05" opacity="0.5" />
        <rect x="-2" y="27" width="59" height="16" rx="2" fill="url(#gold)" />
        <path d="M5,35 H50" stroke="#a67c00" strokeWidth="1" opacity="0.5" />
        <rect x="2" y="0" width="51" height="6" rx="2" fill="url(#gold)" filter="url(#glow)" />
        <rect x="2" y="64" width="51" height="6" rx="2" fill="url(#gold)" filter="url(#glow)" />
        <rect x="6" y="8" width="8" height="54" rx="2" fill="white" opacity="0.08" />
        <rect x="42" y="8" width="10" height="54" rx="2" fill="black" opacity="0.15" />
      </g>
      
      <g className="opacity-30">
        <path d="M100,35 L140,35" stroke="url(#silver)" strokeWidth="1" strokeLinecap="round" />
        <path d="M110,45 L145,45" stroke="url(#silver)" strokeWidth="0.5" strokeLinecap="round" />
        <path d="M105,55 L142,55" stroke="url(#silver)" strokeWidth="0.75" strokeLinecap="round" />
      </g>
    </svg>
  )
}