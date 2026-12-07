import { useMemo } from 'react'
import type { Table } from '../../types'
import { reportAction, type DebugActionSource } from '../../core/debugActions'
import { useTableState } from '../../core/reactivity'
import {
  buildColumnTree,
  filterColumnTree,
  getCheckState,
  getRootNode,
  getToggle,
  countVisibleColumns,
  labelOf,
  type ColumnTreeNode,
  type CheckState,
} from './columnTree'
import {
  setColumnsVisible,
  resetColumnsVisibility,
  type VisibilityControlTable,
} from './applyVisibility'
import { announceKeptTransforms } from './hiddenTransforms'

/** One displayed group, leaf or the root of a column visibility panel. */
export interface ColumnVisibilityItem {
  readonly id: string
  readonly label: string
  readonly depth: number
  readonly children: readonly ColumnVisibilityItem[]
  readonly state: CheckState
  readonly disabled: boolean
  /** Toggle the eligible leaves together. Returns only the changes applied. */
  toggle(
    source?: DebugActionSource,
  ): { columnIds: string[]; visible: boolean } | null
}

/** The same ordered tree and visibility commands used by the built-in Columns panel. */
export function useColumnVisibilityController(
  table: Table<any, any>,
  query = '',
) {
  const { pinning } = useTableState(table, state => ({
    visibility: state.columnVisibility,
    order: state.columnOrder,
    pinning: state.columnPinning,
  }))
  const control = table as unknown as VisibilityControlTable
  const leaves = control.getAllLeafColumns()
  const tree = useMemo(
    () => buildColumnTree({ getAllLeafColumns: () => leaves }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- getIsPinned reads the current pinning slice.
    [leaves, pinning],
  )
  const root = useMemo(() => {
    function item(node: ColumnTreeNode): ColumnVisibilityItem {
      return {
        id: node.id,
        label: node.label,
        depth: node.depth,
        children: node.children.map(item),
        get state() {
          return getCheckState(node)
        },
        get disabled() {
          return !node.leaves.some(leaf => leaf.getCanHide())
        },
        toggle(source) {
          const change = getToggle(node)
          if (!change) return null
          reportAction(table, {
            plugin: 'columnVisibility',
            action: node.depth < 0 ? 'toggleAll' : 'toggleColumn',
            detail: change,
            source,
          })
          setColumnsVisible(control, change.columnIds, change.visible)
          if (!change.visible) {
            const byId = table.getAllLeafColumnsById()
            announceKeptTransforms(
              table,
              change.columnIds.map(id => ({
                id,
                label: byId[id] ? labelOf(byId[id]) : id,
              })),
            )
          }
          return change
        },
      }
    }
    return item(getRootNode(filterColumnTree(tree, query)))
  }, [tree, query, control, table])
  return {
    root,
    visibleCount: countVisibleColumns(control),
    reset(source?: DebugActionSource) {
      reportAction(table, {
        plugin: 'columnVisibility',
        action: 'reset',
        source,
      })
      resetColumnsVisibility(control)
    },
  }
}
