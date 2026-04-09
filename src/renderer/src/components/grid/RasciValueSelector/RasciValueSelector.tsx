import React from 'react'
import type { RasciValue } from '../../../types'
import { Badge } from '../../common/Badge/Badge'
import { RASCI_VALUES, RASCI_LABELS, RASCI_DESCRIPTIONS } from '../../../utils/rasciConfig'
import styles from './RasciValueSelector.module.scss'

interface RasciValueSelectorProps {
  currentValue: RasciValue | null
  onSelect: (value: RasciValue | null) => void
  /** Whether another role already has A in this activity row */
  hasOtherAccountable: boolean
}

export const RasciValueSelector: React.FC<RasciValueSelectorProps> = ({
  currentValue,
  onSelect,
  hasOtherAccountable
}) => {
  return (
    <div className={styles.popup} role="dialog" aria-label="Select RASCI value">
      {RASCI_VALUES.map((value) => {
        const isSelected = currentValue === value
        const willReplaceA = value === 'A' && hasOtherAccountable && !isSelected

        return (
          <button
            key={value}
            className={[
              styles.option,
              isSelected ? styles.selected : '',
              willReplaceA ? styles.warning : ''
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => onSelect(isSelected ? null : value)}
            title={
              willReplaceA
                ? `Will replace the existing Accountable`
                : `${RASCI_LABELS[value]}: ${RASCI_DESCRIPTIONS[value]}`
            }
          >
            <Badge value={value} size="sm" />
            <div className={styles.optionText}>
              <span className={styles.optionLabel}>{RASCI_LABELS[value]}</span>
              {willReplaceA && (
                <span className={styles.replaceNote}>replaces existing A</span>
              )}
            </div>
            {isSelected && (
              <span className={styles.checkmark}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M2 6L4.5 8.5L10 3"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            )}
          </button>
        )
      })}

      {currentValue !== null && (
        <>
          <div className={styles.divider} />
          <button className={[styles.option, styles.clearOption].join(' ')} onClick={() => onSelect(null)}>
            <span className={styles.clearIcon}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path
                  d="M9 3L3 9M3 3l6 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className={styles.optionLabel}>Clear</span>
          </button>
        </>
      )}
    </div>
  )
}
