import { defineLabels } from '../../core/localization'

/** Labels for pinned rows and their actions. */
export interface RowPinningLabels {
  pinnedRowsLabel: string
  topLabel: string
  bottomLabel: string
  group: string
  pinTop: string
  pinBottom: string
  unpin: string
  move: string
  up: string
  down: string
  sorted: string
  hasChildren: string
  unavailable: string
  limit: (max: number) => string
  hiddenByFilter: (count: number) => string
  onOtherPages: (count: number) => string
  hiddenNow: (count: number) => string
  pinnedTop: string
  pinnedBottom: string
  removed: (id: string) => string
  becameParent: (id: string) => string
}

export const rowPinningLabels = defineLabels<RowPinningLabels>()(
  'rowPinning',
  {
    pinnedRowsLabel: 'Pinned rows',
    topLabel: 'Top',
    bottomLabel: 'Bottom',
    group: 'Row pinning',
    pinTop: 'Pin to top',
    pinBottom: 'Pin to bottom',
    unpin: 'Unpin row',
    move: 'Move pinned row',
    up: 'Move up',
    down: 'Move down',
    sorted: 'Clear sorting to reorder pinned rows',
    hasChildren: 'This row has children',
    unavailable: 'Pinning is unavailable for this row',
    limit: 'Pinned rows: {max} of {max}',
    hiddenByFilter: 'Hidden by filter: {count}',
    onOtherPages: 'On other pages: {count}',
    hiddenNow: 'Currently hidden: {count}',
    pinnedTop: 'Pinned to top',
    pinnedBottom: 'Pinned to bottom',
    removed: 'Row {id} was removed and unpinned',
    becameParent: 'Row {id} has children and was unpinned',
  },
  {
    limit: ['max'],
    hiddenByFilter: ['count'],
    onOtherPages: ['count'],
    hiddenNow: ['count'],
    removed: ['id'],
    becameParent: ['id'],
  },
)

declare module '../../core/localization/pluginLabels' {
  interface PluginLabels {
    rowPinning: typeof rowPinningLabels
  }
}
