import { componentTableHeight } from './componentDirectory'
import { forwardRef, useState, type Ref } from 'react'
import Button from '@mui/material/Button'
import { DataGrid, useCreateTable } from '../../../index'
import { infiniteScroll, rowSelection, statusSummary } from '../../../plugins'
import {
  Button as TesseraButton,
  type ButtonProps,
  type UiRoleProps,
} from '../../../ui'
import { useStoryLocale } from '../__mocks__/storyLocale'
import { RU_LABELS } from '../__mocks__/localization.ru'
import { materialIcons } from './appearanceIcons'

const SummaryButton = forwardRef<
  HTMLElement,
  Omit<UiRoleProps['Button'], 'ref'>
>(function SummaryButton(bindings, ref) {
  const props = bindings as ButtonProps
  if (props.href !== undefined)
    return <TesseraButton {...props} ref={ref as Ref<HTMLAnchorElement>} />
  const { variant: _variant, ...button } = props
  return (
    <Button
      {...button}
      color="inherit"
      ref={ref as Ref<HTMLButtonElement>}
      size="small"
      sx={{
        color: 'var(--tsr-comp-accent)',
        minWidth: 0,
        textTransform: 'none',
      }}
    />
  )
})
const components = { Button: SummaryButton }
const icons = { statusSummary: materialIcons.statusSummary }
const columns = [{ id: 'name', accessorKey: 'name', header: 'Dataset' }]
const records = Array.from({ length: 48 }, (_, i) => ({
  id: String(i + 1),
  name: 'Dataset ' + (i + 1),
}))
const firstPage = records.slice(0, 24)
const selection = rowSelection({
  initialRowSelection: { '1': true },
})
export function ProductStatusSummaryTable({
  knownTotal = true,
}: {
  knownTotal?: boolean
}) {
  const locale = useStoryLocale()
  const [data, setData] = useState(firstPage)
  const table = useCreateTable({
    columns,
    data,
    getRowId: row => row.id,
    rowCount: knownTotal ? records.length : undefined,
    locale: locale === 'ru' ? 'ru-RU' : 'en-US',
    enableStatusBar: true,
    plugins: [
      selection,
      statusSummary(),
      infiniteScroll({
        threshold: 0,
        hasMore: data.length < records.length,
        onLoadMore: ({ loaded }) => setData(records.slice(0, loaded + 24)),
      }),
    ],
  })
  return (
    <div
      data-summary-frame=""
      style={{
        width: 600,
        maxWidth: '100%',
        resize: 'horizontal',
        overflow: 'hidden',
      }}
    >
      <DataGrid
        table={table}
        height={componentTableHeight}
        localization={locale === 'ru' ? RU_LABELS : undefined}
        components={components}
        icons={icons}
      />
    </div>
  )
}
