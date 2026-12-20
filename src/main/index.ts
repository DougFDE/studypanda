import { app, ipcMain } from 'electron'
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import { initDb, seedCards, persistDb } from './db'
import { createWidgetWindow } from './windows'
import { createTray } from './tray'
import { Scheduler } from './scheduler'

app.whenReady().then(async () => {
  electronApp.setAppUserModelId('com.studypanda')
  app.on('browser-window-created', (_, win) => optimizer.watchWindowShortcuts(win))

  await initDb()
  seedCards()

  const widgetWin = createWidgetWindow()
  createTray(widgetWin)
  const scheduler = new Scheduler(widgetWin)

  if (scheduler.isOnboardingComplete()) scheduler.start()

  // Window position — used for custom drag implementation
  ipcMain.handle('get-window-position', () => widgetWin.getPosition())
  ipcMain.on('set-window-position', (_, x: number, y: number) => {
    widgetWin.setPosition(Math.round(x), Math.round(y))
  })

  ipcMain.handle('get-onboarding-complete', () => scheduler.isOnboardingComplete())

  ipcMain.handle('complete-onboarding', (_, data) => {
    scheduler.completeOnboarding(data)
    scheduler.stop()
    scheduler.start()
  })

  ipcMain.handle('get-settings', () => scheduler.getSettings())

  ipcMain.handle('save-settings', (_, settings: Record<string, string>) => {
    scheduler.saveSettings(settings)
    scheduler.stop()
    scheduler.start()
  })

  ipcMain.handle('submit-review', (_, cardId: number, rating: number) => {
    scheduler.submitReview(cardId, rating)
  })

  ipcMain.handle('speak-chinese', async (_, text: string) => {
    const tts = new MsEdgeTTS()
    try {
      await tts.setMetadata('zh-CN-XiaoxiaoNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)
      const { audioStream } = await tts.toStream(text)
      const chunks: Buffer[] = []
      await new Promise<void>((resolve, reject) => {
        audioStream.on('data', (chunk: Buffer) => chunks.push(chunk))
        audioStream.on('end', () => resolve())
        audioStream.on('error', reject)
      })
      return Buffer.concat(chunks).toString('base64')
    } catch (err) {
      console.error('TTS failed:', err)
      return null
    } finally {
      try { (tts as unknown as { close?: () => void }).close?.() } catch { /* ignore */ }
    }
  })

  ipcMain.handle('debug-trigger', (_, type: string) => {
    const card = scheduler.nextCard(type)
    if (card) widgetWin.webContents.send('show-card', card)
    return !!card
  })

  app.on('activate', () => {
    if (!widgetWin.isVisible()) widgetWin.show()
  })

  app.on('before-quit', () => {
    persistDb()
    // Remove the close-prevention handler so the window actually closes on quit
    widgetWin.removeAllListeners('close')
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
