import { readPluginHooks } from '../../core/definePlugin'
import { flashOutcome } from '../../core/flashes/flashFeature'
import type { Row, Table } from '../../types'
import type { PinPosition, PinTable } from '../rowPinningModel'
import { reservePin, releasePin } from '../rowPinningModel/capacity'
import type { RowPinningOptions } from './index'

const pending = new WeakMap<object, Map<string, () => void>>()

export const changePin = (
  table: Table<any, any>,
  row: Row<any, any>,
  position: PinPosition,
  index?: number,
  signal?: AbortSignal,
  cancelAction?: () => void,
) => {
  const previous = row.getIsPinned()
  const t = table as unknown as PinTable
  const oldIndex = previous
    ? t.atoms.rowPinning.get()[previous].indexOf(row.id)
    : -1
  let operations = pending.get(table.store)
  if (!operations) pending.set(table.store, (operations = new Map()))
  // A new action on the row replaces the waiting one: its late result is ignored (§5).
  operations.get(row.id)?.()
  const controller = new AbortController()
  const replace = () => {
    controller.abort()
    finish()
    cancelAction?.()
  }
  operations.set(row.id, replace)
  const current = () =>
    !controller.signal.aborted && operations.get(row.id) === replace
  const finish = () => {
    signal?.removeEventListener('abort', stop)
    if (operations.get(row.id) === replace) {
      releasePin(t, row.id)
      operations.delete(row.id)
    }
  }
  const destination = position ? t.atoms.rowPinning.get()[position] : []
  const lastIndex =
    destination.length - (previous === position && position ? 1 : 0)
  const nextIndex = position
    ? Math.max(0, Math.min(index ?? lastIndex, lastIndex))
    : -1
  /** Return this row to its previous edge and place; other rows keep their pins. */
  const restore = () => {
    const state = t.atoms.rowPinning.get()
    const next = {
      top: state.top.filter(id => id !== row.id),
      bottom: state.bottom.filter(id => id !== row.id),
    }
    if (previous) next[previous].splice(oldIndex, 0, row.id)
    if (t.options.onRowPinningChange) t.options.onRowPinningChange(next)
    else t.atoms.rowPinning.set(next)
  }
  const rollback = () => {
    if (current()) restore()
    finish()
  }
  // Stopping the wait undoes the pin at once; the late answer stays silent (§5).
  const stop = () => {
    if (!current()) return
    restore()
    controller.abort()
    finish()
  }
  signal?.addEventListener('abort', stop, { once: true })
  try {
    if (previous && !position) reservePin(t, row.id)
    table.pinRow(row.id, position, index)
    const result = readPluginHooks<RowPinningOptions>(
      table,
      'rowPinning',
    ).onRowPin?.({
      rowId: row.id,
      position,
      previous,
      index: nextIndex,
      signal: controller.signal,
    })
    if (result)
      return result.then(
        () => {
          if (!controller.signal.aborted)
            flashOutcome(table, { row: row.id }, 'accepted')
          finish()
        },
        (error: unknown) => {
          rollback()
          throw error
        },
      )
    finish()
  } catch (error) {
    rollback()
    return Promise.reject(error)
  }
}
