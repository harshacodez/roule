import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import useGameStore, { type Player } from "@/stores/gameStore";
import { useShallow } from "zustand/react/shallow";
import GamePiece from "./GamePiece";
import Disconnect from "@/assets/Disconnect";
import PlayerMoney from "./boards/board-components/PlayerMoney";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Bot, Crown, Flag, UserX, Users, CircleDollarSign } from "lucide-react";
import { game, message } from "@/proto/generated";
import { SocketSender } from "@/helpers/sockets";
import { useMonopolyStore } from "@/stores/monopolyStore";
import { useUserStore } from "@/stores/userStore";
import { cn } from "@/lib/utils";
import HugeiconsWorkoutKicking from "@/assets/Kick";
import { useMediaQuery } from '@/hooks/useMediaQuery'
import KickTimer from './boards/board-components/monopoly/KickTimer'
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { PlayerPropertyGridContent } from "./boards/board-components/monopoly/components/PropertyList";

// CSS keyframes as a constant (moved outside component)
const FLAG_ANIMATION_STYLES = `
  @keyframes flag-wave {
    0%, 100% { transform: skewY(-2deg) scaleX(1); }
    50% { transform: skewY(3deg) scaleX(0.92); }
  }
  @keyframes ripple-move {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }
`;

// Memoized money display component
const MonopolyPlayerMoney = memo(({ playerId }: { playerId: string }) => {
  const money = useMonopolyStore((state) => {
    const player = state.monopolyPlayers.find((p) => p.playerId === playerId);
    return player?.money ?? 0;
  });

  return <PlayerMoney money={money} intensity={1.15} />;
});
MonopolyPlayerMoney.displayName = 'MonopolyPlayerMoney';

// Memoized bankrupt flag component
const BankruptFlag = memo(() => (
  <div className="relative flex items-center justify-center w-full h-full">
    <div 
      className="absolute w-[2px] h-5 bg-gradient-to-b from-amber-600 to-amber-800 rounded-sm"
      style={{ left: '35%', top: '50%', transform: 'translateY(-50%)' }}
    />
    <div
      className="absolute"
      style={{ left: 'calc(35% + 2px)', top: '50%', transform: 'translateY(-60%)' }}
    >
      <div
        className="relative"
        style={{
          width: '16px',
          height: '12px',
          background: 'linear-gradient(135deg, #ffffff 0%, #e8e8e8 50%, #ffffff 100%)',
          borderRadius: '0 2px 3px 0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2), inset 0 0 4px rgba(255,255,255,0.5)',
          animation: 'flag-wave 0.6s ease-in-out infinite',
          transformOrigin: 'left center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.05) 30%, transparent 50%, rgba(255,255,255,0.3) 70%, transparent 100%)',
            borderRadius: 'inherit',
            animation: 'ripple-move 0.6s ease-in-out infinite',
          }}
        />
      </div>
    </div>
    <style>{FLAG_ANIMATION_STYLES}</style>
  </div>
));
BankruptFlag.displayName = 'BankruptFlag';

