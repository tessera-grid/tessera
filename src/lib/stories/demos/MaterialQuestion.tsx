import { useId, useState } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogTitle from '@mui/material/DialogTitle'
import { fn } from 'storybook/test'
import { DataGrid, useCreateTable } from '../../../index'
import {
  cellEditing,
  cellSelection,
  type CellEditBatch,
} from '../../../plugins'
import { useGridPortalContainer, type UiRoleProps } from '../../../ui'

function MaterialQuestion({
  title,
  confirmLabel,
  declineLabel,
  onConfirm,
  onDecline,
  danger,
  focusOnShow = 'decline',
}: UiRoleProps['Question']) {
  const id = useId()
  const container = useGridPortalContainer()
  return (
    <Dialog
      open
      aria-labelledby={id}
      onClose={onDecline}
      container={
        container &&
        (() => ('current' in container ? container.current : container))
      }
    >
      <DialogTitle id={id}>{title}</DialogTitle>
      <DialogActions>
        <Button
          autoFocus={focusOnShow === 'decline'}
          color={danger === 'decline' ? 'error' : 'inherit'}
          onClick={onDecline}
        >
          {declineLabel}
        </Button>
        <Button
          autoFocus={focusOnShow === 'confirm'}
          variant="contained"
          color={danger === 'confirm' ? 'error' : 'primary'}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
const components = { Question: MaterialQuestion }
const columns = [
  { accessorKey: 'dataset', header: 'Dataset' },
  { accessorKey: 'status', header: 'Status' },
]
const initialRows = ['Events', 'Sessions', 'Accounts', 'Invoices'].map(
  dataset => ({ dataset, status: 'Draft' }),
)
export const onBulkCommit = fn((_batch: CellEditBatch) => {})
export function ProductQuestionTable() {
  const [data, setData] = useState(initialRows)
  const table = useCreateTable({
    data,
    columns,
    getRowId: row => row.dataset,
    enableKeyboardNavigation: true,
    writeLimits: { confirm: 2 },
    plugins: [
      cellSelection(),
      cellEditing({
        canEditCell: ({ column }) => column.id === 'status',
        onCommitEdits: batch => {
          onBulkCommit(batch)
          const changes = new Map(
            batch.cells.map(cell => [cell.rowId, String(cell.value)]),
          )
          setData(rows =>
            rows.map(row =>
              changes.has(row.dataset)
                ? { ...row, status: changes.get(row.dataset)! }
                : row,
            ),
          )
        },
      }),
    ],
  })
  return <DataGrid table={table} height={260} components={components} />
}
