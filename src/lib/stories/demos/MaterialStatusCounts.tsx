import { useState } from 'react'
import Chip from '@mui/material/Chip'
import { DataGrid, useCreateTable } from '../../../index'
import { infiniteScroll, rowSelection } from '../../../plugins'
import type { UiRoleProps } from '../../../ui'

function MaterialCount({ children }: UiRoleProps['StatusBarCount']) {
  return (
    <Chip
      component="span"
      data-testid="product-status-count"
      size="small"
      color="primary"
      variant="outlined"
      label={children}
    />
  )
}
const components = { StatusBarCount: MaterialCount }
const columns = [{ id: 'name', accessorKey: 'name', header: 'Dataset' }]
const records = Array.from({ length: 24 }, (_, i) => ({
  id: String(i + 1),
  name: 'Dataset ' + (i + 1),
}))
const firstPage = records.slice(0, 16)
const selection = rowSelection({
  selectedCount: true,
  initialRowSelection: { '1': true },
})
export function ProductStatusCountsTable() {
  const [data, setData] = useState(firstPage)
  const table = useCreateTable({
    columns,
    data,
    getRowId: row => row.id,
    rowCount: records.length,
    enableStatusBar: true,
    plugins: [
      selection,
      infiniteScroll({
        loadedCount: true,
        threshold: 0,
        hasMore: data.length < records.length,
        onLoadMore: ({ loaded }) => setData(records.slice(0, loaded + 8)),
      }),
    ],
  })
  return (
    <div
      data-testid="counter-frame"
      style={{
        width: 600,
        maxWidth: '100%',
        resize: 'horizontal',
        overflow: 'hidden',
      }}
    >
      <DataGrid table={table} height={280} components={components} />
    </div>
  )
}
