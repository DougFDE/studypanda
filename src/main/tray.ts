import { Tray, Menu, nativeImage, app, BrowserWindow } from 'electron'

function buildPandaIcon(): Electron.NativeImage {
  const size = 16
  const buf = Buffer.alloc(size * size * 4)

  const set = (x: number, y: number, r: number, g: number, b: number) => {
    if (x < 0 || x >= size || y < 0 || y >= size) return
    const i = (y * size + x) * 4
    buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = 255
  }

  // Fill white
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      set(x, y, 255, 255, 255)

  // Ears (black top corners)
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      set(x, y, 0, 0, 0)
      set(size - 1 - x, y, 0, 0, 0)
    }

  // Eye patches
  for (let y = 5; y < 9; y++) {
    for (let x = 2; x < 6; x++) set(x, y, 0, 0, 0)
    for (let x = 10; x < 14; x++) set(x, y, 0, 0, 0)
  }

  // Nose
  set(7, 10, 0, 0, 0); set(8, 10, 0, 0, 0)
  set(7, 11, 0, 0, 0); set(8, 11, 0, 0, 0)

  return nativeImage.createFromBuffer(buf, { width: size, height: size })
}

export function createTray(win: BrowserWindow): Tray {
  const tray = new Tray(buildPandaIcon())
  tray.setToolTip('StudyPanda')

  const menu = Menu.buildFromTemplate([
    {
      label: 'Show / Hide',
      click: () => (win.isVisible() ? win.hide() : win.show()),
    },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ])

  tray.setContextMenu(menu)
  return tray
}
