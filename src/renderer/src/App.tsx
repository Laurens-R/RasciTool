import React from 'react'
import { useRasciStore } from './store/useRasciStore'
import { StepIndicator } from './components/common/StepIndicator/StepIndicator'
import { Step1Roles } from './components/steps/Step1Roles/Step1Roles'
import { Step2Activities } from './components/steps/Step2Activities/Step2Activities'
import { Step3Grid } from './components/steps/Step3Grid/Step3Grid'
import { TitleBar } from './components/common/TitleBar/TitleBar'
import styles from './App.module.scss'

const STEPS = [
  { id: 1 as const, label: 'Define Roles', description: 'Add team roles' },
  { id: 2 as const, label: 'Define Activities', description: 'Add initiatives' },
  { id: 3 as const, label: 'RASCI Grid', description: 'Assign responsibilities' }
]

export default function App(): React.ReactElement {
  const { currentStep, setStep, roles, activities } = useRasciStore()

  const canNavigateTo = (step: 1 | 2 | 3): boolean => {
    if (step === 1) return true
    if (step === 2) return roles.length > 0
    if (step === 3) return roles.length > 0 && activities.length > 0
    return false
  }

  return (
    <div className={styles.app}>
      <TitleBar />
      <div className={styles.body}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <span className={styles.logoMark}>RA(S)CI</span>
          <span className={styles.logoSub}>Tool</span>
        </div>
        <StepIndicator
          steps={STEPS}
          currentStep={currentStep}
          onStepClick={setStep}
          canNavigateTo={canNavigateTo}
        />
      </aside>

      <main className={styles.main}>
        {currentStep === 1 && (
          <Step1Roles
            onNext={() => setStep(2)}
          />
        )}
        {currentStep === 2 && (
          <Step2Activities
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
          />
        )}
        {currentStep === 3 && (
          <Step3Grid
            onBack={() => setStep(2)}
          />
        )}
      </main>
      </div>
    </div>
  )
}
