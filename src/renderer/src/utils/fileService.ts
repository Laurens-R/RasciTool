import type { RasciModelData, Role, Activity, RasciMatrix } from '../types'

export function serializeModel(
  roles: Role[],
  activities: Activity[],
  matrix: RasciMatrix
): string {
  const data: RasciModelData = { version: 1, roles, activities, matrix }
  return JSON.stringify(data, null, 2)
}

export function deserializeModel(raw: string): RasciModelData {
  const data = JSON.parse(raw) as RasciModelData
  if (data.version !== 1) throw new Error('Unsupported file version')
  if (!Array.isArray(data.roles) || !Array.isArray(data.activities)) {
    throw new Error('Invalid RASCI file format')
  }
  return data
}

export function fileNameFromPath(filePath: string): string {
  return filePath.split(/[\\/]/).pop()?.replace(/\.rasci$/, '') ?? filePath
}
