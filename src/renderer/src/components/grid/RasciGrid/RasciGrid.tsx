import React, { useState } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  DragOverlay
} from '@dnd-kit/core'
import {
  SortableContext,
  horizontalListSortingStrategy,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useRasciStore } from '../../../store/useRasciStore'
import { RasciCell } from '../RasciCell/RasciCell'
import { Badge } from '../../common/Badge/Badge'
import type { RasciValue } from '../../../types'
import { RASCI_VALUES, RASCI_LABELS, RASCI_COLORS } from '../../../utils/rasciConfig'
import styles from './RasciGrid.module.scss'

/* ─── Drag handle SVG ─────────────────────────────────────────── */
const DragHandleIcon = (): React.ReactElement => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
    <circle cx="3.5" cy="2" r="1" />
    <circle cx="3.5" cy="6" r="1" />
    <circle cx="3.5" cy="10" r="1" />
    <circle cx="8.5" cy="2" r="1" />
    <circle cx="8.5" cy="6" r="1" />
    <circle cx="8.5" cy="10" r="1" />
  </svg>
)

/* ─── Sortable Role Header Cell ───────────────────────────────── */
interface RoleHeaderCellProps {
  roleId: string
  name: string
  color: string
}

const RoleHeaderCell: React.FC<RoleHeaderCellProps> = ({ roleId, name, color }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: roleId
  })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? undefined : transition,
    opacity: isDragging ? 0.4 : 1
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={[styles.roleHeader, isDragging ? styles.draggingCol : '']
        .filter(Boolean)
        .join(' ')}
    >
      <button
        className={styles.colDragHandle}
        {...attributes}
        {...listeners}
        aria-label={`Drag to reorder ${name}`}
      >
        <DragHandleIcon />
      </button>
      <span
        className={styles.roleColorBar}
        style={{ background: color }}
      />
      <span className={styles.roleName} title={name}>
        {name}
      </span>
    </div>
  )
}

/* ─── Sortable Row (Activity) ─────────────────────────────────── */
interface ActivityRowProps {
  activityId: string
  activityName: string
  activityDescription?: string
  roleIds: string[]
  roleColors: Record<string, string>
  getCell: (activityId: string, roleId: string) => RasciValue | null
  hasOtherAccountable: (activityId: string, roleId: string) => boolean
  onCellChange: (activityId: string, roleId: string, value: RasciValue | null) => void
}

