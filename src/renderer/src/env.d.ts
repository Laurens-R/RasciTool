/// <reference types="vite/client" />

interface Window {
  electron: {
    exportFile: (params: {
      content: string
      defaultPath: string
      filters: { name: string; extensions: string[] }[]
    }) => Promise<{ success: boolean; filePath?: string }>

    // Model persistence
    saveModel: (params: { content: string; currentPath?: string }) => Promise<{
      success: boolean
      filePath?: string
    }>
    openModel: () => Promise<{
      success: boolean
      content?: string
      filePath?: string
    }>

    // Templates
    saveTemplate: (params: { name: string; content: string }) => Promise<{ success: boolean }>
    listTemplates: () => Promise<Array<{ name: string; filePath: string; content: string }>>
    deleteTemplate: (filePath: string) => Promise<{ success: boolean }>

    // Window controls
    windowMinimize: () => void
    windowMaximize: () => void
    windowClose: () => void
    windowIsMaximized: () => Promise<boolean>
    onMaximizeChange: (cb: (maximized: boolean) => void) => () => void
  }
}
