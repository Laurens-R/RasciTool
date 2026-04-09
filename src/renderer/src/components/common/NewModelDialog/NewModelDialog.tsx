import React, { useEffect, useState } from 'react'
import { Modal } from '../Modal/Modal'
import { Button } from '../Button/Button'
import { TemplateCard, type TemplateEntry } from '../TemplateCard/TemplateCard'
import styles from './NewModelDialog.module.scss'

interface NewModelDialogProps {
  isOpen: boolean
  onClose: () => void
  onSelectBlank: () => void
  onSelectTemplate: (template: TemplateEntry) => void
}

export const NewModelDialog: React.FC<NewModelDialogProps> = ({
  isOpen,
  onClose,
  onSelectBlank,
  onSelectTemplate
}) => {
  const [templates, setTemplates] = useState<TemplateEntry[]>([])
  const [loading, setLoading] = useState(false)

  const loadTemplates = async (): Promise<void> => {
    if (!window.electron) return
    setLoading(true)
    try {
      const list = await window.electron.listTemplates()
      setTemplates(list)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen) loadTemplates()
  }, [isOpen])

  const handleDelete = async (template: TemplateEntry): Promise<void> => {
    if (!window.electron) return
    await window.electron.deleteTemplate(template.filePath)
    setTemplates((prev) => prev.filter((t) => t.filePath !== template.filePath))
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New RASCI Model" size="md">
      <div className={styles.content}>
        {/* Blank option */}
        <button className={styles.blankCard} onClick={onSelectBlank}>
          <span className={styles.blankIcon}>
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
              <rect x="2" y="2" width="22" height="22" rx="5" stroke="var(--color-primary)" strokeWidth="1.6" strokeDasharray="3 2" />
              <path d="M13 8v10M8 13h10" stroke="var(--color-primary)" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          <span className={styles.blankInfo}>
            <span className={styles.blankTitle}>Blank model</span>
            <span className={styles.blankDesc}>Start from scratch</span>
          </span>
        </button>

        {/* Templates */}
        <div className={styles.section}>
          <span className={styles.sectionLabel}>
            From template
            {templates.length > 0 && (
              <span className={styles.count}>{templates.length}</span>
            )}
          </span>

          {loading && <p className={styles.empty}>Loading…</p>}

          {!loading && templates.length === 0 && (
            <p className={styles.empty}>
              No templates yet. Save an existing model as a template to see it here.
            </p>
          )}

          {!loading && templates.length > 0 && (
            <div className={styles.templateList}>
              {templates.map((t) => (
                <TemplateCard
                  key={t.filePath}
                  template={t}
                  onSelect={onSelectTemplate}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
