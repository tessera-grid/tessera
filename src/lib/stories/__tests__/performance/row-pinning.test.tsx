import { settle } from '../../__mocks__/catalogPlay'
import { expect, test } from 'vitest'
import {
  columnSortingModel,
  rowPinningModel,
  rowSelection,
  rowPinning,
} from '../../../plugins'
import type { Table } from '../../../types'
import { measureInteractionWork, measureScrollWork } from '../helpers'
import { waitForGrid } from '../visual/core-helpers'
import { againstBase, ceilingOver, medianRun } from './baseline'
import { renderPluginsGrid } from './hosts'
import { CONTENT_SCROLL, LARGE, PERF_TIMEOUT } from './perf-cases'

test(
  'RPN34: scrolling with five rows at each edge',
  async () => {
    const run = async (pinned: boolean) => {
      const ids = (offset: number) =>
        Array.from({ length: 5 }, (_, i) => `item-id-${offset + i}`)
      const screen = await renderPluginsGrid({
        ...LARGE,
        plugins: [
          rowPinningModel({
            maxPinnedRows: 10,
            initialRowPinning: pinned
              ? { top: ids(0), bottom: ids(5) }
              : undefined,
          }),
        ],
      })
      try {
        await waitForGrid()
        expect(
          document.querySelectorAll('[data-body-edge] [data-row-id]'),
        ).toHaveLength(pinned ? 10 : 0)
        return (await measureScrollWork('y', CONTENT_SCROLL.y)).frameP95Ms!
      } finally {
        screen.unmount()
      }
    }
    const runs = await againstBase(run)
    const median = (values: number[]) => medianRun(values, value => value)
    const ceiling = ceilingOver(median(runs.base), { ratio: 1.15, plusMs: 2 })
    expect(median(runs.variant)).toBeLessThanOrEqual(ceiling)
  },
  PERF_TIMEOUT * 2,
)

test(
  'RPN35: pinning one of 100000 sorted rows versus selecting it',
  async () => {
    let table!: Table<any, any>
    const screen = await renderPluginsGrid({
      dataCount: 100000,
      columnCount: 3,
      plugins: [
        rowSelection(),
        rowPinning(),
        columnSortingModel({
          initialSorting: [{ id: 'country', desc: false }],
        }),
        {
          id: 'captureTable',
          setup: instance => {
            table = instance as typeof table
          },
        },
      ],
    })
    try {
      await waitForGrid()
      const source = table.getRowSource()
      expect(source.count()).toBe(100000)
      const compare = async (id: string) => {
        const run = async (pin: boolean) => {
          const reset = async () => {
            if (pin) table.pinRow(id, false)
            else table.setRowSelection({})
            await expect
              .poll(() =>
                document
                  .querySelector(`[data-row-id="${id}"]`)
                  ?.getAttribute('data-selected'),
              )
              .toBe('false')
            await expect
              .poll(() => document.querySelector('[data-body-edge]'))
              .toBeNull()
            await settle()
          }
          const result = await measureInteractionWork(
            async () => {
              if (pin) table.pinRow(id, 'top')
              else table.setRowSelection({ [id]: true })
            },
            { afterWarmup: reset },
          )
          if (pin)
            expect(
              document
                .querySelector('[data-body-edge] [data-row-id]')
                ?.getAttribute('data-row-id'),
            ).toBe(id)
          else expect(table.atoms.rowSelection.get()[id]).toBe(true)
          await reset()
          return result.longestMs
        }
        const runs = await againstBase(run)
        const median = (values: number[]) => medianRun(values, value => value)
        const ceiling = ceilingOver(median(runs.base), {
          ratio: 2.8,
          plusMs: 0,
        })
        expect.soft(median(runs.variant), id).toBeLessThanOrEqual(ceiling)
      }
      await compare(source.at(0)!.id)
      await compare(source.at(7)!.id)
    } finally {
      await screen.unmount()
    }
  },
  PERF_TIMEOUT * 2,
)
