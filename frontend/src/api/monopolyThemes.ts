import { BACKEND_URL } from "@/constants"
import { getCurrentUser } from "@/firebase/firebase"
import { apiGet } from "@/lib/api"

export interface MonopolyThemeSummary {
  themeId: string
  name: string
}

export async function fetchUserMonopolyThemes(): Promise<MonopolyThemeSummary[]> {
  const user = await getCurrentUser()
  if (!user) return []
  const token = await user.getIdToken()

  try {
    const data = await apiGet<{ themes: MonopolyThemeSummary[] }>(
      `${BACKEND_URL}/board/monopoly/themes`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
    return data.themes ?? []
  } catch {
    return []
  }
}

/** Response shape from GET /board/monopoly/themes/:themeId */
export interface MonopolyThemePayload {
  name: string
  directions: { direction: string; cards: MonopolyCardPayload[] }[]
}
export interface MonopolyCardPayload {
  name: string
  icon: string
  price: number
  subtype: string
}

/** Fetch full theme data by id (for custom themes). Used to load theme into monopolyThemes cache for gameplay. */
export async function fetchMonopolyThemeById(themeId: string): Promise<MonopolyThemePayload | null> {
  const user = await getCurrentUser()
  if (!user) return null
  const token = await user.getIdToken()
  try {
    return apiGet<MonopolyThemePayload>(
      `${BACKEND_URL}/board/monopoly/themes/${themeId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
  } catch {
    return null
  }
}

/** Check if the current user has paid for (purchased) this custom board. */
export async function getCustomBoardPaymentCheck(customBoardId: string): Promise<{ isPaid: boolean }> {
  const user = await getCurrentUser()
  if (!user) return { isPaid: false }
  const token = await user.getIdToken()
  try {
    return apiGet<{ isPaid: boolean }>(
      `${BACKEND_URL}/board/monopoly/payment-check/${encodeURIComponent(customBoardId)}`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
  } catch {
    return { isPaid: false }
  }
}

