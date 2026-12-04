// @vitest-environment happy-dom
/**
 * Действия закрепления строк (ADR 0241, §4, §5, §7): причина предела со скрытыми строками
 * (RPN38), «Открепить» при любом `canPinRow` (RPN39), отмена и замена ждущего `onRowPin`
 * (RPN40–RPN41), допустимое место при перетаскивании закреплённой строки (RPN42).
 * Запуск: npx vitest run --config vitest.node.config.ts rowPinningActions
 */
import { constructTable } from '@tanstack/react-table'
import { storeReactivityBindings } from '../../../node_modules/@tanstack/table-core/dist/store-reactivity-bindings.js'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { injectServiceColumns } from '../core/createColumns'
import { resolveHooks } from '../core/createHooks'
import { buildTesseraFeatures, foldEntries, foldHooks } from '../core/features'
import { flashOutcome } from '../core/flashes/flashFeature'
import type { ContextMenuAction } from '../core/headerActions'
import {
  columnFilteringModel,
  paginationModel,
  rowPinning,
  rowPinningModel,
} from '../plugins'
import { changePin } from '../plugins/rowPinning/changePin'
import { getRowDraggingEvents } from '../plugins/rowDragging/getRowDraggingEvents'
import {
  reconcilePinnedRows,
  serverPinLoad,
} from '../plugins/rowPinningModel/server'
import { overOwnPinnedEdge } from '../shared/dnd/pinnedHandle'

vi.mock('../core/flashes/flashFeature', async importOriginal => ({
  ...(await importOriginal<object>()),
  flashOutcome: vi.fn(),
}))

interface Item {
  id: string
  name: string
  city: string
}
const DATA: Item[] = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((id, i) => ({
  id,
  name: `Name ${id}`,
  city: ['Paris', 'Rome', 'Oslo'][i % 3]!,
}))
const COLUMNS = [
  { id: 'name', accessorKey: 'name', header: 'Name' },
  { id: 'city', accessorKey: 'city', header: 'City' },
]
const REACTIVITY = {
  id: 'reactivity',
  features: { coreReactivityFeature: storeReactivityBindings() },
}

const build = (entries: readonly unknown[], extra: object = {}) => {
  const all = [REACTIVITY, ...entries]
  const folded = foldEntries(all as never)
  const table = constructTable({
    features: buildTesseraFeatures(all as never),
    data: DATA,
    columns: injectServiceColumns(COLUMNS as any[], folded.serviceColumns),
    getRowId: (row: Item) => row.id,
    ...folded.options,
    hooks: resolveHooks(foldHooks(all as never)),
    pluginDiagnostics: folded.pluginDiagnostics,
    logLevel: 'error',
    ...extra,
  } as never) as any
  const action = (name: 'pinTop' | 'pinBottom') =>
    folded.contextMenuActions.find(item =>
      item.id.endsWith(name),
    ) as ContextMenuAction & {
      disabled: (ctx: object) => unknown
    }
  return { table, action }
}

const rowOf = (table: any, id: string) => table.getRowSource().byId(id)
const pins = (table: any) => table.atoms.rowPinning.get()

beforeEach(() => vi.mocked(flashOutcome).mockClear())

