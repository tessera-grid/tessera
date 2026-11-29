import { commands, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test, vi } from 'vitest'

import {
  PIN_ICON_SIZE,
  BODY_CELL,
  PIN_BUTTON,
  SCROLLER,
  DATA_HEAD_CELL,
  LEFT_PINNED_HEAD,
  renderColumnPinning,
  scrollerOf,
  renderedDataCells,
  pinButtonOf,
  hiddenWrapperOf,
  revealPin,
  pinFirstColumn,
  headCellById,
  pinViaPopover,
} from './column-pinning-helpers'
import { composed } from './column-pinning-helpers'
import { luminance, toRgba } from './a11y-helpers'
import { parkPointer } from '../pointer'
import { tableLabels } from '../labels'
import { columnPinningLabels } from '../../../plugins/columnPinning/labels'

const pointer = commands as unknown as {
  realWheel: (
    at: { x: number; y: number },
    deltaY: number,
    ticks: number,
    intervalMs: number,
  ) => Promise<void>
}

// CP1–CP12, CP36, CP38: кнопка, переключение и sticky-рендер закрепления.
// Каждое требование — отдельный тест с ID из таблицы требований
// docs/decisions/0011-column-pinning.md (правило именования — ADR 0009).
// Story ColumnPinning переполнена по обеим осям — у sticky-требований (CP10–CP12)
// есть реальная горизонтальная прокрутка. CSS `:hover` (CP5) и тултип Base UI (CP6)
// требуют доверенного ввода браузера, остальное — синтетического.
// Селекторы и хелперы — column-pinning-helpers.tsx.

// --- Setup guard --------------------------------------------------------------
// Not a requirement itself; it protects the sticky requirements (CP10–CP12) from
// silently passing when the grid doesn't actually overflow horizontally.

describe('Column Pinning — setup guard', () => {
  test('ColumnPinning story overflows on both axes (feeds CP10–CP12)', async () => {
    const scroller = scrollerOf(await renderColumnPinning())
    expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth)
    expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight)
  })
})

// --- Requirements (CP1–CP12) --------------------------------------------------

