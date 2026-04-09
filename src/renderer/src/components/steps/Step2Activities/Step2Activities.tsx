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
import { ActivityItem } from '../../activities/ActivityItem/ActivityItem'
import { ActivityForm } from '../../activities/ActivityForm/ActivityForm'
import { Modal } from '../../common/Modal/Modal'
import { Button } from '../../common/Button/Button'
import { EmptyState } from '../../common/EmptyState/EmptyState'
import { PageHeader } from '../../common/PageHeader/PageHeader'
import type { Activity } from '../../../types'
import styles from './Step2Activities.module.scss'

interface Step2ActivitiesProps {
  onBack: () => void
  onNext: () => void
}

const PlusIcon = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const ArrowLeftIcon = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M12 7H2M7 2L2 7l5 5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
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

const ListIcon = (): React.ReactElement => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
    <rect x="6" y="10" width="28" height="4" rx="2" stroke="currentColor" strokeWidth="2" />
    <rect x="6" y="18" width="28" height="4" rx="2" stroke="currentColor" strokeWidth="2" />
    <rect x="6" y="26" width="20" height="4" rx="2" stroke="currentColor" strokeWidth="2" />
  </svg>
)

export const Step2Activities: React.FC<Step2ActivitiesProps> = ({ onBack, onNext }) => {
  const { activities, addActivity, updateActivity, deleteActivity, reorderActivities } =
    useRasciStore()

  const [addModalOpen, setAddModalOpen] = useState(false)
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  const handleDragEnd = (event: DragEndEvent): void => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const fromIndex = activities.findIndex((a) => a.id === active.id)
    const toIndex = activities.findIndex((a) => a.id === over.id)
    if (fromIndex !== -1 && toIndex !== -1) {
      reorderActivities(fromIndex, toIndex)
    }
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title="Define Activities"
        description="Add the activities, initiatives, or decisions. Each will become a row in the RASCI grid."
        badge={
          activities.length > 0
            ? `${activities.length} activit${activities.length !== 1 ? 'ies' : 'y'}`
            : undefined
        }
        actions={
          <>
            <Button variant="ghost" icon={<ArrowLeftIcon />} onClick={onBack}>
              Roles
            </Button>
            {activities.length > 0 && (
              <Button
                variant="primary"
                onClick={onNext}
                icon={<ArrowRightIcon />}
                iconPosition="right"
              >
                Next: RASCI Grid
              </Button>
            )}
            <Button variant="outline" icon={<PlusIcon />} onClick={() => setAddModalOpen(true)}>
              Add Activity
            </Button>
          </>
        }
      />

      <div className={styles.body}>
        {activities.length === 0 ? (
          <EmptyState
            icon={<ListIcon />}
            title="No activities yet"
            description="Add the processes, decisions, or initiatives you want to assign RASCI roles to."
            action={{ label: '+ Add First Activity', onClick: () => setAddModalOpen(true) }}
          />
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={activities.map((a) => a.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className={styles.list}>
                {activities.map((activity, index) => (
                  <SortableItem key={activity.id} id={activity.id}>
                    {(sortableProps) => (
                      <ActivityItem
                        activity={activity}
                        index={index}
                        sortableProps={sortableProps}
                        onEdit={() => setEditingActivity(activity)}
                        onDelete={() => deleteActivity(activity.id)}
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
        title="Add Activity"
      >
        <ActivityForm
          onSubmit={(values) => {
            addActivity(values)
            setAddModalOpen(false)
          }}
          onCancel={() => setAddModalOpen(false)}
          submitLabel="Add Activity"
        />
      </Modal>

      <Modal
        isOpen={!!editingActivity}
        onClose={() => setEditingActivity(null)}
        title="Edit Activity"
      >
        {editingActivity && (
          <ActivityForm
            initialValues={editingActivity}
            onSubmit={(values) => {
              updateActivity(editingActivity.id, values)
              setEditingActivity(null)
            }}
            onCancel={() => setEditingActivity(null)}
            submitLabel="Save Changes"
          />
        )}
      </Modal>
    </div>
  )
}
