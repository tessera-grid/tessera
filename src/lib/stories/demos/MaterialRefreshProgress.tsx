import { useState } from 'react'
import Button from '@mui/material/Button'
import LinearProgress from '@mui/material/LinearProgress'
import Stack from '@mui/material/Stack'
import { DataGrid, useCreateTable } from '../../../index'
import type { UiComponents, UiRoleProps } from '../../../ui'

function MaterialProgress({ label }: UiRoleProps['LinearProgress']) {
  return (
    <LinearProgress aria-label={label} data-testid="product-refresh-progress" />
  )
}
const progressComponents = { LinearProgress: MaterialProgress }
const columns = [
  { id: 'dataset', accessorKey: 'dataset', header: 'Dataset' },
  { id: 'version', accessorKey: 'version', header: 'Version' },
]
const initialRows = [
  { dataset: 'Events', version: 7 },
  { dataset: 'Sessions', version: 3 },
]
const networkDelay = () =>
  new Promise<void>(resolve => setTimeout(resolve, 1500))
export function ProductRefreshTable({
  waitForResponse = networkDelay,
  components = progressComponents,
}: {
  components?: UiComponents
  waitForResponse?: () => Promise<void>
}) {
  const [rows, setRows] = useState(initialRows)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<unknown>()
  const refresh = async () => {
    setPending(true)
    try {
      await waitForResponse()
      setError(undefined)
      setRows(current =>
        current.map(row => ({ ...row, version: row.version + 1 })),
      )
    } catch (failure) {
      setError(failure)
    } finally {
      setPending(false)
    }
  }
  const table = useCreateTable({
    columns,
    data: rows,
    getRowId: row => row.dataset,
    loading: pending ? 'refresh' : false,
    loadError: error,
    onRetry: refresh,
  })
  return (
    <Stack spacing={1}>
      <Button
        size="small"
        sx={{ alignSelf: 'flex-start' }}
        variant="outlined"
        disabled={pending}
        onClick={refresh}
      >
        Refresh data
      </Button>
      <DataGrid table={table} height={220} components={components} />
    </Stack>
  )
}
