import React, { useState } from 'react'
import { FormField, TextInput, TextArea } from '../../common/FormField/FormField'
import { Button } from '../../common/Button/Button'
import type { Activity } from '../../../types'
import styles from './ActivityForm.module.scss'

interface ActivityFormProps {
  initialValues?: Partial<Activity>
  onSubmit: (values: Omit<Activity, 'id'>) => void
  onCancel: () => void
  submitLabel?: string
}

interface FormErrors {
  name?: string
}

export const ActivityForm: React.FC<ActivityFormProps> = ({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Save Activity'
}) => {
  const [name, setName] = useState(initialValues?.name ?? '')
  const [description, setDescription] = useState(initialValues?.description ?? '')
  const [errors, setErrors] = useState<FormErrors>({})

  const validate = (): boolean => {
    const newErrors: FormErrors = {}
    if (!name.trim()) newErrors.name = 'Activity name is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault()
    if (!validate()) return
    onSubmit({ name: name.trim(), description: description.trim() })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <FormField label="Activity Name" required error={errors.name}>
        <TextInput
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Quarterly Budget Review"
          autoFocus
          error={!!errors.name}
        />
      </FormField>

      <FormField
        label="Description"
        hint="Optionally describe the scope or goal of this activity."
      >
        <TextArea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Briefly describe what this activity entails…"
        />
      </FormField>

      <div className={styles.actions}>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
