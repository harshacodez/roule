import { memo, useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import ReactCountryFlag from "react-country-flag";
import { ArrowLeftRight, Check, Plus, Coins, Building2, ArrowLeft, Send, Inbox, Ticket, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import useGameStore, { type Player} from "@/stores/gameStore";
import { useShallow } from "zustand/react/shallow";
import { type Trade } from "@/stores/monopolyStore";
import { useUserStore } from "@/stores/userStore";
import { useMonopolyStore } from "@/stores/monopolyStore";
import { game, message } from "@/proto/generated";
import { SocketSender } from "@/helpers/sockets";
import { getCardDetails, getCardSubtype, getThemedDisplayNameForName, getThemedPropertyImageUrl } from "@/data/monopolyThemes";
import { nanoid } from "nanoid";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import GamePiece from "@/components/GamePiece";
import { useEffect, useRef } from "react";
import { animate, Presence } from "@/lib/motion";

function ShineEffect() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctrl = animate(el, { x: ["-100%", "200%"] }, { duration: 1.5, repeat: Infinity, ease: "linear", delay: 1 });
    return () => ctrl?.stop?.();
  }, []);
  return (
    <div
      ref={ref}
      className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 pointer-events-none"
      style={{ willChange: "transform" }}
    />
  );
}

// Animated Property Item - uses theme for images and display names (e.g. ancient port/armory/royalmint)
const PropItem = memo(({ id, selected, onToggle, disabled }: { id: number; selected?: boolean; onToggle?: (id: number) => void; disabled?: boolean }) => {
  const theme = useMonopolyStore((s) => s.theme) ?? "default";
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: "translateY(0)" }, { duration: 0.2 });
  }, []);
  const Component = disabled ? "div" : "button";
  const handleClick = useCallback(() => {
    onToggle?.(id);
  }, [onToggle, id]);

  // Special handling for Release Card (position 420)
  if (id === 420) {
    return (
      <Component
        ref={ref as any}
        onClick={disabled ? undefined : handleClick}
        className={cn(
          "w-full flex items-center gap-2.5 p-2.5 rounded-lg border text-left text-sm",
          selected ? "border-primary bg-primary/10" : "border-border"
        )}
        style={disabled ? undefined : { opacity: 0, transform: "translateY(10px)", willChange: "transform, opacity" }}
      >
        <div className={cn(
          "w-6 h-6 rounded-md flex items-center justify-center shrink-0",
          "bg-gradient-to-br from-amber-400/20 to-amber-600/20 text-amber-500",
          selected && "bg-amber-500 text-white"
        )}>
          <Ticket className="w-3.5 h-3.5" />
        </div>
        <span className={cn("flex-1 truncate", selected && "font-medium text-foreground")}>Release Card</span>
      </Component>
    );
  }

  const card = getCardDetails(id, theme);
  const subtype = getCardSubtype(card);
  const isCity = subtype === "city";
  const isSpecial = subtype === "special";
  const displayName = getThemedDisplayNameForName(theme, card.name);
  const themedImageSrc = getThemedPropertyImageUrl(theme, card.name, subtype, card.icon);
  const imageSrc = themedImageSrc ?? (subtype === "port" ? "/airport.webp" : subtype === "company" ? (card.name === "Water Company" ? "/watercompany.webp" : card.name === "Gas Company" ? "/gascompany.webp" : "/electriccompany.webp") : null);

  return (
    <Component
      ref={ref as any}
      onClick={disabled ? undefined : handleClick}
      className={cn(
        "w-full flex items-center gap-2.5 p-2.5 rounded-lg border text-left text-sm transition-colors relative overflow-hidden",
        selected ? "border-primary bg-primary/10" : "border-border",
        !disabled && "cursor-pointer hover:z-50"
      )}
    >
      {isSpecial ? (
        <div className={cn(
          "w-6 h-6 rounded-md flex items-center justify-center shrink-0",
          "bg-gradient-to-br from-amber-400/20 to-amber-600/20 text-amber-500",
          selected && "bg-amber-500 text-white"
        )}>
          <Ticket className="w-3.5 h-3.5" />
        </div>
      ) : imageSrc ? (
        <div className="w-6 h-6 rounded-md overflow-hidden shrink-0 bg-background/50 border border-border/30">
          <img src={imageSrc} alt={displayName} className="w-full h-full object-cover" />
        </div>
      ) : isCity ? (
        <div className="w-6 h-6 rounded-md overflow-hidden shrink-0 bg-background/50 border border-border/30 flex items-center justify-center">
          <ReactCountryFlag countryCode={card.icon} svg className="w-5 h-4" />
        </div>
      ) : (
        <div className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 bg-muted/50 border border-border/30">
          <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
      )}

      <span className={cn(
        "flex-1 truncate transition-colors",
        isSpecial && "font-medium text-amber-500",
        selected && "font-medium text-foreground"
      )}>
        {displayName}
      </span>
      
      {!disabled && (
        <div className={cn(
          "w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-300",
          selected ? "border-primary bg-primary scale-100" : "border-muted-foreground/30 scale-90 opacity-50"
        )}>
          {selected && (
            <div className="flex items-center justify-center">
              <Check className="w-2.5 h-2.5 text-primary-foreground" />
            </div>
          )}
        </div>
      )}
      
      {/* Subtle shine effect for special item */}
      {isSpecial && selected && <ShineEffect />}
    </Component>
  );
});

