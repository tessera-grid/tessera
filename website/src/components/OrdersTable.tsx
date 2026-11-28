import { useMemo } from 'react'
import { orders, orderColumns } from '../../snippets/first-orders'
import { DataGrid } from '../../../src/lib/grid/DataGrid'
import { useCreateTable } from '../../../src/lib/core/useCreateTable'
import { columnSizing } from '../../../src/lib/plugins/columnSizing'
import { columnSorting } from '../../../src/lib/plugins/columnSorting'
import { rowSelection } from '../../../src/lib/plugins/rowSelection'
import type { RU_LABELS } from '../../../src/lib/stories/__mocks__/localization.ru'

export function OrdersTable({
  locale,
  localization,
}: {
  locale: 'en' | 'ru'
  localization?: typeof RU_LABELS
}) {
  const columns = useMemo(() => orderColumns(locale), [locale])
  const table = useCreateTable({
    columns,
    data: orders,
    enableToolbar: false,
    enableFooter: false,
    plugins: [columnSorting(), columnSizing(), rowSelection()],
    locale: locale === 'ru' ? 'ru-RU' : 'en-US',
  })
  return <DataGrid table={table} height={306} localization={localization} />
}
