import { useAuthContext } from "@/firebase/AuthProvider";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { auth } from "@/firebase/firebase";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "@/stores/userStore";
import BackBtn from "@/components/BackBtn";
import {
  LogOut,
  Gamepad2,
  Layers,
  Coins,
  Trophy,
  Crown,
  Swords,
  Bot,
  Lock,
  Globe,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { getMyResults, type GameResultItem } from "@/api/results";
import { apiSlugToUrlSlug, apiSlugToDisplayName } from "@/constants/gameSlugs";

/** Game type -> display config for result cards */
const RESULT_GAME_CONFIG: Record<
  string,
  { label: string; icon: React.ElementType; gradient: string; slug: string }
> = {
  ludo: { label: "Ludo", icon: Gamepad2, gradient: "from-emerald-500/20 to-teal-600/10 border-emerald-500/30", slug: "ludo" },
  monopoly: { label: "Tycoon", icon: Layers, gradient: "from-violet-500/20 to-purple-600/10 border-violet-500/30", slug: "tycoon" },
  tycoon: { label: "Tycoon", icon: Layers, gradient: "from-violet-500/20 to-purple-600/10 border-violet-500/30", slug: "tycoon" },
  uno: { label: "Crazy 8s", icon: Sparkles, gradient: "from-rose-500/20 to-pink-600/10 border-rose-500/30", slug: "crazy-8s" },
};

function formatResultDate(endedAt: GameResultItem["endedAt"]): string {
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
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined });
}

// Pre-rendered background elements (static, memoized)
const BackgroundElements = () => (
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
);

const LoadingResults = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
    {[...Array(6)].map((_, i) => (
      <div
        key={i}
        className="flex items-center gap-3 rounded-xl border border-white/5 bg-slate-900/40 p-3"
      >
        <div className="h-10 w-10 shrink-0 animate-pulse rounded-lg bg-white/10" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-4 w-24 animate-pulse rounded bg-white/10" />
          <div className="h-3 w-16 animate-pulse rounded bg-white/5" />
        </div>
      </div>
    ))}
  </div>
);

