import type { StoryProps } from '../DataGridStory.types'

export const appearanceFeatures = {
  enableQuickSearch: true,
  enableDataExport: true,
  enableColumnVisibility: true,
  enableColumnFiltering: true,
  enableColumnSorting: true,
  enableColumnSizing: true,
  enableColumnDragging: true,
  enableColumnPinning: true,
  enableHeaderActionMenu: true,
  enableRowSelection: true,
  enableRowExpanding: true,
  enableRowGrouping: true,
  enableRowDragging: true,
  enableRowActions: true,
  enableRowActionMenu: true,
  enableCellEditing: true,
  enableEditHistory: true,
  enableCellSelection: true,
  enableContextMenu: true,
  enablePagination: true,
} satisfies Partial<StoryProps>
