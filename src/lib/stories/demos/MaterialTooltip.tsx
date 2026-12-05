import { forwardRef } from 'react'
import Box from '@mui/material/Box'
import { DataGrid, useCreateTable } from '../../../index'
import { pagination } from '../../../plugins'
import type { UiRoleProps } from '../../../ui'

const MaterialTooltip = forwardRef<HTMLDivElement, UiRoleProps['Tooltip']>(
  (props, ref) => (
    <Box
      {...props}
      ref={ref}
      data-testid="material-tooltip"
      sx={{
        typography: 'caption',
        color: 'common.white',
        bgcolor: 'grey.800',
        px: 1,
        py: 0.5,
        borderRadius: 1,
        maxWidth: 300,
        overflowWrap: 'anywhere',
      }}
    />
  ),
)
MaterialTooltip.displayName = 'MaterialTooltip'
const components = { Tooltip: MaterialTooltip }
export const datasetName =
  'Quarterly customer retention by acquisition channel and billing region'
const data = [
  { dataset: datasetName },
  { dataset: 'Events' },
  { dataset: 'Sessions' },
]
const columns = [{ accessorKey: 'dataset', header: 'Dataset', size: 180 }]

export function ProductTooltipTable() {
  const table = useCreateTable({
    columns,
    data,
    getRowId: row => row.dataset,
    enableStatusBar: true,
    enableKeyboardNavigation: true,
    plugins: [pagination({ initialPageSize: 2, pageSizes: false })],
  })
  return (
    <div style={{ maxWidth: 360 }}>
      <DataGrid table={table} height={220} components={components} />
    </div>
  )
}
