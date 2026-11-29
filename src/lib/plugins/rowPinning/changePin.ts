import { readPluginHooks } from '../../core/definePlugin'
import { flashOutcome } from '../../core/flashes/flashFeature'
import type { Row, Table } from '../../types'
import type { PinPosition, PinTable } from '../rowPinningModel'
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
  operations.get(row.id)?.()
  const controller = new AbortController()
  const cancel = () => {
    controller.abort()
    cancelAction?.()
  }
  operations.set(row.id, cancel)
  const abort = () => controller.abort()
  signal?.addEventListener('abort', abort, { once: true })
  const finish = () => {
    signal?.removeEventListener('abort', abort)
    if (operations.get(row.id) === cancel) operations.delete(row.id)
  }
  const destination = position ? t.atoms.rowPinning.get()[position] : []
  const lastIndex =
    destination.length - (previous === position && position ? 1 : 0)
  const nextIndex = position
    ? Math.max(0, Math.min(index ?? lastIndex, lastIndex))
    : -1
  table.pinRow(row.id, position, index)
  const rollback = () => {
    if (!controller.signal.aborted && operations.get(row.id) === cancel) {
      const state = t.atoms.rowPinning.get()
      const next = {
        top: state.top.filter(id => id !== row.id),
        bottom: state.bottom.filter(id => id !== row.id),
      }
      if (previous) next[previous].splice(oldIndex, 0, row.id)
      if (t.options.onRowPinningChange) t.options.onRowPinningChange(next)
      else t.atoms.rowPinning.set(next)
    }
    finish()
  }
  try {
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
