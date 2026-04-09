import React, { useState, useRef, useEffect } from 'react'
import type { RasciValue } from '../../../types'
import { Badge } from '../../common/Badge/Badge'
import { RasciValueSelector } from '../RasciValueSelector/RasciValueSelector'
import styles from './RasciCell.module.scss'

interface RasciCellProps {
  activityId: string
  roleId: string
  value: RasciValue | null
  hasOtherAccountable: boolean
  onChange: (value: RasciValue | null) => void
}

export const RasciCell: React.FC<RasciCellProps> = ({
  value,
  hasOtherAccountable,
  onChange
}) => {
  const [open, setOpen] = useState(false)
  const cellRef = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    if (!open) return
    const handlePointerDown = (e: PointerEvent): void => {
      if (cellRef.current && !cellRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open])

  const handleSelect = (newValue: RasciValue | null): void => {
    onChange(newValue)
    setOpen(false)
  }

  return (
    <div ref={cellRef} className={styles.cell}>
      <button
        className={[styles.trigger, value ? styles.hasValue : '', open ? styles.open : '']
          .filter(Boolean)
          .join(' ')}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={value ? `${value} — click to change` : 'Empty — click to assign'}
      >
        {value ? (
          <Badge value={value} size="sm" />
        ) : (
          <span className={styles.emptyDot} />
        )}
      </button>

      {open && (
        <RasciValueSelector
          currentValue={value}
          onSelect={handleSelect}
          hasOtherAccountable={hasOtherAccountable}
        />
      )}
    </div>
  )
}
