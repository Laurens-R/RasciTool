import React, { useState } from 'react'
import { useRasciStore } from '../../../store/useRasciStore'
import { serializeModel, deserializeModel, fileNameFromPath } from '../../../utils/fileService'
import { NewModelDialog } from '../NewModelDialog/NewModelDialog'
import { SaveTemplateDialog } from '../SaveTemplateDialog/SaveTemplateDialog'
import type { TemplateEntry } from '../TemplateCard/TemplateCard'
import styles from './FileToolbar.module.scss'

/* ── Inline SVG icons ─────────────────────────────────────────── */
const NewIcon = (): React.ReactElement => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
    <path d="M2 2h7l3 3v7a1 1 0 01-1 1H2a1 1 0 01-1-1V3a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M9 2v4h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7 8v3M5.5 9.5h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
)
const OpenIcon = (): React.ReactElement => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
    <path d="M1 4a1 1 0 011-1h3l1.5 2H12a1 1 0 011 1v5a1 1 0 01-1 1H2a1 1 0 01-1-1V4z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
)
const SaveIcon = (): React.ReactElement => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
    <path d="M11 13H3a1 1 0 01-1-1V2a1 1 0 011-1h6.5L13 4.5V12a1 1 0 01-1 1z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    <rect x="4" y="8" width="6" height="5" rx="0.5" stroke="currentColor" strokeWidth="1.3" />
    <rect x="4.5" y="1" width="4" height="3" rx="0.5" stroke="currentColor" strokeWidth="1.3" />
  </svg>
)
const TemplateIcon = (): React.ReactElement => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
    <rect x="1" y="1" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
    <path d="M1 5h12M5 5v8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
)

/* ── Component ────────────────────────────────────────────────── */
export const FileToolbar: React.FC = () => {
  const { roles, activities, matrix, currentFilePath, isDirty, loadModel, newModel, setCurrentFilePath } =
    useRasciStore()

  const [newDialogOpen, setNewDialogOpen] = useState(false)
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false)
  const [pendingNewAfterSave, setPendingNewAfterSave] = useState(false)

  /* ── Helpers ────────────────────────────────────────────────── */
  const getContent = (): string => serializeModel(roles, activities, matrix)

  const confirmDiscardIfDirty = (): boolean => {
    if (!isDirty || (roles.length === 0 && activities.length === 0)) return true
    return window.confirm('You have unsaved changes. Discard and continue?')
  }

  /* ── New ────────────────────────────────────────────────────── */
  const handleNew = (): void => {
    if (!confirmDiscardIfDirty()) return
    setNewDialogOpen(true)
  }

  const handleSelectBlank = (): void => {
    newModel()
    setNewDialogOpen(false)
  }

  const handleSelectTemplate = (template: TemplateEntry): void => {
    try {
      const data = deserializeModel(template.content)
      loadModel(data)
      setNewDialogOpen(false)
    } catch {
      alert('Failed to load template.')
    }
  }

  /* ── Open ───────────────────────────────────────────────────── */
  const handleOpen = async (): Promise<void> => {
    if (!window.electron) return
    if (!confirmDiscardIfDirty()) return
    const result = await window.electron.openModel()
    if (result.success && result.content && result.filePath) {
      try {
        const data = deserializeModel(result.content)
        loadModel(data, result.filePath)
      } catch {
        alert('Could not read this file — it may be corrupt or an unsupported version.')
      }
    }
  }

  /* ── Save ───────────────────────────────────────────────────── */
  const handleSave = async (): Promise<void> => {
    if (!window.electron) return
    const result = await window.electron.saveModel({
      content: getContent(),
      currentPath: currentFilePath ?? undefined
    })
    if (result.success && result.filePath) {
      setCurrentFilePath(result.filePath)
    }
  }

  /* ── Save as Template ───────────────────────────────────────── */
  const handleSaveTemplate = async (name: string): Promise<void> => {
    if (!window.electron) return
    await window.electron.saveTemplate({ name, content: getContent() })
  }

  const hasContent = roles.length > 0 || activities.length > 0

  /* ── Current file display name ──────────────────────────────── */
  const displayName = currentFilePath
    ? fileNameFromPath(currentFilePath)
    : 'Untitled'

  return (
    <>
      <div className={styles.toolbar}>
        {/* File actions */}
        <button className={styles.btn} onClick={handleNew} title="New model (Ctrl+N)">
          <NewIcon />
          <span>New</span>
        </button>
        <button className={styles.btn} onClick={handleOpen} title="Open model (Ctrl+O)">
          <OpenIcon />
          <span>Open</span>
        </button>
        <button
          className={[styles.btn, isDirty ? styles.dirty : ''].filter(Boolean).join(' ')}
          onClick={handleSave}
          disabled={!hasContent}
          title="Save model (Ctrl+S)"
        >
          <SaveIcon />
          <span>Save</span>
        </button>
        <button
          className={styles.btn}
          onClick={() => setTemplateDialogOpen(true)}
          disabled={!hasContent}
          title="Save as template"
        >
          <TemplateIcon />
          <span>Save as Template</span>
        </button>

        <div className={styles.divider} />

        {/* Current file indicator */}
        <span className={styles.fileName} title={currentFilePath ?? 'Unsaved model'}>
          {displayName}
          {isDirty && <span className={styles.dirtyDot} title="Unsaved changes" />}
        </span>
      </div>

      <NewModelDialog
        isOpen={newDialogOpen}
        onClose={() => { setNewDialogOpen(false); setPendingNewAfterSave(false) }}
        onSelectBlank={handleSelectBlank}
        onSelectTemplate={handleSelectTemplate}
      />

      <SaveTemplateDialog
        isOpen={templateDialogOpen}
        onClose={() => setTemplateDialogOpen(false)}
        onSave={handleSaveTemplate}
        defaultName={currentFilePath ? fileNameFromPath(currentFilePath) : ''}
      />
    </>
  )
}
