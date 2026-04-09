import React from 'react'
import type { Role } from '../../../types'
import { Button } from '../../common/Button/Button'
import type { SortableRenderProps } from '../../common/SortableItem/SortableItem'
import styles from './RoleItem.module.scss'

interface RoleItemProps {
  role: Role
  sortableProps: SortableRenderProps
  onEdit: () => void
  onDelete: () => void
}

const DragHandleIcon = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
    <circle cx="4.5" cy="2.5" r="1.2" />
    <circle cx="4.5" cy="7" r="1.2" />
    <circle cx="4.5" cy="11.5" r="1.2" />
    <circle cx="9.5" cy="2.5" r="1.2" />
    <circle cx="9.5" cy="7" r="1.2" />
    <circle cx="9.5" cy="11.5" r="1.2" />
  </svg>
)

const EditIcon = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M9.5 2L12 4.5L5 11.5H2.5V9L9.5 2Z"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const TrashIcon = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M2 3.5h10M5.5 3.5V2.5h3v1M5 3.5l.5 8M9 3.5L8.5 11.5"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
)

export const RoleItem: React.FC<RoleItemProps> = ({ role, sortableProps, onEdit, onDelete }) => {
  const { setNodeRef, style, isDragging, handleProps } = sortableProps

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={[styles.item, isDragging ? styles.dragging : ''].filter(Boolean).join(' ')}
    >
      <button className={styles.dragHandle} {...handleProps} aria-label="Drag to reorder">
        <DragHandleIcon />
      </button>

      <span className={styles.colorDot} style={{ background: role.color }} />

      <div className={styles.content}>
        <span className={styles.name}>{role.name}</span>
        {role.description && (
          <span className={styles.description}>{role.description}</span>
        )}
      </div>

      <div className={styles.actions}>
        <Button
          variant="ghost"
          size="sm"
          icon={<EditIcon />}
          onClick={onEdit}
          aria-label="Edit role"
        />
        <Button
          variant="ghost"
          size="sm"
          icon={<TrashIcon />}
          onClick={onDelete}
          aria-label="Delete role"
          className={styles.deleteBtn}
        />
      </div>
    </div>
  )
}
