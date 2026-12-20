import { BrowserWindow, screen } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'

// The widget is a large transparent window. The panda lives in one corner;
// the rest is transparent and mouse-passthrough. This avoids janky resize
// animations — the window size never changes, only the visible content does.
const WINDOW_WIDTH = 380
const WINDOW_HEIGHT = 760

export function createWidgetWindow(): BrowserWindow {
  const { workArea } = screen.getPrimaryDisplay()

  const win = new BrowserWindow({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    x: workArea.x + workArea.width - WINDOW_WIDTH - 20,
    y: workArea.y + workArea.height - WINDOW_HEIGHT - 20,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
    },
  })

  // Never let the window be destroyed — hide it instead.
  // The only way out is Quit from the tray menu.
  win.on('close', (e) => {
    e.preventDefault()
    win.hide()
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return win
}
