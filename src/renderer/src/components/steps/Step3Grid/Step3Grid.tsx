import React from 'react'
import { useRasciStore } from '../../../store/useRasciStore'
import { RasciGrid } from '../../grid/RasciGrid/RasciGrid'
import { ExportPanel } from '../../export/ExportPanel/ExportPanel'
import { Button } from '../../common/Button/Button'
import { PageHeader } from '../../common/PageHeader/PageHeader'
import styles from './Step3Grid.module.scss'

interface Step3GridProps {
  onBack: () => void
}

const ArrowLeftIcon = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M12 7H2M7 2L2 7l5 5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const Step3Grid: React.FC<Step3GridProps> = ({ onBack }) => {
  const { roles, activities } = useRasciStore()

  return (
    <div className={styles.page}>
      <PageHeader
        title="RASCI Grid"
        description="Click any cell to assign a responsibility. Drag rows or column headers to reorder."
        badge={`${roles.length} roles · ${activities.length} activities`}
        actions={
          <>
            <ExportPanel />
            <Button variant="ghost" icon={<ArrowLeftIcon />} onClick={onBack}>
              Activities
            </Button>
          </>
        }
      />

      <div className={styles.body}>
        <RasciGrid />
      </div>
    </div>
  )
}
