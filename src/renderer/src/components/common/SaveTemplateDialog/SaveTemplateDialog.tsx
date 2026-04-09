import React, { useState } from 'react'
import { Modal } from '../Modal/Modal'
import { FormField, TextInput } from '../FormField/FormField'
import { Button } from '../Button/Button'
import styles from './SaveTemplateDialog.module.scss'

interface SaveTemplateDialogProps {
  isOpen: boolean
  onClose: () => void
  onSave: (name: string) => Promise<void>
  defaultName?: string
}

export const SaveTemplateDialog: React.FC<SaveTemplateDialogProps> = ({
  isOpen,
  onClose,
  onSave,
  defaultName = ''
}) => {
  const [name, setName] = useState(defaultName)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!name.trim()) { setError('Template name is required'); return }
    setSaving(true)
    try {
      await onSave(name.trim())
      onClose()
    } finally {
      setSaving(false)
    }
  }

  // Reset on open
  React.useEffect(() => {
    if (isOpen) { setName(defaultName); setError('') }
  }, [isOpen, defaultName])

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Save as Template" size="sm">
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <FormField label="Template Name" required error={error}>
          <TextInput
            value={name}
            onChange={(e) => { setName(e.target.value); setError('') }}
            placeholder="e.g. Software Development"
            autoFocus
            error={!!error}
          />
        </FormField>
        <div className={styles.actions}>
          <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save Template'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
