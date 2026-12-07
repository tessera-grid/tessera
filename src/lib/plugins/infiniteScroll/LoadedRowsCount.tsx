/**
 * Счётчик загруженных строк в нижней панели (ADR 0081, `loadedCount`). Не
 * live-область: приход блока объявляет сам хвост ленты.
 */
import type { StatusBarComponentProps } from '../../core/createSlots'
import { knownCount, rowCountOf } from '../../core/dataMode'
import { useLocalization } from '../../core/localization'
import { isSkeletonShown } from '../../core/skeletonOptions'
import { StatusBarCount } from '../../ui/StatusBarCount/StatusBarCount'
import { Skeleton } from '../../ui/Skeleton'
import { infiniteScrollLabels } from './labels'
import { rowsOf } from '../../core/rowEngine/rows'

import type { StatusIndicator } from '../../core/statusIndicators'
export const loadedIndicator: StatusIndicator = {
  id: 'loaded',
  slices: [],
  read(table, labels) {
    const strings = infiniteScrollLabels(labels)
    const total = knownCount(rowCountOf(table))
    const loaded = rowsOf(table, 'core').rows.length
    return {
      icon: 'exportRowsAll',
      label: strings.loadedRowsLabel,
      value:
        total !== undefined && loaded < total
          ? strings.rowsInTableOf(loaded, total)
          : loaded,
    }
  },
}

export const LoadedRowsCount = ({ table }: StatusBarComponentProps) => {
  const labels = useLocalization()
  if (isSkeletonShown(table)) {
    return (
      <span data-testid="loaded-rows-count">
        <Skeleton width={80} height="var(--tsr-comp-skeleton-text-height)" />
      </span>
    )
  }
  const rowCount = knownCount(rowCountOf(table))
  const loaded = rowsOf(table, 'core').rows.length
  return (
    <StatusBarCount
      data-testid="loaded-rows-count"
      full={
        rowCount === undefined
          ? infiniteScrollLabels(labels).loadedRows(loaded)
          : infiniteScrollLabels(labels).loadedRowsOf(loaded, rowCount)
      }
      short={
        rowCount === undefined
          ? infiniteScrollLabels(labels).loadedRowsShort(loaded)
          : infiniteScrollLabels(labels).loadedRowsOfShort(loaded, rowCount)
      }
    />
  )
}
