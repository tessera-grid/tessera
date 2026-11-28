export const orders = [
  { id: 'SO-1042', customer: 'North Pier', total: 24.75 },
  { id: 'SO-1043', customer: 'Atlas Books', total: 151.2 },
  { id: 'SO-1044', customer: 'North Pier', total: 130 },
  { id: 'SO-1045', customer: 'Oak Street Market', total: 86.4 },
  { id: 'SO-1046', customer: 'Linden Studio', total: 216 },
]

export function orderColumns(locale: 'en' | 'ru' = 'en') {
  return [
    {
      accessorKey: 'id',
      id: 'id',
      header: locale === 'ru' ? 'Заказ' : 'Order',
      size: 112,
      enableResizing: false,
    },
    {
      accessorKey: 'customer',
      id: 'customer',
      header: locale === 'ru' ? 'Клиент' : 'Customer',
      size: 180,
      enableResizing: true,
    },
    {
      accessorKey: 'total',
      id: 'total',
      header: locale === 'ru' ? 'Сумма' : 'Total',
      dataType: 'number' as const,
      format: { style: 'currency' as const, currency: 'USD' },
      enableSorting: true,
      enableResizing: false,
    },
  ]
}
