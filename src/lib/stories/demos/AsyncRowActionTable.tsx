import { componentTableHeight, directory } from './componentDirectory'
import type { ComponentType, CSSProperties } from 'react'
import ArchiveOutlined from '@mui/icons-material/ArchiveOutlined'
import { fn } from 'storybook/test'
import {
  DataGrid,
  definePlugin,
  useCreateTable,
  type RowAction,
} from '../../../index'
import {
  rowActionMenu,
  rowActions,
  type RowActionMenuProps,
} from '../../../plugins'
import {
  MaterialActionButton,
  MaterialMenuContent,
} from './MaterialActionComponents'
import { materialIcons } from './appearanceIcons'

const records = [
  { name: 'Ada', team: 'Engineering' },
  { name: 'Grace', team: 'Design' },
  ...directory.slice(2),
]
const columns = [
  { id: 'name', accessorKey: 'name', header: 'Name' },
  { id: 'team', accessorKey: 'team', header: 'Team' },
]
const getRowId = (record: (typeof records)[number]) => record.name
export const requestArchive = fn(
  (name: string, signal?: AbortSignal) =>
    new Promise<void>((resolve, reject) => {
      if (signal?.aborted) {
        resolve()
        return
      }
      const cancel = () => {
        clearTimeout(timer)
        resolve()
      }
      const timer = setTimeout(() => {
        signal?.removeEventListener('abort', cancel)
        reject(
          new Error('Archive denied: ' + name + ' still owns active work.'),
        )
      }, 2500)
      signal?.addEventListener('abort', cancel, { once: true })
    }),
)
const archive: RowAction = {
  id: 'archive',
  slot: 'actionRowSlot',
  icon: () => <ArchiveOutlined fontSize="small" />,
  label: () => 'Archive record',
  onSelect: ({ row }, _event, intent) => requestArchive(row.id, intent?.signal),
  target: ({ row }) => ({ row: row.id }),
}
const archivePlugin = definePlugin()({
  id: 'archiveRecords',
  slotActions: [archive],
})
const persistentArchive = definePlugin()({
  id: 'archiveRecords',
  slotActions: [{ ...archive, closeOnSelect: false }],
})
const flashDuration = { '--tsr-comp-flash-duration': '4s' } as CSSProperties
export function AsyncRowActionTable({
  menu,
}: { menu?: ComponentType<RowActionMenuProps> } = {}) {
  const table = useCreateTable({
    columns,
    data: records,
    getRowId,
    plugins: [
      menu ? persistentArchive() : archivePlugin(),
      rowActions(menu ? { collapsedWidth: 135 } : {}),
      rowActionMenu({
        mode: 'always',
        components: menu ? { Menu: menu } : undefined,
      }),
    ],
  })
  return (
    <DataGrid
      table={table}
      icons={materialIcons}
      height={componentTableHeight}
      style={flashDuration}
      components={{
        IconButton: MaterialActionButton,
        MenuItemContent: MaterialMenuContent,
      }}
    />
  )
}