// Animated Player Card
const PlayerCard = memo(({ player, onSelect }: { player: Player; onSelect: (p: Player) => void }) => {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, x: 0 }, { duration: 0.2 });
  }, []);
  const playerMoney = useMonopolyStore((s) => s.getPlayerMoney(player.uid))
  const playerOwns = useMonopolyStore((s) => s.getPlayerOwns(player.uid))

  const handleClick = useCallback(() => {
    onSelect(player)
  }, [onSelect, player])
  
  return (
    <button
      ref={ref}
      type="button"
      onClick={handleClick}
      className="w-full p-4 rounded-xl border border-border transition-colors text-left flex items-center gap-4 group bg-card hover:border-primary/50 relative overflow-hidden hover:z-50 hover:scale-[1.02] active:scale-[0.98]"
      style={{ opacity: 0, transform: 'translateX(-20px)', willChange: 'transform, opacity' }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
      
      {/* Player Token */}
      <div className="shrink-0 relative">
        <div className="absolute -inset-2 bg-primary/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
        <GamePiece color={player.color} size={32} />
      </div>

      <div className="flex-1 min-w-0 z-10">
        <p className="font-semibold truncate">{player.name}</p>
        <div className="flex gap-3 mt-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1"><Coins className="w-3.5 h-3.5 text-yellow-500/80" />${playerMoney?.toLocaleString() ?? 0}</span>
          <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-blue-500/80" />{playerOwns?.length ?? 0}</span>
        </div>
      </div>
      
      <div className="opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0">
        <ArrowLeft className="w-4 h-4 text-primary rotate-180" />
      </div>
    </button>
  )
});

// Trade panel with animations
const TradePanel = memo(({ label, money, maxMoney, onMoney, props, selected, onToggle, readonly }: {
  label: string; money: number; maxMoney?: number; onMoney?: (v: number) => void;
  props: number[]; selected: number[]; onToggle?: (id: number) => void; readonly?: boolean;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.2 });
  }, []);
  return (
  <div
    ref={ref}
    className="flex-1 min-w-0"
    style={{ opacity: 0, transform: 'translateY(20px)', willChange: 'transform, opacity' }}
  >
    <p className="font-semibold text-sm mb-3 text-foreground/80">{label}</p>
    
    <div className="p-3 rounded-lg bg-muted/30 border border-border mb-3 transition-colors hover:bg-muted/50">
      <div className="flex justify-between text-xs text-muted-foreground mb-2">
        <span className="font-medium">Money</span>
        {readonly && (
          <h1 className="text-xl font-bold text-primary tracking-tight">
            ${(money ?? 0).toLocaleString()}
          </h1>
        )}
        {!readonly && (
          <Badge variant={money > 0 ? "default" : "secondary"} className="font-mono transition-all duration-300">
            ${(money ?? 0).toLocaleString()}
          </Badge>
        )}
      </div>
      {!readonly && maxMoney !== undefined && onMoney && (
        <Slider 
          min={0} max={maxMoney} step={Math.max(1, Math.floor(maxMoney / 50))} 
          value={[money]} onValueChange={(v) => onMoney(v[0])} 
          className="cursor-pointer"
        />
      )}
    </div>

    <div className="flex items-center justify-between mb-2">
       <p className="text-xs text-muted-foreground">Properties</p>
       <Badge variant="outline" className="text-[10px] h-4 px-1">{selected.length} selected</Badge>
    </div>

    <ScrollArea className="h-40 rounded-md border bg-muted/10 p-2 shadow-inner">
      <div className="space-y-1.5">
          {props.length === 0 ? (
            <p className="text-xs text-muted-foreground italic text-center py-4">
              No properties available
            </p>
          ) : readonly ? (
            selected.length === 0 ? (
              <p className="text-xs text-muted-foreground italic text-center py-4">None offered</p>
            ) : selected.map((id) => (
              <PropItem key={id} id={id} selected disabled />
            ))
          ) : props.map((id) => (
            <PropItem key={id} id={id} selected={selected.includes(id)} onToggle={onToggle} />
          ))}
      </div>
    </ScrollArea>
  </div>
  );
});

