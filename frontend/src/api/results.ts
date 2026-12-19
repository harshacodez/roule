import { getCurrentUser } from "@/firebase/firebase";
import { BACKEND_URL } from "@/constants";
import { apiGet } from "@/lib/api";

export interface WinnerEntry {
  player: string;
  isBot: boolean;
}

export interface PlayerResultInfo {
  uid: string;
  name: string;
  image: string;
  color: string;
  isBot: boolean;
}

export interface GameResultItem {
  gameId: string;
  gameType: string;
  host: string;
  gameVisibility: "private" | "public" | "bot";
  winnerList: WinnerEntry[];
  players?: PlayerResultInfo[];
  endedAt: string | { seconds?: number; nanoseconds?: number };
  gameSettings?: Record<string, unknown>;
}

export interface GetMyResultsResponse {
  results: GameResultItem[];
}

/** GET /user/results - last 10 game results for the current user */
export async function getMyResults(): Promise<GetMyResultsResponse> {
  const user = await getCurrentUser();
  if (!user) {
    return { results: [] };
  }
  const token = await user.getIdToken();
  return apiGet<GetMyResultsResponse>(`${BACKEND_URL}/user/results`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}
