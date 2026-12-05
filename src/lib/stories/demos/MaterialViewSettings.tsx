import { useId, useRef, useState } from 'react'
import { Toolbar } from '@base-ui/react/toolbar'
import Button from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import ListItemText from '@mui/material/ListItemText'
import ListItemIcon from '@mui/material/ListItemIcon'
import CheckBox from '@mui/icons-material/CheckBox'
import CheckBoxOutlineBlank from '@mui/icons-material/CheckBoxOutlineBlank'
import {
  DataGrid,
  definePlugin,
  useCreateTable,
  useLocalization,
  useVisibleViewSettingsSections,
  sourceOf,
  type ToolbarComponentProps,
} from '../../../index'
import { columnSorting, columnVisibility, quickSearch } from '../../../plugins'

function ViewSettings({ table }: ToolbarComponentProps) {
  const sections = useVisibleViewSettingsSections(table)
  const labels = useLocalization()
  const [open, setOpen] = useState(false)
  const [sectionId, setSectionId] = useState<string>()
  const current = sections.find(
    section =>
      section.id === sectionId &&
      (section.id === 'columns' || section.active(table)),
  )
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
        onClick={() => {
          setSectionId(undefined)
          setOpen(true)
        }}
      >
        {labels.viewSettings}
      </Button>
      <Menu
        open={open}
        anchorEl={() => anchor.current!}
        onClose={() => setOpen(false)}
        slotProps={{ list: { 'aria-labelledby': id } }}
      >
        {current && (
          <MenuItem onClick={() => setSectionId(undefined)}>
            {labels.menuBack(current.label(labels))}
          </MenuItem>
        )}
        {!current &&
          sections.map(section => (
            <MenuItem
              key={section.id}
              aria-label={section.label(labels)}
              disabled={
                section.id !== 'columns' &&
                !section.levels?.(table, labels).length
              }
              onClick={() => setSectionId(section.id)}
            >
              <ListItemText
                primary={section.label(labels)}
                secondary={section.value(table, labels)}
              />
            </MenuItem>
          ))}
        {current?.id === 'columns'
          ? table
              .getAllLeafColumns()
              .filter(column => !column.getIsActionsColumn?.())
              .map(column => {
                const checked = column.getIsVisible()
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
              })
          : current?.levels?.(table, labels).map(level => (
              <MenuItem
                key={level.id}
                onClick={event => level.remove(sourceOf(event))}
              >
                <ListItemText
                  primary={level.removeLabel}
                  secondary={level.description ?? level.label}
                />
              </MenuItem>
            ))}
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
    plugins: [
      quickSearch({ toolbar: false, initialGlobalFilter: 'Ada' }),
      columnVisibility(),
      columnSorting({ initialSorting: [{ id: 'name', desc: false }] }),
      toolbar,
    ],
  })
  return <DataGrid table={table} height={240} />
}
