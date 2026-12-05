import { useEffect, useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import { DataGrid, useCreateTable, type StubsOverride } from '../../../index'

const stubs: StubsOverride = {
  loadError: ({ error, action }) => (
    <Alert
      severity="error"
      role="group"
      aria-label="Datasets unavailable"
      action={
        action && (
          <Button size="small" color="inherit" onClick={action}>
            Retry
          </Button>
        )
      }
    >
      <strong>Datasets unavailable</strong>
      <div>{error instanceof Error ? error.message : String(error)}</div>
    </Alert>
  ),
}

const columns = [{ accessorKey: 'dataset', header: 'Dataset' }]
const rows = [{ dataset: 'Events' }, { dataset: 'Sessions' }]
const empty: typeof rows = []
const networkDelay = () =>
  new Promise<void>(resolve => setTimeout(resolve, 800))

async function firstPage(
  attempt: number,
  waitForResponse: () => Promise<void>,
) {
  await waitForResponse()
  if (attempt === 0) throw new Error('The dataset service did not respond.')
  return rows
}

export function ProductInitialLoadErrorTable({
  waitForResponse = networkDelay,
}: {
  waitForResponse?: () => Promise<void>
}) {
  const [attempt, setAttempt] = useState(0)
  const [data, setData] = useState<typeof rows>()
  const [error, setError] = useState<unknown>()
  useEffect(() => {
    let current = true
    void firstPage(attempt, waitForResponse).then(
      result => {
        if (current) setData(result)
      },
      failure => {
        if (current) setError(failure)
      },
    )
    return () => {
      current = false
    }
  }, [attempt, waitForResponse])
  const table = useCreateTable({
    columns,
    data: data ?? empty,
    getRowId: row => row.dataset,
    loading: data === undefined && error === undefined ? 'initial' : false,
    loadError: error,
    onRetry: () => {
      setError(undefined)
      setAttempt(previous => previous + 1)
    },
  })
  return <DataGrid table={table} height={240} stubs={stubs} />
}
