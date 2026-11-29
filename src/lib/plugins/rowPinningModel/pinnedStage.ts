import type { RowSource } from '../../core/rowSource'
import { engineOf } from '../../core/rowEngine/engine'
import type { Row } from '../../types'
import { childrenOf, setChildren } from '../../core/rowEngine/displayChildren'
import { rowsOf } from '../../core/rowEngine/rows'
import { recordRowChange } from '../../core/rowChanges'
import type { PinTable, PinnedRowsState } from './index'
import { serverEdges, serverPinLoad } from './server'

type ModelRow = Row<any, any>
interface Model {
  rows: ModelRow[]
  flatRows: ModelRow[]
  rowsById: Record<string, ModelRow>
}

export const createPinnedStage = (table: PinTable) => {
  let cache: { input: Model; state: PinnedRowsState; output: Model } | undefined
  return (value: unknown) => {
    const input = value as Model
    const state = table.atoms.rowPinning.get()
    if (
      !table.options.enableRowPinning ||
      table.options.getRowSource ||
      (!state.top.length && !state.bottom.length)
    ) {
      if (cache?.input === input) {
        recordRowChange(input.rows, cache.output.rows, 0)
        cache = undefined
      }
      return input
    }
    if (input === cache?.input && state === cache.state) return cache.output
    const ids = new Set([...state.top, ...state.bottom])
    const included = (row: ModelRow) => !ids.has(row.id)
    const children = new Map<string, ModelRow[]>()
    for (const id of ids) {
      const parentId = input.rowsById[id]?.parentId
      const parent = parentId && input.rowsById[parentId]
      if (parent && !children.has(parent.id)) {
        children.set(parent.id, childrenOf(input, parent).filter(included))
      }
    }
    const gaps = [...ids]
      .map(id => input.rows.indexOf(input.rowsById[id]!))
      .filter(i => i >= 0)
      .sort((a, b) => a - b)
    // Copy references in native array operations without reading the ID of every row.
    const rows = gaps.length ? input.rows.slice() : input.rows
    for (let i = gaps.length - 1; i >= 0; i--) rows.splice(gaps[i]!, 1)
    const previousRows = cache?.input === input ? cache.output.rows : input.rows
    if (rows !== previousRows)
      recordRowChange(
        rows,
        previousRows,
        cache?.input === input ? 0 : (gaps[0] ?? 0),
      )
    let flat: ModelRow[] | undefined
    const output = {
      rows,
      get flatRows() {
        return (flat ??= input.flatRows.filter(included))
      },
      get rowsById() {
        return input.rowsById
      },
    }
    setChildren(output, children, input)
    cache = { input, state, output }
    return output
  }
}

const empty = { top: [], bottom: [] }
interface EdgeCache {
  state: PinnedRowsState
  sorted: readonly ModelRow[]
  core: readonly ModelRow[]
  page: unknown
  keep: boolean
  sorting: boolean
  edges: { order: PinnedRowsState; top: ModelRow[]; bottom: ModelRow[] }
}
const edgesByTable = new WeakMap<object, EdgeCache>()

export const pinnedEdges = (
  table: PinTable,
): { top: ModelRow[]; bottom: ModelRow[] } => {
  const state = table.atoms.rowPinning.get()
  if (
    !table.options.enableRowPinning ||
    (!state.top.length && !state.bottom.length)
  )
    return empty
  if (table.options.getRowSource) return serverEdges(table)
  const sorted = rowsOf<ModelRow>(table, 'sorted')
  const core = rowsOf<ModelRow>(table, 'core')
  const keep = table.options.rowPinVisibility === 'keep'
  const pagination = table.options.pagedRows && table.atoms.pagination?.get()
  const sorting = !!table.atoms.sorting?.get()?.length
  const cache = edgesByTable.get(table.atoms)
  if (
    cache &&
    cache.state === state &&
    cache.sorted === sorted.rows &&
    cache.core === core.rows &&
    cache.page === pagination &&
    cache.sorting === sorting &&
    cache.keep === keep
  )
    return cache.edges
  const edge = (ids: string[]) => {
    const result: ModelRow[] = []
    for (const id of ids) {
      const row = sorted.byId(id) ?? (keep ? core.byId(id) : undefined)
      if (!row || row.subRows.length) continue
      if (!keep && pagination) {
        let root = row
        while (root.parentId && sorted.byId(root.parentId))
          root = sorted.byId(root.parentId)!
        const index = sorted.rows.indexOf(root)
        if (Math.floor(index / pagination.pageSize) !== pagination.pageIndex)
          continue
      }
      result.push(row)
    }
    if (sorting)
      result.sort(
        (a, b) => sorted.flatRows.indexOf(a) - sorted.flatRows.indexOf(b),
      )
    return result
  }
  const edges = {
    order: state,
    top: edge(state.top),
    bottom: edge(state.bottom),
  }
  edgesByTable.set(table.atoms, {
    state,
    sorted: sorted.rows,
    core: core.rows,
    page: pagination,
    sorting,
    keep,
    edges,
  })
  return edges
}

/** Pinned rows the edges do not show now; the server only knows their total. */
export const hiddenPins = (
  table: PinTable,
): { filtered?: number; otherPages?: number; total: number } => {
  const state = table.atoms.rowPinning.get()
  const { top, bottom } = pinnedEdges(table)
  const shown = new Set([...top, ...bottom].map(row => row.id))
  const hidden = [...state.top, ...state.bottom].filter(id => !shown.has(id))
  if (table.options.getRowSource)
    return {
      total: serverPinLoad(table)?.status === 'ready' ? hidden.length : 0,
    }
  const sorted = rowsOf<ModelRow>(table, 'sorted')
  const filtered = hidden.filter(id => !sorted.byId(id)).length
  return { filtered, otherPages: hidden.length - filtered, total: hidden.length }
}

export const dataRowsBeforePinning = <TRow>(
  table: PinTable,
  base: RowSource<TRow>,
): RowSource<TRow> => {
  if (table.options.getRowSource) return base
  const model = engineOf(table).dataPage() as { rows: TRow[] }
  return {
    ...base,
    count: () => model.rows.length,
    at: (index: number) => model.rows[index],
    indexOf: (id: string) => {
      const row = base.byId(id)
      return row === undefined ? -1 : model.rows.indexOf(row)
    },
    rows: () => model.rows,
  }
}