const ActivityRow: React.FC<ActivityRowProps> = ({
  activityId,
  activityName,
  activityDescription,
  roleIds,
  roleColors,
  getCell,
  hasOtherAccountable,
  onCellChange
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: activityId
  })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? undefined : transition,
    opacity: isDragging ? 0.4 : 1
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={[styles.row, isDragging ? styles.draggingRow : ''].filter(Boolean).join(' ')}
    >
      {/* Row drag handle */}
      <div className={styles.rowHandleCell}>
        <button
          className={styles.rowDragHandle}
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder ${activityName}`}
        >
          <DragHandleIcon />
        </button>
      </div>

      {/* Activity label */}
      <div className={styles.activityLabel} title={activityDescription ?? activityName}>
        <span className={styles.activityName}>{activityName}</span>
        {activityDescription && (
          <span className={styles.activityDesc}>{activityDescription}</span>
        )}
      </div>

      {/* RASCI cells */}
      {roleIds.map((roleId) => {
        const value = getCell(activityId, roleId)
        const roleColor = roleColors[roleId]
        return (
          <div
            key={roleId}
            className={styles.cellWrapper}
            style={{ '--role-color': roleColor } as React.CSSProperties}
          >
            <RasciCell
              activityId={activityId}
              roleId={roleId}
              value={value}
              hasOtherAccountable={hasOtherAccountable(activityId, roleId)}
              onChange={(v) => onCellChange(activityId, roleId, v)}
            />
          </div>
        )
      })}
    </div>
  )
}

/* ─── Main Grid ───────────────────────────────────────────────── */
export const RasciGrid: React.FC = () => {
  const { roles, activities, matrix, setAssignment, reorderRoles, reorderActivities } =
    useRasciStore()

  const [activeDragId, setActiveDragId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const roleIds = roles.map((r) => r.id)
  const activityIds = activities.map((a) => a.id)
  const roleColorMap = Object.fromEntries(roles.map((r) => [r.id, r.color]))

  const getCell = (activityId: string, roleId: string): RasciValue | null =>
    matrix[activityId]?.[roleId] ?? null

  const hasOtherAccountable = (activityId: string, roleId: string): boolean => {
    const row = matrix[activityId] ?? {}
    return Object.entries(row).some(([rId, v]) => rId !== roleId && v === 'A')
  }

  const handleColDragEnd = (event: DragEndEvent): void => {
    const { active, over } = event
    setActiveDragId(null)
    if (!over || active.id === over.id) return

    const from = roles.findIndex((r) => r.id === active.id)
    const to = roles.findIndex((r) => r.id === over.id)
    if (from !== -1 && to !== -1) reorderRoles(from, to)
  }

  const handleRowDragEnd = (event: DragEndEvent): void => {
    const { active, over } = event
    setActiveDragId(null)
    if (!over || active.id === over.id) return

    const from = activities.findIndex((a) => a.id === active.id)
    const to = activities.findIndex((a) => a.id === over.id)
    if (from !== -1 && to !== -1) reorderActivities(from, to)
  }

  return (
    <div className={styles.gridContainer}>
      {/* Legend */}
      <div className={styles.legend}>
        {RASCI_VALUES.map((v) => (
          <span key={v} className={styles.legendItem}>
            <Badge value={v} size="sm" />
            <span className={styles.legendLabel}>{RASCI_LABELS[v]}</span>
          </span>
        ))}
      </div>

      <div className={styles.gridScroll}>
        {/* Column (role) drag context — outer */}
        <DndContext
          id="col-dnd"
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={(e) => setActiveDragId(String(e.active.id))}
          onDragEnd={handleColDragEnd}
        >
          <SortableContext items={roleIds} strategy={horizontalListSortingStrategy}>
            {/* Row (activity) drag context — inner */}
            <DndContext
              id="row-dnd"
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={(e) => setActiveDragId(String(e.active.id))}
              onDragEnd={handleRowDragEnd}
            >
              <SortableContext items={activityIds} strategy={verticalListSortingStrategy}>
                <div
                  className={styles.grid}
                  style={
                    {
                      '--col-count': roles.length
                    } as React.CSSProperties
                  }
                >
                  {/* Header row */}
                  <div className={styles.headerRow}>
                    {/* Corner spacer */}
                    <div className={styles.cornerCell} />
                    <div className={styles.activityHeaderCell}>Activity</div>

                    {/* Role headers (sortable) */}
                    {roles.map((role) => (
                      <RoleHeaderCell
                        key={role.id}
                        roleId={role.id}
                        name={role.name}
                        color={role.color}
                      />
                    ))}
                  </div>

                  {/* Activity rows (sortable) */}
                  {activities.map((activity) => (
                    <ActivityRow
                      key={activity.id}
                      activityId={activity.id}
                      activityName={activity.name}
                      activityDescription={activity.description}
                      roleIds={roleIds}
                      roleColors={roleColorMap}
                      getCell={getCell}
                      hasOtherAccountable={hasOtherAccountable}
                      onCellChange={setAssignment}
                    />
                  ))}
                </div>
              </SortableContext>

              <DragOverlay>
                {activeDragId && activities.some((a) => a.id === activeDragId) ? (
                  <div className={styles.dragOverlayRow}>
                    {activities.find((a) => a.id === activeDragId)?.name}
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          </SortableContext>

          <DragOverlay>
            {activeDragId && roles.some((r) => r.id === activeDragId) ? (
              <div
                className={styles.dragOverlayCol}
                style={{
                  borderColor: roleColorMap[activeDragId],
                  color: roleColorMap[activeDragId]
                }}
              >
                {roles.find((r) => r.id === activeDragId)?.name}
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Accountable hint */}
      <div className={styles.hint}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="7" r="5.5" stroke={RASCI_COLORS['A']} strokeWidth="1.4" />
          <path d="M7 6v4M7 4.5v.5" stroke={RASCI_COLORS['A']} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        Only one{' '}
        <strong style={{ color: RASCI_COLORS['A'] }}>Accountable (A)</strong>{' '}
        is allowed per activity row — selecting A will automatically replace any existing A.
      </div>
    </div>
  )
}
