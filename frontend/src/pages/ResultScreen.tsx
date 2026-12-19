import { useEffect, useState, useCallback, memo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BACKEND_URL } from "@/constants";
import { apiGet, apiPost } from "@/lib/api";
import { apiSlugToDisplayName, urlSlugToApiSlug } from "@/constants/gameSlugs";
import { getCurrentUser, auth } from "@/firebase/firebase";
import { claimResultRewards, getResultRewardPreview, type ResultRewardClaimResponse, type ResultRewardPreview } from "@/api/rewards";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import LoadingScreen from "@/components/LoadingScreen";
import { game, message } from "@/proto/generated";
import { Home, RotateCcw, Crown, Users, Settings2, Clock, Shield, Sparkles, Gamepad2, Layers, Gift } from "lucide-react";
import useShopStore from "@/stores/shopStore";
import TieredChest from "@/components/Chest";
import { isApiError } from "@/lib/api";

// Types mirrored from backend helpers/gameResult.go
interface WinnerEntry {
  player: string;
  isBot: boolean;
  name?: string;
}

interface GameSettings {
  mortgage?: boolean;
  auction?: boolean;
  evenBuild?: boolean;
  holidayCash?: boolean;
  showColorGrid?: boolean;
  theme?: string;
  monopolyBoardTheme?: string;
  startingMoney?: number;
}

interface PlayerResultInfo {
  uid: string;
  name: string;
  image: string;
  color: string;
  isBot: boolean;
}

interface GameResultDoc {
  gameId: string;
  gameType: string;
  host: string;
  gameVisibility: "private" | "public" | "bot";
  winnerList?: WinnerEntry[];
  participantIds?: string[];
  players?: PlayerResultInfo[];
  endedAt?: string | { seconds?: number; nanoseconds?: number };
  gameSettings?: GameSettings;
}

type ResultState =
  | { status: "loading" }
  | { status: "ready"; result: GameResultDoc; currentUserId: string | null }
  | { status: "error"; message: string };

const RESULT_GAME_CONFIG: Record<
  string,
  { label: string; icon: React.ElementType; colorPath: string }
> = {
  ludo: { label: "Ludo", icon: Gamepad2, colorPath: "bg-emerald-500/15" },
  monopoly: { label: "Tycoon", icon: Layers, colorPath: "bg-violet-500/15" },
  tycoon: { label: "Tycoon", icon: Layers, colorPath: "bg-violet-500/15" },
  uno: { label: "Crazy 8s", icon: Sparkles, colorPath: "bg-rose-500/15" },
};



// Shared Monopoly-style background (glow + orbs)
const BackgroundElements = memo(() => (
  <>
    <div className="game-board-gradient" />
    <div className="game-board-glow" />
    <div className="game-board-grid" />
    <div className="game-board-orbs">
      <div className="orb" />
      <div className="orb" />
      <div className="orb" />
      <div className="orb" />
      <div className="orb" />
      <div className="orb" />
    </div>
    <div className="game-board-particles">
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
    </div>
    <div className="game-board-noise" />
  </>
));
BackgroundElements.displayName = "ResultBackgroundElements";

