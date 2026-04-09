import React from 'react'
import styles from './Card.module.scss'

interface CardProps {
  children: React.ReactNode
  className?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'
  hoverable?: boolean
  onClick?: () => void
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'md',
  hoverable = false,
  onClick
}) => {
  const cls = [
    styles.card,
    styles[`p${padding}`],
    hoverable ? styles.hoverable : '',
    onClick ? styles.clickable : '',
    className
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={cls} onClick={onClick}>
      {children}
    </div>
  )
}
