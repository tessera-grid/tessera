import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test } from 'vitest'

import { Stories, getScroller } from '../helpers'
import { composed, selectedCountArgs } from '../stories'
import { tableLabels } from '../labels'
import { rowSelectionLabels } from '../../../plugins/rowSelection/labels'
import { StatusSummaryTable } from '../../demos/StatusSummaryTable'
import { defaultSummaryOrder } from '../../../plugins/statusSummary/preview'
import { DataGrid, useCreateTable } from '../../../../index'
import { columnVisibility } from '../../../../plugins'

// Нижняя панель грида (ADR 0038, SB1–SB4, SB6, SB15). Каждый тест — одно требование,
// назван по его ID. Состояние читается из DOM-контракта (data-*) и вычисленных
// стилей, а не из хешированных классов CSS-модулей. SB5 — модульный
// (`src/lib/__tests__/statusBar.test.ts`).

const GRID = {
  containerHeight: 600,
  height: 500,
  columnCount: 12,
  dataCount: 60,
}

const statusBar = () =>
  document.querySelector<HTMLElement>('[data-testid="data-grid-status-bar"]')
const side = (align: 'start' | 'end') =>
  statusBar()!.querySelector<HTMLElement>(`[data-align="${align}"]`)!
const byTestId = (id: string) =>
  document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!
const frame = () => getScroller().parentElement!
const rect = (el: Element) => el.getBoundingClientRect()
const read = (el: Element, prop: string) =>
  getComputedStyle(el).getPropertyValue(prop).trim()

/** Значение токена, разрешённое внутри рамки грида (там объявлена тема). */
const resolveToken = (token: string, prop = 'background-color') => {
  const probe = document.createElement('div')
  probe.style.setProperty(prop, `var(${token})`)
  frame().appendChild(probe)
  const value = getComputedStyle(probe).getPropertyValue(prop)
  probe.remove()
  return value
}

const renderStatusBar = (extra: { enableFooter?: boolean } = {}) =>
  render(<Stories.StatusBarPlayground {...GRID} {...extra} />)

