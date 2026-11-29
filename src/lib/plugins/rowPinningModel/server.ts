import { constructRow, functionalUpdate } from '@tanstack/react-table'
import { announceLabel } from '../../core/announcer'
import { reportAction } from '../../core/debugActions'
import { readPluginHooks, setPluginState } from '../../core/definePlugin'
import type { RowSource } from '../../core/rowSource'
import type { Row, Updater } from '../../types'
import type { ColumnFiltersState, SortingState } from '../../types'
import { rowPinningLabels } from '../../shared/rowPinning/labels'
import type { PinTable } from './index'

/** Query and visibility of restored pinned rows. */
export interface PinnedRowsRequest {
  ids: string[]
  request: {
    sorting: SortingState
    columnFilters: ColumnFiltersState
    globalFilter: string
    grouping: string[]
    pagination?: { pageIndex: number; pageSize: number }
  }
  visibility: 'hide' | 'keep'
  signal: AbortSignal
}
/** Reload pinned rows for the current query. */
export type GetPinnedRows<TData = any> = (
  request: PinnedRowsRequest,
) => Promise<{ rows: TData[]; filteredOut?: string[] }>

type ModelRow = Row<any, any>
interface ServerTable extends PinTable {
  getRowId: (data: unknown, index: number) => string
  getHooks: () => unknown
  store: { get: () => Record<string, unknown> }
}

interface Load {
  key: string
  controller: AbortController
  rows: Map<string, ModelRow>
  status: 'pending' | 'ready' | 'failed'
  error?: string
}
const loads = new WeakMap<object, Load>()
const loadOf = (table: PinTable) => loads.get(table.atoms)
export const serverPinLoad = loadOf
export const stopPinLoad = (table: PinTable) => {
  loadOf(table)?.controller.abort()
  loads.delete(table.atoms)
}

const changed = (t: ServerTable) => setPluginState(t, 'rowPinningModel', {})
export const retryPinnedRows = (table: PinTable) => {
  stopPinLoad(table)
  reconcilePinnedRows(table)
}
export const hasPinLoader = (table: unknown) =>
  !!readPluginHooks<{ getPinnedRows?: GetPinnedRows }>(
    table as ServerTable,
    'rowPinningModel',
  ).getPinnedRows

export const reconcilePinnedRows = (table: PinTable) => {
  const t = table as ServerTable
  const callback = readPluginHooks<{ getPinnedRows?: GetPinnedRows }>(
    t,
    'rowPinningModel',
  ).getPinnedRows
  const state = t.atoms.rowPinning.get()
  const ids = [...state.top, ...state.bottom]
  if (!t.options.enableRowPinning || !callback || !ids.length) {
    stopPinLoad(t)
    return
  }
  const values = t.store.get()
  const source = (
    t.options.getRowSource as (
      table: unknown,
    ) => RowSource & { queryVersion?: () => number }
  )(t)
  const visibility = t.options.rowPinVisibility
  const request = {
    sorting: values.sorting ?? [],
    columnFilters: values.columnFilters ?? [],
    globalFilter: values.globalFilter ?? '',
    grouping: values.grouping ?? [],
    pagination: t.options.pagedRows ? t.atoms.pagination?.get() : undefined,
  } as PinnedRowsRequest['request']
  const key = JSON.stringify([
    ids,
    request,
    visibility,
    source.queryVersion?.(),
  ])
  if (loadOf(t)?.key === key) return
  stopPinLoad(t)
  const load: Load = {
    key,
    controller: new AbortController(),
    rows: new Map(),
    status: 'pending',
  }
  loads.set(t.atoms, load)
  changed(t)
  const { signal } = load.controller
  void Promise.resolve()
    .then(() =>
      signal.aborted
        ? undefined
        : callback({ ids, request, visibility, signal }),
    )
    .then(answer => {
      if (signal.aborted || !answer) return
      const hidden = new Set(answer.filteredOut)
      for (const [index, data] of answer.rows.entries()) {
        const id = t.getRowId(data, index)
        if (ids.includes(id))
          load.rows.set(
            id,
            constructRow<any, any>(t as never, id, data, index, 0),
          )
      }
      load.status = 'ready'
      const gone = new Set(
        ids.filter(id => !hidden.has(id) && !load.rows.has(id)),
      )
      if (gone.size) {
        const current = t.atoms.rowPinning.get()
        const next = {
          top: current.top.filter(id => !gone.has(id)),
          bottom: current.bottom.filter(id => !gone.has(id)),
        }
        t.options.onRowPinningChange?.(next)
        for (const id of gone) {
          announceLabel(t, labels => rowPinningLabels(labels).removed(id))
          reportAction(t, {
            plugin: 'rowPinningModel',
            action: 'unpin',
            source: 'auto',
            detail: { rowId: id, reason: 'removed' },
          })
        }
      }
      changed(t)
    })
    .catch((error: unknown) => {
      if (signal.aborted) return
      load.status = 'failed'
      load.error = error instanceof Error ? error.message : String(error)
      changed(t)
    })
}

export const updatePinnedData = (
  t: PinTable,
  id: string,
  updater: Updater<unknown>,
) => {
  const load = loadOf(t)
  const row = load?.rows.get(id)
  if (!row || !load) return
  const data = functionalUpdate(updater, row.original)
  load.rows.set(id, constructRow<any, any>(t as never, id, data, row.index, 0))
  changed(t as ServerTable)
}

export const serverEdges = (
  t: PinTable,
): { order: object; top: ModelRow[]; bottom: ModelRow[] } => {
  const load = loadOf(t)
  const state = t.atoms.rowPinning.get()
  const rows = (ids: string[]) => ids.flatMap(id => load?.rows.get(id) ?? [])
  return { order: state, top: rows(state.top), bottom: rows(state.bottom) }
}