describe('закрепление строк: пункты меню (ADR 0241, §4)', () => {
  it('RPN38: limit reason counts pins hidden by filter and on other pages, the server total, and skips zero parts', async () => {
    const { table, action } = build(
      [
        rowPinningModel({ maxPinnedRows: 3 }),
        rowPinning(),
        columnFilteringModel(),
        paginationModel(),
      ],
      {
        initialState: {
          pagination: { pageIndex: 0, pageSize: 2 },
          rowPinning: { top: ['a', 'e', 'h'], bottom: [] },
        },
      },
    )
    const reason = () =>
      (
        action('pinTop').disabled({ table, row: rowOf(table, 'c') }) as {
          reason: string
        }
      ).reason
    // Страница 1 — a и b: e и h на своих страницах.
    expect(reason()).toBe('Pinned rows: 3 of 3. On other pages: 2.')
    // Rome — b, e, h: первая страница b и e; a скрыта фильтром, h — на второй странице.
    table.setColumnFilters([
      { id: 'city', value: { operator: 'contains', value: 'Rome' } },
    ])
    expect(reason()).toBe(
      'Pinned rows: 3 of 3. Hidden by filter: 1. On other pages: 1.',
    )
    table.setColumnFilters([])
    table.setPageIndex(0)
    table.setPageSize(10)
    expect(reason()).toBe('Pinned rows: 3 of 3')

    // Серверная модель знает только общее число скрытых.
    const server = build(
      [
        rowPinningModel({
          maxPinnedRows: 3,
          getPinnedRows: async () => ({
            rows: [DATA[1]!],
            filteredOut: ['c', 'd'],
          }),
        }),
        rowPinning(),
      ],
      {
        initialState: { rowPinning: { top: ['b', 'c', 'd'], bottom: [] } },
        getRowSource: () => ({ queryVersion: () => 0, byId: () => undefined }),
      },
    )
    reconcilePinnedRows(server.table)
    await vi.waitFor(() =>
      expect(serverPinLoad(server.table)?.status).toBe('ready'),
    )
    const row = { id: 'x', subRows: [], getIsPinned: () => false }
    expect(
      (
        server.action('pinTop').disabled({ table: server.table, row }) as {
          reason: string
        }
      ).reason,
    ).toBe('Pinned rows: 3 of 3. Currently hidden: 2.')
  })

  it('RPN39: unpin ignores canPinRow, the limit and children; moving to the other edge obeys canPinRow, not the limit', () => {
    let allowed: boolean | string = false
    const { table, action } = build(
      [
        rowPinningModel({ maxPinnedRows: 1 }),
        rowPinning({ canPinRow: () => allowed }),
      ],
      { initialState: { rowPinning: { top: ['a'], bottom: [] } } },
    )
    const ctx = { table, row: rowOf(table, 'a') }
    expect(action('pinTop').disabled(ctx)).toBe(false)
    expect(action('pinBottom').disabled(ctx)).toEqual({
      kind: 'forbidden',
      reason: 'Pinning is unavailable for this row',
    })
    allowed = 'Locked by Bob'
    expect(action('pinBottom').disabled(ctx)).toEqual({
      kind: 'forbidden',
      reason: 'Locked by Bob',
    })
    // Предел достигнут, но перенос — не новое место в пределе.
    allowed = true
    expect(action('pinBottom').disabled(ctx)).toBe(false)
    // Строка, у которой появились дети, открепляется пунктом своего края.
    const parent = { ...ctx.row, subRows: [{}], getIsPinned: () => 'top' }
    expect(action('pinTop').disabled({ table, row: parent })).toBe(false)
  })
})