// Memoized player card component (Responsive & Compact)
const PlayerCard = memo(({
  player,
  isCurrentTurn,
  showMoney,
  isCurrentUser,
  isHost,
  isBot,
  showPropertyPopover,
  isMobileViewport,
}: {
  player: Player;
  isCurrentTurn: boolean;
  showMoney: boolean;
  isCurrentUser: boolean;
  isHost: boolean;
  isBot: boolean;
  showPropertyPopover?: boolean;
  isMobileViewport?: boolean;
}) => {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const openByClickRef = useRef(false);
  const hoverOpenRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverCloseRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHoverTimers = useCallback(() => {
    if (hoverOpenRef.current) {
      clearTimeout(hoverOpenRef.current);
      hoverOpenRef.current = null;
    }
    if (hoverCloseRef.current) {
      clearTimeout(hoverCloseRef.current);
      hoverCloseRef.current = null;
    }
  }, []);

  const handleTriggerMouseEnter = useCallback(() => {
    if (!showPropertyPopover) return;
    // Only open on hover when device supports hover (skip on touch devices so tap = open)
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    clearHoverTimers();
    hoverCloseRef.current = null;
    hoverOpenRef.current = setTimeout(() => {
      hoverOpenRef.current = null;
      setPopoverOpen(true);
    }, 400);
  }, [showPropertyPopover, clearHoverTimers]);

  const handleTriggerMouseLeave = useCallback(() => {
    if (!showPropertyPopover) return;
    clearHoverTimers();
    if (openByClickRef.current) return; // keep open when user opened by tap/click (e.g. on mobile)
    hoverOpenRef.current = null;
    hoverCloseRef.current = setTimeout(() => {
      hoverCloseRef.current = null;
      setPopoverOpen(false);
    }, 200);
  }, [showPropertyPopover, clearHoverTimers]);

  const handleTriggerClick = useCallback(() => {
    if (!showPropertyPopover) return;
    clearHoverTimers(); // cancel any pending hover close so tap-open stays open on mobile
    setPopoverOpen((prev) => {
      const next = !prev;
      openByClickRef.current = next;
      return next;
    });
  }, [showPropertyPopover, clearHoverTimers]);

  const handlePopoverOpenChange = useCallback((open: boolean) => {
    setPopoverOpen(open);
    if (!open) openByClickRef.current = false;
  }, []);

  const isBankrupt = player.isBankrupt === true;
  const isKicked = player.isKicked === true;
  const isOnline = isCurrentUser ? true : player.isOnline !== false;

  const cardClassName = cn(
    "group relative flex w-full min-w-0 items-center gap-1.5 sm:gap-2 overflow-hidden rounded-lg border border-transparent p-1.5 sm:p-2",
    "transition-all duration-200 ease-out",
    showPropertyPopover && [
      "cursor-pointer",
      "bg-secondary/30 hover:bg-secondary/70 hover:border-primary/30",
    ],
    !showPropertyPopover && [
      "bg-secondary/30 hover:bg-secondary/60",
      "hover:border-primary/20",
    ],
    !isBankrupt && !isKicked && isCurrentTurn && [
      "ring-1 ring-primary/60 ring-offset-1 ring-offset-background",
      "bg-primary/15 border-primary/30",
    ],
    isBankrupt && [
      "opacity-60 grayscale-[50%]",
      "bg-destructive/5 border-destructive/20",
      "hover:bg-destructive/10",
    ],
    isKicked && [
      "opacity-50 grayscale-[70%]",
      "bg-orange-500/5 border-orange-500/20",
      "hover:bg-orange-500/10",
    ]
  );

  const cardContent = (
    <>
      {/* Current turn indicator */}
      {!isBankrupt && !isKicked && isCurrentTurn && (
        <div className="absolute -left-0.5 top-1/2 -translate-y-1/2 z-10">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
          </span>
        </div>
      )}

      {/* Player avatar */}
      <div className="relative shrink-0">
        {!isBankrupt && !isKicked && (
          <div
            className={cn(
              "absolute -inset-0.5 rounded-full opacity-0 transition-opacity duration-200",
              "bg-gradient-to-r from-primary/30 to-accent/30",
              "group-hover:opacity-100 blur-sm",
              isCurrentTurn && "opacity-50"
            )}
          />
        )}

        <div
          className={cn(
            "relative w-7 h-7 sm:w-9 sm:h-9 rounded-full",
            "bg-background/70",
            "border border-border/50 group-hover:border-primary/30",
            "flex items-center justify-center",
            "transition-all duration-200",
            !isOnline && !isBankrupt && !isKicked && "grayscale opacity-50",
            isBankrupt && "bg-gradient-to-b from-destructive/20 to-destructive/5 border-destructive/40",
            isKicked && "bg-gradient-to-b from-orange-500/20 to-orange-500/5 border-orange-500/40"
          )}
        >
          {isKicked ? (
            <UserX className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
          ) : isBankrupt ? (
            <BankruptFlag />
          ) : isOnline ? (
            <GamePiece piece={(player.token || 'pawn') as any} color={player.color} size={20} />
          ) : (
            <Disconnect className="w-4 h-4 sm:w-5 sm:h-5 text-destructive" />
          )}
        </div>

        {/* Status indicators */}
        {!isBankrupt && !isKicked && isOnline && (
          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-chart-2 border-2 border-background" />
        )}
        {!isBankrupt && !isKicked && !isOnline && (
          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-destructive border-2 border-background animate-pulse" />
        )}
        {isBankrupt && (
          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-destructive border-2 border-background" />
        )}
        {isKicked && (
          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-orange-500 border-2 border-background" />
        )}
      </div>

      {/* Player name & host indicator — h3 needs min-w-0 flex-1 or flex truncation leaves ~1 letter */}
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <h3
          className={cn(
            "min-w-0 flex-1 font-semibold text-xs sm:text-sm truncate leading-tight",
            "text-foreground/85 group-hover:text-foreground",
            "transition-colors duration-150",
            !isBankrupt && !isKicked && isCurrentTurn && "text-primary font-bold",
            isBankrupt && "text-muted-foreground line-through",
            isKicked && "text-muted-foreground line-through"
          )}
        >
          {player.name}
        </h3>
        {isHost && (
          <div className="shrink-0 p-0.5 rounded-full bg-yellow-500/20 border border-yellow-500/30 shadow-sm shadow-yellow-500/20">
            <Crown className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-yellow-500" />
          </div>
        )}
        {isBot && (
          <div className="shrink-0 p-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/30 shadow-sm shadow-cyan-500/20">
            <Bot className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-cyan-500" />
          </div>
        )}
      </div>

      {/* Money/Bankrupt/Kicked badge */}
      {isKicked ? (
        <span className="shrink-0 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-bold uppercase bg-orange-500/20 text-orange-500 border border-orange-500/30">
          Kicked
        </span>
      ) : isBankrupt ? (
        <span className="shrink-0 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-bold uppercase bg-destructive/20 text-destructive border border-destructive/30">
          Out
        </span>
      ) : (
        showMoney && (
          <div className="shrink-0 flex items-center gap-1 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-md bg-background/50 border border-border/30 transition-all duration-150">
            <CircleDollarSign className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-chart-3 shrink-0" />
            <MonopolyPlayerMoney playerId={player.uid} />
          </div>
        )
      )}
    </>
  );

  if (showPropertyPopover) {
    return (
      <Popover open={popoverOpen} onOpenChange={handlePopoverOpenChange} modal={Boolean(isMobileViewport)}>
        <PopoverTrigger asChild>
          <div
            className={cardClassName}
            role="button"
            tabIndex={0}
            onMouseEnter={handleTriggerMouseEnter}
            onMouseLeave={handleTriggerMouseLeave}
            onClick={handleTriggerClick}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleTriggerClick(); } }}
          >
            {cardContent}
          </div>
        </PopoverTrigger>
        <PopoverContent
          side={isMobileViewport ? "bottom" : "right"}
          align={isMobileViewport ? "center" : "start"}
          sideOffset={isMobileViewport ? 8 : 4}
          className="w-[min(94vw,304px)] sm:w-[360px] p-0 overflow-hidden z-[100]"
          onMouseEnter={clearHoverTimers}
          onMouseLeave={() => { if (openByClickRef.current) return; setPopoverOpen(false); }}
        >
          <PlayerPropertyGridContent playerId={player.uid} playerName={player.name} />
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <div className={cardClassName}>
      {cardContent}
    </div>
  );
}, (prev, next) => {
  const prevPlayer = prev.player;
  const nextPlayer = next.player;
  return (
    prevPlayer.uid === nextPlayer.uid &&
    prevPlayer.name === nextPlayer.name &&
    prevPlayer.color === nextPlayer.color &&
    prevPlayer.token === nextPlayer.token &&
    prevPlayer.isOnline === nextPlayer.isOnline &&
    prevPlayer.isBankrupt === nextPlayer.isBankrupt &&
    prevPlayer.isKicked === nextPlayer.isKicked &&
    prevPlayer.isBot === nextPlayer.isBot &&
    prev.isCurrentTurn === next.isCurrentTurn &&
    prev.showMoney === next.showMoney &&
    prev.isCurrentUser === next.isCurrentUser &&
    prev.isHost === next.isHost &&
    prev.isBot === next.isBot &&
    prev.showPropertyPopover === next.showPropertyPopover &&
    prev.isMobileViewport === next.isMobileViewport
  );
});
PlayerCard.displayName = 'PlayerCard';

