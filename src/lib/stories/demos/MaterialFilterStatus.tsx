import { useState } from 'react'
import ReportProblem from '@mui/icons-material/ReportProblem'
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import { DataGrid, useCreateTable } from '../../../index'
import { columnFiltering } from '../../../plugins'
import type { UiRoleProps } from '../../../ui'
import {
  queryFiltering,
  SERVER_DATA,
  type ServerFilters,
} from './filteringDemos'

function MaterialStatusIcon({
  reason,
  tone = 'error',
  icon,
  ...bindings
}: UiRoleProps['StatusIcon']) {
  return (
    <Tooltip title={reason}>
      <Box
        {...bindings}
        component="span"
        role="img"
        aria-label={reason}
        tabIndex={0}
        sx={{
          display: 'inline-flex',
          color: tone === 'error' ? 'error.main' : 'text.secondary',
        }}
      >
        {tone === 'error' ? <ReportProblem sx={{ fontSize: 18 }} /> : icon}
      </Box>
    </Tooltip>
  )
}

const components = { StatusIcon: MaterialStatusIcon }
const columns = [
  { id: 'name', accessorKey: 'name', header: 'Name', size: 160 },
  { id: 'city', accessorKey: 'city', header: 'City', size: 140 },
]

export function ProductFilterStatusTable() {
  const [data, setData] = useState(SERVER_DATA)
  const [onFilterChange] = useState(() => {
    let firstRequest = true
    return async (filters: ServerFilters) => {
      if (firstRequest) {
        firstRequest = false
        throw new Error('The filter service is unavailable.')
      }
      setData(queryFiltering(filters, '', []))
    }
  })
  const table = useCreateTable({
    columns,
    data,
    getRowId: row => row.id,
    dataMode: { filtering: 'server' },
    plugins: [columnFiltering({ onFilterChange })],
  })
  return <DataGrid table={table} components={components} height={280} />
}
