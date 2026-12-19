import { create } from 'zustand'

interface User {
  name: string
  id: string
  uid?: string
  userColor: string
  image?: string
  isAnon?: boolean
}

interface UserStore {
  user: User
  setUser: (user: User) => void
  setUserName: (name: string) => void
  setUserColor: (color: string) => void
  setIsAnon: (isAnon: boolean) => void
}

export const useUserStore = create<UserStore>((set) => ({
  user: {
    name: '',
    id: '',
    userColor: '#ff0000',
    isAnon: false,
  },
  setUser: (user) => set({ user }),
  setUserName: (name) => set((state) => ({ user: { ...state.user, name } })),
  setUserColor: (color) => set((state) => ({ user: { ...state.user, userColor: color } })),
  setIsAnon: (isAnon) => set((state) => ({ user: { ...state.user, isAnon } })),
}))
