import { useId, useRef, useState } from 'react'
import { Toolbar } from '@base-ui/react/toolbar'
import Button from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import CheckBox from '@mui/icons-material/CheckBox'
import CheckBoxOutlineBlank from '@mui/icons-material/CheckBoxOutlineBlank'
import {
  DataGrid,
  definePlugin,
  useCreateTable,
  useSlice,
  type ToolbarComponentProps,
} from '../../../index'

function ViewSettings({ table }: ToolbarComponentProps) {
  const visibility = useSlice(table, 'columnVisibility')
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const id = useId()
  return (
    <>
      <Button
        component={Toolbar.Button}
        ref={anchor}
        id={id}
        size="small"
        variant="outlined"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        View settings
      </Button>
      <Menu
        open={open}
        anchorEl={() => anchor.current!}
        onClose={() => setOpen(false)}
        slotProps={{ list: { 'aria-labelledby': id } }}
      >
        {table
          .getAllLeafColumns()
          .filter(column => !column.getIsActionsColumn?.())
          .map(column => {
            const checked = visibility[column.id] !== false
            return (
              <MenuItem
                key={column.id}
                role="menuitemcheckbox"
                aria-checked={checked}
                disabled={!column.getCanHide()}
                onClick={() => column.toggleVisibility(!checked)}
              >
                <ListItemIcon>
                  {checked ? (
                    <CheckBox fontSize="small" />
                  ) : (
                    <CheckBoxOutlineBlank fontSize="small" />
                  )}
                </ListItemIcon>
                {typeof column.columnDef.header === 'string'
                  ? column.columnDef.header
                  : column.id}
              </MenuItem>
            )
          })}
      </Menu>
    </>
  )
}
const toolbar = definePlugin()({
  id: 'productViewSettings',
  slots: [
    {
      id: 'viewSettingsMenu',
      slot: 'toolbarSlot',
      group: 'view',
      component: ViewSettings,
    },
  ],
})()
const people = [
  { name: 'Ada', team: 'Research' },
  { name: 'Grace', team: 'Engineering' },
]
const columns = [
  { id: 'name', accessorKey: 'name', header: 'Name', enableHiding: false },
  { id: 'team', accessorKey: 'team', header: 'Team' },
]
export function ProductViewSettingsTable() {
  const table = useCreateTable({
    data: people,
    columns,
    getRowId: row => row.name,
    enableToolbar: true,
    viewSettingsToolbar: false,
    plugins: [toolbar],
  })
  return <DataGrid table={table} height={240} />
}
