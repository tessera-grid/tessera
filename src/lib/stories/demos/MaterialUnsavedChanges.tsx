import { useId, useRef, useState } from 'react'
import { Toolbar } from '@base-ui/react/toolbar'
import Button from '@mui/material/Button'
import Popover from '@mui/material/Popover'
import Stack from '@mui/material/Stack'
import { fn } from 'storybook/test'
import { DataGrid, useCreateTable } from '../../../index'
import {
  cellEditing,
  unsavedChanges,
  type ProductUnsavedChangesPanelProps,
} from '../../../plugins'

function DraftPanel({
  open,
  onOpenChange,
  triggerLabel,
  entries,
}: ProductUnsavedChangesPanelProps) {
  const anchor = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const id = useId()
  return (
    <>
      <Button
        component={Toolbar.Button}
        size="small"
        variant="outlined"
        ref={anchor}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => onOpenChange(true)}
      >
        {triggerLabel}
      </Button>
      <Popover
        open={open}
        anchorEl={() => anchor.current!}
        onClose={() => onOpenChange(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { role: 'dialog', 'aria-labelledby': id } }}
      >
        <Stack spacing={1.5} sx={{ p: 2, minWidth: 260 }}>
          <h3 ref={heading} tabIndex={-1} id={id}>
            Unsaved changes
          </h3>
          {entries.length ? (
            entries.map(entry => (
              <Stack
                role="group"
                aria-label={entry.target || entry.label}
                key={entry.key}
                spacing={0.5}
              >
                <strong>{entry.target || entry.label}</strong>
                <span>
                  {entry.previous !== undefined && <>{entry.previous} → </>}
                  {entry.current}
                </span>
                <Stack direction="row" spacing={1}>
                  <Button
                    size="small"
                    onClick={event => {
                      entry.discard(event)
                      heading.current?.focus()
                    }}
                  >
                    Revert
                  </Button>
                  <Button size="small" variant="outlined" onClick={entry.apply}>
                    Apply
                  </Button>
                </Stack>
              </Stack>
            ))
          ) : (
            <span>No unsaved changes</span>
          )}
        </Stack>
      </Popover>
    </>
  )
}
const people = [
  { name: 'Ada', team: 'Research' },
  { name: 'Grace', team: 'Engineering' },
]
const columns = [
  { id: 'name', accessorKey: 'name', header: 'Name' },
  { id: 'team', accessorKey: 'team', header: 'Team' },
]
const panel = unsavedChanges({ components: { Panel: DraftPanel } })
export const saveDrafts = fn(
  (_cells: readonly { rowId: string; value: unknown }[]) => {},
)
export function ProductDraftTable() {
  const [data, setData] = useState(people)
  const table = useCreateTable({
    columns,
    data,
    getRowId: row => row.name,
    enableToolbar: true,
    viewSettingsToolbar: false,
    plugins: [
      cellEditing({
        saveMode: 'manual',
        canEditCell: ({ column }) => column.id === 'team',
        onCommitEdits: ({ cells }) => {
          saveDrafts(cells.map(({ rowId, value }) => ({ rowId, value })))
          setData(rows =>
            rows.map(row => {
              const update = cells.find(c => c.rowId === row.name)
              return update ? { ...row, team: String(update.value) } : row
            }),
          )
        },
      }),
      panel,
    ],
  })
  return <DataGrid table={table} height={240} />
}
