import React, { useState } from 'react'
import { FormField, TextInput, TextArea } from '../../common/FormField/FormField'
import { Button } from '../../common/Button/Button'
import type { Role } from '../../../types'
import styles from './RoleForm.module.scss'

const COLOR_PRESETS = [
  '#7c6ff7', '#f72585', '#4cc9f0', '#4361ee',
  '#7209b7', '#f77f00', '#2ec4b6', '#e63946',
  '#06d6a0', '#ffd166', '#ff6b6b', '#a8dadc'
]

interface RoleFormProps {
  initialValues?: Partial<Role>
  onSubmit: (values: Omit<Role, 'id'>) => void
  onCancel: () => void
  submitLabel?: string
}

interface FormErrors {
  name?: string
}

export const RoleForm: React.FC<RoleFormProps> = ({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Save Role'
}) => {
  const [name, setName] = useState(initialValues?.name ?? '')
  const [description, setDescription] = useState(initialValues?.description ?? '')
  const [color, setColor] = useState(initialValues?.color ?? COLOR_PRESETS[0])
  const [errors, setErrors] = useState<FormErrors>({})

  const validate = (): boolean => {
    const newErrors: FormErrors = {}
    if (!name.trim()) newErrors.name = 'Role name is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault()
    if (!validate()) return
    onSubmit({ name: name.trim(), description: description.trim(), color })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <FormField label="Role Name" required error={errors.name}>
        <TextInput
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Project Manager"
          autoFocus
          error={!!errors.name}
        />
      </FormField>

      <FormField label="Description" hint="What does this role do in the context of these activities?">
        <TextArea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Briefly describe the role's responsibilities…"
        />
      </FormField>

      <div className={styles.colorSection}>
        <span className={styles.colorLabel}>Color</span>
        <div className={styles.colorGrid}>
          {COLOR_PRESETS.map((c) => (
            <button
              key={c}
              type="button"
              className={[styles.colorSwatch, color === c ? styles.selectedColor : '']
                .filter(Boolean)
                .join(' ')}
              style={{ background: c }}
              onClick={() => setColor(c)}
              aria-label={`Select color ${c}`}
            >
              {color === c && (
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path
                    d="M1.5 5L4 7.5L8.5 2.5"
                    stroke="#fff"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          ))}
        </div>
      </div>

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
