import { pluginStateKey } from '../../core/definePlugin'
import { DRAFTS_KEY } from '../../core/drafts/drafts'
import { useKeyedSlice } from '../../core/reactivity'
import { ID, type EditHistoryState } from './history'

// Draft changes also affect the unsaved flag of existing history entries.
export function useHistoryUpdates(table: unknown) {
  useKeyedSlice(table, pluginStateKey(ID))
  useKeyedSlice(table, DRAFTS_KEY)
}

/** Subscribe to the table's localized edit history, its current position and pending steps. */
export function useEditHistory(table: {
  getHistory: () => EditHistoryState
}): EditHistoryState {
  useHistoryUpdates(table)
  return table.getHistory()
}
