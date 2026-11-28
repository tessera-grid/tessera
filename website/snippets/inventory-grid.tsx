import { DataGrid, useCreateTable } from '@tessera-grid/tessera'
import '@tessera-grid/tessera/style.css'

interface StockItem {
  sku: string
  product: string
  available: number
}

const columns = [
  { accessorKey: 'sku', header: 'SKU', size: 110 },
  { accessorKey: 'product', header: 'Product', size: 220 },
  { accessorKey: 'available', header: 'On hand', dataType: 'number' },
]

interface InventoryProps {
  items?: StockItem[]
  pending: boolean
  error?: Error
  reload: () => Promise<void>
}

const emptyItems: StockItem[] = []

export function Inventory({ items, pending, error, reload }: InventoryProps) {
  const table = useCreateTable({
    columns,
    data: items ?? emptyItems,
    getRowId: item => item.sku,
    rowHeight: 36,
    loading: pending ? (items === undefined ? 'initial' : 'refresh') : false,
    loadError: error,
    onRetry: reload,
  })

  return <DataGrid table={table} height={320} />
}
