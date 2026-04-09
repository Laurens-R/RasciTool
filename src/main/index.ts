import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { writeFile, readFile, readdir, mkdir, unlink } from 'fs/promises'
import { existsSync } from 'fs'

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    show: false,
    frame: false,
    titleBarStyle: 'hidden',
    autoHideMenuBar: true,
    backgroundColor: '#f0f2f7',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.on('maximize', () => {
    mainWindow.webContents.send('window-maximized')
  })

  mainWindow.on('unmaximize', () => {
    mainWindow.webContents.send('window-unmaximized')
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

ipcMain.handle(
  'export-file',
  async (
    _,
    params: {
      content: string
      defaultPath: string
      filters: { name: string; extensions: string[] }[]
    }
  ) => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      defaultPath: params.defaultPath,
      filters: params.filters
    })

    if (!canceled && filePath) {
      await writeFile(filePath, params.content, 'utf-8')
      return { success: true, filePath }
    }

    return { success: false }
  }
)

ipcMain.on('window-minimize', () => {
  BrowserWindow.getFocusedWindow()?.minimize()
})

ipcMain.on('window-maximize', () => {
  const win = BrowserWindow.getFocusedWindow()
  if (!win) return
  win.isMaximized() ? win.unmaximize() : win.maximize()
})

ipcMain.on('window-close', () => {
  BrowserWindow.getFocusedWindow()?.close()
})

ipcMain.handle('window-is-maximized', () => {
  return BrowserWindow.getFocusedWindow()?.isMaximized() ?? false
})

/* ── Save RASCI model ─────────────────────────────────────────── */
ipcMain.handle('save-model', async (_, params: { content: string; currentPath?: string }) => {
  const defaultPath = params.currentPath ?? 'untitled.rasci'
  const { canceled, filePath } = await dialog.showSaveDialog({
    defaultPath,
    filters: [{ name: 'RASCI Model', extensions: ['rasci'] }]
  })
  if (!canceled && filePath) {
    await writeFile(filePath, params.content, 'utf-8')
    return { success: true, filePath }
  }
  return { success: false }
})

/* ── Open RASCI model ─────────────────────────────────────────── */
ipcMain.handle('open-model', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    filters: [{ name: 'RASCI Model', extensions: ['rasci'] }],
    properties: ['openFile']
  })
  if (!canceled && filePaths[0]) {
    const content = await readFile(filePaths[0], 'utf-8')
    return { success: true, content, filePath: filePaths[0] }
  }
  return { success: false }
})

/* ── Templates ────────────────────────────────────────────────── */
function getTemplatesDir(): string {
  return join(app.getPath('userData'), 'templates')
}

async function ensureTemplatesDir(): Promise<void> {
  const dir = getTemplatesDir()
  if (!existsSync(dir)) await mkdir(dir, { recursive: true })
}

ipcMain.handle('save-template', async (_, params: { name: string; content: string }) => {
  await ensureTemplatesDir()
  const safeName = params.name.replace(/[^a-z0-9_\-\s]/gi, '_').trim()
  const filePath = join(getTemplatesDir(), `${safeName}.rasci`)
  await writeFile(filePath, params.content, 'utf-8')
  return { success: true, filePath }
})

ipcMain.handle('list-templates', async () => {
  await ensureTemplatesDir()
  const dir = getTemplatesDir()
  const files = await readdir(dir)
  const templates = await Promise.all(
    files
      .filter((f) => f.endsWith('.rasci'))
      .map(async (f) => {
        const content = await readFile(join(dir, f), 'utf-8')
        return { name: f.replace(/\.rasci$/, ''), filePath: join(dir, f), content }
      })
  )
  return templates
})

ipcMain.handle('delete-template', async (_, filePath: string) => {
  await unlink(filePath)
  return { success: true }
})

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
