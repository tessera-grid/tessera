import { useId, useRef, useState } from 'react'
import Button from '@mui/material/Button'
import Popover from '@mui/material/Popover'
import Stack from '@mui/material/Stack'
import { Toolbar } from '@base-ui/react/toolbar'
import {
  DataGrid,
  definePlugin,
  useCreateTable,
  type ToolbarComponentProps,
} from '../../../index'
import { cellEditing, editHistory, useEditHistory } from '../../../plugins'

function HistoryControls({ table }: ToolbarComponentProps) {
  const { entries, position, busy } = useEditHistory(table)
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const id = useId()
  return (
    <Stack
      direction="row"
      spacing={0.5}
      sx={{ '& [aria-disabled="true"]': { color: 'text.disabled' } }}
    >
      <Button
        component={Toolbar.Button}
        size="small"
        aria-disabled={busy || position === 0}
        onClick={() => {
          if (!busy && position > 0) void table.undo()
        }}
      >
        Undo
      </Button>
      <Button
        component={Toolbar.Button}
        size="small"
        aria-disabled={busy || position === entries.length}
        onClick={() => {
          if (!busy && position < entries.length) void table.redo()
        }}
      >
        Redo
      </Button>
      <Button
        component={Toolbar.Button}
        size="small"
        ref={anchor}
        variant="outlined"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        History
      </Button>
      <Popover
        open={open}
        anchorEl={() => anchor.current!}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { role: 'dialog', 'aria-labelledby': id } }}
      >
        <Stack spacing={1} sx={{ p: 2, minWidth: 220 }}>
          <strong id={id}>Edit history</strong>
          {entries.length ? (
            <ol>
              {entries.map((entry, i) => (
                <li key={entry.id}>
                  {entry.label} · {i < position ? 'Applied' : 'Undone'}
                </li>
              ))}
            </ol>
          ) : (
            <span>No edits yet</span>
          )}
        </Stack>
      </Popover>
    </Stack>
  )
}
const toolbar = definePlugin()({
  id: 'productEditHistory',
  slots: [
    {
      id: 'historyControls',
      slot: 'toolbarSlot',
      group: 'history',
      component: HistoryControls,
    },
  ],
})()
const history = editHistory({ toolbar: false, historyPanel: false })
const columns = [
  { id: 'name', accessorKey: 'name', header: 'Name' },
  { id: 'team', accessorKey: 'team', header: 'Team' },
]
const people = [
  { name: 'Ada', team: 'Research' },
  { name: 'Grace', team: 'Engineering' },
]
export function ProductHistoryTable() {
  const [data, setData] = useState(people)
  const table = useCreateTable({
    columns,
    data,
    getRowId: row => row.name,
    enableToolbar: true,
    viewSettingsToolbar: false,
    plugins: [
      cellEditing({
        canEditCell: ({ column }) => column.id === 'team',
        onCellEdit: ({ rowId, value }) =>
          setData(rows =>
            rows.map(row =>
              row.name === rowId ? { ...row, team: String(value) } : row,
            ),
          ),
      }),
      history,
      toolbar,
    ],
  })
  return <DataGrid table={table} height={240} />
}
