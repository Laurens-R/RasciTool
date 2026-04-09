import React, { useId } from 'react'
import styles from './FormField.module.scss'

interface FormFieldProps {
  label: string
  error?: string
  hint?: string
  required?: boolean
  children: React.ReactNode
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  hint,
  required = false,
  children
}) => {
  const id = useId()

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </label>
      {React.isValidElement(children)
        ? React.cloneElement(children as React.ReactElement<{ id?: string }>, { id })
        : children}
      {hint && !error && <p className={styles.hint}>{hint}</p>}
      {error && <p className={styles.error}>{error}</p>}
    </div>
  )
}

interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean
}

export const TextInput: React.FC<TextInputProps> = ({ error, className = '', ...rest }) => (
  <input
    className={[styles.input, error ? styles.inputError : '', className].filter(Boolean).join(' ')}
    {...rest}
  />
)

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean
}

export const TextArea: React.FC<TextAreaProps> = ({ error, className = '', ...rest }) => (
  <textarea
    className={[styles.textarea, error ? styles.inputError : '', className]
      .filter(Boolean)
      .join(' ')}
    rows={3}
    {...rest}
  />
)
