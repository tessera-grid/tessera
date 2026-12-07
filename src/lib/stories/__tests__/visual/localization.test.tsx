import { useMemo } from 'react'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { __resetLogger } from '../../../util/logger'
import {
  type LabelDictionary,
  unknownLabelKeys,
} from '../../../core/localization'
import { useCreateTable } from '../../../core/useCreateTable'
import { DataGrid } from '../../../grid/DataGrid'
import { pagination, quickSearch, rowSelection } from '../../../plugins'
import { RU_LABELS } from '../../__mocks__/localization.ru'
import { allLabelSets } from '../../../../labelSets'
import { StatusSummaryTable } from '../../demos/StatusSummaryTable'
import { StoryLocaleProvider } from '../../__mocks__/storyLocale'

test('the status bar playground switches headings, country names and the open summary together', async () => {
  const story = (locale: 'ru' | 'en') => (
    <StoryLocaleProvider value={locale}>
      <StatusSummaryTable preview={['selection', 'table']} maxPreview={2} />
    </StoryLocaleProvider>
  )
  const screen = await render(story('en'))
  await expect
    .element(screen.getByRole('columnheader', { name: /Country domain/ }))
    .toBeVisible()
  const cell = (id: string, column: string) =>
    document.querySelector(`[data-row-id="${id}"] [data-column-id="${column}"]`)
  await expect.poll(() => cell('AU', 'region')?.textContent).toBe('Oceania')
  expect(cell('AU', 'iso3')?.textContent).toBe('AUS')
  expect(cell('region:Americas', 'countries')?.textContent).toBe('3')
  for (const el of document.querySelectorAll<HTMLElement>(
    '.data-grid__body-row [data-cell-pinned]',
  )) {
    const side = el.dataset.cellPinned
    if (side !== 'left' && side !== 'right') continue
    expect(el.getAttribute(`data-cell-odd-${side}-pinned`)).toBe(
      el.closest('[data-row-odd]')!.getAttribute('data-row-odd'),
    )
  }
  const trigger = screen.getByRole('button', {
    name: 'Table status: Selected rows: 2 · Records in table: 68',
    exact: true,
  })
  await expect
    .element(trigger)
    .toHaveTextContent('Selected rows: 2 · Records in table: 68')
  await userEvent.click(trigger)
  await expect
    .element(screen.getByRole('dialog', { name: 'Table status' }))
    .toBeVisible()
  const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')!
  const expectAlignedRows = () => {
    const positions = Array.from(
      dialog().querySelectorAll(
        '[data-popup-scroller] [data-popup-item-label]',
      ),
      label => {
        const range = document.createRange()
        range.selectNodeContents(label.firstChild!)
        return range.getBoundingClientRect().left
      },
    )
    const values = [...dialog().querySelectorAll('[data-popup-nav-value]')]
    const ends = values.map(el => el.getBoundingClientRect().right)
    expect(values).toHaveLength(5)
    expect(Math.max(...ends) - Math.min(...ends)).toBeLessThan(1)
    expect(
      dialog().querySelectorAll(
        '[data-popup-scroller] [data-popup-item-icon] svg',
      ),
    ).toHaveLength(5)
    expect(positions).toHaveLength(5)
    expect(Math.max(...positions) - Math.min(...positions)).toBeLessThan(1)
  }
  const indicatorLabels = () =>
    [
      ...dialog().querySelectorAll(
        '[data-popup-scroller] [data-popup-item-label]',
      ),
    ].map(el =>
      [
        el.firstChild!.textContent,
        el.parentElement!.querySelector('[data-popup-nav-value]')!.textContent,
      ].join(': '),
    )
  expect(indicatorLabels()).toEqual(
    expect.arrayContaining([
      'Records in table: 68',
      'Selected rows: 2',
      'Pinned rows: 2',
    ]),
  )
  expectAlignedRows()
  await screen.rerender(story('ru'))
  await expect
    .element(screen.getByRole('columnheader', { name: /Национальный домен/ }))
    .toBeVisible()
  await expect
    .element(screen.getByText('Австралия', { exact: true }))
    .toBeVisible()
  await expect
    .element(screen.getByRole('dialog', { name: 'Состояние таблицы' }))
    .toBeVisible()
  await expect
    .element(
      screen.getByRole('button', {
        name: 'Состояние таблицы: Выбрано записей: 2 · Записей в таблице: 68',
        exact: true,
      }),
    )
    .toHaveTextContent('Выбрано записей: 2 · Записей в таблице: 68')
  expect(indicatorLabels()).toEqual(
    expect.arrayContaining([
      'Записей в таблице: 68',
      'Выбрано записей: 2',
      'Закреплено записей: 2',
    ]),
  )
  expectAlignedRows()
})

