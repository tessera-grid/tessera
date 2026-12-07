import type { Meta, StoryObj } from '@storybook/react'
import { expect, userEvent, within } from 'storybook/test'
import { dragRowOnto, OVERLAY, DRAG_FILL, HANDLE } from './rowDragging.dnd'
import { checkStep, setSearch } from './__mocks__/pinningGuide'
import ruLabels from './__mocks__/localization.ru.json'
import { rowPinning, rowPinningModel } from '../plugins'
import type { StoryProps } from './DataGridStory.types'
import { guideNext, stepDone, watchFlash } from './__mocks__/catalogPlay'
import {
  DemoStory,
  type DemoStoryStep,
  type GuideApp,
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

export const PinningPlayground: StoryObj<StoryProps> = {
  name: 'Playground',
  parameters: showControls([
    'dataCount',
    'height',
    'enableRowActions',
    'enableRowActionMenu',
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
const people = makeFilteringData(30).map((row, index) => ({
  ...row,
  name: ['Anna', 'Ben', 'Maya', 'Daniel', 'Leo', 'Sofia'][index] ?? row.name,
}))
const savedPins = { top: [people[2]!.id], bottom: [people[4]!.id] }

const RestoreSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Таблица без закреплений', en: 'Table without pins' },
    hint: {
      ru: 'Maya стоит третьей, Leo — пятой. Нажмите «Далее», чтобы заново открыть таблицу с сохранёнными закреплениями.',
      en: 'Maya is third and Leo is fifth. Select Next to reopen the table with the saved pins.',
    },
  },
  {
    title: {
      ru: 'Открыть с сохранёнными закреплениями',
      en: 'Reopen with saved pins',
    },
    hint: {
      ru: 'Maya теперь под заголовком, Leo — у нижнего края. Прокрутите таблицу между ними.',
      en: 'Maya is now below the header and Leo is at the bottom. Scroll the rows between them.',
    },
    remount: true,
    props: () => ({
      extraPlugins: [rowPinningModel({ initialRowPinning: savedPins })],
    }),
    enter: stepAction(async root => {
      await checkStep(() => {
        expect(root.querySelector('[data-body-edge="top"]')).toHaveTextContent(
          'Maya',
        )
        expect(
          root.querySelector('[data-body-edge="bottom"]'),
        ).toHaveTextContent('Leo')
        expect(root.querySelector('.data-grid__body')).toHaveTextContent('Anna')
      })
      const scroller = root.querySelector<HTMLElement>('.data-grid__container')!
      const edgeTop = (side: string) =>
        root
          .querySelector(`[data-body-edge="${side}"] [data-row-id]`)!
          .getBoundingClientRect().top
      const top = edgeTop('top')
      const bottom = edgeTop('bottom')
      scroller.scrollTop = 420
      await checkStep(() => {
        expect(scroller.scrollTop).toBeGreaterThan(300)
        expect(Math.abs(edgeTop('top') - top)).toBeLessThanOrEqual(1)
        expect(Math.abs(edgeTop('bottom') - bottom)).toBeLessThanOrEqual(1)
      })
    }),
  },
]

export const PinningRestore: StoryObj<StoryProps> = {
  parameters: { scenario: '0241/S11', ...guideControls() },
  render: args => (
    <DemoStory
      title={{ ru: 'Восстановление закреплений', en: 'Restore saved pins' }}
      steps={RestoreSteps}
      args={guideArgs(
        {
          dataOverride: people,
          columnsOverride: filteringColumns,
          height: '360',
        },
        args,
      )}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(RestoreSteps[0]!.title.ru, async () => {
      await checkStep(() => {
        const rows = canvasElement.querySelectorAll(
          '.data-grid__body [data-row-id]',
        )
        expect(rows[2]).toHaveTextContent('Maya')
        expect(rows[4]).toHaveTextContent('Leo')
        expect(canvasElement.querySelector('[data-body-edge]')).toBeNull()
      })
    })
    await step(RestoreSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const ToTopSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Maya в третьей строке', en: 'Maya in the third row' },
    hint: {
      ru: 'Под Anna и Ben найдите Maya. На следующем шаге она останется под заголовком, пока список прокручивается.',
      en: 'Find Maya below Anna and Ben. Next she stays below the header as the list scrolls.',
    },
  },
  {
    title: { ru: 'Закрепить сверху', en: 'Pin to top' },
    hint: {
      ru: 'После прокрутки выбранная строка остаётся под заголовком.',
      en: 'The selected row stays below the header as the grid scrolls.',
    },
    enter: stepAction(async canvasElement => {
      const id = 'item-id-2'
      const item = await findPinItem(
        canvasElement,
        /pin to top|закрепить сверху/i,
        id,
      )
      item.click()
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
      await checkStep(() => {
        const trigger = within(row()).getByRole('button', {
          name: /^(row pinning|закрепление строки)$/i,
        })
        expect(
          trigger.querySelector('[data-active-indicator]'),
        ).toHaveAttribute('data-shown', 'true')
        expect(trigger.closest('.row__button')).toHaveAttribute(
          'data-button-active',
          'true',
        )
      })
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
      args={guideArgs({ ...fixture(), enableRowActionMenu: false }, args)}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(ToTopSteps[0]!.title.ru, async () => {
      await checkStep(() => {
        expect(rowOf(canvasElement)).toHaveTextContent('Maya')
        expect(canvasElement.querySelector('[data-body-edge]')).toBeNull()
      })
    })
    await step(ToTopSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const firstId = 'item-id-2'
const initial = { top: [firstId], bottom: [] }
const rowOf = (canvas: HTMLElement, id = firstId) =>
  canvas.querySelector<HTMLElement>(`[data-row-id="${id}"]`)!
const findRowButton = async (canvas: HTMLElement, name: RegExp, id = firstId) =>
  checkStep(() => within(rowOf(canvas, id)).getByRole('button', { name }))
const findPinItem = async (canvas: HTMLElement, name: RegExp, id = firstId) => {
  const trigger = await findRowButton(
    canvas,
    /row pinning|закрепление строки|row options|действия строки/i,
    id,
  )
  if (trigger.getAttribute('aria-expanded') !== 'true') trigger.click()
  return checkStep(() => {
    const menu = within(canvas.ownerDocument.body).getByRole('menu')
    const group = trigger.hasAttribute('data-action-menu')
      ? within(menu).getByRole('group', {
          name: /row pinning|закрепление строки/i,
        })
      : menu
    return within(group).getByRole('menuitem', { name })
  })
}
const fixture = (options: Parameters<typeof rowPinning>[0] = {}) => ({
  ...PinningPlayground.args,
  height: '400',
  dataOverride: people,
  columnsOverride: filteringColumns,
  enableRowPinning: false,
  extraPlugins: [rowPinning(options)],
})

const ToBottomSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Maya в списке', en: 'Maya in the list' },
    hint: {
      ru: 'Найдите Maya в третьей строке и строку итогов внизу.',
      en: 'Find Maya in the third row and the footer at the bottom.',
    },
  },
  {
    title: { ru: 'Закрепить снизу', en: 'Pin to bottom' },
    hint: {
      ru: 'Строка появляется над итогами.',
      en: 'The row appears above the footer.',
    },
    enter: stepAction(async canvasElement => {
      ;(
        (await findPinItem(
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
      await checkStep(() => {
        expect(rowOf(canvasElement)).toHaveTextContent('Maya')
        expect(canvasElement.querySelector('.data-grid__footer')).toBeTruthy()
      })
    })
    await step(ToBottomSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const UnpinSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Maya закреплена сверху', en: 'Maya is pinned at the top' },
    hint: {
      ru: 'Maya находится над Anna. Перенесите её к нижнему краю.',
      en: 'Maya is above Anna. Move her to the bottom edge.',
    },
  },
  {
    title: { ru: 'Перенести Maya вниз', en: 'Move Maya to the bottom' },
    hint: {
      ru: 'Maya переходит с верхнего края на нижний.',
      en: 'Maya moves from the top edge to the bottom.',
    },
    enter: stepAction(async canvasElement => {
      ;(
        (await findPinItem(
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
    }),
  },
  {
    title: { ru: 'Вернуть Maya в список', en: 'Return Maya to the list' },
    hint: {
      ru: 'После открепления Maya снова третья, под Ben.',
      en: 'Maya returns to third place below Ben.',
    },
    enter: stepAction(async canvasElement => {
      const item = await findPinItem(
        canvasElement,
        new RegExp('pin to bottom|' + ruLabels['rowPinning.pinBottom'], 'i'),
      )
      expect(
        item.querySelector('[data-popup-item-mark="checked"]'),
      ).toBeTruthy()
      item.click()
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
      atomicSteps
      args={guideArgs(fixture({ initialRowPinning: initial }), args)}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(UnpinSteps[0]!.title.ru, async () => {
      await checkStep(() => {
        expect(
          canvasElement.querySelector('[data-body-edge=top]'),
        ).toHaveTextContent('Maya')
      })
    })
    await step(UnpinSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
    await step(UnpinSteps[2]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const LimitSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Есть одно свободное место', en: 'One pin available' },
    hint: {
      ru: 'У Maya и Ben доступны кнопки закрепления. Закрепите Maya и посмотрите на кнопку у Ben.',
      en: 'Maya and Ben can both be pinned. Pin Maya and watch the button on Ben’s row.',
    },
  },
  {
    title: { ru: 'Проверить предел', en: 'Check the pin limit' },
    hint: {
      ru: 'Maya занимает единственное место. У Ben кнопка закрепления стала недоступна.',
      en: 'The only slot is taken. The pin action on the second row is disabled.',
    },
    enter: stepAction(async canvasElement => {
      const pinTop = new RegExp(
        'pin to top|' + ruLabels['rowPinning.pinTop'],
        'i',
      )
      const available = await findPinItem(canvasElement, pinTop, 'item-id-1')
      expect(available.matches(':disabled, [aria-disabled="true"]')).toBe(false)
      await userEvent.keyboard('{Escape}')
      await checkStep(() =>
        expect(
          within(canvasElement.ownerDocument.body).queryByRole('menu'),
        ).toBeNull(),
      )
      const pinButton = await findPinItem(canvasElement, pinTop, firstId)
      expect(pinButton.matches(':disabled, [aria-disabled="true"]')).toBe(false)
      pinButton.click()
      const button = await findPinItem(canvasElement, pinTop, 'item-id-1')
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
      args={guideArgs(fixture({ maxPinnedRows: 1 }), args)}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(LimitSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(rowOf(canvasElement, 'item-id-1')).toBeInTheDocument(),
      )
    })
    await step(LimitSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const replies = new WeakMap<GuideApp, () => void>()
const pendingSave = (refused: boolean): DemoStoryStep => ({
  title: { ru: 'Запрос отправлен', en: 'Request sent' },
  hint: {
    ru: 'Maya уже под заголовком. Запрос ещё выполняется. Нажмите «Далее», чтобы получить ответ.',
    en: 'Maya is already below the header. Advance to receive the server response.',
  },
  props: ({ app }) => ({
    extraPlugins: [
      rowPinning({
        onRowPin: ({ signal }) =>
          new Promise<void>((resolve, reject) => {
            replies.set(app, () =>
              refused ? reject(new Error('Save refused')) : resolve(),
            )
            signal.addEventListener('abort', () => resolve(), {
              once: true,
            })
          }),
      }),
    ],
  }),
  enter: stepAction(async canvasElement => {
    const button = await findPinItem(
      canvasElement,
      new RegExp('pin to top|' + ruLabels['rowPinning.pinTop'], 'i'),
      firstId,
    )
    button.click()
    await checkStep(() =>
      expect(rowOf(canvasElement)).toHaveAttribute('aria-description'),
    )
  }),
})

const ServerSaveSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Maya в списке', en: 'Maya in the list' },
    hint: {
      ru: 'Найдите Maya под Ben. Отправьте запрос на закрепление.',
      en: 'Find Maya below Ben, then request a pin.',
    },
  },
  pendingSave(false),
  {
    title: { ru: 'Сервер сохранил', en: 'The server saved' },
    hint: {
      ru: 'Сервер подтвердил закрепление. Индикатор ожидания исчез, Maya остаётся сверху.',
      en: 'The server confirmed the pin. The pending indicator disappears and Maya stays at the top.',
    },
    enter: stepAction(async (canvasElement, _step, app: GuideApp) => {
      const flash = watchFlash(
        canvasElement,
        `[data-row-id="${firstId}"]`,
        'accepted',
      )
      try {
        replies.get(app)!()
        await checkStep(() =>
          expect(rowOf(canvasElement)).toHaveAttribute(
            'aria-description',
            expect.stringMatching(
              new RegExp('Pinned to top|' + ruLabels['rowPinning.pinnedTop']),
            ),
          ),
        )
        await checkStep(() => expect(flash.seen()).toBe(true))
        await checkStep(() => {
          const trigger = rowOf(canvasElement).querySelector(
            '[data-action-menu="row"]',
          )!
          expect(
            trigger.querySelector('[data-active-indicator]'),
          ).toHaveAttribute('data-shown', 'true')
          expect(trigger.closest('.row__button')).not.toHaveClass(
            'row__button--hidden',
          )
        })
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
      title={ServerSaveSteps[2]!.title}
      steps={ServerSaveSteps}
      atomicSteps
      args={guideArgs({ ...fixture(), enableRowActionMenu: true }, args)}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(ServerSaveSteps[0]!.title.ru, async () => {
      await checkStep(() => {
        expect(rowOf(canvasElement)).toHaveTextContent('Maya')
        expect(canvasElement.querySelector('[data-body-edge]')).toBeNull()
      })
    })
    await step(ServerSaveSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
    await step(ServerSaveSteps[2]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const ServerRefusedSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Maya в списке', en: 'Maya in the list' },
    hint: {
      ru: 'Найдите Maya под Ben. Посмотрите, куда она вернётся после отказа.',
      en: 'Find Maya below Ben and watch where she returns after the request is refused.',
    },
  },
  pendingSave(true),
  {
    title: { ru: 'Сервер отказал', en: 'The server refused' },
    hint: {
      ru: 'После отказа строка возвращается на прежнее место.',
      en: 'After the refusal the row returns to its original place.',
    },
    enter: stepAction(async (canvasElement, _step, app: GuideApp) => {
      replies.get(app)!()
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
      title={ServerRefusedSteps[2]!.title}
      steps={ServerRefusedSteps}
      atomicSteps
      args={guideArgs({ ...fixture(), enableFailureLog: true }, args)}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(ServerRefusedSteps[0]!.title.ru, async () => {
      await checkStep(() => {
        expect(rowOf(canvasElement)).toHaveTextContent('Maya')
        expect(canvasElement.querySelector('[data-body-edge]')).toBeNull()
      })
    })
    await step(ServerRefusedSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
    await step(ServerRefusedSteps[2]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const ReorderSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Сверху сначала Maya, затем Ben', en: 'Maya above Ben' },
    hint: {
      ru: 'Обе строки закреплены сверху. Переместите Maya на одну позицию вниз.',
      en: 'Both rows are pinned at the top. Move Maya down one position.',
    },
  },
  {
    title: { ru: 'Переставить строки', en: 'Reorder pinned rows' },
    hint: {
      ru: 'Перетащите Maya за ручку на место Ben. Обе строки останутся закреплены сверху.',
      en: 'Drag Maya by the row handle onto Ben. Both rows stay pinned to the top.',
    },
    enter: stepAction(async canvasElement => {
      // Fresh steps can mount before the lazy drag boundary and its handles.
      await checkStep(() => {
        expect(rowOf(canvasElement)?.querySelector(HANDLE)).toBeInTheDocument()
        expect(rowOf(canvasElement, 'item-id-0')).toBeInTheDocument()
        expect(rowOf(canvasElement, 'item-id-1')).toBeInTheDocument()
      })
      await dragRowOnto(rowOf(canvasElement), rowOf(canvasElement, 'item-id-0'))
      await checkStep(() =>
        expect(
          canvasElement.querySelector('[data-body-edge=top]'),
        ).toHaveTextContent(/Maya.*Ben/),
      )
      await dragRowOnto(
        rowOf(canvasElement),
        rowOf(canvasElement, 'item-id-1'),
        () => {
          expect(canvasElement.querySelector(OVERLAY)).toBeInTheDocument()
          expect(rowOf(canvasElement).matches(DRAG_FILL)).toBe(true)
        },
      )
      await checkStep(() =>
        expect(
          canvasElement.querySelector('[data-body-edge="top"] [data-row-id]'),
        ).toHaveAttribute('data-row-id', 'item-id-1'),
      )
    }),
  },
  {
    title: {
      ru: 'Вернуть строку клавиатурой',
      en: 'Move the row back with the keyboard',
    },
    remount: true,
    props: () => ({
      extraPlugins: [
        rowPinning({
          initialRowPinning: { top: ['item-id-1', firstId], bottom: [] },
        }),
      ],
    }),
    hint: {
      ru: 'Откройте меню ручки Maya клавишей Enter и переместите строку выше.',
      en: 'Press Enter on Maya’s handle and choose Move up.',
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
      const up = await checkStep(() =>
        within(canvasElement.ownerDocument.body).getByRole('menuitem', {
          name: new RegExp('move up|' + ruLabels['rowPinning.up'], 'i'),
        }),
      )
      up.click()
      await checkStep(() =>
        expect(
          canvasElement.querySelector('[data-body-edge=top]'),
        ).toHaveTextContent(/Maya.*Ben/),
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
      await checkStep(() => {
        expect(
          canvasElement.querySelector('[data-body-edge=top]'),
        ).toHaveTextContent(/Maya.*Ben/)
      })
    })
    await step(ReorderSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
    await step(ReorderSteps[2]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}

const searchArgs = (visibility: 'hide' | 'keep') => ({
  ...fixture({ initialRowPinning: initial, visibility }),
  dataOverride: [...people, ...makeFilteringData(60).slice(30)],
  columnsOverride: filteringColumns,
  enableToolbar: true,
  enableQuickSearch: true,
})
const FilterHideSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Maya из Rome закреплена', en: 'Maya from Rome is pinned' },
    hint: {
      ru: 'Над списком видна Maya из Rome. Найдите строки из Berlin.',
      en: 'Maya from Rome sits above the list. Search for Berlin.',
    },
  },
  {
    title: { ru: 'Скрыть фильтром', en: 'Hide a pin with a filter' },
    hint: {
      ru: 'В списке остаётся Berlin. Верхняя область с Maya исчезает.',
      en: 'Only Berlin remains. The pinned area with Maya disappears.',
    },
    enter: stepAction(async canvasElement => {
      const search = within(canvasElement).getByTestId('quick-search')
      await checkStep(() =>
        expect(rowOf(canvasElement)).toHaveAttribute('aria-description'),
      )
      setSearch(search, 'Berlin')
      await checkStep(() => expect(rowOf(canvasElement)).toBeNull())
    }),
  },
  {
    title: { ru: 'Очистить поиск', en: 'Clear the search' },
    hint: {
      ru: 'Maya снова сверху, а под ней видны строки из других городов.',
      en: 'Maya returns to the top and other cities reappear below her.',
    },
    enter: stepAction(async canvasElement => {
      setSearch(within(canvasElement).getByTestId('quick-search'), '')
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
      atomicSteps
      args={guideArgs(searchArgs('hide'), args)}
    />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(FilterHideSteps[0]!.title.ru, async () => {
      await checkStep(() => {
        expect(
          canvasElement.querySelector('[data-body-edge=top]'),
        ).toHaveTextContent('Maya')
        expect(rowOf(canvasElement)).toHaveTextContent('Rome')
      })
    })
    await step(FilterHideSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
    await step(FilterHideSteps[2]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}
const KeepSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Maya над первой страницей', en: 'Maya above the first page' },
    hint: {
      ru: 'Найдите Maya из Rome. Сравните её с городами в списке после поиска.',
      en: 'Find Maya from Rome. Compare her city with the rows after searching.',
    },
  },
  {
    title: { ru: 'Найти Berlin', en: 'Search for Berlin' },
    hint: {
      ru: 'В списке виден только Berlin. Над списком по-прежнему Maya из Rome.',
      en: 'Only Berlin appears in the list. Maya from Rome stays above it.',
    },
    enter: stepAction(async canvasElement => {
      setSearch(within(canvasElement).getByTestId('quick-search'), 'Berlin')
      await checkStep(() => {
        expect(rowOf(canvasElement)).toHaveAttribute('aria-description')
        expect(rowOf(canvasElement, 'item-id-6')).toBeTruthy()
        expect(rowOf(canvasElement, 'item-id-0')).toBeNull()
        expect(
          canvasElement.querySelectorAll('.data-grid__body [data-row-id]'),
        ).toHaveLength(5)
      })
    }),
  },
  {
    title: {
      ru: 'Следующая страница Berlin',
      en: 'Next page of Berlin results',
    },
    hint: {
      ru: 'Под Maya сменяются строки из Berlin. Maya остаётся сверху.',
      en: 'The Berlin rows below Maya change. Maya stays at the top.',
    },
    enter: stepAction(async canvasElement => {
      ;(
        canvasElement.querySelector<HTMLElement>(
          '[data-page-action="next"]',
        )! as HTMLElement
      ).click()
      await checkStep(() => {
        expect(
          canvasElement.querySelectorAll('.data-grid__body [data-row-id]'),
        ).toHaveLength(5)
        expect(rowOf(canvasElement, 'item-id-26')).toBeTruthy()
        expect(rowOf(canvasElement, 'item-id-6')).toBeNull()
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
      atomicSteps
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
      await checkStep(() => {
        expect(
          canvasElement.querySelector('[data-body-edge=top]'),
        ).toHaveTextContent('Maya')
        expect(rowOf(canvasElement)).toHaveTextContent('Rome')
      })
    })
    await step(KeepSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
    await step(KeepSteps[2]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}
const GroupsSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Anna внутри группы Paris', en: 'Anna in the Paris group' },
    hint: {
      ru: 'В раскрытой группе Paris найдите Anna. Закрепите её над группами.',
      en: 'Find Anna in the expanded Paris group. Pin her above the groups.',
    },
  },
  {
    title: { ru: 'Закреплённый лист группы', en: 'Pinned group member' },
    hint: {
      ru: 'Лист показан сверху. Закрепление родительской группы недоступно.',
      en: 'The leaf appears at the top. The group itself cannot be pinned.',
    },
    enter: stepAction(async canvasElement => {
      const pinButton = await findPinItem(
        canvasElement,
        new RegExp('pin to top|' + ruLabels['rowPinning.pinTop'], 'i'),
        'item-id-0',
      )
      pinButton.click()
      await checkStep(() =>
        expect(rowOf(canvasElement, 'item-id-0')).toHaveAttribute(
          'aria-description',
        ),
      )
      const button = await findPinItem(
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
          ...fixture(),
          dataOverride: people.slice(0, 15),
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
      await checkStep(() => {
        expect(rowOf(canvasElement, 'city:Paris')).toBeTruthy()
        expect(rowOf(canvasElement, 'item-id-0')).toHaveTextContent('Anna')
        expect(canvasElement.querySelector('[data-body-edge]')).toBeNull()
      })
    })
    await step(GroupsSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}
