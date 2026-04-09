import React from 'react'
import styles from './StepIndicator.module.scss'

interface Step {
  id: 1 | 2 | 3
  label: string
  description: string
}

interface StepIndicatorProps {
  steps: Step[]
  currentStep: number
  onStepClick: (step: 1 | 2 | 3) => void
  canNavigateTo: (step: 1 | 2 | 3) => boolean
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  steps,
  currentStep,
  onStepClick,
  canNavigateTo
}) => {
  return (
    <nav className={styles.nav}>
      {steps.map((step, index) => {
        const isActive = currentStep === step.id
        const isCompleted = currentStep > step.id
        const isAccessible = canNavigateTo(step.id)

        return (
          <React.Fragment key={step.id}>
            <button
              className={[
                styles.step,
                isActive ? styles.active : '',
                isCompleted ? styles.completed : '',
                !isAccessible ? styles.locked : ''
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => isAccessible && onStepClick(step.id)}
              disabled={!isAccessible}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className={styles.stepNum}>
                {isCompleted ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M2 6L4.5 8.5L10 3"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  step.id
                )}
              </span>
              <span className={styles.stepText}>
                <span className={styles.stepLabel}>{step.label}</span>
                <span className={styles.stepDesc}>{step.description}</span>
              </span>
            </button>

            {index < steps.length - 1 && (
              <div
                className={[
                  styles.connector,
                  isCompleted ? styles.connectorDone : ''
                ]
                  .filter(Boolean)
                  .join(' ')}
              />
            )}
          </React.Fragment>
        )
      })}
    </nav>
  )
}
