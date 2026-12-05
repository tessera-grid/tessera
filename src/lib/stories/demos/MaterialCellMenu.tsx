import { useMemo, useState } from 'react'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Edit from '@mui/icons-material/Edit'
import {
  DataGrid,
  useCreateTable,
  type ContextMenuAction,
} from '../../../index'
import { contextMenu, type CellContextMenuProps } from '../../../plugins'
import { materialMenuItems } from './MaterialRowMenu'

function MaterialCellMenu({
  anchor,
  label,
  groups,
  section,
  onClose,
}: CellContextMenuProps) {
  return (
    <Menu
      open
      disableRestoreFocus
      anchorReference="anchorPosition"
      anchorPosition={{ left: anchor.x, top: anchor.y }}
      slotProps={{ list: { 'aria-label': section.title ?? label } }}
      onClose={(_, reason) => {
        if (reason === 'escapeKeyDown' && section.back()) return
        onClose({ restoreFocus: reason === 'escapeKeyDown' })
      }}
    >
      {section.depth > 0 && (
        <MenuItem onClick={() => section.back()}>Back</MenuItem>
      )}
      {section.status === 'loading' && <MenuItem disabled>Loading…</MenuItem>}
      {section.status === 'failed' && (
        <MenuItem onClick={section.retry}>Retry</MenuItem>
      )}
      {materialMenuItems(groups, () => onClose({ restoreFocus: true }))}
    </Menu>
  )
}

const columns = [
  { accessorKey: 'first', header: 'First name' },
  { accessorKey: 'last', header: 'Last name' },
]
const initial = [
  { id: 'ada', first: 'Ada', last: 'Lovelace' },
  { id: 'grace', first: 'Grace', last: 'Hopper' },
]
const getRowId = (row: (typeof initial)[number]) => row.id
export function ProductCellMenuTable() {
  const [data, setData] = useState(initial)
  const commands = useMemo(
    () => ({
      id: 'textCommands',
      contextMenuActions: [
        {
          id: 'uppercase',
          label: () => 'Convert to uppercase',
          icon: () => <Edit fontSize="small" />,
          onSelect: ({ row, column, cell }) => {
            const value = String(cell.getValue()).toUpperCase()
            setData(current =>
              current.map(record =>
                record.id === row.id
                  ? { ...record, [column.id]: value }
                  : record,
              ),
            )
          },
        } satisfies ContextMenuAction,
      ],
    }),
    [],
  )
  const table = useCreateTable({
    columns,
    data,
    getRowId,
    enableKeyboardNavigation: true,
    plugins: [
      commands,
      contextMenu({ components: { Menu: MaterialCellMenu } }),
    ],
  })
  return <DataGrid table={table} height={240} />
}
