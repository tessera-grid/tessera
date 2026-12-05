import { useId, useRef, useState } from 'react'
import Button from '@mui/material/Button'
import Popover from '@mui/material/Popover'
import TextField from '@mui/material/TextField'
import Stack from '@mui/material/Stack'
import { fn } from 'storybook/test'
import { DataGrid, useCreateTable } from '../../../index'
import {
  dataExport,
  exportFormats,
  rowSelection,
  type ExportRequest,
  type ProductExportPanelProps,
} from '../../../plugins'

function MaterialExportPanel(model: ProductExportPanelProps) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const fields = [
    ['format', model.labels.exportFormat, model.formats],
    ['rows', model.labels.exportRows, model.rows],
    ['columns', model.labels.exportColumns, model.columns],
  ] as const
  return (
    <>
      <Button
        ref={anchor}
        size="small"
        variant="outlined"
        disabled={model.disabled}
        aria-haspopup={model.direct ? undefined : 'dialog'}
        aria-expanded={model.direct ? undefined : open}
        aria-busy={model.busy}
        color={model.failed ? 'error' : 'primary'}
        onClick={() => {
          if (model.busy && model.cancel) model.cancel()
          else if (model.direct) model.run()
          else setOpen(true)
        }}
      >
        {model.busy ? 'Cancel export' : model.labels.export}
      </Button>
      <Popover
        open={open}
        anchorEl={() => anchor.current!}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { role: 'dialog', 'aria-labelledby': titleId } }}
      >
        <Stack
          component="form"
          spacing={2}
          sx={{ p: 2.5, width: 280 }}
          onSubmit={e => {
            e.preventDefault()
            if (model.canRun) {
              model.run()
              setOpen(false)
            }
          }}
        >
          <strong id={titleId}>{model.labels.export}</strong>
          {fields.map(([key, label, choices]) => (
            <TextField
              key={key}
              id={titleId + key}
              select
              label={label}
              value={model.settings[key]}
              size="small"
              slotProps={{ select: { native: true } }}
              onChange={event => {
                const option = choices.find(c => c.value === event.target.value)
                if (option) model.choose({ [key]: option.value })
              }}
            >
              {choices.map(c => (
                <option key={c.value} value={c.value} disabled={c.disabled}>
                  {c.label}
                </option>
              ))}
            </TextField>
          ))}
          <Button type="submit" variant="contained" disabled={!model.canRun}>
            {model.labels.exportRun}
          </Button>
        </Stack>
      </Popover>
    </>
  )
}

export const onProductExported = fn((_request: ExportRequest) => {})
const people = [
  { id: 'ada', name: 'Ada Lovelace', city: 'London', team: 'Research' },
  { id: 'grace', name: 'Grace Hopper', city: 'New York', team: 'Engineering' },
]
const columns = [
  { id: 'name', accessorKey: 'name', header: 'Name' },
  { id: 'city', accessorKey: 'city', header: 'City' },
  { id: 'team', accessorKey: 'team', header: 'Team' },
]
const formats = [exportFormats.xlsx(), exportFormats.csv()]
const plugins = [
  rowSelection(),
  dataExport({
    formats,
    filename: 'people',
    onExported: onProductExported,
    components: { Panel: MaterialExportPanel },
  }),
]
export function ProductExportTable() {
  const table = useCreateTable({
    columns,
    data: people,
    getRowId: row => row.id,
    enableToolbar: true,
    state: { columnVisibility: { team: false } },
    plugins,
  })
  return <DataGrid table={table} height={260} />
}