// Amazing Compact Trade Card
const TradeListItem = memo(({ trade, onViewTrade }: { trade: Trade; onViewTrade: (t: Trade) => void }) => {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, scale: 1, y: 0 }, { duration: 0.2 });
  }, []);
  const getPlayerFromUid = useGameStore((s) => s.getPlayerFromUid);

  const handleClick = useCallback(() => {
    onViewTrade(trade)
  }, [onViewTrade, trade])
  
  const payer = getPlayerFromUid(trade.payer);
  const receiver = getPlayerFromUid(trade.receiver);
  
  const formatBrief = (money: number, props: number[]) => {
    if (money === 0 && props.length === 0) return "Nothing";
    const parts = [];
    if (props.length > 0) parts.push(`${props.length} Prop${props.length > 1 ? 's' : ''}`);
    if (money > 0) parts.push(`$${money}`);
    return parts.join(" + ");
  };

  const payerSide = formatBrief(trade.payerMoney, trade.payerOwns);
  const receiverSide = formatBrief(trade.receiverMoney, trade.receiverOwns);

  return (
    <button
      ref={ref}
      type="button"
      onClick={handleClick}
      className={cn(
        "w-full group relative flex flex-col p-2.5 rounded-lg transition-all duration-300",
        "bg-gradient-to-r from-card via-card to-secondary/5",
        "border border-border/40 hover:border-primary/50",
        "border-l-[3px] border-l-primary/40 hover:border-l-primary",
        "shadow-sm hover:shadow-md hover:shadow-primary/5 hover:z-50 hover:scale-[1.02] active:scale-[0.98]"
      )}
      style={{ opacity: 0, transform: "scale(0.95) translateY(10px)", willChange: "transform, opacity" }}
    >
      {/* Players Visualization */}
      <div className="flex items-center justify-between w-full relative z-10 mb-2">
         {/* Payer */}
         <div className="flex items-center gap-2">
           <GamePiece color={payer?.color} size={18} />
           <span className="text-sm font-bold truncate max-w-[80px]">{payer?.name}</span>
         </div>
         
         {/* Arrow Icon in Center */}
         <ArrowLeftRight className="w-3.5 h-3.5 text-muted-foreground/40" />
         
         {/* Receiver */}
         <div className="flex items-center gap-2 justify-end">
           <span className="text-sm font-bold truncate max-w-[80px] text-right">{receiver?.name}</span>
           <GamePiece color={receiver?.color} size={18} />
         </div>
      </div>

      {/* Trade Summary details (formatted as requested) */}
      <div className="flex items-center justify-between w-full text-xs text-muted-foreground/80 font-medium bg-muted/30 rounded py-0.5 px-2 border border-white/5">
         <span className="truncate max-w-[45%]">{payerSide}</span>
         <span className="text-muted-foreground/30 text-[9px] mx-1">vs</span>
         <span className="truncate max-w-[45%] text-right">{receiverSide}</span>
      </div>
    </button>
  );
});

