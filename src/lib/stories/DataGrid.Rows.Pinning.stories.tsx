import type { Meta, StoryObj } from '@storybook/react'
import { expect, within } from 'storybook/test'
import { checkStep, setSearch } from './__mocks__/pinningGuide'
import ruLabels from './__mocks__/localization.ru.json'
import { rowPinning, rowPinningModel } from '../plugins'
import type { StoryProps } from './DataGridStory.types'
import { guideNext, stepDone, watchFlash } from './__mocks__/catalogPlay'
import {
  DemoStory,
  type DemoStoryStep,
  guideArgs,
  stepAction,
} from './demos/DemoStory'
import { dataGridMeta } from './dataGridMeta'
import { filteringColumns, makeFilteringData } from './__mocks__/filteringData'
import { guideControls, showControls } from './__mocks__/utils/dataGridControls'

const meta = {
  ...dataGridMeta,
  parameters: { ...dataGridMeta.parameters },
  title: 'Tessera/DataGrid/Rows/Pinning',
} satisfies Meta<StoryProps>

export default meta

const intro = {
  title: { ru: 'Таблица', en: 'The table' },
  hint: {
    ru: 'Следующий шаг показывает действие в таблице.',
    en: 'Advance to see the action in the grid.',
  },
}
export const PinningPlayground: StoryObj<StoryProps> = {
  name: 'Playground',
  parameters: showControls([
    'dataCount',
    'height',
    'enableRowActions',
    'actionsDemo',
    'enableRowPinning',
    'rowPinningMaxPinnedRows',
    'rowPinningSides',
    'rowPinningVisibility',
  ]),
  argTypes: {
    enableRowPinning: { control: 'boolean' },
    rowPinningMaxPinnedRows: { control: { type: 'number', min: 0 } },
    rowPinningSides: { control: 'check', options: ['top', 'bottom'] },
    rowPinningVisibility: { control: 'select', options: ['hide', 'keep'] },
  },
  args: {
    enableRowPinning: true,
    rowPinningMaxPinnedRows: 5,
    rowPinningSides: ['top', 'bottom'],
    rowPinningVisibility: 'hide',
    dataCount: 100,
    enableRowActions: true,
    actionsDemo: 'none',
    height: '300',
  },
}
const RestoreSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Восстановить закрепления', en: 'Restore saved pins' },
    hint: {
      ru: 'Открыта вторая страница. Сохранённая строка появляется сверху.',
      en: 'The second page opens with the saved row at its top.',
    },
    enter: stepAction(async canvasElement => {
      await checkStep(() => {
        const rows = canvasElement.querySelectorAll('[role="row"][data-row-id]')
        expect(rows).toHaveLength(1)
        expect(rows[0]).toHaveAttribute('data-row-id', 'item-id-20')
        expect(rows[0]).toHaveAttribute('aria-description')
      })
    }),
  },
]

export const PinningRestore: StoryObj<StoryProps> = {
  parameters: { scenario: '0241/S11', ...guideControls() },
  render: args => (
    <DemoStory
      title={RestoreSteps[1]!.title}
      steps={RestoreSteps}
      args={guideArgs(
        {
          dataCount: 21,
          enablePaginationModel: true,
          paginationModelInitialPagination: { pageIndex: 1, pageSize: 20 },
          extraPlugins: [
            rowPinningModel({
              initialRowPinning: { top: ['item-id-20'], bottom: [] },
            }),
          ],
          height: '300',
        },
        args,
      )}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(RestoreSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector(
            '[data-body-edge=top] [data-row-id="item-id-20"]',
          ),
        ).toBeTruthy(),
      )
    })
    await step(RestoreSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const ToTopSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Закрепить сверху', en: 'Pin to top' },
    hint: {
      ru: 'После прокрутки выбранная строка остаётся под заголовком.',
      en: 'The selected row stays below the header as the grid scrolls.',
    },
    enter: stepAction(async canvasElement => {
      const canvas = within(
        canvasElement.querySelector('.data-grid__body')! as HTMLElement,
      )
      const button = canvas.getAllByRole('button', {
        name: new RegExp('pin to top|' + ruLabels['rowPinning.pinTop'], 'i'),
      })[0]!
      const id = button.closest('[data-row-id]')!.getAttribute('data-row-id')
      ;(button as HTMLElement).click()
      const row = () =>
        canvasElement.querySelector<HTMLElement>(`[data-row-id="${id}"]`)!
      await checkStep(() =>
        expect(row()).toHaveAttribute(
          'aria-description',
          expect.stringMatching(
            new RegExp('Pinned to top|' + ruLabels['rowPinning.pinnedTop']),
          ),
        ),
      )
      const top = row().getBoundingClientRect().top
      const scroller = canvasElement.querySelector<HTMLElement>(
        '.data-grid__container',
      )!
      scroller.scrollTop = 600
      await checkStep(() => {
        expect(scroller.scrollTop).toBeGreaterThan(300)
        expect(
          Math.abs(row().getBoundingClientRect().top - top),
        ).toBeLessThanOrEqual(1)
        expect(
          canvasElement.querySelectorAll(`[data-row-id="${id}"]`),
        ).toHaveLength(1)
      })
    }),
  },
]

