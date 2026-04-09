import React, { useEffect, useState } from 'react'
import { FileToolbar } from '../FileToolbar/FileToolbar'
import styles from './TitleBar.module.scss'

export const TitleBar: React.FC = () => {
  const [isMaximized, setIsMaximized] = useState(false)

  useEffect(() => {
    if (!window.electron) return

    // Sync initial state
    window.electron.windowIsMaximized().then(setIsMaximized)

    // Listen for changes
    const unsubscribe = window.electron.onMaximizeChange(setIsMaximized)
    return unsubscribe
  }, [])

  const handleMinimize = (): void => window.electron?.windowMinimize()
  const handleMaximize = (): void => window.electron?.windowMaximize()
  const handleClose = (): void => window.electron?.windowClose()

  return (
    <div className={styles.titleBar}>
      {/* App name — always draggable */}
      <div className={styles.appNameRegion}>
        <span className={styles.appName}>RA(S)CI</span>
      </div>

      {/* File toolbar — sits between app name and window controls */}
      <div className={styles.fileToolbarRegion}>
        <FileToolbar />
      </div>

      {/* Spacer fills remaining drag area */}
      <div className={styles.dragRegion} />

      <div className={styles.controls}>
        {/* Minimize */}
        <button
          className={styles.btn}
          onClick={handleMinimize}
          aria-label="Minimize"
          title="Minimize"
        >
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
            <rect x="1" y="5" width="9" height="1.5" rx="0.75" fill="currentColor" />
          </svg>
        </button>

        {/* Maximize / Restore */}
        <button
          className={styles.btn}
          onClick={handleMaximize}
          aria-label={isMaximized ? 'Restore' : 'Maximize'}
          title={isMaximized ? 'Restore' : 'Maximize'}
        >
          {isMaximized ? (
            /* Restore icon — two overlapping squares */
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
              <rect x="3" y="1" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M1 4v5a1 1 0 001 1h5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            /* Maximize icon — single square */
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
              <rect x="1" y="1" width="9" height="9" rx="1" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          )}
        </button>

        {/* Close */}
        <button
          className={`${styles.btn} ${styles.closeBtn}`}
          onClick={handleClose}
          aria-label="Close"
          title="Close"
        >
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
            <path
              d="M1.5 1.5l8 8M9.5 1.5l-8 8"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  )
}
