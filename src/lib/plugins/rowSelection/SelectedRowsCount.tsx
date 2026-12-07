/**
 * Счётчик выбранных строк в нижней панели (ADR 0038, RS19–RS22). Не live-область:
 * выбор объявляет модель выбора тем же числом (`announceSelection`, ADR 0138, SD51).
 * Выбранные строки, которые не проходят фильтр, называются отдельно (ADR 0045, FL17).
 */
import type { RowSelectionState } from '@tanstack/react-table'

import type { StatusBarComponentProps } from '../../core/createSlots'
import { bodyEdgesOf } from '../../core/bodyEdges'
import { pluginStateKey } from '../../core/definePlugin'
import { useLocalization } from '../../core/localization'
import { allSelectionOf } from '../../core/rowSelectionAll'
import { useKeyedSlice, useTableState } from '../../core/reactivity'
import { isSkeletonShown } from '../../core/skeletonOptions'
import { StatusBarCount } from '../../ui/StatusBarCount/StatusBarCount'
import { Skeleton } from '../../ui/Skeleton'
import {
  countSelectedRows,
  selectionPartsLabel,
  selectionSummaryOf,
} from '../rowSelectionModel/selectionCount'
import { rowSelectionLabels } from './labels'
import { hasRowsView, rowsOf } from '../../core/rowEngine/rows'

import type { StatusIndicator } from '../../core/statusIndicators'

export const selectionIndicator: StatusIndicator = {
  id: 'selection',
  slices: [
    'rowSelection',
    'globalFilter',
    'columnFilters',
    'rowPinning',
    pluginStateKey('rowPinningModel'),
    pluginStateKey('serverRowModel'),
  ],
  read(table, labels) {
    const selection = table.atoms.rowSelection.get()
    const result = selectionSummaryOf(table, selection)
    const label = rowSelectionLabels(labels).selectedRowsLabel
    if (!('count' in result))
      return {
        icon: 'checkboxChecked',
        label,
        value: selectionPartsLabel(labels, result),
      }
    if (!result.count) return undefined
    const hidden = allSelectionOf(selection)
      ? 0
      : countHiddenSelectedRows(table, selection)
    return {
      icon: 'checkboxChecked',
      label,
      value: result.count - hidden,
      detail: hidden ? labels.summaryHasHidden : undefined,
    }
  },
}

export { countSelectedRows }

interface FilteredTable {
  getCoreRowModel: () => { rowsById: Record<string, unknown> }
  getFilteredRowModel?: () => { flatRows: { id: string }[] }
}

/** Выбранные строки данных, которых нет в отфильтрованной модели. */
export const countHiddenSelectedRows = (
  table: unknown,
  selection: RowSelectionState | undefined,
) => {
  const t = table as FilteredTable
  const selected = Object.keys(selection ?? {}).filter(id => selection![id])
  if (!hasRowsView(t, 'filtered') || selected.length === 0) return 0
  const core = rowsOf(t, 'core')
  const visible = new Set(
    rowsOf<{ id: string }>(t, 'filtered').flatRows.map(row => row.id),
  )
  const edges = bodyEdgesOf<{ id: string }>(table)
  if (edges) {
    for (const row of edges.top) visible.add(row.id)
    for (const row of edges.bottom) visible.add(row.id)
  }
  return selected.filter(id => !!core.byId(id) && !visible.has(id)).length
}

export const SelectedRowsCount = ({ table }: StatusBarComponentProps) => {
  const labels = useLocalization()
  // Атом среза: в нём эффективное значение, и для «всё, кроме» (ADR 0138, §9).
  const selection = useKeyedSlice<RowSelectionState>(table, 'rowSelection')
  useTableState(table, state => [state.columnFilters, state.globalFilter])
  // Итог серверной модели строк меняется с приходом блоков (ADR 0138, §9).
  useTableState(
    table,
    state =>
      (state as unknown as Record<string, unknown>)[
        pluginStateKey('serverRowModel')
      ],
  )
  if (isSkeletonShown(table)) {
    return (
      <span data-testid="selected-rows-count">
        <Skeleton width={80} height="var(--tsr-comp-skeleton-text-height)" />
      </span>
    )
  }

  const summary = selectionSummaryOf(table, selection)
  if (!('count' in summary)) {
    return (
      <StatusBarCount
        data-testid="selected-rows-count"
        full={selectionPartsLabel(labels, summary)}
        short={selectionPartsLabel(labels, summary, true)}
      />
    )
  }
  const { count } = summary
  const hidden =
    !allSelectionOf(selection) && count > 0
      ? countHiddenSelectedRows(table, selection)
      : 0

  // Пустой счётчик держит место слота: панель не теряет строку (RS21, SB14).
  if (count === 0) return <span data-testid="selected-rows-count" />
  const hiddenFull =
    hidden > 0
      ? `, ${rowSelectionLabels(labels).selectedRowsHidden(hidden)}`
      : ''
  const hiddenShort =
    hidden > 0
      ? `, ${rowSelectionLabels(labels).selectedRowsHiddenShort(hidden)}`
      : ''
  return (
    <StatusBarCount
      data-testid="selected-rows-count"
      full={rowSelectionLabels(labels).selectedRows(count) + hiddenFull}
      short={rowSelectionLabels(labels).selectedRowsShort(count) + hiddenShort}
    />
  )
}
