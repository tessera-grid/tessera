import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import { fn } from 'storybook/test'
import { DataGrid, useCreateTable } from '../../../index'
import { infiniteScroll } from '../../../plugins'
import type { UiRoleProps } from '../../../ui'

function LoadMoreAlert({
  title,
  reason,
  retryLabel,
  onRetry,
  onRetryKeyDown,
  retryProps,
}: UiRoleProps['LoadMoreErrorContent']) {
  return (
    <Alert
      severity="error"
      sx={{ alignItems: 'center', textAlign: 'start' }}
      action={
        <Button
          {...retryProps}
          color="inherit"
          size="small"
          onClick={onRetry}
          onKeyDown={onRetryKeyDown}
        >
          {retryLabel}
        </Button>
      }
    >
      <strong>{title}</strong>
      {reason && <div>{reason}</div>}
    </Alert>
  )
}
const components = { LoadMoreErrorContent: LoadMoreAlert }
const columns = [
  { id: 'name', accessorKey: 'name', header: 'Name' },
  { id: 'team', accessorKey: 'team', header: 'Team' },
]
const records = [
  { name: 'Ada Lovelace', team: 'Research' },
  { name: 'Grace Hopper', team: 'Engineering' },
  { name: 'Annie Easley', team: 'Engineering' },
  { name: 'Mary Jackson', team: 'Research' },
]
const firstPage = records.slice(0, 2)
export const requestNextPage = fn((_offset: number) => {})
export function ProductLoadMoreTable() {
  const [data, setData] = useState(firstPage)
  const [failed, setFailed] = useState(false)
  const table = useCreateTable({
    columns,
    data,
    getRowId: row => row.name,
    rowCount: records.length,
    enableKeyboardNavigation: true,
    plugins: [
      infiniteScroll({
        hasMore: data.length < records.length,
        onLoadMore: async ({ loaded, signal }) => {
          requestNextPage(loaded)
          await new Promise(resolve => setTimeout(resolve, 350))
          if (signal.aborted) return
          if (!failed) {
            setFailed(true)
            throw new Error('The next page is temporarily unavailable.')
          }
          setData(rows => rows.concat(records.slice(loaded, loaded + 2)))
        },
      }),
    ],
  })
  return <DataGrid table={table} height={285} components={components} />
}