describe('Column Pinning — requirements', () => {
  test('CP1: the plugin is inert without `enableColumnPinning`', async () => {
    const container = await renderColumnPinning({ enableColumnPinning: false })
    // No affordance and nothing sticky when the feature is off.
    expect(container.querySelector(PIN_BUTTON)).toBeNull()
    expect(container.querySelector(LEFT_PINNED_HEAD)).toBeNull()
    expect(
      container.querySelector(`${BODY_CELL}[data-cell-pinned='left']`),
    ).toBeNull()
  })

  test('CP2: each pinnable data column gets a pin button in its header', async () => {
    const container = await renderColumnPinning()
    const dataCells = renderedDataCells(container)
    expect(dataCells.length).toBeGreaterThan(0)
    // Every rendered data column carries exactly one pin toggle.
    expect(
      container.querySelectorAll(`${DATA_HEAD_CELL} ${PIN_BUTTON}`).length,
    ).toBe(dataCells.length)
  })

  test('CP3: the pin icon is 16×16', async () => {
    const container = await renderColumnPinning()
    const svg = container.querySelector<HTMLElement>(`${PIN_BUTTON} svg`)!
    const style = getComputedStyle(svg)
    expect(style.width).toBe(`${PIN_ICON_SIZE}px`)
    expect(style.height).toBe(`${PIN_ICON_SIZE}px`)
  })

  test('CP4: the pin button is hidden (opacity 0) until the header is hovered', async () => {
    const container = await renderColumnPinning()
    // An unpinned column's toggle: hidden wrapper, not yet active.
    const button = pinButtonOf(renderedDataCells(container)[0])
    const wrapper = hiddenWrapperOf(button)
    expect(wrapper.getAttribute('data-button-active')).toBe('false')
    expect(getComputedStyle(wrapper).opacity).toBe('0')
  })

  test('CP5: the pin button is revealed on header hover', async () => {
    const container = await renderColumnPinning()
    const cell = renderedDataCells(container)[0]
    const wrapper = hiddenWrapperOf(pinButtonOf(cell))

    // Trusted hover (real pointer) triggers the CSS `:hover` reveal on the cell.
    await userEvent.hover(cell)
    await expect.poll(() => getComputedStyle(wrapper).opacity).toBe('1')
  })

  test('CP6: the tooltip names the menu or the direct pinning action', async () => {
    const container = await renderColumnPinning()
    const labels = columnPinningLabels(tableLabels)
    const expectTooltip = async (cell: HTMLElement, text: string) => {
      const button = await revealPin(cell)
      await userEvent.hover(button)
      await expect
        .poll(
          () => document.querySelector('[data-tooltip-popup]')?.textContent,
          {
            timeout: 3000,
          },
        )
        .toBe(text)
      return button
    }

    const direct = await expectTooltip(
      renderedDataCells(container)[0],
      labels.pin,
    )
    await userEvent.click(direct)
    await expect
      .poll(() => container.querySelector(LEFT_PINNED_HEAD))
      .not.toBeNull()
    await parkPointer()
    await expectTooltip(
      container.querySelector<HTMLElement>(LEFT_PINNED_HEAD)!,
      labels.unpin,
    )

    const menuCell = () => headCellById(container, 'firstName')
    await expectTooltip(menuCell(), labels.menu)
    await pinViaPopover(menuCell(), labels.pinLeft)
    await expect
      .poll(() => menuCell().getAttribute('data-cell-pinned'))
      .toBe('left')
    await parkPointer()
    await expectTooltip(menuCell(), labels.menu)
  })

  test('CP7: clicking pins the column left; clicking again unpins it', async () => {
    const container = await renderColumnPinning()

    const pinnedCell = await pinFirstColumn(container)
    expect(pinnedCell.getAttribute('data-cell-pinned')).toBe('left')

    // The pinned button stays visible (data-button-active) — unpin with one click.
    await userEvent.click(pinButtonOf(pinnedCell))
    await expect
      .poll(() => container.querySelector(LEFT_PINNED_HEAD) === null)
      .toBe(true)
  })

  test('CP8: a pinned toggle highlights its icon with the accent colour, not a rotation', async () => {
    const container = await renderColumnPinning()
    const pinnedCell = await pinFirstColumn(container)
    const pinnedButton = pinButtonOf(pinnedCell)

    expect(
      hiddenWrapperOf(pinnedButton).getAttribute('data-button-active'),
    ).toBe('true')

    // The pinned toggle switches to `--tsr-comp-control-active-color`, so its
    // colour differs from an unpinned column's toggle…
    const plainCell = renderedDataCells(container).find(
      cell => cell.getAttribute('data-cell-pinned') !== 'left',
    )!
    const plainButton = await revealPin(plainCell)
    expect(getComputedStyle(pinnedButton).color).not.toBe(
      getComputedStyle(plainButton).color,
    )

    // …while the icon itself stays upright (no `rotate` transform).
    const svg = pinnedButton.querySelector<HTMLElement>('svg')!
    expect(getComputedStyle(svg).rotate).toBe('none')
  })

  test('CP9: toggling pin calls the `onTogglePin` hook with the new flag', async () => {
    const onTogglePin = vi.fn()
    const container = await renderColumnPinning({ onTogglePin })

    const pinnedCell = await pinFirstColumn(container)
    expect(onTogglePin).toHaveBeenLastCalledWith(true)

    await userEvent.click(pinButtonOf(pinnedCell))
    await expect.poll(() => onTogglePin).toHaveBeenLastCalledWith(false)
  })

  test('CP10: a pinned cell is position:sticky offset by getStart("left")', async () => {
    const container = await renderColumnPinning()
    await pinFirstColumn(container)

    // Both the header and the body cells of the pinned column go sticky.
    const headCell = container.querySelector<HTMLElement>(LEFT_PINNED_HEAD)!
    const bodyCell = container.querySelector<HTMLElement>(
      `${BODY_CELL}[data-cell-pinned='left']`,
    )!
    expect(getComputedStyle(headCell).position).toBe('sticky')
    expect(getComputedStyle(bodyCell).position).toBe('sticky')
    // First pinned column sits flush at the left edge (getStart('left') === 0).
    expect(getComputedStyle(headCell).left).toBe('0px')
    expect(getComputedStyle(bodyCell).left).toBe('0px')
  })

  test('CP11: a pinned cell keeps a background and stays put while scrolling', async () => {
    const container = await renderColumnPinning()
    await pinFirstColumn(container)
    const scroller = scrollerOf(container)
    const bodyCell = container.querySelector<HTMLElement>(
      `${BODY_CELL}[data-cell-pinned='left']`,
    )!

    // A pinned cell paints an opaque background so scrolled content can't bleed
    // through, and carries the pinned stacking layer. Its background-color
    // transitions in, so poll until it settles to an opaque colour.
    await expect
      .poll(() => {
        const bg = getComputedStyle(bodyCell).backgroundColor
        return bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent'
      })
      .toBe(true)
    expect(Number(getComputedStyle(bodyCell).zIndex)).toBeGreaterThan(0)

    // It stays glued to the left edge across a horizontal scroll.
    const leftBefore = bodyCell.getBoundingClientRect().left
    scroller.scrollLeft = Math.min(
      600,
      scroller.scrollWidth - scroller.clientWidth,
    )
    await expect.poll(() => scroller.scrollLeft).toBeGreaterThan(0)
    expect(
      Math.abs(bodyCell.getBoundingClientRect().left - leftBefore),
    ).toBeLessThan(2)
  })

  test('CP12: the last left-pinned column carries a right divider border', async () => {
    const container = await renderColumnPinning()
    const pinnedCell = await pinFirstColumn(container)

    // Only one left-pinned column → it is the last one, so it gets the border.
    expect(pinnedCell.getAttribute('data-cell-last-left-pinned')).toBe('true')
    const border = getComputedStyle(pinnedCell).borderRightWidth
    expect(parseFloat(border)).toBeGreaterThan(0)
  })

  test('CP36: pinned cells of rows mounted after a horizontal scroll stick to their edge like rows mounted before it', async () => {
    const container = await renderColumnPinning()
    await pinFirstColumn(container)
    const scroller = scrollerOf(container)
    const rows = () => [
      ...container.querySelectorAll<HTMLElement>('.data-grid__body-row'),
    ]
    const pinnedLeft = (row: HTMLElement) =>
      row
        .querySelector(`${BODY_CELL}[data-cell-pinned='left']`)!
        .getBoundingClientRect().left
    const edge = pinnedLeft(rows()[0]!)
    scroller.scrollLeft = 400
    await expect.poll(() => scroller.scrollLeft).toBeGreaterThan(0)
    const mounted = new Set(rows().map(row => row.dataset.rowId))
    // Колесом вниз, ниже порога быстрой прокрутки: строки ниже окна монтируются.
    const box = scroller.getBoundingClientRect()
    await pointer.realWheel(
      { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      100,
      6,
      120,
    )
    await expect
      .poll(() => rows().filter(row => !mounted.has(row.dataset.rowId)).length)
      .toBeGreaterThan(0)
    await expect
      .poll(() => scroller.hasAttribute('data-fast-scrolling'))
      .toBe(false)
    for (const row of rows()) {
      expect(Math.abs(pinnedLeft(row) - edge), row.dataset.rowId).toBeLessThan(
        1,
      )
    }
  })

  test('CP38: pinning and unpinning a column moves its header, body and footer cells instead of remounting them; the header buttons under the pointer stay shown', async () => {
    const container = await renderColumnPinning({ enableFooter: true })
    // Под виртуализацией колонок закреплённые и центральные ячейки — разные блоки строки.
    expect(container.querySelector('.data-grid__head-row')).not.toBeNull()
    const head = renderedDataCells(container)[0]!
    const id = head.dataset.columnId!
    const cellsOf = () => [
      container.querySelector(`.data-grid__head-cell[data-column-id='${id}']`),
      container.querySelector(`${BODY_CELL}[data-column-id='${id}']`),
      container.querySelector(
        `.data-grid__footer-cell[data-column-id='${id}']`,
      ),
    ]
    const before = cellsOf()
    expect(before.every(Boolean)).toBe(true)

    /** Наименьшая прозрачность кнопки закрепления по кадрам, пока колонка не сменит сторону. */
    const toggleWatchingPin = async (pinned: boolean) => {
      const button = await revealPin(head)
      let least = 1
      let watching = true
      const frame = () => {
        const shown = pinButtonOf(head)
        if (shown) {
          least = Math.min(
            least,
            Number(getComputedStyle(hiddenWrapperOf(shown)).opacity),
          )
        }
        if (watching) requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
      await userEvent.click(button)
      await expect
        .poll(() => container.querySelector(LEFT_PINNED_HEAD) !== null)
        .toBe(pinned)
      // Несколько кадров после смены: перерисовка и пересчёт наведения.
      for (let i = 0; i < 10; i++) {
        await new Promise(resolve => requestAnimationFrame(resolve))
      }
      watching = false
      return least
    }

    expect(await toggleWatchingPin(true), 'закрепление').toBe(1)
    expect(cellsOf()).toEqual(before)
    expect(before.every(cell => cell!.isConnected)).toBe(true)

    expect(await toggleWatchingPin(false), 'открепление').toBe(1)
    expect(cellsOf()).toEqual(before)
    expect(before.every(cell => cell!.isConnected)).toBe(true)
  })

  test('CP28: in both themes a pinned cell is tinted the same way against its row (even and odd), and the pinned header matches the header', async () => {
    const lum = (el: Element) =>
      luminance(toRgba(getComputedStyle(el).backgroundColor))
    for (const theme of ['light', 'dark'] as const) {
      const screen = await render(
        <div className={theme === 'dark' ? 'dark' : undefined}>
          <composed.ColumnPinningPlayground />
        </div>,
      )
      await expect
        .poll(() => document.querySelectorAll(PIN_BUTTON).length)
        .toBeGreaterThan(0)
      await userEvent.click(
        document.querySelectorAll<HTMLElement>(PIN_BUTTON)[0],
      )
      await expect
        .poll(() =>
          document.querySelector(`${BODY_CELL}[data-cell-pinned='left']`),
        )
        .not.toBeNull()
      // Тон закрепления — у прилипшего блока (CP39): под ним прокручено содержимое.
      const scroller = document.querySelector<HTMLElement>(SCROLLER)!
      scroller.scrollLeft = 200
      await expect
        .poll(() => scroller.hasAttribute('data-pinned-left-stuck'))
        .toBe(true)
      // Курсор вне грида: hover заголовка и строки меняет их фон.
      await parkPointer()
      // Ячейка при закреплении остаётся той же — её фон доходит до тона переходом.
      await Promise.all(
        document
          .querySelector(SCROLLER)!
          .getAnimations({ subtree: true })
          .filter(a => a.effect?.getTiming().iterations !== Infinity)
          .map(a => a.finished.catch(() => undefined)),
      )

      const rows = [...document.querySelectorAll('.data-grid__body-row')]
      const pinned = (row: Element) =>
        row.querySelector(`${BODY_CELL}[data-cell-pinned='left']`)!
      const even = lum(pinned(rows[0])) - lum(rows[0])
      const odd = lum(pinned(rows[1])) - lum(rows[1])
      // Тон текста: в светлой теме темнее строки, в тёмной — светлее; одинаково у чётных и нечётных.
      const sign = theme === 'dark' ? 1 : -1
      expect(Math.sign(even), `${theme} even`).toBe(sign)
      expect(Math.sign(odd), `${theme} odd`).toBe(sign)

      const head = document.querySelector(LEFT_PINNED_HEAD)!
      const probe = document.createElement('div')
      probe.className =
        theme === 'dark' ? 'data-grid-theme dark' : 'data-grid-theme'
      probe.style.backgroundColor = 'var(--tsr-comp-head-bg)'
      document.body.appendChild(probe)
      const headBg = getComputedStyle(probe).backgroundColor
      probe.remove()
      await expect
        .poll(() => getComputedStyle(head).backgroundColor, {
          message: `${theme} header`,
        })
        .toBe(headBg)
      await screen.unmount()
    }
  })
})
