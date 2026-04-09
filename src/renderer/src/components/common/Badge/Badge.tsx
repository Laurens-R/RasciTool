import React from 'react'
import type { RasciValue } from '../../../types'
import { RASCI_LABELS } from '../../../utils/rasciConfig'
import styles from './Badge.module.scss'

interface BadgeProps {
  value: RasciValue
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  onClick?: () => void
  className?: string
}

export const Badge: React.FC<BadgeProps> = ({
  value,
  size = 'md',
  showLabel = false,
  onClick,
  className = ''
}) => {
  const cls = [
    styles.badge,
    styles[`v${value}`],
    styles[size],
    onClick ? styles.clickable : '',
    className
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span
      className={cls}
      title={RASCI_LABELS[value]}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <span className={styles.letter}>{value}</span>
      {showLabel && <span className={styles.label}>{RASCI_LABELS[value]}</span>}
    </span>
  )
}
