import { contextBridge, ipcRenderer } from 'electron'

const api = {
  // Window drag — get current position and move the window
  getWindowPosition: (): Promise<[number, number]> => ipcRenderer.invoke('get-window-position'),
  setWindowPosition: (x: number, y: number) => ipcRenderer.send('set-window-position', x, y),

  // Onboarding
  isOnboardingComplete: (): Promise<boolean> =>
    ipcRenderer.invoke('get-onboarding-complete'),
  completeOnboarding: (data: OnboardingData): Promise<void> =>
    ipcRenderer.invoke('complete-onboarding', data),

  // Settings
  getSettings: (): Promise<Record<string, string>> => ipcRenderer.invoke('get-settings'),
  saveSettings: (s: Record<string, string>): Promise<void> =>
    ipcRenderer.invoke('save-settings', s),

  // SM-2 review submission
  submitReview: (cardId: number, rating: number): Promise<void> =>
    ipcRenderer.invoke('submit-review', cardId, rating),

  // Chinese TTS via Edge neural voice
  speakChinese: (text: string): Promise<string> =>
    ipcRenderer.invoke('speak-chinese', text),

  // Dev helper
  debugTrigger: (type: string): Promise<boolean> =>
    ipcRenderer.invoke('debug-trigger', type),

  // Main → renderer push events
  onShowCard: (cb: (card: RawCard) => void) => {
    const handler = (_: unknown, card: RawCard) => cb(card)
    ipcRenderer.on('show-card', handler)
    return () => ipcRenderer.removeListener('show-card', handler)
  },
}

contextBridge.exposeInMainWorld('electron', api)

// Types used by both preload and renderer
export interface RawCard {
  id: number
  type: 'chinese' | 'fact' | 'physical'
  content: string
}

export interface OnboardingData {
  intervals?: {
    chinese?: number
    fact?: number
    physical?: number
  }
}
