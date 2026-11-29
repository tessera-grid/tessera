import { DemoStory, type DemoStoryStep, stepAction } from './demos/DemoStory'
import { guideNext, stepDone } from './__mocks__/catalogPlay'
import ruLabels from './__mocks__/localization.ru.json'
import { useMemo } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, within } from 'storybook/test'
import { checkStep } from './__mocks__/pinningGuide'
import { guideControls, showControls } from './__mocks__/utils/dataGridControls'
import { rowPinningModel } from '../plugins'
import { dataGridMeta } from './dataGridMeta'
import { StoryComponent } from './DataGridStory'
import type { StoryProps } from './DataGridStory.types'
import { normalizeArgs } from './__mocks__/utils/normalizeArgs'
import { filteringColumns, makeFilteringData } from './__mocks__/filteringData'

const records = makeFilteringData(200)
const pin = records[150]!
type Args = StoryProps & { answer: 'ready' | 'removed' | 'failOnce' }
const serverPlugins = (answer: Args['answer']) => {
  let first = true
  const plugins = [
    rowPinningModel({
      initialRowPinning: { top: [pin.id], bottom: [] },
      visibility: 'keep',
      getPinnedRows: async ({ ids, signal }) => {
        await new Promise(resolve => setTimeout(resolve, 80))
        signal.throwIfAborted()
        if (first && answer === 'failOnce') {
          first = false
          throw new Error('Connection interrupted')
        }
        return {
          rows:
            answer === 'removed'
              ? []
              : records.filter(row => ids.includes(row.id)),
        }
      },
    }),
  ]
  return {
    plugins,
    reset: () => {
      first = true
    },
  }
}
function ServerGrid({
  answer,
  steps,
  ...args
}: Args & { steps?: readonly DemoStoryStep[] }) {
  const { plugins, reset } = useMemo(() => serverPlugins(answer), [answer])
  if (steps)
    return (
      <DemoStory
        title={steps[1]!.title}
        steps={steps}
        reset={reset}
        args={{ ...normalizeArgs(args), extraPlugins: plugins }}
      />
    )
  return <StoryComponent {...normalizeArgs(args)} extraPlugins={plugins} />
}
const meta = {
  ...dataGridMeta,
  title: 'Tessera/DataGrid/Data loading/Server row model/Pinning',
  args: {
    ...dataGridMeta.args,
    answer: 'ready',
    dataOverride: [],
    columnsOverride: filteringColumns,
    enableServerRowModel: true,
    serverRowModelBlockSize: 20,
    height: '300',
    serverRowModelGetRows: ({ start, end }) => ({
      rows: records.slice(start, end),
      rowCount: records.length,
    }),
  },
  render: args => <ServerGrid {...args} />,
} satisfies Meta<Args>
export default meta

export const ServerPinningPlayground: StoryObj<Args> = {
  name: 'Playground',
  parameters: showControls(['answer']),
  argTypes: {
    answer: { control: 'select', options: ['ready', 'removed', 'failOnce'] },
  },
}

const intro = {
  title: { ru: 'Сохранённая строка', en: 'Saved pin' },
  hint: {
    ru: 'Таблица запрашивает строку по её идентификатору.',
    en: 'The grid requests the row by its saved ID.',
  },
}
const restored = (root: HTMLElement) =>
  expect(
    root.querySelector('[data-body-edge="top"] [data-row-id]'),
  ).toHaveAttribute('data-row-id', pin.id)

const RestoreSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Строка восстановлена', en: 'Row restored' },
    hint: {
      ru: 'Сервер вернул строку по ID до загрузки её блока.',
      en: 'The server returned the pinned row before its block was loaded.',
    },
    enter: stepAction(async canvasElement => {
      await checkStep(() => restored(canvasElement))
    }),
  },
]

export const ServerPinningRestore: StoryObj<Args> = {
  parameters: { scenario: '0241/S12', ...guideControls() },
  render: args => <ServerGrid {...args} steps={RestoreSteps} />,
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(RestoreSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(RestoreSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}
const RemovedSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Строка удалена', en: 'The row was deleted' },
    hint: {
      ru: 'Ответ без запрошенного ID снимает закрепление.',
      en: 'Omitting the requested ID removes the pin.',
    },
    enter: stepAction(async canvasElement => {
      await checkStep(() => {
        expect(
          canvasElement.querySelector('[data-row-id="item-id-0"]'),
        ).toBeTruthy()
        expect(
          canvasElement.querySelector('[aria-busy="true"][role="row"]'),
        ).toBeNull()
        expect(canvasElement.querySelector('[data-body-edge="top"]')).toBeNull()
      })
    }),
  },
]

export const ServerPinningRemoved: StoryObj<Args> = {
  parameters: { scenario: '0241/S13', ...guideControls() },
  render: args => (
    <ServerGrid steps={RemovedSteps} {...args} answer="removed" />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(RemovedSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(RemovedSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}
const RefusedSteps: readonly DemoStoryStep[] = [
  intro,
  {
    title: { ru: 'Повторить загрузку', en: 'Retry loading' },
    hint: {
      ru: 'После ошибки повтор загружает строку в верхнюю область.',
      en: 'Retrying after the failure loads the row into the top area.',
    },
    enter: stepAction(async canvasElement => {
      ;(
        (await checkStep(() =>
          within(
            canvasElement.querySelector<HTMLElement>('[data-body-edge="top"]')!,
          ).getByRole('button', {
            name: new RegExp('retry|' + ruLabels.loadMoreRetry, 'i'),
          }),
        )) as HTMLElement
      ).click()
      await checkStep(() => restored(canvasElement))
    }),
  },
]

export const ServerPinningRefused: StoryObj<Args> = {
  parameters: { scenario: '0241/S14', ...guideControls() },
  render: args => (
    <ServerGrid steps={RefusedSteps} {...args} answer="failOnce" />
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.catalog !== true) return
    await step(RefusedSteps[0]!.title.ru, async () => {
      await checkStep(() =>
        expect(
          canvasElement.querySelector('.data-grid__body [data-row-id]'),
        ).toBeTruthy(),
      )
    })
    await step(RefusedSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}