// Словарь подписей на таблице (ADR 0132): перевод из JSON, язык чисел и форм слова,
// проверка ключей.

/** Неразрывный пробел — разделитель тысяч в русском `Intl.NumberFormat`. */
const NBSP = ' '
const ROWS = 12_340

const columns = [{ id: 'name', accessorKey: 'name', header: 'Name' }]

interface HostProps {
  localization?: LabelDictionary
  locale?: string
  /** Выбор строк со счётчиком в нижней панели. */
  selection?: boolean
  /** Поле быстрого поиска в тулбаре, без задержки. */
  search?: boolean
}

const Host = ({
  localization,
  locale,
  selection = false,
  search = false,
}: HostProps) => {
  const data = useMemo(
    () =>
      Array.from({ length: ROWS }, (_, index) => ({
        id: String(index),
        name: `Name ${index}`,
      })),
    [],
  )
  const plugins = useMemo(
    () => [
      pagination(),
      ...(selection ? [rowSelection({ selectedCount: true })] : []),
      ...(search ? [quickSearch({ debounceMs: 0 })] : []),
    ],
    [selection, search],
  )
  const table = useCreateTable({
    columns: columns as never,
    data,
    plugins,
    locale,
  })
  return (
    <div style={{ height: 400 }}>
      <DataGrid table={table} localization={localization} />
    </div>
  )
}

const range = () =>
  document.querySelector('[data-testid="pagination-range"]')?.textContent

afterEach(() => {
  vi.restoreAllMocks()
  __resetLogger()
})

const selectedText = () =>
  document.querySelector('[data-testid="selected-rows-count"]')?.textContent
const announcements = () =>
  [...document.querySelectorAll('[role="status"][aria-live="polite"]')]
    .map(node => node.textContent ?? '')
    .join(' | ')
/** Флажки строк, видимых под шапкой: смонтированные за краем области — не в счёт. */
const rowBoxes = () => {
  const top = document
    .querySelector('.data-grid__head')!
    .getBoundingClientRect().bottom
  return [...document.querySelectorAll<HTMLElement>('.data-grid__body-row')]
    .filter(row => row.getBoundingClientRect().top >= top - 1)
    .sort((a, b) => Number(a.dataset.index) - Number(b.dataset.index))
    .map(row => row.querySelector<HTMLElement>('[role="checkbox"]')!)
}
const selectFirst = async (count: number) => {
  for (const box of rowBoxes().slice(0, count)) {
    if (box.getAttribute('aria-checked') !== 'true') await userEvent.click(box)
  }
}

