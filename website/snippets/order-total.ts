export interface Order {
  id: string
  customer: string
  quantity: number
  unitPriceCents: number
}

export const totalColumn = {
  id: 'total',
  header: 'Total',
  accessorFn: (order: Order) => (order.quantity * order.unitPriceCents) / 100,
  dataType: 'number',
  format: { style: 'currency', currency: 'USD' },
  enableSorting: true,
  enableDragging: true,
} as const
