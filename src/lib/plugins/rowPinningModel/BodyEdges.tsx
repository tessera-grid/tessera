import type { VirtualItem } from '../../../vendor/tanstack-virtual/react-virtual'
import {
  rowSizeOf,
  rowNeedsOf,
  estimatedRowHeightOf,
} from '../../core/rowSizes'
import type { BodyEdgesProps } from '../../core/pluginWrappers'
import type { PinTable } from './index'
import { pinnedEdges } from './pinnedStage'
import { useLocalization } from '../../core/localization'
import { rowPinningLabels } from '../../shared/rowPinning/labels'
import styles from './BodyEdges.module.css'
import { EdgeBlock } from './EdgeBlock'
import { hasPinLoader, serverPinLoad, retryPinnedRows } from './server'
import { LoadMoreError } from '../../ui/LoadMoreError/LoadMoreError'
import { Skeleton } from '../../ui/Skeleton'

const edgeItems = new WeakMap<object, VirtualItem>()
const edgeItem = (
  row: { id: string },
  index: number,
  size: number,
): VirtualItem => {
  const previous = edgeItems.get(row)
  if (previous?.index === index && previous.size === size) return previous
  const item = { key: row.id, index, size, start: 0, end: size, lane: 0 }
  edgeItems.set(row, item)
  return item
}

export const BodyEdges = ({
  table,
  children,
  renderRow,
  rowHeight,
  stickyRows,
}: BodyEdgesProps) => {
  const t = table as unknown as PinTable
  const gridLabels = useLocalization()
  const labels = rowPinningLabels(gridLabels)
  if (t.options.getRowSource) {
    if (!hasPinLoader(t)) return children
    const load = serverPinLoad(t)
    if (load?.status !== 'ready') {
      const state = t.atoms.rowPinning.get()
      const pendingEdge = (ids: string[], side: 'top' | 'bottom') =>
        ids.length > 0 && (
          <div className={styles[side]} data-body-edge={side} role="rowgroup">
            {ids.map(id =>
              load?.status === 'failed' ? (
                <LoadMoreError
                  key={id}
                  title={gridLabels.rowsLoadFailed}
                  reason={load.error}
                  retryLabel={gridLabels.loadMoreRetry}
                  onRetry={() => retryPinnedRows(t)}
                  navigable={!!table.options.enableKeyboardNavigation}
                />
              ) : (
                <div role="row" aria-busy="true" key={id}>
                  <div role="cell">
                    <Skeleton />
                  </div>
                </div>
              ),
            )}
          </div>
        )
      return (
        <>
          {pendingEdge(state.top, 'top')}
          {children}
          {pendingEdge(state.bottom, 'bottom')}
        </>
      )
    }
  }
  const { top, bottom } = pinnedEdges(t)
  const sizeOf = (id: string) =>
    rowSizeOf(rowNeedsOf(table), id, rowHeight, estimatedRowHeightOf(table))
  const renderer = t.options.pinnedRowsRenderer
  const Renderer =
    renderer &&
    (top.length || bottom.length) &&
    'setRowDragging' in table &&
    table
      .getPluginDiagnostics()
      .some(
        entry =>
          entry.id === 'rowDragging' &&
          (entry.status === 'active' ||
            (entry.status === 'inert' && entry.reason === 'sorting')),
      )
      ? renderer
      : undefined
  const edge = (
    rows: typeof top,
    side: 'top' | 'bottom',
    offset: number,
    description: string,
  ) => {
    const render = (row: (typeof rows)[number], index: number) => {
      const path = [row.id]
      for (
        let parent = row.getParentRow();
        parent;
        parent = parent.getParentRow()
      ) {
        path.unshift(String(parent.groupingValue ?? parent.id))
      }
      return renderRow(
        row,
        edgeItem(row, index + offset, sizeOf(row.id)),
        description,
        path.length > 1 ? path.join(' › ') : undefined,
        !!Renderer,
      )
    }
    return Renderer ? (
      <Renderer table={table} rows={rows} side={side} render={render} />
    ) : (
      rows.map(render)
    )
  }
  return (
    <>
      {top.length > 0 && (
        <EdgeBlock side="top" offsetsStickyRows={stickyRows}>
          {edge(top, 'top', 0, labels.pinnedTop)}
        </EdgeBlock>
      )}
      {children}
      {bottom.length > 0 && (
        <EdgeBlock side="bottom">
          {edge(
            bottom,
            'bottom',
            top.length + table.getRowSource().count(),
            labels.pinnedBottom,
          )}
        </EdgeBlock>
      )}
    </>
  )
}