export default function Profile() {
  const navigate = useNavigate();
  const { user, loading } = useAuthContext();
  const [balance, setBalance] = useState<number | null>(null);
  const [recentResults, setRecentResults] = useState<GameResultItem[]>([]);
  const [resultsLoading, setResultsLoading] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) navigate("/login");
    if (user && useUserStore.getState().user.isAnon) navigate("/");
  }, [user, loading, navigate]);
  // Balance fetch is optional; if it fails we just hide the pill.
  useEffect(() => {
    let cancelled = false;
    async function fetchBalance() {
      try {
        const { getBalance } = await import("@/api/payments");
        const data = await getBalance();
        if (!cancelled) {
          setBalance(typeof data?.balance === "number" ? data.balance : null);
        }
      } catch {
        if (!cancelled) setBalance(null);
      }
    }
    if (user) {
      fetchBalance();
    } else {
      setBalance(null);
    }
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!user) {
      setResultsLoading(false);
      return;
    }
    getMyResults()
      .then((data) => setRecentResults(data.results ?? []))
      .catch(() => setRecentResults([]))
      .finally(() => setResultsLoading(false));
  }, [user]);

  const displayName =
    user?.displayName || useUserStore.getState().user.name || "Player";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="game-board-bg profile-page fixed inset-0 z-0 h-dvh w-full overflow-x-hidden overflow-y-auto">
      <BackgroundElements />

      <div className="relative z-10 mx-auto flex min-h-full w-full flex-col px-4 pb-24 pt-4 sm:px-6 lg:px-8">
        {/* Hero section */}
        <div className="flex w-full">
          <BackBtn />
        </div>
        <div className="mt-4 flex flex-col items-center text-center md:mt-6">
          <Avatar className="h-24 w-24 border-4 border-slate-900 shadow-xl ring-2 ring-primary/40">
            <AvatarImage src={user?.photoURL ?? undefined} alt={displayName} />
            <AvatarFallback className="bg-primary/20 text-primary text-2xl font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {displayName}
          </h1>
          <p className="text-sm text-slate-400">{user?.email ?? "Guest"}</p>
          {balance !== null && (
            <div className="mt-3 flex items-center gap-2 rounded-full bg-slate-900/60 px-4 py-2 shadow-lg shadow-amber-500/10 backdrop-blur-sm ring-1 ring-white/10">
              <Coins className="h-4 w-4 text-amber-500" />
              <span className="font-semibold text-slate-200">{balance.toLocaleString()}</span>
              <span className="text-xs text-slate-400">coins</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="mt-10 flex-1">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : (
            <>
              {/* Recent battles — last 10 results */}
              <div className="mt-10">
                <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                  <div className="rounded-lg bg-amber-500/20 p-1.5">
                    <Trophy className="h-5 w-5 text-amber-500" />
                  </div>
                  Recent battles
                </h2>

                {resultsLoading ? (
                  <LoadingResults />
                ) : recentResults.length > 0 ? (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {recentResults.map((r) => {
                      const cfg = RESULT_GAME_CONFIG[r.gameType] ?? {
                        label: apiSlugToDisplayName(r.gameType),
                        icon: Swords,
                        gradient: "from-slate-500/20 to-slate-600/10 border-slate-500/30",
                        slug: apiSlugToUrlSlug(r.gameType),
                      };
                      const GameIcon = cfg.icon;
                      const won = r.winnerList?.some((w) => w.player === user?.uid) ?? false;
                      const visibilityIcon =
                        r.gameVisibility === "private"
                          ? Lock
                          : r.gameVisibility === "bot"
                            ? Bot
                            : Globe;
                      const VisibilityIcon = visibilityIcon;
                      return (
                        <li key={r.gameId} className="list-none">
                          <button
                            type="button"
                            onClick={() => navigate(`/result/${cfg.slug}/${r.gameId}`)}
                            className={cn(
                              "group relative w-full overflow-hidden rounded-xl border border-white/5 bg-slate-900/40 p-3 text-left transition-all hover:border-white/10 hover:bg-slate-900/60 hover:shadow-lg active:scale-[0.99]",
                            )}
                          >
                            <div className={cn("absolute inset-0 bg-gradient-to-r opacity-50 transition-opacity group-hover:opacity-70", cfg.gradient)} />
                            <div className="relative flex flex-wrap items-center gap-2 sm:gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/20 ring-1 ring-white/5">
                                <GameIcon className="h-5 w-5 text-slate-200" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-slate-200">{cfg.label}</p>
                                <p className="text-xs text-slate-400">
                                  {formatResultDate(r.endedAt)}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5">
                                {won ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 text-xs font-semibold text-amber-400 ring-1 ring-amber-500/20">
                                    <Crown className="h-3.5 w-3.5" /> Won
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center rounded-full bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-400 ring-1 ring-white/10">
                                    Played
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2 py-1 text-[10px] uppercase tracking-wide text-slate-500 ring-1 ring-white/5">
                                  <VisibilityIcon className="h-3 w-3" />
                                  {r.gameVisibility}
                                </span>
                              </div>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <Card className="overflow-hidden border-dashed border-amber-500/20 bg-amber-500/5">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <div className="rounded-full bg-amber-500/10 p-4">
                        <Swords className="h-8 w-8 text-amber-500/60" />
                      </div>
                      <p className="mt-4 font-medium text-slate-200">No completed games yet</p>
                      <p className="mt-1 text-center text-sm text-slate-400">
                        Finish a game to see your results here.
                      </p>
                      <Button
                        variant="outline"
                        className="mt-4 border-amber-500/30 bg-transparent text-amber-400 hover:bg-amber-500/10 hover:text-amber-300"
                        onClick={() => navigate("/")}
                      >
                        Play a game
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Logout */}
              <div className="mt-10">
                <Button
                  variant="destructive"
                  onClick={() => {
                    signOut(auth);
                    useUserStore.getState().setIsAnon(true);
                    useUserStore.getState().setUser({
                      name: "",
                      id: "",
                      userColor: "#ff0000",
                      isAnon: true,
                    });
                    navigate("/login");
                  }}
                  className="w-fit gap-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
