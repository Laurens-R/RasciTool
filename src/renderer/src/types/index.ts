export type RasciValue = 'R' | 'A' | 'S' | 'C' | 'I'

export interface Role {
  id: string
  name: string
  description: string
  color: string
}

export interface Activity {
  id: string
  name: string
  description: string
}

/** matrix[activityId][roleId] = RasciValue | null */
export type RasciMatrix = Record<string, Record<string, RasciValue | null>>

/** The serialisable shape saved to / loaded from .rasci files */
export interface RasciModelData {
  version: 1
  roles: Role[]
  activities: Activity[]
  matrix: RasciMatrix
}

export interface RasciStore {
  roles: Role[]
  activities: Activity[]
  matrix: RasciMatrix
  currentStep: 1 | 2 | 3
  currentFilePath: string | null
  isDirty: boolean

  addRole: (role: Omit<Role, 'id'>) => void
  updateRole: (id: string, updates: Partial<Omit<Role, 'id'>>) => void
  deleteRole: (id: string) => void
  reorderRoles: (fromIndex: number, toIndex: number) => void

  addActivity: (activity: Omit<Activity, 'id'>) => void
  updateActivity: (id: string, updates: Partial<Omit<Activity, 'id'>>) => void
  deleteActivity: (id: string) => void
  reorderActivities: (fromIndex: number, toIndex: number) => void

  /**
   * Set RASCI assignment. Enforces single Accountable per activity:
   * if value === 'A', any existing 'A' in the same activity row is cleared first.
   */
  setAssignment: (activityId: string, roleId: string, value: RasciValue | null) => void

  setStep: (step: 1 | 2 | 3) => void

  /** Replace entire state with loaded model data */
  loadModel: (data: RasciModelData, filePath?: string) => void
  /** Reset to a clean blank model */
  newModel: () => void
  /** Mark current path after a save */
  setCurrentFilePath: (path: string) => void
}
