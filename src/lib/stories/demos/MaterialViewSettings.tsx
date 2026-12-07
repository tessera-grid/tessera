import { useId, useRef, useState } from 'react'
import { Toolbar } from '@base-ui/react/toolbar'
import Button from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import ListItemText from '@mui/material/ListItemText'
import ListItemIcon from '@mui/material/ListItemIcon'
import { fn } from 'storybook/test'
import IndeterminateCheckBox from '@mui/icons-material/IndeterminateCheckBox'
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
import {
  columnSorting,
  columnVisibility,
  quickSearch,
  useColumnVisibilityController,
  type ColumnVisibilityItem,
} from '../../../plugins'

function columnItems(
  nodes: readonly ColumnVisibilityItem[],
  path = '',
): React.ReactElement[] {
  return nodes.flatMap((node, index) => {
    const key = `${path}/${index}-${node.id}`
    const checked = node.state === 'checked'
    const mixed = node.state === 'indeterminate'
    const Icon = mixed
      ? IndeterminateCheckBox
      : checked
        ? CheckBox
        : CheckBoxOutlineBlank
    return [
      <MenuItem
        key={key}
        role="menuitemcheckbox"
        aria-checked={mixed ? 'mixed' : checked}
        disabled={node.disabled}
        sx={{ pl: 2 + node.depth * 2 }}
        onClick={event => node.toggle(sourceOf(event))}
      >
        <ListItemIcon>
          <Icon fontSize="small" />
        </ListItemIcon>
        {node.label}
      </MenuItem>,
      ...columnItems(node.children, key),
    ]
  })
}

function ViewSettings({ table }: ToolbarComponentProps) {
  const visibility = useColumnVisibilityController(table)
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
          ? [
              ...columnItems(visibility.root.children),
              <MenuItem
                key="reset"
                onClick={event => visibility.reset(sourceOf(event))}
              >
                Reset
              </MenuItem>,
            ]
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
  { name: 'Ada', team: 'Research', region: 'West' },
  { name: 'Grace', team: 'Engineering', region: 'East' },
]
const columns = [
  { id: 'name', accessorKey: 'name', header: 'Name', enableHiding: false },
  {
    id: 'organization',
    header: 'Organization',
    columns: [
      { id: 'team', accessorKey: 'team', header: 'Team' },
      { id: 'region', accessorKey: 'region', header: 'Region' },
    ],
  },
]
export const onToggleColumnVisibility = fn()
export function ProductViewSettingsTable() {
  const table = useCreateTable({
    data: people,
    columns,
    getRowId: row => row.name,
    enableToolbar: true,
    viewSettingsToolbar: false,
    plugins: [
      quickSearch({ toolbar: false, initialGlobalFilter: 'Ada' }),
      columnVisibility({ onToggleColumnVisibility }),
      columnSorting({ initialSorting: [{ id: 'name', desc: false }] }),
      toolbar,
    ],
  })
  return <DataGrid table={table} height={240} />
}
