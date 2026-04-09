import React, { useState } from 'react'
import { useRasciStore } from '../../../store/useRasciStore'
import { exportToHtml } from '../../../utils/exportHtml'
import { exportToCsv } from '../../../utils/exportCsv'
import { Button } from '../../common/Button/Button'
import styles from './ExportPanel.module.scss'

type ExportStatus = 'idle' | 'success' | 'error'

const HtmlIcon = (): React.ReactElement => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path
      d="M3 2l1 10 4 1.5L12 12l1-10H3zM6 6h4M6.5 9l1 1 2.5-3"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const CsvIcon = (): React.ReactElement => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
    <path d="M2 6h12M2 10h12M7 2v12" stroke="currentColor" strokeWidth="1.3" />
  </svg>
)

export const ExportPanel: React.FC = () => {
  const { roles, activities, matrix } = useRasciStore()
  const [htmlStatus, setHtmlStatus] = useState<ExportStatus>('idle')
  const [csvStatus, setCsvStatus] = useState<ExportStatus>('idle')

  const handleExport = async (format: 'html' | 'csv'): Promise<void> => {
    const setStatus = format === 'html' ? setHtmlStatus : setCsvStatus

    try {
      setStatus('idle')

      const content =
        format === 'html'
          ? exportToHtml(roles, activities, matrix)
          : exportToCsv(roles, activities, matrix)

      const defaultPath = format === 'html' ? 'rasci-matrix.html' : 'rasci-matrix.csv'
      const filters =
        format === 'html'
          ? [{ name: 'HTML File', extensions: ['html'] }]
          : [{ name: 'CSV File', extensions: ['csv'] }]

      if (window.electron) {
        const result = await window.electron.exportFile({ content, defaultPath, filters })
        setStatus(result.success ? 'success' : 'idle')
      } else {
        // Fallback for non-Electron environment (browser)
        const blob = new Blob([content], {
          type: format === 'html' ? 'text/html' : 'text/csv'
        })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = defaultPath
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        setStatus('success')
      }
    } catch {
      setStatus('error')
    }

    setTimeout(() => setStatus('idle'), 3000)
  }

  const canExport = roles.length > 0 && activities.length > 0

  return (
    <div className={styles.panel}>
      <span className={styles.label}>Export</span>
      <div className={styles.buttons}>
        <Button
          variant="secondary"
          size="sm"
          icon={<HtmlIcon />}
          onClick={() => handleExport('html')}
          disabled={!canExport}
          title={!canExport ? 'Add roles and activities first' : 'Export as HTML table'}
        >
          {htmlStatus === 'success' ? 'Saved!' : htmlStatus === 'error' ? 'Failed' : 'HTML'}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          icon={<CsvIcon />}
          onClick={() => handleExport('csv')}
          disabled={!canExport}
          title={!canExport ? 'Add roles and activities first' : 'Export as CSV spreadsheet'}
        >
          {csvStatus === 'success' ? 'Saved!' : csvStatus === 'error' ? 'Failed' : 'CSV'}
        </Button>
      </div>
    </div>
  )
}
