import { DataGrid, type DataGridProps } from '@tessera-grid/tessera'
import type { UiComponents } from '@tessera-grid/tessera/ui'

interface ProductGridProps {
  table: DataGridProps['table']
  ProductCheckbox: NonNullable<UiComponents['Checkbox']>
  ProductIconButton: NonNullable<UiComponents['IconButton']>
}

export function ProductGrid({
  table,
  ProductCheckbox,
  ProductIconButton,
}: ProductGridProps) {
  return (
    <DataGrid
      table={table}
      components={{ Checkbox: ProductCheckbox, IconButton: ProductIconButton }}
    />
  )
}
