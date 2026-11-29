import type { RowSource } from '../../core/rowSource'
import type { PinTable, PinnedRowsState } from './index'
import { hasPinLoader, serverPinLoad } from './server'

const centers = new WeakMap<
  object,
  {
    source: RowSource
    state: PinnedRowsState
    hidden: number[]
    view: RowSource
  }
>()

export const serverCenter = (table: PinTable, source: RowSource): RowSource => {
  const state = table.atoms.rowPinning.get()
  if (
    !table.options.enableRowPinning ||
    (!state.top.length && !state.bottom.length) ||
    !hasPinLoader(table)
  )
    return source
  const ids = [...state.top, ...state.bottom]
  const hidden = ids
    .map(id => source.indexOf(id))
    .filter(index => index >= 0)
    .sort((a, b) => a - b)
  const cached = centers.get(table.atoms)
  if (
    cached?.source === source &&
    cached.state === state &&
    hidden.length === cached.hidden.length &&
    hidden.every((gap, index) => gap === cached.hidden[index])
  )
    return cached.view
  const storedIndex = (index: number) => {
    for (const gap of hidden) {
      if (gap > index) break
      index++
    }
    return index
  }
  const view: RowSource = {
    ...source,
    base: source,
    count: () => source.count() - hidden.length,
    at: index => source.at(storedIndex(index)),
    byId: id => serverPinLoad(table)?.rows.get(id) ?? source.byId(id),
    indexOf: id => {
      const index = source.indexOf(id)
      return index < 0 || ids.includes(id)
        ? -1
        : index - hidden.filter(gap => gap < index).length
    },
    observe: window =>
      source.observe?.({
        ...window,
        first: storedIndex(window.first),
        last: storedIndex(window.last),
      }),
    treeAria:
      source.treeAria && (index => source.treeAria!(storedIndex(index))),
    treeLines:
      source.treeLines && (index => source.treeLines!(storedIndex(index))),
  }
  centers.set(table.atoms, { source, state, hidden, view })
  return view
}
