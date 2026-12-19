import { getCurrentUser } from "@/firebase/firebase";
import { BACKEND_URL } from "@/constants";
import { apiGet, apiPost } from "@/lib/api";

export interface ResultRewardPreview {
  eligible: boolean;
  alreadyClaimed: boolean;
  canClaimChest: boolean;
  dailyLimitReached?: boolean;
  /** Populated when alreadyClaimed — coins granted for this match */
  claimedCoins?: number;
}

export interface ResultRewardClaimResponse {
  message: string;
  rewards: {
    winnerBonus: number;
    jackpot: boolean;
    totalCoins: number;
  };
  newBalance: number;
}

export async function getResultRewardPreview(gameId: string): Promise<ResultRewardPreview> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("You must be signed in");
  }
  const token = await user.getIdToken();
  return apiGet<ResultRewardPreview>(`${BACKEND_URL}/game/results/${gameId}/rewards`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function claimResultRewards(gameId: string): Promise<ResultRewardClaimResponse> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("You must be signed in");
  }
  const token = await user.getIdToken();
  return apiPost<ResultRewardClaimResponse>(
    `${BACKEND_URL}/game/results/${gameId}/rewards/claim`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
}