describe('закрепление строк: ожидание onRowPin (ADR 0241, §5)', () => {
  const waiting = (top = ['a', 'b'], maxPinnedRows = 5) => {
    const calls: {
      rowId: string
      signal: AbortSignal
      resolve: () => void
      reject: (error: Error) => void
    }[] = []
    const { table, action } = build(
      [
        rowPinningModel({ maxPinnedRows }),
        rowPinning({
          onRowPin: ({ rowId, signal }) =>
            new Promise<void>((resolve, reject) =>
              calls.push({ rowId, signal, resolve, reject }),
            ),
        }),
      ],
      { initialState: { rowPinning: { top, bottom: [] } } },
    )
    return { table, action, calls }
  }

  it('RPN40: stopping the wait returns the row to its edge and place at once, keeps other pins and silences the late answer', async () => {
    const { table, calls } = waiting()
    const stop = new AbortController()
    const refused = changePin(
      table,
      rowOf(table, 'a'),
      'bottom',
      undefined,
      stop.signal,
    )
    expect(pins(table)).toEqual({ top: ['b'], bottom: ['a'] })
    table.pinRow('c', 'top')
    stop.abort()
    expect(pins(table)).toEqual({ top: ['a', 'b', 'c'], bottom: [] })
    expect(calls[0]!.signal.aborted).toBe(true)
    calls[0]!.reject(new Error('late'))
    await expect(refused).rejects.toThrow('late')
    expect(pins(table)).toEqual({ top: ['a', 'b', 'c'], bottom: [] })

    const stopB = new AbortController()
    const saved = changePin(
      table,
      rowOf(table, 'b'),
      false,
      undefined,
      stopB.signal,
    )
    stopB.abort()
    expect(pins(table)).toEqual({ top: ['a', 'b', 'c'], bottom: [] })
    calls[1]!.resolve()
    await saved
    expect(flashOutcome).not.toHaveBeenCalled()
  })

  it('RPN43: pending unpin reserves its place until confirmation, including stop and refusal', async () => {
    const { table, action, calls } = waiting(['a'], 1)
    const begin = (signal?: AbortSignal) =>
      changePin(table, rowOf(table, 'a'), false, undefined, signal)
    const stop = new AbortController()
    const stopped = begin(stop.signal)
    expect(pins(table).top).toEqual([])
    table.pinRow('b', 'bottom')
    stop.abort()
    expect(pins(table)).toEqual({ top: ['a'], bottom: [] })

    const refused = begin()
    calls[0]!.resolve()
    await stopped
    const disabled = (id: string) =>
      action('pinTop').disabled({ table, row: rowOf(table, id) })
    expect(disabled('b')).toMatchObject({ kind: 'forbidden' })
    expect(disabled('a')).toBe(false)
    calls[1]!.reject(new Error('refused'))
    await expect(refused).rejects.toThrow('refused')
    expect(pins(table)).toEqual({ top: ['a'], bottom: [] })

    const confirmed = begin()
    calls[2]!.resolve()
    await confirmed
    expect(disabled('b')).toBe(false)
    table.pinRow('b', 'bottom')
    expect(pins(table)).toEqual({ top: [], bottom: ['b'] })
  })

  it('RPN41: a new action on the row replaces the waiting one, whose late answer neither rolls back nor flashes', async () => {
    const { table, calls } = waiting()
    const cancelFirst = vi.fn()
    const first = changePin(
      table,
      rowOf(table, 'a'),
      'bottom',
      undefined,
      undefined,
      cancelFirst,
    )
    const second = changePin(table, rowOf(table, 'a'), false)
    expect(calls[0]!.signal.aborted).toBe(true)
    expect(cancelFirst).toHaveBeenCalledTimes(1)
    expect(pins(table)).toEqual({ top: ['b'], bottom: [] })
    calls[0]!.reject(new Error('late'))
    await expect(first).rejects.toThrow('late')
    expect(pins(table)).toEqual({ top: ['b'], bottom: [] })
    expect(flashOutcome).not.toHaveBeenCalled()
    calls[1]!.resolve()
    await second
    expect(flashOutcome).toHaveBeenCalledTimes(1)
  })
})

describe('закрепление строк: перетаскивание в области (ADR 0241, §7)', () => {
  it('RPN42: a pinned row may land only on a row of its own edge, while dragging and on drop', () => {
    const at = (side?: 'top' | 'bottom') => ({
      id: side ?? 'list',
      data: { current: side ? { pinned: { side } } : {} },
    })
    expect(overOwnPinnedEdge(at('top'), at('top'))).toBe(true)
    expect(overOwnPinnedEdge(at('top'), at())).toBe(false)
    expect(overOwnPinnedEdge(at('top'), at('bottom'))).toBe(false)
    expect(overOwnPinnedEdge(at('top'), null)).toBe(false)
    expect(overOwnPinnedEdge(at(), at())).toBe(false)

    let state = { acceptable: true }
    const host = {
      store: {},
      atoms: { rowDragging: { get: () => state } },
      setRowDragging: (update: (prev: typeof state) => typeof state) => {
        state = update(state)
      },
      options: {},
      getVisibleLeafColumns: () => [],
      getCoreRowModel: () => ({ rows: [] }),
      getRowModel: () => ({ rows: [] }),
      getHooks: () => ({}),
    }
    const events = getRowDraggingEvents(host as never)
    const move = (over: ReturnType<typeof at> | null) =>
      events.onRowDragMove!({
        active: at('top'),
        over,
        delta: { x: 0, y: 0 },
      } as never)
    move(at())
    expect(state.acceptable).toBe(false)
    move(at('top'))
    expect(state.acceptable).toBe(true)
    move(at('bottom'))
    expect(state.acceptable).toBe(false)
  })
})
