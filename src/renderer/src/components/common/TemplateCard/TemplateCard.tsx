import React from 'react'
import { deserializeModel } from '../../../utils/fileService'
import { Button } from '../Button/Button'
import styles from './TemplateCard.module.scss'

export interface TemplateEntry {
  name: string
  filePath: string
  content: string
}

interface TemplateCardProps {
  template: TemplateEntry
  onSelect: (template: TemplateEntry) => void
  onDelete: (template: TemplateEntry) => void
}

const TrashIcon = (): React.ReactElement => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
    <path
      d="M2 3.5h10M5.5 3.5V2.5h3v1M5 3.5l.5 8M9 3.5L8.5 11.5"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
)

export const TemplateCard: React.FC<TemplateCardProps> = ({ template, onSelect, onDelete }) => {
  const summary = React.useMemo(() => {
    try {
      const data = deserializeModel(template.content)
      return { roles: data.roles.length, activities: data.activities.length }
    } catch {
      return { roles: 0, activities: 0 }
    }
  }, [template.content])

  return (
    <div className={styles.card}>
      <button className={styles.body} onClick={() => onSelect(template)}>
        <span className={styles.icon}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <rect x="2" y="2" width="18" height="18" rx="4" fill="var(--color-primary-dim)" stroke="var(--color-primary)" strokeWidth="1.4" />
            <path d="M6 7h10M6 11h10M6 15h6" stroke="var(--color-primary)" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </span>
        <span className={styles.info}>
          <span className={styles.name}>{template.name}</span>
          <span className={styles.meta}>
            {summary.roles} role{summary.roles !== 1 ? 's' : ''} · {summary.activities} activit{summary.activities !== 1 ? 'ies' : 'y'}
          </span>
        </span>
      </button>
      <Button
        variant="ghost"
        size="sm"
        icon={<TrashIcon />}
        onClick={(e) => { e.stopPropagation(); onDelete(template) }}
        className={styles.deleteBtn}
        aria-label="Delete template"
        title="Delete template"
      />
    </div>
  )
}
