import { orderColumns } from './order-columns'

export const groupedOrderColumns: typeof orderColumns = [
  {
    id: 'orderDetails',
    header: 'Order details',
    columns: orderColumns.slice(0, 2),
  },
  orderColumns[2],
]
