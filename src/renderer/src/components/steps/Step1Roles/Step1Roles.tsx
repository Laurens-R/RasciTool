import React, { useState } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useRasciStore } from '../../../store/useRasciStore'
import { SortableItem } from '../../common/SortableItem/SortableItem'
import { RoleItem } from '../../roles/RoleItem/RoleItem'
import { RoleForm } from '../../roles/RoleForm/RoleForm'
import { Modal } from '../../common/Modal/Modal'
import { Button } from '../../common/Button/Button'
import { EmptyState } from '../../common/EmptyState/EmptyState'
import { PageHeader } from '../../common/PageHeader/PageHeader'
import type { Role } from '../../../types'
import styles from './Step1Roles.module.scss'

interface Step1RolesProps {
  onNext: () => void
}

const PlusIcon = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const ArrowRightIcon = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M2 7h10M7 2l5 5-5 5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const UsersIcon = (): React.ReactElement => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
    <circle cx="15" cy="14" r="5" stroke="currentColor" strokeWidth="2" />
    <path
      d="M5 32c0-5.5 4.5-10 10-10s10 4.5 10 10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="28" cy="13" r="4" stroke="currentColor" strokeWidth="2" />
    <path
      d="M35 32c0-4.4-3.1-8-7-8.7"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
)

export const Step1Roles: React.FC<Step1RolesProps> = ({ onNext }) => {
  const { roles, addRole, updateRole, deleteRole, reorderRoles } = useRasciStore()

  const [addModalOpen, setAddModalOpen] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  const handleDragEnd = (event: DragEndEvent): void => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const fromIndex = roles.findIndex((r) => r.id === active.id)
    const toIndex = roles.findIndex((r) => r.id === over.id)
    if (fromIndex !== -1 && toIndex !== -1) {
      reorderRoles(fromIndex, toIndex)
    }
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title="Define Roles"
        description="Add the people or groups involved. Each role will become a column in the RASCI grid."
        badge={roles.length > 0 ? `${roles.length} role${roles.length !== 1 ? 's' : ''}` : undefined}
        actions={
          <>
            {roles.length > 0 && (
              <Button variant="primary" onClick={onNext} icon={<ArrowRightIcon />} iconPosition="right">
                Next: Activities
              </Button>
            )}
            <Button variant="outline" icon={<PlusIcon />} onClick={() => setAddModalOpen(true)}>
              Add Role
            </Button>
          </>
        }
      />

      <div className={styles.body}>
        {roles.length === 0 ? (
          <EmptyState
            icon={<UsersIcon />}
            title="No roles yet"
            description="Start by adding the roles or job functions that are involved in your activities."
            action={{ label: '+ Add First Role', onClick: () => setAddModalOpen(true) }}
          />
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={roles.map((r) => r.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className={styles.list}>
                {roles.map((role) => (
                  <SortableItem key={role.id} id={role.id}>
                    {(sortableProps) => (
                      <RoleItem
                        role={role}
                        sortableProps={sortableProps}
                        onEdit={() => setEditingRole(role)}
                        onDelete={() => deleteRole(role.id)}
                      />
                    )}
                  </SortableItem>
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Role"
      >
        <RoleForm
          onSubmit={(values) => {
            addRole(values)
            setAddModalOpen(false)
          }}
          onCancel={() => setAddModalOpen(false)}
          submitLabel="Add Role"
        />
      </Modal>

      <Modal
        isOpen={!!editingRole}
        onClose={() => setEditingRole(null)}
        title="Edit Role"
      >
        {editingRole && (
          <RoleForm
            initialValues={editingRole}
            onSubmit={(values) => {
              updateRole(editingRole.id, values)
              setEditingRole(null)
            }}
            onCancel={() => setEditingRole(null)}
            submitLabel="Save Changes"
          />
        )}
      </Modal>
    </div>
  )
}
