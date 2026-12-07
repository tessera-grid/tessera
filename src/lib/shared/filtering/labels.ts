/** Подписи `filtering` (ADR 0182, §8): ключи словаря таблицы `filtering.<ключ>`. */
import { defineLabels } from '../../core/localization'

export interface FilteringLabels {
  tableSearchQuery: (query: string) => string
  /** Short counter forms in a narrow status bar (ADR 0083, TX6); never truncated */
  filteredRowsShort: (shown: number, total: number) => string
  /** Stub of an empty filtering result */
  noRowsMatchFilters: string
  /** Clear all filters (summary, empty-result stub) */
  resetFilters: string
  /** "Showing N of M" in the status bar */
  matchingRows: string
  matchingRowsOf: (shown: number, total: number) => string
  filteredRows: (shown: number, total: number) => string
}

export const filteringLabels = defineLabels<FilteringLabels>()(
  'filtering',
  {
    tableSearchQuery: 'Table search: “{query}”',
    filteredRowsShort: '{shown} / {total}',
    noRowsMatchFilters: 'No rows match the filters',
    resetFilters: 'Reset filters',
    matchingRows: 'Matching rows',
    matchingRowsOf: '{shown} of {total}',
    filteredRows: 'Showing {shown} of {total}',
  },
  {
    tableSearchQuery: ['query'],
    filteredRowsShort: ['shown', 'total'],
    matchingRowsOf: ['shown', 'total'],
    filteredRows: ['shown', 'total'],
  },
)

declare module '../../core/localization/pluginLabels' {
  interface PluginLabels {
    filtering: typeof filteringLabels
  }
}
