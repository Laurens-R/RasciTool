import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electron', {
  exportFile: (params: {
    content: string
    defaultPath: string
    filters: { name: string; extensions: string[] }[]
  }) => ipcRenderer.invoke('export-file', params),

  // Model persistence
  saveModel: (params: { content: string; currentPath?: string }) =>
    ipcRenderer.invoke('save-model', params),
  openModel: () => ipcRenderer.invoke('open-model'),

  // Templates
  saveTemplate: (params: { name: string; content: string }) =>
    ipcRenderer.invoke('save-template', params),
  listTemplates: () => ipcRenderer.invoke('list-templates'),
  deleteTemplate: (filePath: string) => ipcRenderer.invoke('delete-template', filePath),

  // Window controls
  windowMinimize: () => ipcRenderer.send('window-minimize'),
  windowMaximize: () => ipcRenderer.send('window-maximize'),
  windowClose: () => ipcRenderer.send('window-close'),
  windowIsMaximized: () => ipcRenderer.invoke('window-is-maximized'),
  onMaximizeChange: (cb: (maximized: boolean) => void) => {
    const handleMaximize = (): void => cb(true)
    const handleUnmaximize = (): void => cb(false)
    ipcRenderer.on('window-maximized', handleMaximize)
    ipcRenderer.on('window-unmaximized', handleUnmaximize)
    return () => {
      ipcRenderer.off('window-maximized', handleMaximize)
      ipcRenderer.off('window-unmaximized', handleUnmaximize)
    }
  }
})