function formatEndedAt(endedAt: GameResultDoc["endedAt"]): string {
  if (!endedAt) return "";
  let date: Date;
  if (typeof endedAt === "string") {
    date = new Date(endedAt);
  } else if (endedAt && typeof (endedAt as { seconds?: number }).seconds === "number") {
    date = new Date((endedAt as { seconds: number }).seconds * 1000);
  } else {
    return "";
  }
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function visibilityLabel(vis: GameResultDoc["gameVisibility"]): string {
  if (vis === "private") return "Private lobby";
  if (vis === "bot") return "Vs bots";
  return "Public match";
}

export default function ResultScreen() {
  const { gameSlug, gameId } = useParams<{ gameSlug: string; gameId: string }>();
  const navigate = useNavigate();
  const [state, setState] = useState<ResultState>({ status: "loading" });
  const [rewardPreview, setRewardPreview] = useState<ResultRewardPreview | null>(null);
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimResult, setClaimResult] = useState<ResultRewardClaimResponse | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [chestOpen, setChestOpen] = useState(false);
  const [vaultModalOpen, setVaultModalOpen] = useState(false);

  useEffect(() => {
    setChestOpen(false);
    setClaimResult(null);
    setClaimError(null);
    setVaultModalOpen(false);
  }, [gameId]);

  useEffect(() => {
    if (!rewardPreview?.eligible || rewardPreview.alreadyClaimed) return;
    if (rewardPreview.canClaimChest || rewardPreview.dailyLimitReached) {
      setVaultModalOpen(true);
    }
  }, [rewardPreview]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setState({ status: "loading" });

        const user = await getCurrentUser();
        if (!user) {
          if (!cancelled) setState({ status: "error", message: "You must be signed in to view results." });
          return;
        }
        const token = await user.getIdToken();

        const data = await apiGet<{ game?: GameResultDoc }>(`${BACKEND_URL}/game/results/${gameId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (cancelled) return;

        if (!data?.game) {
          setState({ status: "error", message: "Result not found for this match." });
          return;
        }

        setState({
          status: "ready",
          result: data.game,
          currentUserId: user.uid ?? null,
        });
      } catch (err: unknown) {
        if (cancelled) return;
        const data = (err as { response?: { data?: { error?: string } }; message?: string })?.response?.data;
        const msg =
          (typeof data?.error === "string" ? data.error : null) ||
          (err as Error)?.message ||
          "Something went wrong while loading the result.";
        setState({ status: "error", message: msg });
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [gameId]);

  useEffect(() => {
    let cancelled = false;
    async function loadRewardPreview() {
      if (!gameId || state.status !== "ready") return;
      const champion = state.result.winnerList?.[0];
      if (champion?.isBot === true) {
        if (!cancelled) {
          setRewardPreview({
            eligible: false,
            alreadyClaimed: false,
            canClaimChest: false,
          });
        }
        return;
      }
      try {
        const preview = await getResultRewardPreview(gameId);
        if (!cancelled) {
          setRewardPreview(preview);
        }
      } catch {
        if (!cancelled) {
          setRewardPreview(null);
        }
      }
    }
    void loadRewardPreview();
    return () => {
      cancelled = true;
    };
  }, [gameId, state]);

  const handleClaimChest = useCallback(async () => {
    if (!gameId) return;
    if (state.status === "ready" && state.result.winnerList?.[0]?.isBot === true) return;
    try {
      setClaimError(null);
      setClaimLoading(true);
      const result = await claimResultRewards(gameId);
      setClaimResult(result);
      setChestOpen(true);
      setRewardPreview((prev) =>
        prev
          ? {
              ...prev,
              alreadyClaimed: true,
              canClaimChest: false,
              dailyLimitReached: false,
              claimedCoins: result.rewards.winnerBonus,
            }
          : {
              eligible: true,
              alreadyClaimed: true,
              canClaimChest: false,
              claimedCoins: result.rewards.winnerBonus,
            }
      );
      if (typeof result?.newBalance === "number") {
        useShopStore.getState().setBalance(result.newBalance);
      }
    } catch (err: unknown) {
      let msg = "Failed to claim victory chest";
      if (isApiError(err)) {
        const data = err.response?.data as { error?: string } | undefined;
        msg = data?.error || err.message || msg;
      } else if (err instanceof Error) {
        msg = err.message;
      }
      setClaimError(msg);
    } finally {
      setClaimLoading(false);
    }
  }, [gameId, state]);

  const handlePlayAgain = useCallback(async () => {
    if (!auth.currentUser || !gameSlug) return;
    const apiSlug = urlSlugToApiSlug(gameSlug) ?? gameSlug;
    try {
      const protoData = game.GameInfo.create({
        gameType: apiSlug,
        messageType: "START_GAME_REQUEST",
        didStart: false,
        maxPlayers: 4,
      });
      const wrapper = message.Message.create({ gameInfo: protoData });
      const encodedData = message.Message.encode(wrapper).finish();
      const binaryBody = new Blob([new Uint8Array(encodedData)], {
        type: "application/octet-stream",
      });
      const token = await auth.currentUser.getIdToken();

      const data = await apiPost<{ gameId: string }>(`${BACKEND_URL}/game/create`, binaryBody, {
        headers: {
          "Content-Type": "application/octet-stream",
          Authorization: `Bearer ${token}`,
        },
      });
      navigate(`/start/${gameSlug}/${data.gameId}`);
    } catch (e) {
      console.error(e);
    }
  }, [navigate, gameSlug]);

  if (state.status === "loading") {
    return <LoadingScreen />;
  }

  if (state.status === "error") {
    return (
      <div className="game-board-bg min-h-screen w-full text-slate-100" style={{ overflowY: "auto", overflowX: "hidden" }}>
        <BackgroundElements />
        <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 text-center">
          <div className="max-w-md space-y-4 result-error-block">
            <div className="inline-flex items-center justify-center rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-300 ring-1 ring-red-500/30">
              <Shield className="mr-2 h-3.5 w-3.5" />
              Result unavailable
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              We couldn&apos;t load this battle.
            </h1>
            <p className="text-sm text-slate-400">{state.message}</p>
            <div className="mt-4 flex justify-center gap-3">
              <Button variant="ghost" onClick={() => navigate("/")}>
                <Home className="mr-2 h-4 w-4" />
                Go Home
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { result, currentUserId } = state;
  const winners = result.winnerList ?? [];
  const yourPosition = currentUserId ? winners.findIndex((w) => w.player === currentUserId) + 1 : 0;
  const youAreChampion = yourPosition === 1;
  const youFinished = yourPosition > 0;
  const primaryWinner = winners[0];

  const gameName = apiSlugToDisplayName(result.gameType || urlSlugToApiSlug(gameSlug) || gameSlug);

  const primaryWinnerName = primaryWinner?.name || result.players?.find(p => p.uid === primaryWinner?.player)?.name || (primaryWinner?.isBot ? "A bot" : "A player");

  function ordinal(n: number): string {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
  }

  const winnerTitle = youAreChampion
    ? "You conquered the board!"
    : youFinished
    ? `You finished ${ordinal(yourPosition)}!`
    : primaryWinner
    ? `${primaryWinnerName} claimed this one.`
    : "Match concluded.";

  const settings = result.gameSettings;
  const cfg = RESULT_GAME_CONFIG[result.gameType] ?? { colorPath: "bg-slate-500/15" };

  return (
    <div className="game-board-bg min-h-screen w-full text-slate-100" style={{ overflowY: "auto", overflowX: "hidden" }}>
      <BackgroundElements />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 pb-10 pt-6 sm:px-6 lg:px-8">

        {/* Top bar */}
        <div className="mb-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs font-medium text-slate-200 shadow-sm backdrop-blur-sm hover:border-white/30 hover:bg-black/40"
          >
            <Home className="h-3.5 w-3.5" />
            Home
          </button>
          {result.endedAt && (
            <div className="flex items-center gap-1.5 rounded-full border border-white/5 bg-black/30 px-3 py-1 text-[11px] text-slate-300 backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5 text-slate-300" />
              <span>{formatEndedAt(result.endedAt)}</span>
            </div>
          )}
        </div>

        {/* Hero section */}
        <div className="grid flex-1 grid-cols-1 gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)] items-stretch">
          {/* Left: big winner card */}
          <div className={`relative flex flex-col justify-between rounded-3xl border border-white/10 bg-black/50 p-5 shadow-2xl ${youAreChampion ? 'shadow-amber-500/20' : 'shadow-black/40'} backdrop-blur-xl sm:p-7 overflow-hidden group`}>
            {youAreChampion && (
              <div className="absolute inset-0 z-0 bg-amber-500/10 mix-blend-overlay" />
            )}
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl z-0">
              <div className={`absolute -top-32 left-0 h-64 w-64 rounded-full ${cfg.colorPath} blur-3xl transition-opacity group-hover:opacity-75`} />
              <div className="absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-violet-500/15 blur-3xl transition-opacity group-hover:opacity-75" />
            </div>
            <div className="relative z-10 space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-500/40">
                <Crown className="h-3.5 w-3.5" />
                  {youAreChampion ? "Victory" : youFinished ? `${ordinal(yourPosition)} Place` : "Match result"}
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {winnerTitle}
              </h1>
              <p className="max-w-md text-sm text-slate-300">{gameName}</p>

              {/* Winners pill row */}
              {winners.length > 0 && (
                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                    <Sparkles className="h-3 w-3 text-amber-400" />
                    Champions
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {winners.map((w) => {
                      const isYou = currentUserId && w.player === currentUserId;
                      const pName = w.name || result.players?.find(p => p.uid === w.player)?.name;
                      const label = isYou ? "You" : pName || (w.isBot ? "Bot" : "Player");
                      return (
                        <span
                          key={w.player}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ring-1 backdrop-blur-sm ${
                            isYou
                              ? "bg-emerald-500/20 text-emerald-200 ring-emerald-400/40"
                              : w.isBot
                              ? "bg-sky-500/15 text-sky-200 ring-sky-400/40"
                              : "bg-slate-800/60 text-slate-200 ring-slate-500/40"
                          }`}
                        >
                          <Crown className="h-3.5 w-3.5" />
                          <span>{label}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="relative z-10 mt-6 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="flex-1 min-w-[160px] bg-amber-500 text-black shadow-[0_0_25px_rgba(245,158,11,0.45)] hover:bg-amber-400"
                onClick={handlePlayAgain}
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Play Again
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="flex-1 min-w-[140px] border-white/15 bg-black/40 text-slate-100 hover:bg-black/60"
                onClick={() => navigate("/")}
              >
                <Home className="mr-2 h-4 w-4" />
                Main Menu
              </Button>
            </div>
          </div>

          {/* Right: meta + settings */}
          <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-black/50 p-5 shadow-xl shadow-black/40 backdrop-blur-xl sm:p-6">
            {/* Match info */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                <Users className="h-3.5 w-3.5" />
                Match Summary
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm text-slate-200">
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">Total Players</div>
                  <div className="font-semibold">
                    {result.players?.length ?? result.participantIds?.length ?? 0}
                    <span className="ml-1 text-xs text-slate-400">
                      {(result.players?.length ?? result.participantIds?.length ?? 0) === 1 ? "player" : "players"}
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">Visibility</div>
                  <div className="inline-flex items-center gap-1 rounded-full bg-slate-900/60 px-2.5 py-1 text-[11px]">
                    <Shield className="h-3 w-3 text-slate-300" />
                    <span>{visibilityLabel(result.gameVisibility)}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">Game type</div>
                  <div className="text-sm font-semibold">{gameName}</div>
                </div>
                {winners.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-xs text-slate-400">
                      {winners.length > 1 ? "Top finishers" : "Winner"}
                    </div>
                    <div className="text-sm font-semibold text-amber-200">
                      {youAreChampion ? "You" : (winners[0].name || result.players?.find(p => p.uid === winners[0].player)?.name || (winners[0].isBot ? "Bot" : "Player"))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Game settings (for Monopoly / Tycoon) */}
            {settings && (
              <div className="mt-2 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  <Settings2 className="h-3.5 w-3.5" />
                  Game Settings
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm text-slate-200">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-400">Mortgage</div>
                    <div>{settings.mortgage ? "Enabled" : "Disabled"}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-slate-400">Auction</div>
                    <div>{settings.auction ? "Enabled" : "Disabled"}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-slate-400">Even build</div>
                    <div>{settings.evenBuild ? "On" : "Off"}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-slate-400">Vacation pot</div>
                    <div>{settings.holidayCash ? "On" : "Off"}</div>
                  </div>
                  {typeof settings.startingMoney === "number" && (
                    <div className="space-y-1">
                      <div className="text-xs text-slate-400">Starting money</div>
                      <div>${settings.startingMoney.toLocaleString()}</div>
                    </div>
                  )}
                  {settings.theme && (
                    <div className="space-y-1">
                      <div className="text-xs text-slate-400">Theme</div>
                      <div className="capitalize">{settings.theme}</div>
                    </div>
                  )}
                  {settings.monopolyBoardTheme && (
                    <div className="space-y-1">
                      <div className="text-xs text-slate-400">Board</div>
                      <div className="capitalize">{settings.monopolyBoardTheme}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Participants Section */}
            {result.players && result.players.length > 0 && (
              <div className="mt-4 space-y-3 border-t border-white/5 pt-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  <Users className="h-3.5 w-3.5" />
                  Participants
                </div>
                <div className="flex flex-col gap-2">
                  {result.players.map((p) => {
                    const isYou = currentUserId && p.uid === currentUserId;
                    return (
                      <div 
                        key={p.uid} 
                        className={`flex items-center gap-3 rounded-xl p-2.5 transition-colors ${isYou ? 'bg-amber-500/10 ring-1 ring-amber-500/20' : 'bg-slate-900/60'}`}
                      >
                        <div 
                          className="h-8 w-8 shrink-0 overflow-hidden rounded-full ring-2 ring-black bg-slate-800 flex items-center justify-center text-xs font-bold"
                          style={{ borderColor: p.color || '#333' }}
                        >
                          {p.image ? (
                            <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                          ) : (
                            <span>{p.name.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-sm font-medium text-slate-200">
                            {isYou ? "You" : p.name}
                            {p.isBot && <span className="ml-2 text-[10px] text-sky-400 uppercase tracking-wider bg-sky-500/10 px-1.5 py-0.5 rounded">Bot</span>}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Dialog
        open={Boolean(rewardPreview?.eligible && vaultModalOpen)}
        onOpenChange={(open) => {
          setVaultModalOpen(open);
          if (!open) setClaimError(null);
        }}
      >
        <DialogContent
          showCloseButton={!claimLoading}
          overlayClassName="z-[480] bg-black/80 backdrop-blur-md"
          className="z-[490] max-w-[min(100vw-1.5rem,22rem)] gap-0 overflow-visible rounded-2xl border-amber-400/35 bg-gradient-to-b from-zinc-950 via-zinc-950 to-black px-6 pb-6 pt-10 shadow-[0_0_100px_rgba(251,191,36,0.22),inset_0_1px_0_rgba(255,255,255,0.06)] sm:max-w-sm"
        >
          {rewardPreview?.dailyLimitReached && !rewardPreview.alreadyClaimed ? (
            <div className="flex flex-col items-center gap-4 text-center">
              <DialogTitle className="text-base font-semibold tracking-tight text-amber-200">
                Back tomorrow
              </DialogTitle>
              <p className="text-xs text-slate-400">Daily vault limit.</p>
              <Button
                type="button"
                variant="secondary"
                className="w-full border-white/10 bg-white/5 text-slate-100 hover:bg-white/10"
                onClick={() => setVaultModalOpen(false)}
              >
                OK
              </Button>
            </div>
          ) : (
            <div className="relative flex flex-col items-center gap-5">
              <div
                className="pointer-events-none absolute inset-0 opacity-50"
                aria-hidden
              >
                <div className="absolute left-1/2 top-1/3 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/30 blur-3xl" />
                <div className="absolute bottom-0 left-1/2 h-32 w-40 -translate-x-1/2 rounded-full bg-yellow-500/15 blur-2xl" />
              </div>
              <DialogTitle className="relative z-10 text-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-amber-600/20 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.28em] text-amber-50 shadow-[0_0_28px_rgba(251,191,36,0.4)] ring-1 ring-amber-300/30">
                  <Gift className="h-4 w-4 shrink-0 text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" aria-hidden />
                  Winner bonus
                </span>
              </DialogTitle>
              <TieredChest
                tier="gold"
                showTierLabel={false}
                variant="embedded"
                hideControls
                open={chestOpen}
                rewardImage="/singlecoin.webp"
                rewardTitle="Winner bonus"
                rewardSubtitle={
                  claimResult
                    ? `+${claimResult.rewards.winnerBonus} coins${
                        claimResult.rewards.jackpot ? " · Jackpot!" : ""
                      }`
                    : undefined
                }
                className="relative z-10 py-2"
              />
              {claimError ? (
                <p className="relative z-10 text-center text-xs text-red-400">{claimError}</p>
              ) : null}
              {!chestOpen ? (
                <Button
                  type="button"
                  onClick={handleClaimChest}
                  disabled={claimLoading || !rewardPreview?.canClaimChest}
                  className="relative z-10 w-full bg-gradient-to-r from-amber-400 to-yellow-500 py-5 text-base font-bold text-black shadow-[0_0_32px_rgba(251,191,36,0.45)] hover:from-amber-300 hover:to-yellow-400 disabled:bg-zinc-700 disabled:text-zinc-400 disabled:shadow-none"
                >
                  {claimLoading ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                      Opening…
                    </span>
                  ) : (
                    "Open vault"
                  )}
                </Button>
              ) : null}
              {chestOpen && claimResult ? (
                <div className="relative z-10 flex flex-col items-center gap-1.5 pt-2">
                  <p className="flex flex-wrap items-baseline justify-center gap-x-2 text-center font-black tabular-nums tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-amber-50 via-yellow-300 to-amber-600 drop-shadow-[0_0_24px_rgba(251,191,36,0.75)]">
                    <span className="text-3xl leading-none">+{claimResult.rewards.winnerBonus}</span>
                    <span className="text-lg font-bold uppercase tracking-[0.12em] text-amber-100/95">
                      coins
                    </span>
                  </p>
                  {claimResult.rewards.jackpot ? (
                    <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-amber-300">
                      Jackpot
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {rewardPreview?.eligible &&
        rewardPreview.canClaimChest &&
        !rewardPreview.alreadyClaimed &&
        !rewardPreview.dailyLimitReached &&
        !vaultModalOpen && (
          <Button
            type="button"
            className="fixed bottom-5 left-1/2 z-[200] -translate-x-1/2 rounded-full border border-amber-400/50 bg-gradient-to-r from-amber-500 to-yellow-500 px-7 py-2.5 text-sm font-bold text-black shadow-[0_0_40px_rgba(251,191,36,0.45)] hover:from-amber-400 hover:to-yellow-400"
            onClick={() => setVaultModalOpen(true)}
          >
            Open vault
          </Button>
        )}
    </div>
  );
}

