import { create } from 'zustand'

export type PandaState = 'idle' | 'studying' | 'celebrating' | 'annoyed'

export interface RawCard {
  id: number
  type: 'chinese' | 'fact' | 'physical'
  content: string
}

interface AppStore {
  isOnboarded: boolean
  currentCard: RawCard | null
  pandaState: PandaState
  setIsOnboarded: (v: boolean) => void
  setCurrentCard: (card: RawCard | null) => void
  setPandaState: (s: PandaState) => void
}

export const useAppStore = create<AppStore>((set) => ({
  isOnboarded: false,
  currentCard: null,
  pandaState: 'idle',
  setIsOnboarded: (v) => set({ isOnboarded: v }),
  setCurrentCard: (card) => set({ currentCard: card }),
  setPandaState: (s) => set({ pandaState: s }),
}))
