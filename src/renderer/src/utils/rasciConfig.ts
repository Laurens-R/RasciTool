import type { RasciValue } from '../types'

export const RASCI_COLORS: Record<RasciValue, string> = {
  R: '#2563eb',
  A: '#dc2626',
  S: '#059669',
  C: '#d97706',
  I: '#7c3aed'
}

export const RASCI_LIGHT_COLORS: Record<RasciValue, string> = {
  R: '#2563eb14',
  A: '#dc262614',
  S: '#05966914',
  C: '#d9770614',
  I: '#7c3aed14'
}

export const RASCI_LABELS: Record<RasciValue, string> = {
  R: 'Responsible',
  A: 'Accountable',
  S: 'Supporting',
  C: 'Consulted',
  I: 'Informed'
}

export const RASCI_DESCRIPTIONS: Record<RasciValue, string> = {
  R: 'The person who does the work to complete the task',
  A: 'The one ultimately answerable — only one per activity',
  S: 'Provides resources, support, or assistance',
  C: 'Must be consulted before a decision is made',
  I: 'Must be kept informed after a decision is made'
}

export const RASCI_VALUES: RasciValue[] = ['R', 'A', 'S', 'C', 'I']