export const PinningToTop: StoryObj<StoryProps> = {
  parameters: { scenario: '0241/S1', ...guideControls() },
  render: args => (
    <DemoStory
      title={ToTopSteps[1]!.title}
      steps={ToTopSteps}
      args={guideArgs(
        { ...PinningPlayground.args, enableRowActionMenu: false },
        args,
      )}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(ToTopSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(ToTopSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const firstId = 'item-id-0'
const initial = { top: [firstId], bottom: [] }
const rowOf = (canvas: HTMLElement, id = firstId) =>
  canvas.querySelector<HTMLElement>(`[data-row-id="${id}"]`)!
const findRowButton = async (canvas: HTMLElement, name: RegExp, id = firstId) =>
  checkStep(() => within(rowOf(canvas, id)).getByRole('button', { name }))
const fixture = (options: Parameters<typeof rowPinning>[0] = {}) => ({
  ...PinningPlayground.args,
  enableRowPinning: false,
  extraPlugins: [rowPinning(options)],
})

const ToBottomSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Закрепить снизу', en: 'Pin to bottom' },
    hint: {
      ru: 'Строка появляется над итогами.',
      en: 'The row appears above the footer.',
    },
    enter: stepAction(async canvasElement => {
      ;(
        (await findRowButton(
          canvasElement,
          new RegExp('pin to bottom|' + ruLabels['rowPinning.pinBottom'], 'i'),
        )) as HTMLElement
      ).click()
      await checkStep(() => {
        expect(rowOf(canvasElement)).toHaveAttribute(
          'aria-description',
          expect.stringMatching(
            new RegExp(
              'Pinned to bottom|' + ruLabels['rowPinning.pinnedBottom'],
            ),
          ),
        )
        const footer = canvasElement.querySelector('.data-grid__footer')!
        expect(
          rowOf(canvasElement).getBoundingClientRect().bottom,
        ).toBeLessThanOrEqual(footer.getBoundingClientRect().top + 1)
      })
    }),
  },
]

export const PinningToBottom: StoryObj<StoryProps> = {
  parameters: { scenario: '0241/S2', ...guideControls() },
  render: args => (
    <DemoStory
      title={ToBottomSteps[1]!.title}
      steps={ToBottomSteps}
      args={guideArgs({ ...fixture(), enableFooter: true }, args)}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(ToBottomSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(ToBottomSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const UnpinSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Перенести и открепить', en: 'Move and unpin' },
    hint: {
      ru: 'Строка переходит вниз, затем возвращается на своё место в списке.',
      en: 'The row moves to the bottom edge and then returns to its place in the list.',
    },
    enter: stepAction(async canvasElement => {
      ;(
        (await findRowButton(
          canvasElement,
          new RegExp('pin to bottom|' + ruLabels['rowPinning.pinBottom'], 'i'),
        )) as HTMLElement
      ).click()
      await checkStep(() =>
        expect(rowOf(canvasElement)).toHaveAttribute(
          'aria-description',
          expect.stringMatching(
            new RegExp(
              'Pinned to bottom|' + ruLabels['rowPinning.pinnedBottom'],
            ),
          ),
        ),
      )
      ;(
        (await findRowButton(
          canvasElement,
          new RegExp('unpin row|' + ruLabels['rowPinning.unpin'], 'i'),
        )) as HTMLElement
      ).click()
      await checkStep(() =>
        expect(rowOf(canvasElement)).not.toHaveAttribute('aria-description'),
      )
    }),
  },
]

export const PinningUnpin: StoryObj<StoryProps> = {
  parameters: { scenario: '0241/S3', ...guideControls() },
  render: args => (
    <DemoStory
      title={UnpinSteps[1]!.title}
      steps={UnpinSteps}
      args={guideArgs(fixture({ initialRowPinning: initial }), args)}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(UnpinSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(UnpinSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const LimitSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Проверить предел', en: 'Check the pin limit' },
    hint: {
      ru: 'Единственное место занято. Пункт закрепления второй строки выключен.',
      en: 'The only slot is taken. The pin action on the second row is disabled.',
    },
    enter: stepAction(async canvasElement => {
      const button = await findRowButton(
        canvasElement,
        new RegExp('pin to top|' + ruLabels['rowPinning.pinTop'], 'i'),
        'item-id-1',
      )
      expect(button.matches(':disabled, [aria-disabled="true"]')).toBe(true)
    }),
  },
]

export const PinningLimit: StoryObj<StoryProps> = {
  parameters: { scenario: '0241/S4', ...guideControls() },
  render: args => (
    <DemoStory
      title={LimitSteps[1]!.title}
      steps={LimitSteps}
      args={guideArgs(
        fixture({ initialRowPinning: initial, maxPinnedRows: 1 }),
        args,
      )}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(LimitSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(LimitSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const save = (refuse: boolean) => () =>
  new Promise<void>((resolve, reject) =>
    setTimeout(
      () => (refuse ? reject(new Error('Save refused')) : resolve()),
      350,
    ),
  )

const ServerSaveSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Сервер сохранил', en: 'The server saved' },
    hint: {
      ru: 'Строка видна сверху, пока сервер сохраняет изменение.',
      en: 'The row appears at the top while the server saves the change.',
    },
    enter: stepAction(async canvasElement => {
      const flash = watchFlash(
        canvasElement,
        `[data-row-id="${firstId}"]`,
        'accepted',
      )
      try {
        ;(
          (await findRowButton(
            canvasElement,
            new RegExp('pin to top|' + ruLabels['rowPinning.pinTop'], 'i'),
          )) as HTMLElement
        ).click()
        await checkStep(() =>
          expect(rowOf(canvasElement)).toHaveAttribute(
            'aria-description',
            expect.stringMatching(
              new RegExp('Pinned to top|' + ruLabels['rowPinning.pinnedTop']),
            ),
          ),
        )
        await checkStep(() => expect(flash.seen()).toBe(true))
      } finally {
        flash.stop()
      }
    }),
  },
]

export const PinningServerSave: StoryObj<StoryProps> = {
  parameters: { scenario: '0241/S7', ...guideControls() },
  render: args => (
    <DemoStory
      title={ServerSaveSteps[1]!.title}
      steps={ServerSaveSteps}
      args={guideArgs(fixture({ onRowPin: save(false) }), args)}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(ServerSaveSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(ServerSaveSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const ServerRefusedSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Сервер отказал', en: 'The server refused' },
    hint: {
      ru: 'После отказа строка возвращается на прежнее место.',
      en: 'After the refusal the row returns to its original place.',
    },
    enter: stepAction(async canvasElement => {
      ;(
        (await findRowButton(
          canvasElement,
          new RegExp('pin to top|' + ruLabels['rowPinning.pinTop'], 'i'),
        )) as HTMLElement
      ).click()
      await checkStep(() =>
        expect(rowOf(canvasElement)).toHaveAttribute('aria-description'),
      )
      await checkStep(() =>
        expect(rowOf(canvasElement)).not.toHaveAttribute('aria-description'),
      )
    }),
  },
]

export const PinningServerRefused: StoryObj<StoryProps> = {
  parameters: { scenario: '0241/S8', ...guideControls() },
  render: args => (
    <DemoStory
      title={ServerRefusedSteps[1]!.title}
      steps={ServerRefusedSteps}
      args={guideArgs(
        { ...fixture({ onRowPin: save(true) }), enableFailureLog: true },
        args,
      )}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(ServerRefusedSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(ServerRefusedSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const ReorderSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Переставить строки', en: 'Reorder pinned rows' },
    hint: {
      ru: 'Клавиша Enter открывает меню ручки. Команда перемещает первую строку ниже второй.',
      en: 'Enter opens the handle menu. Its command moves the first row below the second.',
    },
    enter: stepAction(async canvasElement => {
      const handle = await findRowButton(
        canvasElement,
        new RegExp('move row|' + ruLabels['rowDragging.moveRow'], 'i'),
      )
      handle.focus()
      handle.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      )
      const down = await checkStep(() =>
        within(canvasElement.ownerDocument.body).getByRole('menuitem', {
          name: new RegExp('move down|' + ruLabels['rowPinning.down'], 'i'),
        }),
      )
      ;(down as HTMLElement).click()
      await checkStep(() =>
        expect(
          canvasElement.querySelector('[data-body-edge="top"] [data-row-id]'),
        ).toHaveAttribute('data-row-id', 'item-id-1'),
      )
    }),
  },
]

export const PinningReorder: StoryObj<StoryProps> = {
  parameters: { scenario: '0241/S10', ...guideControls() },
  render: args => (
    <DemoStory
      title={ReorderSteps[1]!.title}
      steps={ReorderSteps}
      args={guideArgs(
        {
          ...fixture({
            initialRowPinning: { top: [firstId, 'item-id-1'], bottom: [] },
          }),
          height: '480',
          enableRowDragging: true,
        },
        args,
      )}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(ReorderSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(ReorderSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const searchArgs = (visibility: 'hide' | 'keep') => ({
  ...fixture({ initialRowPinning: initial, visibility }),
  dataOverride: makeFilteringData(30),
  columnsOverride: filteringColumns,
  enableToolbar: true,
  enableQuickSearch: true,
})
const FilterHideSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Скрыть фильтром', en: 'Hide a pin with a filter' },
    hint: {
      ru: 'Поиск скрывает закреплённую строку. Очистка возвращает её к краю.',
      en: 'Searching hides the pinned row. Clearing the search restores it to the edge.',
    },
    enter: stepAction(async canvasElement => {
      const search = within(canvasElement).getByTestId('quick-search')
      await checkStep(() =>
        expect(rowOf(canvasElement)).toHaveAttribute('aria-description'),
      )
      setSearch(search, 'Berlin')
      await checkStep(() => expect(rowOf(canvasElement)).toBeNull())
      setSearch(search, '')
      await checkStep(() =>
        expect(rowOf(canvasElement)).toHaveAttribute('aria-description'),
      )
    }),
  },
]

export const PinningFilterHide: StoryObj<StoryProps> = {
  parameters: { scenario: '0241/S5', ...guideControls() },
  render: args => (
    <DemoStory
      title={FilterHideSteps[1]!.title}
      steps={FilterHideSteps}
      args={guideArgs(searchArgs('hide'), args)}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(FilterHideSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(FilterHideSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}
const KeepSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Перейти на другую страницу', en: 'Change pages' },
    hint: {
      ru: 'При поиске и смене страницы закреплённая строка остаётся сверху.',
      en: 'The pin remains at the top during a search and a page change.',
    },
    enter: stepAction(async canvasElement => {
      setSearch(within(canvasElement).getByTestId('quick-search'), 'Berlin')
      await checkStep(() => {
        expect(rowOf(canvasElement, 'item-id-6')).toBeTruthy()
        expect(rowOf(canvasElement, 'item-id-2')).toBeNull()
        expect(
          canvasElement.querySelectorAll('.data-grid__body [data-row-id]'),
        ).toHaveLength(5)
      })
      ;(
        canvasElement.querySelector<HTMLElement>(
          '[data-page-action="next"]',
        )! as HTMLElement
      ).click()
      await checkStep(() => {
        expect(
          canvasElement.querySelectorAll('.data-grid__body [data-row-id]'),
        ).toHaveLength(1)
        expect(rowOf(canvasElement)).toHaveAttribute('aria-description')
      })
    }),
  },
]

export const PinningKeep: StoryObj<StoryProps> = {
  parameters: { scenario: '0241/S6', ...guideControls() },
  render: args => (
    <DemoStory
      title={KeepSteps[1]!.title}
      steps={KeepSteps}
      args={guideArgs(
        {
          ...searchArgs('keep'),
          enablePagination: true,
          paginationInitialPageSize: 5,
        },
        args,
      )}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(KeepSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(KeepSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}
const GroupsSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Закреплённый лист группы', en: 'Pinned group member' },
    hint: {
      ru: 'Лист показан сверху. Закрепление родительской группы недоступно.',
      en: 'The leaf appears at the top. The group itself cannot be pinned.',
    },
    enter: stepAction(async canvasElement => {
      await checkStep(() =>
        expect(rowOf(canvasElement)).toHaveAttribute('aria-description'),
      )
      const button = await findRowButton(
        canvasElement,
        new RegExp('pin to top|' + ruLabels['rowPinning.pinTop'], 'i'),
        'city:Paris',
      )
      expect(button.matches(':disabled, [aria-disabled="true"]')).toBe(true)
    }),
  },
]

export const PinningGroups: StoryObj<StoryProps> = {
  parameters: { scenario: '0241/S9', ...guideControls() },
  render: args => (
    <DemoStory
      title={GroupsSteps[1]!.title}
      steps={GroupsSteps}
      args={guideArgs(
        {
          ...fixture({ initialRowPinning: initial }),
          dataOverride: makeFilteringData(15),
          columnsOverride: filteringColumns,
          enableRowGrouping: true,
          initialGrouping: ['city'],
          enableRowExpanding: true,
          initialExpanded: true,
        },
        args,
      )}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(GroupsSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(GroupsSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}