describe('Словарь подписей на таблице', () => {
  test('LC10: смена localization и locale на лету меняет подписи и объявления без пересоздания таблицы; выбор, фильтры и прокрутка на месте', async () => {
    const view = await render(<Host selection search />)
    const input = () =>
      document.querySelector<HTMLInputElement>('[data-testid="quick-search"]')
    await expect.poll(input).not.toBeNull()
    await userEvent.fill(input()!, '1')
    await expect.poll(range).not.toBe('1–25 of 12,340')
    const scroller = document.querySelector<HTMLElement>(
      '.data-grid__container',
    )!
    scroller.scrollTop = 200
    // Firefox хранит прокрутку дробной — допуск в пиксель.
    await expect
      .poll(() => Math.abs(scroller.scrollTop - 200))
      .toBeLessThanOrEqual(1)
    await new Promise(resolve => requestAnimationFrame(resolve))
    await selectFirst(2)
    await expect.poll(selectedText).toBe('2 rows selected')
    const body = document.querySelector('.data-grid__body')
    const scrollTop = scroller.scrollTop

    await view.rerender(
      <Host selection search localization={RU_LABELS} locale="ru-RU" />,
    )
    await expect.poll(selectedText).toBe('Выбрано: 2 строки')
    expect(input()!.placeholder).toBe('Поиск')
    expect(input()!.value).toBe('1')
    expect(scroller.scrollTop).toBe(scrollTop)
    expect(document.querySelector('.data-grid__body')).toBe(body)

    await selectFirst(3)
    await expect.poll(announcements).toContain('Выбрано: 3 строки')
  })

  test('LC9: словарь из JSON без функций переводит всю таблицу: подписи, объявления скринридеру, формы «1 строка / 2 строки / 5 строк», числа «12 340»', async () => {
    expect(
      Object.values(RU_LABELS).filter(value => typeof value !== 'string'),
    ).toEqual([])
    expect(unknownLabelKeys(RU_LABELS, allLabelSets)).toEqual([])
    await render(<Host localization={RU_LABELS} locale="ru-RU" selection />)
    await expect.poll(range).toBe(`1–25 из 12${NBSP}340`)
    expect(
      document.querySelector('[role="table"]')?.getAttribute('aria-label'),
    ).toBe('Таблица данных')
    for (const [count, text] of [
      [1, 'Выбрано: 1 строка'],
      [2, 'Выбрано: 2 строки'],
      [5, 'Выбрано: 5 строк'],
    ] as const) {
      for (const box of rowBoxes().slice(0, count)) {
        if (box.getAttribute('aria-checked') !== 'true')
          await userEvent.click(box)
      }
      await expect.poll(selectedText).toBe(text)
      await expect.poll(announcements).toContain(text)
    }
  })

  test('LC5: опция locale таблицы задаёт язык форм числа, чисел и списков; по умолчанию en-US', async () => {
    const localization = { 'pagination.pageRange': '{from}–{to} из {total}' }
    const view = await render(<Host localization={localization} />)
    await expect.poll(range).toBe('1–25 из 12,340')

    await view.rerender(<Host localization={localization} locale="ru" />)
    await expect.poll(range).toBe(`1–25 из 12${NBSP}340`)
  })

  test('LC8: тип словаря — плоские ключи подписей и ключи форм числа у подписей с count; неизвестный ключ переданного словаря (ADR 0182, AN14) — предупреждение в dev', async () => {
    // Лишнее свойство литерала TypeScript отмечает одно на литерал: по литералу на случай.
    const formWithoutCount: LabelDictionary = {
      // @ts-expect-error — у подписи без `count` форм слова нет
      'pagination.pageRange_one': 'одна',
    }
    const typo: LabelDictionary = {
      // @ts-expect-error — такой подписи у таблицы нет
      pageRang: 'опечатка',
    }
    const typed: LabelDictionary = {
      'pagination.pageRange': '{from}–{to}',
      'rowSelection.selectedRows_few': 'Выбрано {count} строки',
      ...formWithoutCount,
      ...typo,
    }
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await render(<Host localization={typed} selection />)
    await expect.poll(range).toBe('1–25')
    const warned = warn.mock.calls.map(([message]) => String(message))
    expect(warned).toContain(
      '[tessera] localization: unknown label key "pagination.pageRange_one"',
    )
    expect(warned).toContain(
      '[tessera] localization: unknown label key "pageRang"',
    )
    expect(warned.join('\n')).not.toContain('"rowSelection.selectedRows_few"')
    expect(warned.join('\n')).not.toContain('"pagination.pageRange"')
  })

  test('AN15: общий словарь приложения на таблице с одним плагином не даёт ни одного предупреждения; опечатка в том же словаре — ровно одно', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const unknownKeys = () =>
      warn.mock.calls
        .map(([message]) => String(message))
        .filter(message => message.includes('unknown label key'))
    const view = await render(<Host localization={RU_LABELS} locale="ru-RU" />)
    await expect.poll(range).toBe(`1–25 из 12${NBSP}340`)
    expect(unknownKeys()).toEqual([])

    const typo = { 'pagination.pageRang': 'опечатка' }
    await view.rerender(
      <Host localization={{ ...RU_LABELS, ...typo }} locale="ru-RU" />,
    )
    await expect
      .poll(unknownKeys)
      .toEqual([
        '[tessera] localization: unknown label key "pagination.pageRang"',
      ])
  })
})
