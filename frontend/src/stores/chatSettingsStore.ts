import { create } from 'zustand'

const CHAT_MUTED_UIDS_KEY = 'chatMutedUids'
const CHAT_PROFANITY_FILTER_KEY = 'chatProfanityFilter'

function getStoredMutedUids(): string[] {
  try {
    const raw = localStorage.getItem(CHAT_MUTED_UIDS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) && parsed.every((x) => typeof x === 'string') ? parsed : []
  } catch {
    return []
  }
}

function setStoredMutedUids(uids: string[]) {
  try {
    localStorage.setItem(CHAT_MUTED_UIDS_KEY, JSON.stringify(uids))
  } catch {
    // ignore
  }
}

function getStoredProfanityFilter(): boolean {
  try {
    const raw = localStorage.getItem(CHAT_PROFANITY_FILTER_KEY)
    if (raw === null) return true
    return raw === 'true'
  } catch {
    return true
  }
}

function setStoredProfanityFilter(enabled: boolean) {
  try {
    localStorage.setItem(CHAT_PROFANITY_FILTER_KEY, String(enabled))
  } catch {
    // ignore
  }
}

interface ChatSettingsStore {
  mutedUids: string[]
  profanityEnabled: boolean
  toggleMute: (uid: string) => void
  toggleProfanity: () => void
}

export const useChatSettingsStore = create<ChatSettingsStore>((set) => ({
  mutedUids: getStoredMutedUids(),
  profanityEnabled: getStoredProfanityFilter(),
  toggleMute: (uid) =>
    set((state) => {
      const next = state.mutedUids.includes(uid)
        ? state.mutedUids.filter((id) => id !== uid)
        : [...state.mutedUids, uid]
      setStoredMutedUids(next)
      return { mutedUids: next }
    }),
  toggleProfanity: () =>
    set((state) => {
      const next = !state.profanityEnabled
      setStoredProfanityFilter(next)
      return { profanityEnabled: next }
    }),
}))
