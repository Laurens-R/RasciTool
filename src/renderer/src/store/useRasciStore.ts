import { create } from 'zustand'
import type { RasciStore, RasciValue, RasciModelData } from '../types'

const ROLE_COLORS = [
  '#7c6ff7',
  '#f72585',
  '#4cc9f0',
  '#4361ee',
  '#7209b7',
  '#f77f00',
  '#2ec4b6',
  '#e63946',
  '#06d6a0',
  '#ffd166'
]

function newId(): string {
  return crypto.randomUUID()
}

function reorder<T>(arr: T[], from: number, to: number): T[] {
  const result = [...arr]
  const [item] = result.splice(from, 1)
  result.splice(to, 0, item)
  return result
}

export const useRasciStore = create<RasciStore>((set, get) => ({
  roles: [],
  activities: [],
  matrix: {},
  currentStep: 1,
  currentFilePath: null,
  isDirty: false,

  addRole: (role) => {
    const { roles } = get()
    const autoColor = ROLE_COLORS[roles.length % ROLE_COLORS.length]
    set((s) => ({
      roles: [...s.roles, { ...role, id: newId(), color: role.color || autoColor }],
      isDirty: true
    }))
  },

  updateRole: (id, updates) => {
    set((s) => ({
      roles: s.roles.map((r) => (r.id === id ? { ...r, ...updates } : r)),
      isDirty: true
    }))
  },

  deleteRole: (id) => {
    set((s) => {
      const matrix = { ...s.matrix }
      Object.keys(matrix).forEach((actId) => {
        if (matrix[actId]) {
          const row = { ...matrix[actId] }
          delete row[id]
          matrix[actId] = row
        }
      })
      return { roles: s.roles.filter((r) => r.id !== id), matrix, isDirty: true }
    })
  },

  reorderRoles: (from, to) => {
    set((s) => ({ roles: reorder(s.roles, from, to), isDirty: true }))
  },

  addActivity: (activity) => {
    set((s) => ({
      activities: [...s.activities, { ...activity, id: newId() }],
      isDirty: true
    }))
  },

  updateActivity: (id, updates) => {
    set((s) => ({
      activities: s.activities.map((a) => (a.id === id ? { ...a, ...updates } : a)),
      isDirty: true
    }))
  },

  deleteActivity: (id) => {
    set((s) => {
      const matrix = { ...s.matrix }
      delete matrix[id]
      return { activities: s.activities.filter((a) => a.id !== id), matrix, isDirty: true }
    })
  },

  reorderActivities: (from, to) => {
    set((s) => ({ activities: reorder(s.activities, from, to), isDirty: true }))
  },

  setAssignment: (activityId, roleId, value) => {
    set((s) => {
      const matrix = { ...s.matrix }

      if (!matrix[activityId]) {
        matrix[activityId] = {}
      } else {
        matrix[activityId] = { ...matrix[activityId] }
      }

      // Enforce single Accountable per activity row
      if (value === 'A') {
        Object.keys(matrix[activityId]).forEach((rId) => {
          if (matrix[activityId][rId] === 'A') {
            matrix[activityId][rId] = null
          }
        })
      }

      if (value === null) {
        delete matrix[activityId][roleId]
      } else {
        matrix[activityId][roleId] = value as RasciValue
      }

      return { matrix, isDirty: true }
    })
  },

  setStep: (step) => set({ currentStep: step }),

  loadModel: (data: RasciModelData, filePath?: string) => {
    set({
      roles: data.roles,
      activities: data.activities,
      matrix: data.matrix,
      currentStep: 1,
      currentFilePath: filePath ?? null,
      isDirty: false
    })
  },

  newModel: () => {
    set({
      roles: [],
      activities: [],
      matrix: {},
      currentStep: 1,
      currentFilePath: null,
      isDirty: false
    })
  },

  setCurrentFilePath: (path: string) => set({ currentFilePath: path, isDirty: false })
}))