function PlayerInfo() {
  const {
    players,
    currentPlayerUid,
    currentGame,
    host,
    kickVotes,
    kickTimerEnd,
    kickCooldownEnd,
  } = useGameStore(
    useShallow((state) => ({
      players: state.players,
      currentPlayerUid: state.currentPlayerUid,
      currentGame: state.currentGame,
      host: state.host,
      kickVotes: state.kickVotes,
      kickTimerEnd: state.kickTimerEnd,
      kickCooldownEnd: state.kickCooldownEnd,
    })),
  );
  // Use both id and uid so VoteKick enable/disable is correct for every player (backend uses UID)
  const myUid = useUserStore((state) => state.user?.id ?? state.user?.uid ?? '');
  const isMobile = useMediaQuery({ maxWidth: 1023 })
  
  const isMonopoly = currentGame === "tycoon";
  const isLudo = currentGame === "ludo";
  const isUno = currentGame === "uno";

  // Get the current turn player (target for vote kick)
  const currentTurnPlayer = useMemo(() => 
    players.find((p) => p.uid === currentPlayerUid),
    [players, currentPlayerUid]
  );

  // Calculate vote count for current turn player
  const currentVotes = currentTurnPlayer ? (kickVotes[currentTurnPlayer.uid] ?? 0) : 0;
  
  // Count eligible voters: online, not bankrupt/kicked/bot, excluding the target
  const totalVoters = useMemo(() => {
    return players.filter((p) =>
      p.isOnline !== false &&
      !p.isBankrupt &&
      !p.isKicked &&
      !p.isBot &&
      p.uid !== currentPlayerUid
    ).length;
  }, [players, currentPlayerUid]);

  const realPlayerCount = useMemo(
    () =>
      players.filter(
        (p) =>
          p.isOnline !== false &&
          !p.isBankrupt &&
          !p.isKicked &&
          !p.isBot
      ).length,
    [players]
  );

  // Get current user's player object
  const currentUserPlayer = useMemo(() => 
    players.find((p) => p.uid === myUid),
    [players, myUid]
  );

  // Check if current user is kicked or bankrupt
  const isCurrentUserDisabled = currentUserPlayer?.isKicked === true || currentUserPlayer?.isBankrupt === true;

  const [isOnCooldown, setIsOnCooldown] = useState(false);
  useEffect(() => {
    if (!kickCooldownEnd) {
      setIsOnCooldown(false);
      return;
    }
    const check = () => {
      const remaining = kickCooldownEnd - Date.now();
      if (remaining <= 0) {
        setIsOnCooldown(false);
        useGameStore.getState().clearKickCooldown();
      } else {
        setIsOnCooldown(true);
      }
    };
    check();
    const id = setInterval(check, 1000);
    return () => clearInterval(id);
  }, [kickCooldownEnd]);

  // Enabled for every player except the current turn player (and when > 2 real players, not on cooldown, etc.)
  // Exception: if the target player is offline, allow kicking even in a 2-player game —
  // otherwise the remaining player is permanently stuck with no way to progress.
  const targetIsOffline = currentTurnPlayer?.isOnline === false;
  const canVote = useMemo(() => {
    const playerCountOk = realPlayerCount > 2 || targetIsOffline;
    return currentTurnPlayer &&
           myUid !== currentPlayerUid &&
           !currentTurnPlayer.isKicked &&
           !isCurrentUserDisabled &&
           !isOnCooldown &&
           playerCountOk;
  }, [currentTurnPlayer, myUid, currentPlayerUid, isCurrentUserDisabled, isOnCooldown, realPlayerCount, targetIsOffline]);

  const handleBankruptcy = useCallback(() => {
    const monopolyMsg = game.Monopoly.create({
      actionType: "BANKRUPTCY_REQUEST",
    });
    const msg = message.Message.create({
      monopoly: monopolyMsg,
    });
    SocketSender(msg);
  }, []);

  const handleVoteKick = useCallback(() => {
    if (!currentPlayerUid || !canVote) return;
    
    import('@/socketHandlers/kickHandler').then(({ voteKickSender }) => {
      voteKickSender();
    });
  }, [currentPlayerUid, canVote]);

  const playersList = useMemo(() => (
    players.map((player) => (
      <PlayerCard
        key={player.uid || player.name}
        player={player}
        isCurrentTurn={player.uid === currentPlayerUid}
        showMoney={isMonopoly}
        isCurrentUser={player.uid === myUid}
        isHost={player.uid === host}
        isBot={player.isBot === true}
        showPropertyPopover={isMonopoly}
        isMobileViewport={isMobile}
      />
    ))
  ), [players, currentPlayerUid, isMonopoly, myUid, host, isMobile]);

  return (
    <div
      className={cn(
        "flex flex-col w-full max-h-[50vh] sm:max-h-[60vh]",
        "bg-card/95 backdrop-blur-md", // Added transparency/blur for premium feel
        "rounded-xl border border-border/50",
        "shadow-lg shadow-black/10",
        "overflow-hidden"
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-2 py-1.5 sm:px-3 sm:py-2.5 bg-muted/50 border-b border-border/50">
        <div className="flex items-center justify-center p-1 sm:p-1.5 rounded-lg shrink-0 bg-violet-500/10 border border-violet-500/20">
          <Users className="w-3 h-3 sm:w-4 sm:h-4 text-violet-500" />
        </div>
        <h1 className="font-bold text-[10px] sm:text-xs uppercase tracking-wider text-foreground">Players</h1>
        <Badge variant="secondary" className="ml-auto h-4 sm:h-5 min-w-[16px] sm:min-w-[20px] px-1 text-[9px] sm:text-[10px] justify-center">
          {players.length}
        </Badge>
      </div>

      {/* Players list */}
      <div
        className="flex-1 p-1.5 sm:p-2 space-y-1 sm:space-y-1.5 overflow-y-auto overflow-x-hidden"
        style={{ scrollbarWidth: "thin", scrollbarColor: "var(--muted) transparent" }}
      >
        {players.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-4 sm:py-6 text-muted-foreground">
            <UserX className="w-8 h-8 sm:w-10 sm:h-10 mb-1.5" />
            <p className="text-[10px] sm:text-xs">No players yet</p>
          </div>
        ) : (
          playersList
        )}
      </div>

      {/* Footer - Vote Kick (visible to all when 2+ real players; disabled when only 2) & Bankruptcy (Tycoon only) */}
      {(isMonopoly || isLudo || isUno) && players.length > 0 && (realPlayerCount >= 2 || isMonopoly) && (
        <div className="flex items-center justify-between px-2 py-1.5 sm:px-3 sm:py-2 border-t border-border/20 bg-muted/20">
          {(realPlayerCount >= 2 || isMonopoly) && (
            <Button
              className="text-[9px] sm:text-xs h-6 sm:h-8 px-1.5 sm:px-3 gap-1 sm:gap-1.5 border border-primary/20"
              variant="secondary"
              onClick={handleVoteKick}
              disabled={!canVote}
              title={
                isOnCooldown ? "Vote on cooldown" :
                myUid === currentPlayerUid ? "You can't vote to kick yourself (it's your turn)" :
                canVote && targetIsOffline ? `${currentTurnPlayer?.name} is offline — vote to remove them` :
                canVote ? `Vote to kick ${currentTurnPlayer?.name} (${currentVotes}/${totalVoters} votes)` :
                `Vote to kick ${currentTurnPlayer?.name ?? "current player"}`
              }
            >
              <HugeiconsWorkoutKicking className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>{isOnCooldown ? 'Cooldown' : 'VoteKick'}</span>
              <Badge
                variant="outline"
                className={cn(
                  "ml-0.5 sm:ml-1 text-[9px] sm:text-[10px] px-1 py-0 h-4 sm:h-5 font-bold border-0 bg-transparent",
                  currentVotes > 0 && "bg-orange-500/20 text-orange-400 border border-orange-500/30",
                  isOnCooldown && "bg-slate-500/20 text-slate-400"
                )}
                title={currentTurnPlayer ? `${currentVotes} of ${totalVoters} votes to kick ${currentTurnPlayer.name}` : undefined}
              >
                {isOnCooldown ? '...' : `${currentVotes}/${totalVoters}`}
              </Badge>
            </Button>
          )}

          {/* Bankrupt button - always available in Tycoon */}
          {isMonopoly && (
          <Button
            variant="destructive"
            size="sm"
            className="gap-1 text-[9px] sm:text-xs h-6 sm:h-7 px-2 sm:px-3 shadow-sm hover:scale-[1.02] transition-all duration-150"
            onClick={handleBankruptcy}
            disabled={isCurrentUserDisabled}
            title={isCurrentUserDisabled ? "You are already out of the game" : "Declare bankruptcy"}
          >
            <Flag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            Bankrupt
          </Button>
          )}
        </div>
      )}
      {!isMobile && kickTimerEnd && (
        <div className="flex justify-center p-2 border-t border-border/20 bg-muted/20">
          <KickTimer />
        </div>
      )}
    </div>
  );
}

export default memo(PlayerInfo);