// View Trade Dialog Content (unchanged mostly, but could animate)
const ViewTradeContent = memo(({ trade, onClose, onNegotiate }: { trade: Trade; onClose: () => void; onNegotiate: (t: Trade) => void }) => {
  const getPlayerFromUid = useGameStore((s) => s.getPlayerFromUid);
  
  const payer = getPlayerFromUid(trade.payer);
  const receiver = getPlayerFromUid(trade.receiver);
  const currentUserId = useUserStore((s) => s.user?.id);

  const getPlayerMoney = useMonopolyStore((s) => s.getPlayerMoney);
  const getPlayerOwns = useMonopolyStore((s) => s.getPlayerOwns);

  const payerName = payer?.name ?? "Payer";
  const receiverName = receiver?.name ?? "Receiver";

  // Derive validation during render so we never show action buttons for invalid trades
  const validateTrade = useCallback((): string | null => {
    const payerMoney = getPlayerMoney(trade.payer);
    const receiverMoney = getPlayerMoney(trade.receiver);
    const payerOwnsCurrent = getPlayerOwns(trade.payer) ?? [];
    const receiverOwnsCurrent = getPlayerOwns(trade.receiver) ?? [];

    if (trade.payerMoney > 0 && (payerMoney ?? 0) < trade.payerMoney) {
      return `${payerName} no longer has enough money for this trade.`;
    }
    if (trade.receiverMoney > 0 && (receiverMoney ?? 0) < trade.receiverMoney) {
      return `${receiverName} no longer has enough money for this trade.`;
    }

    for (const pos of trade.payerOwns) {
      if (!payerOwnsCurrent.includes(pos)) {
        return `${payerName} no longer owns all properties in this trade.`;
      }
    }

    for (const pos of trade.receiverOwns) {
      if (!receiverOwnsCurrent.includes(pos)) {
        return `${receiverName} no longer owns all properties in this trade.`;
      }
    }

    return null;
  }, [getPlayerMoney, getPlayerOwns, trade, payerName, receiverName]);

  const validationError = validateTrade();

  const handleNegotiate = useCallback(() => {
    const msg = message.Message.create({
      monopoly: {
        actionType: "TRADE_REJECTION_REQUEST",
        trade: game.trade.create({ tradeId: trade.tradeId })
      }
    })
    SocketSender(msg)
    onNegotiate(trade)
    onClose()
  }, [trade, onNegotiate, onClose])

  const handleRejection = useCallback(() => {
    const msg = message.Message.create({
      monopoly: {
        actionType: "TRADE_REJECTION_REQUEST",
        trade: game.trade.create({ tradeId: trade.tradeId })
      }
    })
    SocketSender(msg)
    onClose()
  }, [trade, onClose])

  const handleAcceptance = useCallback(() => {
    const error = validateTrade()
    if (error) {
      toast.error(error)
      return
    }

    const msg = message.Message.create({
      monopoly: {
        actionType: "TRADE_ACCEPTANCE_REQUEST",
        trade: game.trade.create({ tradeId: trade.tradeId })
      }
    })
    SocketSender(msg)
    onClose()
  }, [validateTrade, trade, onClose])

  const wrapRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (wrapRef.current) animate(wrapRef.current, { opacity: 1, scale: 1 }, { duration: 0.2 });
    if (iconRef.current) animate(iconRef.current, { rotate: 180 }, { duration: 0.5, delay: 0.2 });
  }, []);

  return (
    <div
      ref={wrapRef}
      className="space-y-4"
      style={{ opacity: 0, transform: 'scale(0.95)', willChange: 'transform, opacity' }}
    >
      <div className="flex flex-col sm:flex-row gap-4">
        <TradePanel
          label={`${payer?.name ?? "Unknown"} Offers`}
          money={trade.payerMoney}
          props={trade.payerOwns}
          selected={trade.payerOwns}
          readonly
        />

        <div className="flex sm:flex-col items-center justify-center py-2 sm:py-0">
          <div
            ref={iconRef}
            className="p-2 rounded-full bg-secondary text-secondary-foreground shadow-sm"
            style={{ willChange: 'transform' }}
          >
            <ArrowLeftRight className="w-4 h-4" />
          </div>
        </div>

        <TradePanel
          label={`${receiver?.name ?? "Unknown"} Gives`}
          money={trade.receiverMoney}
          props={trade.receiverOwns}
          selected={trade.receiverOwns}
          readonly
        />
      </div>
      {currentUserId === trade.receiver && (
        <div className="flex w-full flex-col gap-3 pt-2 border-t border-border/50">
          {validationError ? (
            <>
              <p className="text-sm text-destructive font-medium">
                Insufficient resources
              </p>
              <p className="text-xs text-muted-foreground">
                {validationError}
              </p>
              <Button variant="outline" size="sm" onClick={onClose} className="w-fit">
                Close
              </Button>
            </>
          ) : (
            <div className="flex w-full flex-row gap-2 sm:gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleNegotiate}
                className="min-w-0 flex-1 gap-1.5 border-amber-500/50 text-amber-400 hover:bg-amber-500/20 hover:text-amber-300 sm:gap-2"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span className="truncate">Negotiate</span>
              </Button>
              <Button variant="destructive" onClick={handleRejection} className="min-w-0 flex-1 shrink px-2">
                Reject
              </Button>
              <Button
                onClick={handleAcceptance}
                className="min-w-0 flex-1 shrink bg-emerald-600 px-2 hover:bg-emerald-700"
              >
                <span className="truncate">Accept Trade</span>
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

function TradePlayerList({ others, onSelect }: { others: Player[]; onSelect: (p: Player) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, x: 0 }, { duration: 0.2 });
  }, []);
  return (
    <div ref={ref} className="space-y-2" style={{ opacity: 0, transform: "translateX(-20px)", willChange: "transform, opacity" }}>
      <p className="text-sm text-muted-foreground mb-3 px-1">Select a player to trade with</p>
      <ScrollArea className="h-[400px] pr-4">
        <div className="space-y-2">
          {others.map((p: Player) => (
            <PlayerCard key={p.uid} player={p} onSelect={onSelect} />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

function TradeOfferPanel(props: {
  player: Player;
  myMoney: number;
  myMax: number;
  setMyMoney: (v: number) => void;
  myProperties: number[];
  myProps: number[];
  handleMyPropsToggle: (id: number) => void;
  theirMoney: number;
  theirMax: number;
  setTheirMoney: (v: number) => void;
  theirProperties: number[];
  theirProps: number[];
  handleTheirPropsToggle: (id: number) => void;
  isValid: boolean;
  connectionStatus: string;
  send: () => void;
  negotiationMode: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, x: 0 }, { duration: 0.2 });
  }, []);
  const { player, myMoney, myMax, setMyMoney, myProperties, myProps, handleMyPropsToggle, theirMoney, theirMax, setTheirMoney, theirProperties, theirProps, handleTheirPropsToggle, isValid, connectionStatus, send, negotiationMode } = props;
  return (
    <div ref={ref} className="space-y-6" style={{ opacity: 0, transform: "translateX(20px)", willChange: "transform, opacity" }}>
      <div className="flex flex-col sm:flex-row gap-4">
        <TradePanel label="You Offer" money={myMoney} maxMoney={Math.max(0, myMax)} onMoney={setMyMoney} props={myProperties} selected={myProps} onToggle={handleMyPropsToggle} />
        <div className="flex sm:flex-col items-center justify-center py-2 sm:py-0 text-muted-foreground">
          <ArrowLeftRight className="w-5 h-5" />
        </div>
        <TradePanel label={`${player.name} Offers`} money={theirMoney} maxMoney={Math.max(0, theirMax)} onMoney={setTheirMoney} props={theirProperties} selected={theirProps} onToggle={handleTheirPropsToggle} />
      </div>
      <div className="flex justify-end pt-2">
        <Button onClick={send} disabled={!isValid || connectionStatus !== "connected"} size="lg" className={cn("w-full sm:w-auto gap-2 font-semibold shadow-lg", negotiationMode ? "shadow-amber-500/20 bg-amber-600 hover:bg-amber-700" : "shadow-primary/20")}>
          <Send className="w-4 h-4" />
          {negotiationMode ? "Send Counter-offer" : connectionStatus === "connected" ? "Send Offer" : connectionStatus === "reconnecting" ? "Reconnecting…" : "Connecting…"}
        </Button>
      </div>
    </div>
  );
}

/** Newest trade in `trades` where the user is receiver and not in `dismissed`. */
function pickIncomingTradeForAutoOpen(trades: Trade[], userId: string, dismissed: Set<string>): Trade | null {
  if (!userId) return null;
  for (let i = trades.length - 1; i >= 0; i--) {
    const t = trades[i];
    if (t.receiver === userId && !dismissed.has(t.tradeId)) return t;
  }
  return null;
}

function MonopolyTrade() {
  const [createOpen, setCreateOpen] = useState(false);
  const [viewTrade, setViewTrade] = useState<Trade | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [negotiationMode, setNegotiationMode] = useState(false);
  const [myMoney, setMyMoney] = useState(0);
  const [theirMoney, setTheirMoney] = useState(0);
  const [myProps, setMyProps] = useState<number[]>([]);
  const [theirProps, setTheirProps] = useState<number[]>([]);
  const dismissedReceiverTradeIdsRef = useRef<Set<string>>(new Set());

  const { players, connectionStatus, getPlayerFromUid } = useGameStore(
    useShallow((s) => ({
      players: s.players,
      connectionStatus: s.connectionStatus,
      getPlayerFromUid: s.getPlayerFromUid,
    })),
  );
  const userId = useUserStore((s) => s.user.id) ?? "";
  const { trades, getPlayerMoney, removeTrade, monopolyPlayers } = useMonopolyStore(
    useShallow((s) => ({
      trades: s.trades,
      getPlayerMoney: s.getPlayerMoney,
      removeTrade: s.removeTrade,
      monopolyPlayers: s.monopolyPlayers,
    })),
  );

  const others = useMemo(() => players.filter((p) => p.uid !== userId), [players, userId]);

  const myProperties = useMemo(() => {
    const p = monopolyPlayers.find((x) => x.playerId === userId);
    return p?.owns ?? [];
  }, [monopolyPlayers, userId]);
  const theirProperties = useMemo(() => {
    if (!player) return [];
    const p = monopolyPlayers.find((x) => x.playerId === player.uid);
    return p?.owns ?? [];
  }, [monopolyPlayers, player]);

  const myMax = useMemo(() => getPlayerMoney(userId) || 0, [getPlayerMoney, userId]);
  const theirMax = useMemo(() => player ? (getPlayerMoney(player.uid) || 0) : 0, [getPlayerMoney, player]);

  const reset = useCallback(() => {
    setPlayer(null);
    setMyMoney(0);
    setTheirMoney(0);
    setMyProps([]);
    setTheirProps([]);
    setNegotiationMode(false);
  }, []);

  const closeCreate = useCallback(() => { setCreateOpen(false); reset(); }, [reset]);
  const closeView = useCallback(() => {
    setViewTrade((current) => {
      if (current?.receiver === userId) {
        dismissedReceiverTradeIdsRef.current.add(current.tradeId);
      }
      return null;
    });
  }, [userId]);

  useEffect(() => {
    const active = new Set(trades.map((t) => t.tradeId));
    dismissedReceiverTradeIdsRef.current.forEach((id) => {
      if (!active.has(id)) dismissedReceiverTradeIdsRef.current.delete(id);
    });

    const preferred = pickIncomingTradeForAutoOpen(trades, userId, dismissedReceiverTradeIdsRef.current);
    if (!preferred) return;

    setViewTrade((prev) => {
      if (prev?.tradeId === preferred.tradeId) return prev;
      if (prev && prev.payer === userId && prev.receiver !== userId) return prev;
      return preferred;
    });
  }, [trades, userId]);

  const handleNegotiateFromView = useCallback((trade: Trade) => {
    removeTrade(trade.tradeId);
    const payerPlayer = getPlayerFromUid(trade.payer);
    if (payerPlayer) {
      setPlayer(payerPlayer);
      setNegotiationMode(true);
      setCreateOpen(true);
    }
  }, [removeTrade, getPlayerFromUid]);

  const send = useCallback(async () => {
    if (!player) return;
    const tradeType = negotiationMode ? "negotiation" : "standard";
    const sent = await SocketSender(message.Message.create({
      monopoly: {
        actionType: "TRADE_CREATE_REQUEST",
        trade: game.trade.create({
          payer: userId, receiver: player.uid,
          payerMoney: myMoney, receiverMoney: theirMoney,
          payerOwns: myProps.filter(id => myProperties.includes(id)), 
          receiverOwns: theirProps.filter(id => theirProperties.includes(id)),
          tradeType, tradeId: nanoid(5), tradeStatus: "active",
        }),
      },
    }));
    if (!sent) {
      toast.error("Connection not ready. Please wait and try again.");
      return;
    }
    closeCreate();
  }, [player, userId, myMoney, theirMoney, myProps, theirProps, myProperties, theirProperties, negotiationMode, closeCreate]);

  const isValid = myMoney > 0 || theirMoney > 0 || myProps.length > 0 || theirProps.length > 0;

  const handleMyPropsToggle = useCallback((id: number) => {
    setMyProps((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  }, []);

  const handleTheirPropsToggle = useCallback((id: number) => {
    setTheirProps((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  }, []);

  const handleViewTrade = useCallback((trade: Trade) => {
    setViewTrade(trade);
  }, []);

  return (
    <div className="w-full shrink-0 bg-card flex flex-col overflow-hidden relative">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border bg-muted shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <Inbox className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Trades
          </h2>
          {trades.length > 0 && (
            <Badge className="h-5 px-1.5 text-[10px] min-w-[20px] justify-center animate-in zoom-in bg-amber-500 text-white border-amber-600/30">
              {trades.length}
            </Badge>
          )}
        </div>
        
        <Dialog open={createOpen} onOpenChange={(v) => v ? setCreateOpen(true) : closeCreate()}>
          <DialogTrigger asChild>
            <Button size="sm" variant="secondary" className="h-7 px-3 text-xs font-semibold hover:bg-foreground hover:text-background transition-all">
              New <Plus className="w-3.5 h-3.5 ml-1" />
            </Button>
          </DialogTrigger>
          
          <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
            <DialogHeader className="border-b border-border pb-3">
              <DialogTitle>
                <div className="flex items-center gap-2 flex-wrap">
                   {player && <Button variant="ghost" size="icon" className="h-6 w-6 -ml-2" onClick={reset}><ArrowLeft className="w-4 h-4" /></Button>}
                   {player ? (negotiationMode ? `Counter-offer to ${player.name}` : `Trading with ${player.name}`) : "New Trade Offer"}
                   {negotiationMode && (
                     <Badge variant="outline" className="text-[10px] border-amber-500/50 text-amber-400 bg-amber-500/10 font-medium">
                       Negotiation
                     </Badge>
                   )}
                </div>
              </DialogTitle>
            </DialogHeader>
            
            <div className="flex-1 overflow-y-auto py-4 px-1">
              <Presence visible={!player} exitDuration={0.2}>
                <TradePlayerList others={others} onSelect={setPlayer} />
              </Presence>
              <Presence visible={!!player} exitDuration={0.2}>
                {player && (
                <TradeOfferPanel
                  player={player}
                  myMoney={myMoney}
                  myMax={myMax}
                  setMyMoney={setMyMoney}
                  myProperties={myProperties}
                  myProps={myProps}
                  handleMyPropsToggle={handleMyPropsToggle}
                  theirMoney={theirMoney}
                  theirMax={theirMax}
                  setTheirMoney={setTheirMoney}
                  theirProperties={theirProperties}
                  theirProps={theirProps}
                  handleTheirPropsToggle={handleTheirPropsToggle}
                  isValid={isValid}
                  connectionStatus={connectionStatus}
                  send={send}
                  negotiationMode={negotiationMode}
                />
              )}
              </Presence>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {trades.length === 0 ? (
        <div className="flex items-center justify-center py-3 text-muted-foreground/50">
          <Inbox className="w-5 h-5 mr-2 opacity-50" />
          <p className="text-[10px] font-medium uppercase tracking-wide">No active trades</p>
        </div>
      ) : (
        <div className="max-h-[150px] w-full bg-card overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgb(63 63 70) transparent' }}>
          <div className="p-2 space-y-2">
            {[...trades].reverse().map((trade) => (
              <TradeListItem key={trade.tradeId} trade={trade} onViewTrade={handleViewTrade} />
            ))}
          </div>
        </div>
      )}

      <Dialog open={!!viewTrade} onOpenChange={(v) => !v && closeView()}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader className="border-b border-border pb-3">
            <DialogTitle>Trade Details</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto py-4">
            {viewTrade && <ViewTradeContent trade={viewTrade} onClose={closeView} onNegotiate={handleNegotiateFromView} />}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default memo(MonopolyTrade);