import {
  columnDragging,
  columnFiltering,
  columnPinning,
  columnSizing,
  columnSorting,
  columnVisibility,
  headerActionMenu,
} from '@tessera-grid/tessera/plugins'

export const orderPlugins = [
  columnSorting({ initialSorting: [{ id: 'total', desc: true }] }),
  columnFiltering(),
  columnPinning(),
  columnSizing(),
  columnDragging(),
  columnVisibility(),
  headerActionMenu(),
] as const
