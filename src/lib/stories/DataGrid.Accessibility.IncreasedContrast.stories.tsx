import { Meta, StoryObj } from '@storybook/react'
import type { StoryProps } from './DataGridStory.types'
import { dataGridMeta } from './dataGridMeta'
import { expect } from 'storybook/test'
import { openMenu } from './__mocks__/cellGestures'
import {
  applyPseudoStates,
  guideNext,
  pollUntil,
  settle,
  stepDone,
  until,
  waitForPopup,
} from './__mocks__/catalogPlay'
import { guideControls, showControls } from './__mocks__/utils/dataGridControls'
import {
  DemoStory,
  type DemoStoryStep,
  guideArgs,
  stepAction,
} from './demos/DemoStory'

import {
  args,
  contrastToBg,
  forcedColors,
  gridTheme,
  rowStateColor,
  selectedRow,
} from './__mocks__/increasedContrast'

/**
 * Повышенный контраст (ADR 0088): песочница и сценарий включения режима.
 * Переключите `contrast` в `Playground`: `auto` следует системе (DevTools Rendering →
 * «prefers-contrast: more»), `standard` — обычный вид.
 */
const meta = {
  ...dataGridMeta,
  parameters: {
    ...dataGridMeta.parameters,
    chromatic: { disableSnapshot: true },
    vrSkipReason:
      'Contrast snapshots are paused until the Chromatic quota is restored.',
  },
  title: 'Tessera/DataGrid/Accessibility/Increased contrast',
} satisfies Meta<StoryProps>

export default meta

export const IncreasedContrastPlayground: StoryObj<StoryProps> = {
  name: 'Playground',
  args,
  // Дымовой тест (ADR 0088, MC11): режим включён, выбор — контуром, дерево на месте.
  parameters: {
    requirements: ['MC11'],
    ...showControls([
      'dataNesting',
      'contrast',
      'enableColumnSorting',
      'columnSortingRemoval',
      'columnSortingMultiSort',
      'dataMode',
      'columnSortingRevertOnReject',
      'enableColumnPinning',
      'columnPinningLeafPinning',
      'enableColumnVisibility',
      'enableHeaderActionMenu',
      'headerActionMenuMode',
      'headerActionMenuThreshold',
      'enableRowSelection',
      'rowSelectionSubRows',
      'rowSelectionSelectedCount',
      'enableRowExpanding',
      'rowExpandingMaxDepth',
      'rowExpandingColumn',
      'enableTreeLines',
      'enableKeyboardNavigation',
    ]),
  },
  play: async ({ canvasElement, globals }) => {
    if (globals.catalog !== true) return
    const selected = () =>
      canvasElement.querySelector<HTMLElement>(
        '.data-grid__body-row[data-selected="true"]',
      )
    await until(() => expect(selected()).not.toBeNull())
    expect(gridTheme(canvasElement)).toHaveAttribute(
      'data-tsr-contrast',
      'more',
    )
    expect(getComputedStyle(selected()!).outlineStyle).toBe('solid')
    expect(canvasElement.querySelector('[data-tree-depth]')).not.toBeNull()
    await settle()
  },
}

const HOVERED_ROW = '.data-grid__body-row[data-row-id="item-id-3"]'

/** Цвет линии дерева (ADR 0102: линии — рамки элементов в ячейке отступа). */
const treeLineColor = (root: HTMLElement) =>
  getComputedStyle(
    root.querySelector<HTMLElement>('[data-tree-depth] [aria-hidden] > span')!,
  ).borderLeftColor

// --- S1 ------------------------------------------------------------------------------

/** Указатель зашёл на узел и движется по нему — как мышь пользователя. */
const hover = (target: HTMLElement) => {
  const box = target.getBoundingClientRect()
  const at = {
    bubbles: true,
    clientX: box.left + box.width / 2,
    clientY: box.top + box.height / 2,
  }
  for (const type of ['pointerover', 'pointermove'])
    target.dispatchEvent(
      new PointerEvent(type, { ...at, pointerType: 'mouse' }),
    )
  for (const type of ['mouseover', 'mousemove'])
    target.dispatchEvent(new MouseEvent(type, at))
}

