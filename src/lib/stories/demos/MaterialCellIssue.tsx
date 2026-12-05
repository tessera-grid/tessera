import { useId, useRef, useState } from 'react'
import ReportProblem from '@mui/icons-material/ReportProblem'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Popover from '@mui/material/Popover'
import Stack from '@mui/material/Stack'
import { DataGrid, useCreateTable } from '../../../index'
import { cellEditing } from '../../../plugins'
import { useGridPortalContainer, type UiRoleProps } from '../../../ui'

function MaterialIssue({
  reason,
  label,
  title = label,
  details,
  actions,
  tone = 'error',
}: UiRoleProps['CellIssue']) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const container = useGridPortalContainer()
  return (
    <>
      <IconButton
        ref={anchor}
        aria-label={label}
        aria-description={reason}
        aria-haspopup="dialog"
        aria-expanded={open}
        size="small"
        color={tone === 'error' ? 'error' : 'warning'}
        sx={{
          position: 'absolute',
          insetInlineEnd: 0,
          insetBlockStart: 0,
          width: 24,
          height: 24,
        }}
        onClick={() => setOpen(true)}
      >
        <ReportProblem sx={{ fontSize: 16 }} />
      </IconButton>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        anchorEl={() => anchor.current!}
        container={
          container &&
          (() => ('current' in container ? container.current : container))
        }
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        slotProps={{ paper: { role: 'dialog', 'aria-labelledby': titleId } }}
      >
        <Stack spacing={1} sx={{ p: 2 }}>
          <strong id={titleId}>{title}</strong>
          <span>{reason}</span>
          {details?.map(detail => (
            <span key={detail.label}>
              {detail.label}: {detail.value}
            </span>
          ))}
          <Stack direction="row" spacing={1}>
            {actions?.map(action => (
              <Button
                key={action.id}
                size="small"
                variant={action.primary ? 'outlined' : 'text'}
                color={action.tone === 'danger' ? 'error' : 'primary'}
                onClick={() => {
                  setOpen(false)
                  action.onSelect()
                }}
              >
                {action.label}
              </Button>
            ))}
          </Stack>
        </Stack>
      </Popover>
    </>
  )
}

const components = { CellIssue: MaterialIssue }
const columns = [
  { accessorKey: 'team', header: 'Team' },
  { accessorKey: 'seats', header: 'Seats (1 or more)' },
]
export function ProductCellIssueTable({
  waitForResponse,
}: {
  waitForResponse?: () => Promise<void>
}) {
  const [data, setData] = useState([{ team: 'Design', seats: 4 }])
  const table = useCreateTable({
    data,
    columns,
    getRowId: row => row.team,
    plugins: [
      cellEditing({
        canEditCell: ({ column }) => column.id === 'seats',
        onCellEdit: async ({ value, rowId }) => {
          await waitForResponse?.()
          const seats = Number(value)
          if (!Number.isSafeInteger(seats) || seats < 1)
            throw new Error('Enter a whole number of seats greater than zero.')
          setData(rows =>
            rows.map(row => (row.team === rowId ? { ...row, seats } : row)),
          )
        },
      }),
    ],
  })
  return <DataGrid table={table} components={components} height={180} />
}
