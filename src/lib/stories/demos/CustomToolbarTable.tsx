import { componentTableHeight, directory } from './componentDirectory'
import { useRef, useState } from 'react'
import { fn } from 'storybook/test'
import { MaterialGridIconButton } from './MaterialGridIconButton'
import { materialIcons } from './appearanceIcons'
import { Toolbar } from '@base-ui/react/toolbar'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Search from '@mui/icons-material/Search'
import Clear from '@mui/icons-material/Clear'
import {
  DataGrid,
  definePlugin,
  useCreateTable,
  useTableState,
  type ToolbarComponentProps,
} from '../../../index'
import {
  columnSortingModel,
  quickSearch,
  quickSearchModel,
  cellEditing,
  dataExport,
  exportFormats,
  editHistory,
  columnVisibility,
  columnFiltering,
  unsavedChanges,
  failureLog,
  type ExportRequest,
} from '../../../plugins'

function SearchControls({ table }: ToolbarComponentProps) {
  const [text, setText] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const clear = () => {
    setText('')
    table.setGlobalFilter('')
    input.current?.focus()
  }
  return (
    <Stack
      component="form"
      direction="row"
      spacing={1}
      aria-label="Person search"
      sx={{ minWidth: 0, alignItems: 'center' }}
      onSubmit={event => {
        event.preventDefault()
        table.setGlobalFilter(text.trim())
      }}
    >
      <TextField
        placeholder="Search people"
        size="small"
        value={text}
        inputRef={input}
        sx={{ width: 260, minWidth: 0 }}
        slotProps={{
          htmlInput: { 'aria-label': 'Search people', role: 'searchbox' },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Search fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: text && (
              <InputAdornment position="end">
                <IconButton
                  component={Toolbar.Button}
                  edge="end"
                  size="small"
                  aria-label="Clear search"
                  onClick={clear}
                >
                  <Clear fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
        onChange={event => setText(event.target.value)}
      />
      <Button
        component={Toolbar.Button}
        variant="contained"
        disableElevation
        type="submit"
        aria-label="Apply search"
      >
        Search
      </Button>
    </Stack>
  )
}
function SortControls({ table }: ToolbarComponentProps) {
  const order = useTableState(table, state =>
    state.sorting?.find(sort => sort.id === 'name'),
  )
  return (
    <ToggleButtonGroup
      size="small"
      color="primary"
      exclusive
      value={order ? (order.desc ? 'desc' : 'asc') : null}
      aria-label="Sort by name"
      onChange={(_, value: 'asc' | 'desc' | null) =>
        table.setSorting(value ? [{ id: 'name', desc: value === 'desc' }] : [])
      }
    >
      <ToggleButton
        component={Toolbar.Button}
        value="asc"
        aria-label="Sort A–Z"
      >
        A–Z
      </ToggleButton>
      <ToggleButton
        component={Toolbar.Button}
        value="desc"
        aria-label="Sort Z–A"
      >
        Z–A
      </ToggleButton>
    </ToggleButtonGroup>
  )
}
const toolbar = definePlugin()({
  id: 'peopleToolbar',
  slots: [
    {
      id: 'peopleSearch',
      slot: 'toolbarSlot',
      align: 'start',
      group: 'search',
      component: SearchControls,
    },
    {
      id: 'peopleOrder',
      slot: 'toolbarSlot',
      align: 'end',
      group: 'sort',
      component: SortControls,
    },
  ],
})
const data = [
  { name: 'Grace Hopper', team: 'Engineering' },
  { name: 'Annie Easley', team: 'Research' },
  { name: 'Ada Lovelace', team: 'Engineering' },
]
const columns = [
  { id: 'name', accessorKey: 'name', header: 'Name', size: 200 },
  { id: 'team', accessorKey: 'team', header: 'Team', size: 170 },
]
const getRowId = (row: (typeof data)[number]) => row.name
export function CustomToolbarTable() {
  const table = useCreateTable({
    data,
    columns,
    getRowId,
    viewSettingsToolbar: false,
    plugins: [quickSearchModel(), columnSortingModel(), toolbar()],
  })
  return <DataGrid table={table} height={220} />
}

const toolbarComponents = { ToolbarButton: MaterialGridIconButton }
export const onToolbarExported = fn((_request: ExportRequest) => {})
const exportPlugin = dataExport({
  filename: 'directory',
  formats: [exportFormats.csv(), exportFormats.xlsx()],
  onExported: onToolbarExported,
})
const toolbarIcons = {
  download: materialIcons.download,
  undo: materialIcons.undo,
  redo: materialIcons.redo,
  editHistory: materialIcons.editHistory,
  viewSettings: materialIcons.viewSettings,
  unsavedChanges: materialIcons.unsavedChanges,
  failureLog: materialIcons.failureLog,
}
export function ToolbarButtonsTable() {
  const [records, setRecords] = useState(directory)
  const table = useCreateTable({
    data: records,
    columns,
    getRowId: row => row.id,
    plugins: [
      quickSearch(),
      exportPlugin,
      editHistory(),
      columnVisibility(),
      columnFiltering(),
      unsavedChanges(),
      failureLog(),
      cellEditing({
        canEditCell: ({ column }) => column.id === 'team',
        onCellEdit: ({ rowId, value }) =>
          setRecords(current =>
            current.map(row =>
              row.id === rowId ? { ...row, team: String(value) } : row,
            ),
          ),
      }),
    ],
  })
  return (
    <DataGrid
      table={table}
      height={componentTableHeight}
      components={toolbarComponents}
      icons={toolbarIcons}
    />
  )
}