const ENABLE: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Обычный контраст', en: 'Normal contrast' },
    hint: {
      ru: 'Приложение не задаёт контраст, система его не просит: выбранные строки и линии дерева — бледные тона.',
      en: "The app doesn't set contrast, and the system doesn't ask for it: selected rows and tree lines use pale tones.",
    },
    props: () => ({ contrast: 'auto' }),
  },
  {
    title: { ru: 'Повышенный контраст', en: 'Increased contrast' },
    hint: {
      ru: 'Приложение включает contrast="more": выбранные строки обведены контуром, линии дерева темнее.',
      en: 'The app turns on contrast="more": selected rows get an outline, and tree lines are darker.',
    },
    props: () => ({ contrast: 'more' }),
  },
  {
    title: { ru: 'Наведение на строку', en: 'Hovering over a row' },
    hint: {
      ru: 'Наведите указатель на строку — её обводит контур, а не только бледная заливка.',
      en: 'Hover over a row: it gets an outline, not just a pale fill.',
    },
    pseudo: { hover: HOVERED_ROW },
  },
  {
    title: { ru: 'Меню колонки', en: 'The column menu' },
    hint: {
      ru: 'У меню рамка поверх тени; пункт под указателем обведён контуром.',
      en: 'The menu has a border over its shadow; the item under the pointer is outlined.',
    },
    enter: stepAction(async (root, { signal }) => {
      const kebab = () =>
        root.querySelector<HTMLElement>(
          '.data-grid__head-cell [data-action-menu]',
        )
      await pollUntil(() => !!kebab(), signal)
      if (!document.querySelector('[role="menu"]')) kebab()!.click()
      await pollUntil(() => !!openMenu(), signal)
      const item = openMenu()!.querySelector<HTMLElement>('[role="menuitem"]')!
      hover(item)
      await pollUntil(() => item.hasAttribute('data-highlighted'), signal)
    }),
  },
]

/** S1: приложение включает повышенный контраст — тона и контуры по шагам. */
export const IncreasedContrastEnable: StoryObj<StoryProps> = {
  name: 'Enable increased contrast',
  parameters: {
    scenario: '0088/S1',
    ...guideControls(),
  },
  render: storyArgs => (
    <DemoStory
      title={{ ru: 'Повышенный контраст', en: 'Increased contrast' }}
      steps={ENABLE}
      args={guideArgs(args, storyArgs)}
    />
  ),
  play: async ({ canvasElement: canvas, globals, id, step }) => {
    if (globals.catalog !== true) return
    let line = 0
    await step(ENABLE[0].title.ru, async () => {
      await until(() => expect(selectedRow(canvas)).not.toBeNull())
      await settle()
      await until(() =>
        expect(gridTheme(canvas)).not.toHaveAttribute('data-tsr-contrast'),
      )
      await until(() =>
        expect(getComputedStyle(selectedRow(canvas)!).outlineStyle).toBe(
          'none',
        ),
      )
      line = contrastToBg(canvas, treeLineColor(canvas))
    })
    await step(ENABLE[1].title.ru, async () => {
      await guideNext(canvas)
      await until(() =>
        expect(gridTheme(canvas)).toHaveAttribute('data-tsr-contrast', 'more'),
      )
      await until(() => expect(selectedRow(canvas)).not.toBeNull())
      await settle()
      const row = getComputedStyle(selectedRow(canvas)!)
      if (forcedColors()) {
        expect(row.backgroundColor).not.toBe(
          getComputedStyle(gridTheme(canvas)).backgroundColor,
        )
        return
      }
      await until(() => expect(row.outlineStyle).toBe('solid'))
      await until(() => expect(row.outlineWidth).toBe('1px'))
      await until(() =>
        expect(contrastToBg(canvas, treeLineColor(canvas))).toBeGreaterThan(
          line,
        ),
      )
    })
    await step(ENABLE[2].title.ru, async () => {
      await guideNext(canvas)
      await until(() =>
        expect(canvas.querySelector(HOVERED_ROW)).not.toBeNull(),
      )
      const row = canvas.querySelector<HTMLElement>(HOVERED_ROW)!
      await until(() => expect(getComputedStyle(row).outlineStyle).toBe('none'))
      // Наведение — псевдо-состояние; классы снимаются: матрица контраста ставит свои.
      await applyPseudoStates(id, ENABLE[2].pseudo!)
      if (forcedColors()) {
        await until(() =>
          expect(getComputedStyle(row, '::after').borderTopStyle).toBe('solid'),
        )
        row.classList.remove('pseudo-hover')
        return
      }
      await until(() =>
        expect(getComputedStyle(row).outlineStyle).toBe('solid'),
      )
      await until(() =>
        expect(contrastToBg(canvas, rowStateColor(row))).toBeGreaterThan(1),
      )
      row.classList.remove('pseudo-hover')
      await settle()
    })
    await step(ENABLE[3].title.ru, async () => {
      await guideNext(canvas)
      await stepDone(canvas)
      const menu = await waitForPopup('menu')
      if (forcedColors()) {
        await until(() =>
          expect(
            menu.querySelector('[role="menuitem"][data-highlighted]'),
          ).not.toBeNull(),
        )
        return
      }
      await until(() =>
        expect(getComputedStyle(menu).outlineStyle).toBe('solid'),
      )
      await until(() =>
        expect(
          getComputedStyle(
            menu.querySelector<HTMLElement>(
              '[role="menuitem"][data-highlighted]',
            )!,
          ).outlineStyle,
        ).toBe('solid'),
      )
      await settle()
    })
  },
}
