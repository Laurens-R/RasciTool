import type { Role, Activity, RasciMatrix } from '../types'

function csvCell(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export function exportToCsv(
  roles: Role[],
  activities: Activity[],
  matrix: RasciMatrix
): string {
  const header = ['Activity', 'Description', ...roles.map((r) => r.name)]

  const rows = activities.map((activity) => {
    const cells = roles.map((role) => matrix[activity.id]?.[role.id] ?? '')
    return [activity.name, activity.description, ...cells]
  })

  return [header, ...rows]
    .map((row) => row.map((cell) => csvCell(String(cell))).join(','))
    .join('\n')
}
