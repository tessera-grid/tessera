import { test, expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent, within, waitFor } from 'storybook/test'
import { useState } from 'react'
import Chip from '@mui/material/Chip'
import { DataGrid, useCreateTable } from '../../../../index'
import { infiniteScroll, rowSelection } from '../../../../plugins'
import type { UiRoleProps } from '../../../../ui'
import { componentTableHeight } from '../../demos/componentDirectory'
import '../../../ui/theme/theme.css'
function MaterialCount({ children }: UiRoleProps['StatusBarCount']) {
  return (
    <Chip
      component="span"
      data-testid="product-status-count"
      size="small"
      variant="outlined"
      sx={{ color: 'var(--tsr-comp-accent)', borderColor: 'currentColor' }}
      label={children}
    />
  )
}
const columns = [{ id: 'name', accessorKey: 'name', header: 'Dataset' }]
const records = Array.from({ length: 48 }, (_, i) => ({
  id: String(i + 1),
  name: 'Dataset ' + (i + 1),
}))
const firstPage = records.slice(0, 24)
const selection = rowSelection({
  selectedCount: true,
  initialRowSelection: { '1': true },
})
function CounterTable() {
  const [data, setData] = useState(firstPage)
  const table = useCreateTable({
    columns,
    data,
    getRowId: row => row.id,
    rowCount: records.length,
    enableStatusBar: true,
    plugins: [
      selection,
      infiniteScroll({
        loadedCount: true,
        threshold: 0,
        hasMore: data.length < records.length,
        onLoadMore: ({ loaded }) => setData(records.slice(0, loaded + 24)),
      }),
    ],
  })
  return (
    <div
      data-testid="counter-frame"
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
        components={{ StatusBarCount: MaterialCount }}
      />
    </div>
  )
}

test('TX14: product counters follow the accent, update and retain full labels in compact mode', async () => {
  const { container: canvasElement } = await render(<CounterTable />)
  const canvas = within(canvasElement)
  const frame = canvas.getByTestId('counter-frame')
  const bar = canvas.getByTestId('data-grid-status-bar')
  const chip = (id: string) =>
    within(within(canvas.getByTestId(id)).getByTestId('product-status-count'))
  const loaded = chip('loaded-rows-count')
  const selected = chip('selected-rows-count')
  await loaded.findByText('Loaded 24 of 48')
  await selected.findByText('1 row selected')
  const grid = frame.querySelector<HTMLElement>('[data-tsr-grid]')!
  const chips = within(bar).getAllByTestId('product-status-count')
  const accent = '--tsr-comp-accent'
  const previous = grid.style.getPropertyValue(accent)
  try {
    for (const color of ['rgb(109, 44, 93)', 'rgb(36, 102, 85)']) {
      grid.style.setProperty(accent, color)
      await waitFor(() => {
        for (const element of chips) {
          const style = getComputedStyle(element)
          expect(style.color).toBe(color)
          expect(style.borderTopColor).toBe(color)
        }
      })
    }
  } finally {
    grid.style.setProperty(accent, previous)
  }
  const row = await canvas.findByRole('row', { name: /Dataset 2$/ })
  await userEvent.click(within(row).getByRole('checkbox'))
  await selected.findByText('2 rows selected')
  const scroller = canvasElement.querySelector<HTMLElement>(
    '.data-grid__container',
  )!
  scroller.scrollTop = scroller.scrollHeight
  await loaded.findByText('Loaded 48 of 48')
  const fullWidth = frame.style.width
  try {
    frame.style.width = '195px'
    await waitFor(() =>
      expect(bar).toHaveAttribute('data-status-bar-layout', 'compact'),
    )
    for (const [element, long, short] of [
      [loaded, 'Loaded 48 of 48', '48 / 48'],
      [selected, '2 rows selected', '2 selected'],
    ] as const) {
      const full = element.getByText(long)
      const abbreviated = full.nextElementSibling!
      await expect(full.closest('[aria-hidden="true"]')).toBeNull()
      await expect(getComputedStyle(full).clipPath).toBe('inset(50%)')
      await expect(abbreviated).toHaveAttribute('aria-hidden', 'true')
      await expect(abbreviated).toHaveAttribute('data-short', short)
      await expect(abbreviated.getBoundingClientRect().width).toBeGreaterThan(1)
      const trigger = full.closest<HTMLElement>(
        '[data-testid="product-status-count"]',
      )!
      const popup = () =>
        canvasElement.ownerDocument.querySelector('[data-tooltip-popup]')
      await userEvent.hover(trigger)
      await waitFor(() => {
        expect(popup()).toHaveTextContent(long)
        expect(popup()).toBeVisible()
      })
      await userEvent.unhover(trigger)
      await waitFor(() => expect(popup()).toBeNull())
    }
  } finally {
    frame.style.width = fullWidth
  }
  await waitFor(() =>
    expect(bar).toHaveAttribute('data-status-bar-layout', 'full'),
  )
})
