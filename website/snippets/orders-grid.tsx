import { DataGrid, useCreateTable } from '@tessera-grid/tessera'
import '@tessera-grid/tessera/style.css'
import { orderColumns } from './order-columns'
import type { Order } from './order-total'
import { orderPlugins } from './order-plugins'

const orders: Order[] = [
  { id: 'SO-1042', customer: 'North Pier', quantity: 3, unitPriceCents: 825 },
  { id: 'SO-1043', customer: 'Atlas Books', quantity: 8, unitPriceCents: 1890 },
  { id: 'SO-1044', customer: 'North Pier', quantity: 2, unitPriceCents: 6500 },
]

export function OrdersGrid() {
  const table = useCreateTable({
    data: orders,
    columns: orderColumns,
    plugins: [...orderPlugins],
    enableToolbar: true,
  })
  return <DataGrid table={table} height={360} />
}
