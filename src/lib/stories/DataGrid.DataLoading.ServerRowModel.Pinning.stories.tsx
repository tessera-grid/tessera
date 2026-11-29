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

const records = makeFilteringData(200).map((row, index) =>
  index === 150 ? { ...row, name: 'Nora' } : row,
)
const pin = records[150]!
const remainingRecords = records.filter(row => row.id !== pin.id)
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
  render: args => <ServerGrid key={args.answer} {...args} />,
} satisfies Meta<Args>
export default meta

export const ServerPinningPlayground: StoryObj<Args> = {
  name: 'Playground',
  parameters: showControls(['answer']),
  argTypes: {
    answer: { control: 'select', options: ['ready', 'removed', 'failOnce'] },
  },
}

const restored = (root: HTMLElement) =>
  expect(
    root.querySelector('[data-body-edge="top"] [data-row-id]'),
  ).toHaveAttribute('data-row-id', pin.id)

const RestoreSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Первые 20 строк', en: 'First 20 rows' },
    hint: {
      ru: 'Видна первая порция данных. Nora находится в 151-й строке, далеко за пределами этой порции.',
      en: 'The first block is loaded. Nora is row 151, far outside this block.',
    },
    props: () => ({ extraPlugins: [] }),
  },
  {
    title: { ru: 'Строка восстановлена', en: 'Row restored' },
    remount: true,
    props: () => ({ extraPlugins: serverPlugins('ready').plugins }),
    hint: {
      ru: 'Над первой порцией появилась Nora. Прокручивать до 151-й строки не пришлось.',
      en: 'Nora now appears above the first block, without scrolling to row 151.',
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
      await checkStep(() => {
        expect(
          canvasElement.querySelector('.data-grid__body'),
        ).toHaveTextContent('Alice 0')
        expect(canvasElement.querySelector('[data-body-edge]')).toBeNull()
      })
    })
    await step(RestoreSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}
const RemovedSteps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Nora закреплена', en: 'Nora is pinned' },
    hint: {
      ru: 'Nora видна над первой строкой Alice 0. На следующем шаге таблица заново запросит удалённую запись.',
      en: 'Nora sits above Alice 0. Reopen the grid after her record is deleted.',
    },
    props: () => ({ extraPlugins: serverPlugins('ready').plugins }),
  },
  {
    title: { ru: 'Строка удалена', en: 'The row was deleted' },
    remount: true,
    props: () => ({
      extraPlugins: serverPlugins('removed').plugins,
      serverRowModelGetRows: ({ start, end }) => {
        return {
          rows: remainingRecords.slice(start, end),
          rowCount: remainingRecords.length,
        }
      },
    }),
    hint: {
      ru: 'Верхняя область исчезла. Теперь сразу под заголовком видна Alice 0.',
      en: 'The pinned area disappears. Alice 0 now sits directly below the header.',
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
      await checkStep(() => {
        expect(
          canvasElement.querySelector('.data-grid__body'),
        ).toHaveTextContent('Alice 0')
        restored(canvasElement)
      })
    })
    await step(RemovedSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}
const RefusedSteps: readonly DemoStoryStep[] = [
  {
    title: {
      ru: 'Ошибка загрузки над списком',
      en: 'Load error above the list',
    },
    hint: {
      ru: 'Вместо Nora сверху видны ошибка и кнопка повтора. Остальные строки уже загружены.',
      en: 'The top area shows an error and a retry button while the other rows are available.',
    },
  },
  {
    title: { ru: 'Повторить загрузку', en: 'Retry loading' },

    hint: {
      ru: 'Вместо ошибки и кнопки повтора сверху появилась Nora.',
      en: 'Nora replaces the error and retry button at the top.',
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
      await checkStep(() => {
        expect(
          canvasElement.querySelector('.data-grid__body'),
        ).toHaveTextContent('Alice 0')
        expect(
          canvasElement.querySelector('[data-body-edge] button'),
        ).toBeTruthy()
      })
    })
    await step(RefusedSteps[1]!.title.ru, async () => {
      await guideNext(canvasElement)
      await stepDone(canvasElement)
    })
  },
}
