import type { RowData, Table, TableFeatures } from '../types'
import { useTableState } from './reactivity'
import {
  shownViewSettingsSections,
  viewSettingsSectionsOf,
} from './viewSettings'

/** Read the visible plugin sections in grid order and subscribe to their declared state slices, including those of currently hidden sections. */
export function useVisibleViewSettingsSections<
  F extends TableFeatures,
  D extends RowData,
>(table: Table<F, D>) {
  const sections = viewSettingsSectionsOf(table)
  const slices = [...new Set(sections.flatMap(section => section.slices))]
  useTableState(table, state =>
    slices.map(slice => (state as unknown as Record<string, unknown>)[slice]),
  )
  return shownViewSettingsSections(table, sections)
}
