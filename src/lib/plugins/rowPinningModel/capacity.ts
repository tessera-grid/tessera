import type { PinTable } from './index'

const reservations = new WeakMap<PinTable['atoms']['rowPinning'], Set<string>>()

export const reservePin = (table: PinTable, id: string) => {
  const atom = table.atoms.rowPinning
  let ids = reservations.get(atom)
  if (!ids) reservations.set(atom, (ids = new Set()))
  ids.add(id)
}

export const releasePin = (table: PinTable, id: string) => {
  reservations.get(table.atoms.rowPinning)?.delete(id)
}

export const pinLimitReached = (table: PinTable, id: string) => {
  const atom = table.atoms.rowPinning
  const state = atom.get()
  const reserved = reservations.get(atom)
  if (reserved?.has(id)) return false
  let count = state.top.length + state.bottom.length
  for (const rowId of reserved ?? []) {
    if (!state.top.includes(rowId) && !state.bottom.includes(rowId)) count++
  }
  return count >= table.options.maxPinnedRows
}
