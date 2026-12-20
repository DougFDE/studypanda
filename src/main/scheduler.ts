import { BrowserWindow } from 'electron'
import { queryOne, queryAll, exec } from './db'
import { calculateSM2 } from './db/sm2'
import type { Card } from './db'

const DEFAULTS: Record<string, number> = {
  chinese: 25 * 60 * 1000,
  fact: 60 * 60 * 1000,
  physical: 2 * 60 * 60 * 1000,
}

const TYPES = ['chinese', 'fact', 'physical'] as const

export class Scheduler {
  private win: BrowserWindow
  private timers = new Map<string, NodeJS.Timeout>()

  constructor(win: BrowserWindow) {
    this.win = win
  }

  start(): void {
    for (const type of TYPES) this.scheduleNext(type)
  }

  stop(): void {
    this.timers.forEach(clearTimeout)
    this.timers.clear()
  }

  private intervalFor(type: string): number {
    const row = queryOne<{ value: string }>(
      "SELECT value FROM settings WHERE key = ?",
      [`interval_${type}`]
    )
    return row ? parseInt(row.value) : DEFAULTS[type]
  }

  private getLastFired(type: string): number {
    const row = queryOne<{ value: string }>(
      "SELECT value FROM settings WHERE key = ?",
      [`last_fired_${type}`]
    )
    return row ? parseInt(row.value) : 0
  }

  private setLastFired(type: string, ts: number): void {
    exec("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", [
      `last_fired_${type}`,
      String(ts),
    ])
  }

  // Schedule the next fire, accounting for time already elapsed since last fire.
  // If the user closed the lid for 2 hours and the interval is 25 min, this fires
  // immediately instead of waiting another full 25 min.
  private scheduleNext(type: string): void {
    const ms = this.intervalFor(type)
    if (ms <= 0) return // type disabled

    const lastFired = this.getLastFired(type)
    const elapsed = Date.now() - lastFired
    const delay = lastFired === 0 ? ms : Math.max(0, ms - elapsed)

    const timer = setTimeout(() => this.trigger(type), delay)
    this.timers.set(type, timer)
  }

  private trigger(type: string): void {
    this.setLastFired(type, Date.now())
    const card = this.nextCard(type)
    if (card) this.win.webContents.send('show-card', card)
    this.scheduleNext(type)
  }

  nextCard(type: string): Card | null {
    const today = new Date().toISOString().split('T')[0]
    return queryOne<Card>(
      "SELECT id, type, content FROM cards WHERE type = ? AND due_date <= ? ORDER BY due_date ASC LIMIT 1",
      [type, today]
    )
  }

  submitReview(cardId: number, rating: number): void {
    const row = queryOne<{ ease_factor: number; interval: number; repetitions: number }>(
      "SELECT ease_factor, interval, repetitions FROM cards WHERE id = ?",
      [cardId]
    )
    if (!row) return

    const result = calculateSM2(row, rating)

    exec(
      "UPDATE cards SET ease_factor=?, interval=?, repetitions=?, due_date=? WHERE id=?",
      [result.ease_factor, result.interval, result.repetitions, result.due_date, cardId]
    )
    exec("INSERT INTO review_history (card_id, rating) VALUES (?, ?)", [cardId, rating])
  }

  isOnboardingComplete(): boolean {
    const row = queryOne<{ value: string }>(
      "SELECT value FROM settings WHERE key = 'onboarding_complete'"
    )
    return row?.value === 'true'
  }

  getSettings(): Record<string, string> {
    const rows = queryAll<{ key: string; value: string }>("SELECT key, value FROM settings")
    return Object.fromEntries(rows.map((r) => [r.key, r.value]))
  }

  saveSettings(settings: Record<string, string>): void {
    for (const [k, v] of Object.entries(settings)) {
      exec("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", [k, v])
    }
  }

  completeOnboarding(data: {
    intervals?: { chinese?: number; fact?: number; physical?: number }
  }): void {
    this.saveSettings({
      onboarding_complete: 'true',
      interval_chinese: String(data.intervals?.chinese ?? DEFAULTS.chinese),
      interval_fact: String(data.intervals?.fact ?? DEFAULTS.fact),
      interval_physical: String(data.intervals?.physical ?? DEFAULTS.physical),
    })
  }
}
