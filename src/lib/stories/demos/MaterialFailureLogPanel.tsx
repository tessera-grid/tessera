import type { UiComponents } from '../../../ui'
import { MaterialRowMenu } from './MaterialRowMenu'
import { useId, useRef, useState } from 'react'
import ArchiveOutlined from '@mui/icons-material/ArchiveOutlined'
import Button from '@mui/material/Button'
import Popover from '@mui/material/Popover'
import Stack from '@mui/material/Stack'
import { fn } from 'storybook/test'
import {
  DataGrid,
  definePlugin,
  useCreateTable,
  type RowAction,
} from '../../../index'
import {
  failureLog,
  rowActions,
  rowActionMenu,
  type ProductFailureLogPanelProps,
} from '../../../plugins'

function MaterialFailureLogPanel(model: ProductFailureLogPanelProps) {
  const anchor = useRef<HTMLButtonElement>(null)
  const id = useId()
  const [missing, setMissing] = useState<string>()
  const heading = useRef<HTMLHeadingElement>(null)
  return (
    <>
      <Button
        ref={anchor}
        size="small"
        variant="outlined"
        color={model.count ? 'error' : 'primary'}
        aria-haspopup="dialog"
        aria-expanded={model.open}
        onClick={() => model.onOpenChange(true)}
      >
        {model.triggerLabel}
      </Button>
      <Popover
        open={model.open}
        anchorEl={() => anchor.current!}
        onClose={() => model.onOpenChange(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { role: 'dialog', 'aria-labelledby': id } }}
      >
        <Stack spacing={1.5} sx={{ p: 2, minWidth: 240 }}>
          <strong ref={heading} tabIndex={-1} id={id}>
            {model.title}
          </strong>
          {model.entries.length ? (
            model.entries.map(entry => (
              <Stack
                spacing={0.5}
                sx={{ alignItems: 'flex-start' }}
                key={entry.key}
              >
                <strong>{entry.action}</strong>
                {entry.targets.map(target => (
                  <span key={target.key}>
                    {target.label}{' '}
                    {target.show && (
                      <Button
                        size="small"
                        onClick={async event => {
                          if (!(await target.show!(event)))
                            setMissing(target.key)
                        }}
                      >
                        {model.showLabel}
                      </Button>
                    )}
                    {missing === target.key && model.missingTargetLabel}
                  </span>
                ))}
                <span>{entry.reason}</span>
                <Button
                  size="small"
                  onClick={event => {
                    ;(entry.discard ?? entry.dismiss)?.(event)
                    heading.current?.focus()
                  }}
                >
                  {entry.discard ? model.discardLabel : model.dismissLabel}
                </Button>
                {entry.retry && (
                  <Button size="small" onClick={entry.retry}>
                    {model.retryLabel}
                  </Button>
                )}
              </Stack>
            ))
          ) : (
            <span>{model.emptyLabel}</span>
          )}
        </Stack>
      </Popover>
    </>
  )
}

const records = [
  { name: 'Ada', status: 'Active' },
  { name: 'Grace', status: 'Active' },
]
const columns = [
  { id: 'name', accessorKey: 'name', header: 'Name' },
  { id: 'status', accessorKey: 'status', header: 'Status' },
]
export const onJournalArchive = fn((_rowId: string) => {})
const log = failureLog({ components: { Panel: MaterialFailureLogPanel } })
export function ProductFailureLogTable({
  journal = log,
  components,
}: {
  journal?: ReturnType<typeof failureLog>
  components?: UiComponents
}) {
  const [data, setData] = useState(records)
  const [plugins] = useState(() => {
    const attempted = new Set<string>()
    const archive: RowAction = {
      id: 'archive',
      slot: 'actionRowSlot',
      label: () => 'Archive record',
      icon: () => <ArchiveOutlined fontSize="small" />,
      target: ({ row }) => ({ row: row.id }),
      onSelect: async ({ row }) => {
        onJournalArchive(row.id)
        if (!attempted.has(row.id)) {
          attempted.add(row.id)
          throw new Error('Archive temporarily unavailable')
        }
        setData(previous =>
          previous.map(record =>
            record.name === row.id ? { ...record, status: 'Archived' } : record,
          ),
        )
      },
    }
    return [
      definePlugin()({ id: 'archiveRecords', slotActions: [archive] })(),
      rowActions({ collapsedWidth: 135 }),
      rowActionMenu({ mode: 'always', components: { Menu: MaterialRowMenu } }),
    ]
  })
  const table = useCreateTable({
    columns,
    data,
    getRowId: row => row.name,
    enableToolbar: true,
    plugins: [...plugins, journal],
  })
  return <DataGrid table={table} height={260} components={components} />
}
