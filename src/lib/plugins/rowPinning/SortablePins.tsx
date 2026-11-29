import type { SortablePinsProps } from '../rowPinningModel'
import {
  DndContext,
  closestCenter,
  MouseSensor,
  TouchSensor,
  useSensors,
  useSensor,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import type { Row, Table } from '../../types'
import { useLocalization } from '../../core/localization'
import { ItemSortableContextProvider } from '../../shared/dnd'
import {
  NonTouchPointerSensor,
  sensorOptions,
  touchSensorOptions,
} from '../../shared/dnd/parameters'
import {
  cancelMenuAction,
  runMenuAction,
} from '../../core/headerActions/actionStatus'
import { setActionOwner } from '../../core/actionOwners'
import { PinnedHandleContext } from '../../shared/dnd/pinnedHandle'
import { rowPinningLabels } from '../../shared/rowPinning/labels'
import { changePin } from './changePin'
import styles from './SortablePins.module.css'

type PinRow = Row<any, any>

const moveAction = {
  id: 'move',
  label: (labels: object) => rowPinningLabels(labels).move,
  icon: () => null,
  target: ({ row }: { row: PinRow }) => ({ row: row.id }),
  onSelect: (
    ctx: {
      table: Table<any, any>
      row: PinRow
      side: 'top' | 'bottom'
      index: number
    },
    _event?: unknown,
    context?: { signal?: AbortSignal },
  ) =>
    changePin(ctx.table, ctx.row, ctx.side, ctx.index, context?.signal, () =>
      cancelMenuAction({ id: 'move' }, ctx, 'api'),
    ),
}
setActionOwner(moveAction, 'rowPinning')

const SortablePin = ({
  row,
  index,
  rows,
  table,
  side,
  render,
}: SortablePinsProps & { row: PinRow; index: number }) => {
  const labels = rowPinningLabels(useLocalization())
  const sorted = !!table.atoms.sorting?.get()?.length
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform } =
    useSortable({ id: row.id, disabled: sorted })
  const move = (target: number) => {
    const neighbor = rows[target]
    if (neighbor) moveToRow(table, row, side, neighbor.id)
  }
  return (
    <div
      className={styles.item}
      ref={setNodeRef}
      style={
        transform ? { transform: `translateY(${transform.y}px)` } : undefined
      }
    >
      <PinnedHandleContext.Provider
        value={{
          reason: sorted ? labels.sorted : undefined,
          items: () => [
            {
              id: 'moveUp',
              label: labels.up,
              disabled: index === 0,
              onSelect: () => move(index - 1),
            },
            {
              id: 'moveDown',
              label: labels.down,
              disabled: index === rows.length - 1,
              onSelect: () => move(index + 1),
            },
          ],
        }}
      >
        <ItemSortableContextProvider
          attributes={attributes}
          listeners={listeners}
          setActivatorNodeRef={setActivatorNodeRef}
        >
          {render(row, index)}
        </ItemSortableContextProvider>
      </PinnedHandleContext.Provider>
    </div>
  )
}

const moveToRow = (
  table: Table<any, any>,
  row: PinRow,
  side: 'top' | 'bottom',
  target: string,
) => {
  const index = table.atoms.rowPinning.get()[side].indexOf(target)
  if (index >= 0) runMenuAction(moveAction, { table, row, side, index })
}

export const SortablePins = (props: SortablePinsProps) => {
  const { rows, side, table } = props
  const sensors = useSensors(
    useSensor(NonTouchPointerSensor, sensorOptions),
    useSensor(MouseSensor, sensorOptions),
    useSensor(TouchSensor, touchSensorOptions),
  )
  return (
    <DndContext
      accessibility={{
        container: typeof document === 'undefined' ? undefined : document.body,
      }}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (
          !over ||
          active.id === over.id ||
          table.atoms.sorting?.get()?.length
        )
          return
        const row = rows.find(item => item.id === active.id)
        if (row) moveToRow(table, row, side, String(over.id))
      }}
    >
      <SortableContext
        items={rows.map(row => row.id)}
        strategy={verticalListSortingStrategy}
      >
        {rows.map((row, index) => (
          <SortablePin key={row.id} {...props} row={row} index={index} />
        ))}
      </SortableContext>
    </DndContext>
  )
}
