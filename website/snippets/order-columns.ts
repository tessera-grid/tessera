import type { ColumnDef } from '@tanstack/react-table'
import type { TesseraFeatures } from '@tessera-grid/tessera'
import type { orderPlugins } from './order-plugins'
import { totalColumn, type Order } from './order-total'

export const orderColumns: ColumnDef<
  TesseraFeatures<typeof orderPlugins>,
  Order,
  unknown
>[] = [
  {
    accessorKey: 'id',
    header: 'Order',
    enableHiding: false,
    enablePinning: true,
    pinSides: 'start',
  },
  {
    accessorKey: 'customer',
    header: 'Customer',
    dataType: 'text',
    size: 220,
    minSize: 140,
    maxSize: 360,
    enableResizing: true,
    enableDragging: true,
    enableSorting: true,
  },
  totalColumn,
]