describe('Status bar', () => {
  test('pinned cells stay aligned at the horizontal end as search removes and restores vertical overflow', async () => {
    const screen = await render(<StatusSummaryTable />)
    const viewport = getScroller()
    const search = screen.getByRole('searchbox')
    const overflows = () => viewport.scrollHeight > viewport.clientHeight
    await expect.poll(overflows).toBe(true)
    viewport.scrollLeft = viewport.scrollWidth
    await expect.poll(() => viewport.scrollLeft).toBeGreaterThan(0)

    const cell = (row: string) =>
      viewport.querySelector(
        `[data-row-id="${row}"] [data-column-id="countries"]`,
      )
    let frameId = 0
    let largestOffset = 0
    await expect.poll(() => cell('AR')).toBeTruthy()
    const initialLeft = rect(cell('AR')!).left
    const initialScroll = viewport.scrollLeft
    const sample = () => {
      const pinned = cell('CA')
      const ordinary = cell('AR')
      if (pinned && ordinary)
        largestOffset = Math.max(
          largestOffset,
          Math.abs(rect(pinned).left - initialLeft),
          Math.abs(rect(ordinary).left - initialLeft),
          Math.abs(viewport.scrollLeft - initialScroll),
        )
      frameId = requestAnimationFrame(sample)
    }
    try {
      sample()
      for (const query of ['Americas', '']) {
        await search.fill(query)
        await expect.poll(overflows).toBe(query === '')
        await new Promise(requestAnimationFrame)
        expect(cell('CA')).toBeTruthy()
        expect(cell('AR')).toBeTruthy()
        expect(largestOffset).toBeLessThan(1)
      }
    } finally {
      cancelAnimationFrame(frameId)
    }
  })
  test('VW29: the record count opens its active sources and each can be cleared independently', async () => {
    const screen = await render(<StatusSummaryTable />)
    const summary = screen.getByRole('button', { name: /Table status/ })
    const count = screen
      .getByRole('dialog')
      .getByRole('button', { name: /^Records in table/ })
    const search = screen.getByRole('searchbox')
    const clearQuery = screen.getByRole('button', {
      name: 'Clear search',
      exact: true,
    })
    const settings = screen.getByTestId('view-settings-popover')
    const openFromCount = async () => {
      await userEvent.click(summary)
      await userEvent.click(count)
    }

    await userEvent.click(summary)
    await expect.element(count.getByText('9', { exact: true })).toBeVisible()
    await expect.element(count.getByText('Some are hidden')).toBeVisible()
    await userEvent.click(count)
    await expect.element(settings.getByText('Table search: “a”')).toBeVisible()
    await userEvent.click(
      settings.getByRole('button', { name: 'Clear search' }),
    )
    await expect.element(search).toHaveValue('')
    await expect
      .element(settings.getByTestId('view-settings-hidden'))
      .toBeVisible()
    await userEvent.keyboard('{Escape}')

    await openFromCount()
    await expect
      .element(settings.getByTestId('view-settings-hidden'))
      .toBeVisible()
    await expect
      .element(settings.getByText(/Table search/))
      .not.toBeInTheDocument()
    await userEvent.click(settings.getByTestId('view-settings-remove'))
    await userEvent.keyboard('{Escape}')

    await search.fill('Canada')
    await openFromCount()
    await expect.element(search).toHaveFocus()
    await expect.element(search).toHaveValue('Canada')
    await userEvent.click(clearQuery)
    await expect.element(summary).toHaveAccessibleName(/Records in table: 68/)
    await userEvent.click(summary)
    await expect
      .element(screen.getByText('Records in table', { exact: true }))
      .toBeVisible()
    await expect.element(count).not.toBeInTheDocument()
  })
  test('the selection summary counts matches and restores the selection after clearing search', async () => {
    const screen = await render(<StatusSummaryTable />)
    const summary = screen.getByRole('button', { name: /Table status/ })
    const search = screen.getByRole('searchbox')
    for (const [query, visible] of [
      ['Argentina', 1],
      ['Canada', 0],
      ['', 2],
    ] as const) {
      await search.fill(query)
      await expect
        .element(summary)
        .toHaveAccessibleName(new RegExp('Selected rows: ' + visible))
      await userEvent.click(summary)
      const selected = screen.getByRole('dialog').getByText(/^Selected rows/)
      await expect.element(selected).toBeVisible()
      const item = selected
        .element()
        .closest('[data-popup-item-label]')!.parentElement!
      expect(item.querySelector('[data-popup-nav-value]')?.textContent).toBe(
        String(visible),
      )
      expect(item.querySelector('[data-popup-item-caption]')?.textContent).toBe(
        visible < 2 ? 'Some are hidden' : undefined,
      )
      await userEvent.keyboard('{Escape}')
    }
  })
  test('WNAV1: the column count opens Columns and recovers focus on Escape', async () => {
    const screen = await render(<StatusSummaryTable />)
    const summary = screen.getByRole('button', { name: /Table status/ })
    await userEvent.click(summary)
    await userEvent.click(
      screen.getByRole('button', { name: /Columns in table/ }),
    )
    await expect
      .element(screen.getByTestId('column-visibility-menu'))
      .toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(summary).toHaveFocus()
  })
  test('an external button opens Columns and recovers focus on Escape', async () => {
    function Fixture() {
      const table = useCreateTable({
        columns: [{ accessorKey: 'name', header: 'Name' }],
        data: [{ name: 'Example' }],
        getRowId: row => row.name,
        plugins: [columnVisibility()],
      })
      return (
        <>
          <button
            type="button"
            onClick={event =>
              void table.navigation.open(
                { widget: 'settings', section: 'columns' },
                { origin: event.currentTarget },
              )
            }
          >
            Configure columns
          </button>
          <DataGrid table={table} />
        </>
      )
    }
    const screen = await render(<Fixture />)
    const external = screen.getByRole('button', { name: 'Configure columns' })
    await userEvent.click(external)
    await expect
      .element(screen.getByTestId('column-visibility-menu'))
      .toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(external).toHaveFocus()
  })
  test('changing the preview limit updates the button and keeps all active indicators', async () => {
    const ids = defaultSummaryOrder
    const story = (limit: number) => (
      <StatusSummaryTable preview={ids} maxPreview={limit} />
    )
    const screen = await render(story(0))
    const trigger = screen.getByRole('button', {
      name: tableLabels.statusSummary,
      exact: true,
    })
    await userEvent.click(trigger)
    const labels = () =>
      [
        ...document.querySelectorAll(
          '[role="dialog"] [data-popup-scroller] [data-popup-item-label]',
        ),
      ].map(el => el.firstChild!.textContent!)
    await expect.poll(() => labels().length).toBe(5)
    const entries = labels()
    await screen.rerender(story(ids.length))
    await expect
      .poll(() => {
        const preview = statusBar()!.querySelector('button')!.textContent!
        return entries.every(entry => preview.includes(entry))
      })
      .toBe(true)
    await screen.rerender(story(0))
    await expect.element(trigger).toBeVisible()
    expect(labels()).toEqual(entries)
  })
  test('SB1: with a statusBarSlot the panel renders below the table; without slots — none', async () => {
    const plain = await render(<Stories.DataGridPlayground {...GRID} />)
    expect(statusBar()).toBeNull()
    await plain.unmount()

    await renderStatusBar()
    const bar = statusBar()!
    expect(rect(bar).top).toBeGreaterThanOrEqual(
      rect(getScroller()).bottom - 0.5,
    )
    expect(rect(bar).bottom).toBeCloseTo(
      rect(frame()).bottom - parseFloat(read(frame(), 'border-bottom-width')),
      0,
    )
  })

  test('SB2: the panel is outside the scroll container — scrolling on both axes does not move it', async () => {
    await renderStatusBar()
    const before = rect(statusBar()!)
    const scroller = getScroller()
    scroller.scrollTo({ top: 400, left: 300 })
    await expect.poll(() => scroller.scrollTop).toBeGreaterThan(0)
    expect(scroller.scrollLeft).toBeGreaterThan(0)
    const after = rect(statusBar()!)
    expect([after.top, after.left, after.width]).toEqual([
      before.top,
      before.left,
      before.width,
    ])
    expect(scroller.contains(statusBar())).toBe(false)
  })

  test('SB3: one line separates the panel from the table; under the column footer it is not doubled', async () => {
    await renderStatusBar({ enableFooter: true })
    const bar = statusBar()!
    expect(read(bar, 'border-top-width')).toBe('1px')
    expect(read(bar, 'border-top-color')).toBe(
      resolveToken('--tsr-comp-status-bar-divider-color'),
    )
    const footer = document.querySelector<HTMLElement>('.data-grid__footer')!
    expect(read(footer, 'border-bottom-width')).toBe('0px')
    // Между футером и панелью — только горизонтальная полоса прокрутки, если она видима
    // (Windows, WebKit); без полосы футер стоит вплотную.
    const scroller = getScroller()
    const scrollbar =
      scroller.offsetHeight -
      scroller.clientHeight -
      parseFloat(read(scroller, 'border-top-width')) -
      parseFloat(read(scroller, 'border-bottom-width'))
    expect(rect(footer).bottom + scrollbar).toBeCloseTo(rect(bar).top, 0)
  })

  test("SB4: align 'start' slots are pushed left, 'end' — right; within a side they follow order", async () => {
    await renderStatusBar()
    const bar = rect(statusBar()!)
    const padding = parseFloat(read(statusBar()!, 'padding-left'))
    expect(rect(byTestId('status-bar-demo-rows')).left).toBeCloseTo(
      bar.left + padding,
      0,
    )
    expect(rect(byTestId('status-bar-demo-last')).right).toBeCloseTo(
      bar.right - padding,
      0,
    )
    expect(
      [...side('end').querySelectorAll('[data-testid]')].map(
        el => (el as HTMLElement).dataset.testid,
      ),
    ).toEqual(['status-bar-demo-first', 'status-bar-demo-last'])
  })

  test('SB6: height, paddings and background come from --tsr-comp-status-bar-* tokens', async () => {
    await renderStatusBar()
    const bar = statusBar()!
    expect(read(bar, 'height')).toBe(
      resolveToken('--tsr-comp-status-bar-height', 'height'),
    )
    expect(read(bar, 'padding-left')).toBe(
      resolveToken('--tsr-comp-status-bar-padding-x', 'padding-left'),
    )
    expect(read(bar, 'background-color')).toBe(
      resolveToken('--tsr-comp-status-bar-bg'),
    )

    bar.style.setProperty('--tsr-comp-status-bar-height', '60px')
    expect(read(bar, 'height')).toBe('60px')
    bar.style.removeProperty('--tsr-comp-status-bar-height')
  })

  test('SB15: the selected count and the pagination share one text size — --tsr-comp-status-bar-font-size, the cell size by default', async () => {
    const { container } = await render(
      <composed.StatusBarPlayground {...selectedCountArgs} {...GRID} />,
    )
    const checkbox = () =>
      container.querySelector<HTMLElement>(
        '[data-row-id] input[type="checkbox"], [data-row-id] [role="checkbox"]',
      )
    await expect.poll(checkbox).not.toBeNull()
    await userEvent.click(checkbox()!)
    const count = () =>
      statusBar()?.querySelector<HTMLElement>('[data-status-count]')
    await expect
      .poll(() => count()?.textContent)
      .toBe(rowSelectionLabels(tableLabels).selectedRows(1))
    const range = byTestId('pagination-range')
    const size = resolveToken('--tsr-comp-status-bar-font-size', 'font-size')
    expect(size).toBe(resolveToken('--tsr-comp-cell-font-size', 'font-size'))
    expect(read(count()!, 'font-size')).toBe(size)
    expect(read(range, 'font-size')).toBe(size)

    const bar = statusBar()!
    bar.style.setProperty('--tsr-comp-status-bar-font-size', '15px')
    expect(read(count()!, 'font-size')).toBe('15px')
    expect(read(range, 'font-size')).toBe('15px')
    bar.style.removeProperty('--tsr-comp-status-bar-font-size')
  })
})
