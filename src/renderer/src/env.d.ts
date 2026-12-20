/// <reference types="vite/client" />

export {}

// Duplicated here to avoid cross-tsconfig imports — keep in sync with src/preload/index.ts
interface RawCard {
  id: number
  type: 'chinese' | 'fact' | 'physical'
  content: string
}

interface OnboardingData {
  intervals?: {
    chinese?: number
    fact?: number
    physical?: number
  }
}

declare global {
  interface Window {
    electron: {
      isOnboardingComplete: () => Promise<boolean>
      completeOnboarding: (data: OnboardingData) => Promise<void>
      getSettings: () => Promise<Record<string, string>>
      saveSettings: (s: Record<string, string>) => Promise<void>
      submitReview: (cardId: number, rating: number) => Promise<void>
      speakChinese: (text: string) => Promise<string>
      debugTrigger: (type: string) => Promise<boolean>
      getWindowPosition: () => Promise<[number, number]>
      setWindowPosition: (x: number, y: number) => void
      onShowCard: (cb: (card: RawCard) => void) => () => void
    }
  }
}
