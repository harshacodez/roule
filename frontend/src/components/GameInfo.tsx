import { memo, useCallback, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useEffect, useRef } from "react";
import { animate, Presence } from "@/lib/motion";
import { 
  Copy, 
  Check, 
  Wifi,
  WifiOff,
  Eye,
  Share2,
  Banknote,
  Gavel,
  Palmtree,
  Home,
  Info,
  Layers
} from "lucide-react";
import useGameStore from "@/stores/gameStore";
import { useMonopolyStore } from "@/stores/monopolyStore";
import { useUserStore } from "@/stores/userStore";
import DiscordIcon from "@/assets/Discord";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Switch } from "./ui/switch";

const ConnectionStatus = memo(() => {
  const status = useGameStore((state) => state.connectionStatus);
  const [displayStatus, setDisplayStatus] = useState(status);
  
  useEffect(() => {
    if (status !== 'disconnected') {
      setDisplayStatus(status);
      return;
    }
    const timeout = setTimeout(() => {
      setDisplayStatus('disconnected');
    }, 2000);
    return () => clearTimeout(timeout);
  }, [status]);

  return (
  <div className={cn(
    "flex items-center gap-1.5 px-2 py-0.5 rounded-full border shadow-sm backdrop-blur-sm",
    displayStatus === 'connected' 
      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" 
      : "bg-destructive/10 border-destructive/20 text-destructive"
  )}>
    {displayStatus === 'connected' ? (
      <Wifi size={10} className="stroke-[3px]" />
    ) : (
      <WifiOff size={10} className="stroke-[3px]" />
    )}
    <span className="text-[9px] font-bold uppercase tracking-wider">
      {displayStatus}
    </span>
  </div>
)});
ConnectionStatus.displayName = 'ConnectionStatus';

function AnimatedIconWrap({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    animate(ref.current, { opacity: [0, 1], transform: ["scale(0.5)", "scale(1)"] }, { duration: 0.2 });
  }, []);
  return <div ref={ref} className="absolute inset-0 flex items-center justify-center">{children}</div>;
}

// Memoized copy button
const CopyButton = memo(({ copied, onClick }: { copied: boolean; onClick: () => void }) => (
  <Button
    size="icon"
    variant="ghost"
    className={cn(
      "h-7 w-7 shrink-0 rounded-md transition-all duration-200",
      copied ? "text-emerald-500 bg-emerald-500/10" : "text-muted-foreground hover:text-primary hover:bg-primary/10"
    )}
    onClick={(e) => { e.stopPropagation(); onClick(); }}
  >
    <div className="relative flex h-[14px] w-[14px] items-center justify-center">
      <Presence visible={copied}>
        <AnimatedIconWrap><Check size={14} strokeWidth={3} /></AnimatedIconWrap>
      </Presence>
      <Presence visible={!copied}>
        <AnimatedIconWrap><Copy size={14} /></AnimatedIconWrap>
      </Presence>
    </div>
  </Button>
));
CopyButton.displayName = 'CopyButton';

