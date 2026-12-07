import { useEffect, useState } from 'react'
import Skeleton from '@mui/material/Skeleton'
import { DataGrid, useCreateTable } from '../../../index'
import { pagination, quickSearch } from '../../../plugins'
import type { UiRoleProps } from '../../../ui'

export function MaterialSkeleton({
  animation,
  ...shape
}: UiRoleProps['Skeleton']) {
  return (
    <Skeleton
      {...shape}
      variant="rounded"
      sx={{ borderRadius: 'var(--tsr-comp-skeleton-radius)' }}
      animation={animation}
      aria-hidden
      data-testid="product-skeleton"
    />
  )
}

const components = { Skeleton: MaterialSkeleton }
const columns = [{ accessorKey: 'dataset', header: 'Dataset' }]
const rows = ['Events', 'Sessions', 'Accounts', 'Devices'].map(dataset => ({
  dataset,
}))
const empty: typeof rows = []
const plugins = [quickSearch(), pagination({ initialPageSize: 3 })]
const networkDelay = () =>
  new Promise<void>(resolve => setTimeout(resolve, 2500))

export function ProductInitialSkeletonTable({
  waitForResponse = networkDelay,
}: {
  waitForResponse?: () => Promise<void>
}) {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    let current = true
    void waitForResponse().then(() => {
      if (current) setLoaded(true)
    })
    return () => {
      current = false
    }
  }, [waitForResponse])
  const table = useCreateTable({
    columns,
    plugins,
    getRowId: row => row.dataset,
    data: loaded ? rows : empty,
    loading: loaded ? false : 'initial',
    skeletonOptions: { columnControls: true },
    enableToolbar: true,
    enableStatusBar: true,
  })
  return <DataGrid table={table} components={components} height={280} />
}
