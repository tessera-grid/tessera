import { Meta, StoryObj } from '@storybook/react'
import type { StoryProps } from './DataGridStory.types'
import { dataGridMeta } from './dataGridMeta'
import { expect } from 'storybook/test'
import { guideNext, settle, until } from './__mocks__/catalogPlay'
import { guideControls } from './__mocks__/utils/dataGridControls'
import { DemoStory, type DemoStoryStep, guideArgs } from './demos/DemoStory'
import {
  args,
  contrastToBg,
  forcedColors,
  gridTheme,
  rowStateColor,
  selectedRow,
} from './__mocks__/increasedContrast'

const meta = {
  ...dataGridMeta,
  parameters: {
    ...dataGridMeta.parameters,
    chromatic: { disableSnapshot: true },
    vrSkipReason:
      'Contrast snapshots are paused until the Chromatic quota is restored.',
  },
  title: 'Tessera/Common/Contrast recipes',
} satisfies Meta<StoryProps>

export default meta

/** Рамка палитры приложения в рецепте S2. */
const RECIPE_BORDER = 'rgb(29, 78, 216)'

/**
 * Правило приложения: свои рычаги и своя рамка палитры поверх надстройки — перебивает
 * её без `!important`.
 */
const RECIPE = `
.contrast-recipe .data-grid-theme[data-tsr-contrast='more'] {
  --tsr-sys-tint-hover: 10%;
  --tsr-sys-tint-selected: 14%;
  --border: #1d4ed8;
}
`

/** Правило приложения на время шага: уход с шага его снимает. */
const recipe = (root: HTMLElement) => {
  root.classList.add('contrast-recipe')
  return () => root.classList.remove('contrast-recipe')
}

const RECIPE_STEPS: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Надстройка из коробки', en: 'The built-in setup' },
    hint: {
      ru: 'Повышенный контраст включён: рамка грида — цвет палитры приложения, тона наведения и выбора — из надстройки.',
      en: "Increased contrast is on: the grid border uses the app's palette color, and the hover and selection tones come from the built-in setup.",
    },
  },
  {
    title: { ru: 'Правило приложения', en: 'An app rule' },
    hint: {
      ru: 'Приложение задаёт свою рамку палитры и свои доли тона наведения и выбора: рамка грида синяя, заливка выбранных строк плотнее. Правило перебивает надстройку без !important.',
      en: 'The app sets its own palette border and its own mix ratios for the hover and selection tones: the grid border is blue, and selected rows have a denser fill. The rule overrides the built-in setup without !important.',
    },
    enter: recipe,
  },
]

/** S2: приложение задаёт свои рычаги и рамку палитры поверх надстройки. */
export const IncreasedContrastRecipe: StoryObj<StoryProps> = {
  name: 'Own levers and palette',
  parameters: {
    scenario: '0088/S2',
    ...guideControls(),
  },
  render: storyArgs => (
    <>
      <style>{RECIPE}</style>
      <DemoStory
        title={{ ru: 'Свои рычаги и палитра', en: 'Custom levers and palette' }}
        steps={RECIPE_STEPS}
        args={guideArgs(args, storyArgs)}
      />
    </>
  ),
  play: async ({ canvasElement: canvas, globals, step }) => {
    if (globals.catalog !== true) return
    let fill = 0
    await step(RECIPE_STEPS[0].title.ru, async () => {
      await until(() => expect(selectedRow(canvas)).not.toBeNull())
      await settle()
      expect(getComputedStyle(gridTheme(canvas)).borderTopColor).not.toBe(
        RECIPE_BORDER,
      )
      fill = contrastToBg(canvas, rowStateColor(selectedRow(canvas)!))
    })
    await step(RECIPE_STEPS[1].title.ru, async () => {
      await guideNext(canvas)
      if (forcedColors()) {
        await until(() =>
          expect(
            getComputedStyle(gridTheme(canvas))
              .getPropertyValue('--border')
              .trim(),
          ).toBe('#1d4ed8'),
        )
        expect(getComputedStyle(gridTheme(canvas)).borderTopColor).not.toBe(
          RECIPE_BORDER,
        )
        return
      }
      await until(() =>
        expect(getComputedStyle(gridTheme(canvas)).borderTopColor).toBe(
          RECIPE_BORDER,
        ),
      )
      await settle()
      expect(
        contrastToBg(canvas, rowStateColor(selectedRow(canvas)!)),
      ).toBeGreaterThan(fill)
    })
  },
}