function SettingRowReadOnly({
  icon,
  label,
  description,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 last:border-b-0">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted/80 border border-border">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && (
          <p className="text-[10px] text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      <div className="shrink-0 opacity-70 pointer-events-none">{children}</div>
    </div>
  );
}

function GameInfo() {
  const { gameid, gamename } = useParams();
  const [copied, setCopied] = useState(false);
  const startMoney = useGameStore((state) => state.startMoney);
  const players = useGameStore((state) => state.players);
  const currentUserId = useUserStore((state) => state.user?.id);

  const mortgageEnabled = useMonopolyStore((state) => state.mortgageEnabled);
  const auctionEnabled = useMonopolyStore((state) => state.auctionEnabled);
  const evenBuildEnabled = useMonopolyStore((state) => state.evenBuildEnabled);
  const vacationCashEnabled = useMonopolyStore((state) => state.vacationCashEnabled);
  
  const isMonopoly = useMemo(() => {
    const slug = (gamename ?? "").toLowerCase();
    return slug === "monopoly" || slug === "tycoon";
  }, [gamename]);

  const isSpectator = useMemo(() => {
    if (!currentUserId || players.length === 0) return false;
    return !players.some((p) => p.uid === currentUserId);
  }, [currentUserId, players]);

  const handleCopyLink = useCallback(() => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success("Link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  }, []);

  const displayUrl = `${window.location.host}/.../${gameid?.slice(0, 6)}`;

  return (
    <div className="w-full flex flex-col">
      {/* Header Label */}
      <div className="px-3 pt-2.5 pb-1.5 flex items-center justify-between border-b border-border/40 bg-muted/30">
        <div className="flex items-center gap-1.5">
          <div className="p-1 rounded bg-primary/10 border border-primary/20">
             <Share2 className="w-3 h-3 text-primary" /> 
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/80">Share Invite</span>
        </div>
        <ConnectionStatus />
      </div>

      {/* Content */}
      <div className="p-2 sm:p-2.5 flex items-center gap-2 bg-gradient-to-b from-card/50 to-card">
        {/* Link Section - Clickable Container */}
        <div 
          onClick={handleCopyLink}
          className={cn(
            "flex-1 flex items-center gap-3 p-2 rounded-lg transition-all duration-300 cursor-pointer overflow-hidden relative group",
            "bg-background/80 hover:bg-background border border-border hover:border-primary/40",
            "shadow-sm hover:shadow-md hover:shadow-primary/5"
          )}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 pointer-events-none" />
          
          <div className="flex-1 flex flex-col min-w-0 gap-0.5">
             <span className="text-[9px] font-semibold text-muted-foreground/60 uppercase tracking-tight">Game Link</span>
             <span className="text-xs sm:text-sm font-mono font-medium truncate text-foreground/90 group-hover:text-primary transition-colors">
               {displayUrl}
             </span>
          </div>
          <div className="shrink-0 pl-2 border-l border-border/50">
             <CopyButton copied={copied} onClick={handleCopyLink} />
          </div>
        </div>

        {/* Discord — join server (new tab) */}
        <a
          href="https://discord.com"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "h-10 w-10 shrink-0 flex items-center justify-center rounded-lg border transition-all shadow-sm",
            "bg-background/50 hover:bg-background border-border hover:border-[#5865F2]/50 hover:shadow-md",
            "text-muted-foreground hover:text-[#5865F2] focus:outline-none focus:ring-2 focus:ring-[#5865F2]/40 focus:ring-offset-2 focus:ring-offset-background"
          )}
          aria-label="Join our Discord server"
        >
          <DiscordIcon className="w-5 h-5" />
        </a>

        {/* Info Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              size="icon" 
              className="h-10 w-10 shrink-0 bg-background/50 hover:bg-background hover:text-primary hover:border-primary/30 transition-all shadow-sm rounded-lg"
            >
              <Info size={18} />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-0 mr-4 bg-card border-border shadow-xl shadow-black/20 z-[110]" align="start" side="bottom">
            <div className="flex flex-col overflow-hidden rounded-md">
              <div className="p-3 bg-secondary/50 border-b border-border flex items-center justify-between">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <Info size={14} className="text-primary" />
                  Game Details
                </h4>
              </div>
              
              <div className="p-3 space-y-3">
                <div className="p-2 rounded-lg bg-muted/50 border border-border">
                  <span className="text-[10px] font-medium text-muted-foreground uppercase">Game ID</span>
                  <code className="text-xs truncate font-mono text-primary block mt-0.5">
                    {gameid}
                  </code>
                </div>

                {isMonopoly && (
                  <div className="border-t border-border pt-2 mt-2">
                    <p className="text-[10px] font-medium text-muted-foreground uppercase px-4 pb-2">Host settings</p>
                    <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
                      <SettingRowReadOnly
                        icon={<Banknote className="h-3.5 w-3.5 text-muted-foreground" />}
                        label="Starting money"
                      >
                        <span className="text-xs font-medium tabular-nums">
                          ${startMoney.toLocaleString()}
                        </span>
                      </SettingRowReadOnly>
                      <SettingRowReadOnly
                        icon={<Home className="h-3.5 w-3.5 text-muted-foreground" />}
                        label="Mortgage"
                        description="Allow mortgaging properties"
                      >
                        <Switch checked={mortgageEnabled} disabled className="opacity-70" />
                      </SettingRowReadOnly>
                      <SettingRowReadOnly
                        icon={<Gavel className="h-3.5 w-3.5 text-muted-foreground" />}
                        label="Auction"
                        description="Allow auctions when passing on a property"
                      >
                        <Switch checked={auctionEnabled} disabled className="opacity-70" />
                      </SettingRowReadOnly>
                      <SettingRowReadOnly
                        icon={<Layers className="h-3.5 w-3.5 text-muted-foreground" />}
                        label="Even build"
                        description="Build one house per property in a set before adding more"
                      >
                        <Switch checked={evenBuildEnabled} disabled className="opacity-70" />
                      </SettingRowReadOnly>
                      <SettingRowReadOnly
                        icon={<Palmtree className="h-3.5 w-3.5 text-muted-foreground" />}
                        label="Vacation cash"
                        description="Taxes & fines go to the vacation pot"
                      >
                        <Switch checked={vacationCashEnabled} disabled className="opacity-70" />
                      </SettingRowReadOnly>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {isSpectator && (
        <div className="px-2 pb-2">
          <div className="flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg bg-gradient-to-r from-violet-500/5 via-purple-500/10 to-fuchsia-500/5 border border-violet-500/20 shadow-inner">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-gradient-to-br from-violet-400 to-purple-500 shadow-sm shadow-violet-500/50" />
            </span>
            <span className="text-sm font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent tracking-wide">
              Spectating
            </span>
            <Eye size={14} className="text-violet-400/80" />
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(GameInfo);
