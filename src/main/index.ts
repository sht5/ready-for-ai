import { join } from 'node:path'

import { electronApp, is } from '@electron-toolkit/utils'
import { app, BrowserWindow, ipcMain, shell } from 'electron'

import { createHandlers, registerIpcHandlers } from './ipc'
import { createNotesStore } from './notes-store'

function createWindow(): void {
  const window = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      // Security baseline: https://www.electronjs.org/docs/latest/tutorial/security
      // Do NOT relax these without an ADR in docs/adr/.
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
    },
  })

  window.on('ready-to-show', () => window.show())

  // Open external links in the OS browser, never inside the app.
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url)
    return { action: 'deny' }
  })

  const devServerUrl = process.env.ELECTRON_RENDERER_URL
  if (is.dev && devServerUrl) {
    void window.loadURL(devServerUrl)
  } else {
    void window.loadFile(join(import.meta.dirname, '../renderer/index.html'))
  }
}

void app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.example.ready-for-ai')

  // E2E tests set this so each run gets an isolated data file.
  const dataFile = process.env['APP_DATA_FILE'] ?? join(app.getPath('userData'), 'notes.json')
  const handlers = createHandlers({
    store: createNotesStore(dataFile),
    appInfo: { name: app.getName(), version: app.getVersion(), platform: process.platform },
  })
  registerIpcHandlers(ipcMain, handlers)

  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
