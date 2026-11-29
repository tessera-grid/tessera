import type { SortablePinsProps } from '../rowPinningModel'
import { SortableContext } from '@dnd-kit/sortable'
import type { Row, Table } from '../../types'
import { useLocalization } from '../../core/localization'
import {
  cancelMenuAction,
  runMenuAction,
} from '../../core/headerActions/actionStatus'
import { setActionOwner } from '../../core/actionOwners'
import { PinnedHandleContext } from '../../shared/dnd/pinnedHandle'
import { windowedListSortingStrategy } from '../../shared/dnd/windowedListSortingStrategy'
import { rowPinningLabels } from '../../shared/rowPinning/labels'
import { changePin } from './changePin'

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

const moveToRow = (
  table: Table<any, any>,
  row: PinRow,
  side: 'top' | 'bottom',
  target: string,
) => {
  const order = table.atoms.rowPinning.get()[side]
  if (!order.includes(row.id) || table.atoms.sorting?.get()?.length) return
  const index = order.indexOf(target)
  if (index >= 0) runMenuAction(moveAction, { table, row, side, index })
}

export const SortablePins = ({
  table,
  rows,
  side,
  render,
}: SortablePinsProps) => {
  const labels = rowPinningLabels(useLocalization())
  const sorted = !!table.atoms.sorting?.get()?.length
  return (
    <SortableContext
      items={rows.map(row => row.id)}
      strategy={windowedListSortingStrategy}
    >
      {rows.map((row, index) => {
        const drop = (target: string) => moveToRow(table, row, side, target)
        return (
          <PinnedHandleContext.Provider
            key={row.id}
            value={{
              side,
              drop,
              reason: sorted ? labels.sorted : undefined,
              items: () => [
                {
                  id: 'moveUp',
                  label: labels.up,
                  disabled: index === 0,
                  onSelect: () => drop(rows[index - 1]!.id),
                },
                {
                  id: 'moveDown',
                  label: labels.down,
                  disabled: index === rows.length - 1,
                  onSelect: () => drop(rows[index + 1]!.id),
                },
              ],
            }}
          >
            {render(row, index)}
          </PinnedHandleContext.Provider>
        )
      })}
    </SortableContext>
  )
}
