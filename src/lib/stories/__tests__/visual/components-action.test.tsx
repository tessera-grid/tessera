import { composeStories } from '@storybook/react-vite'
import { expect, test } from 'vitest'
import { commands, server } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as stories from '../../Customization.Components.stories'
import { sys } from './contrast-helpers'

const {
  ComponentsAsyncRowAction,
  ComponentsPortalTheme,
  ComponentsControlSkeletons,
} = composeStories(stories)

test('CR23: колонки с отдельным ID без пробелов и заголовком с пробелом сохраняют ширину и позицию', async () => {
  const screen = await render(<ComponentsPortalTheme />)
  for (const parent of [
    '.data-grid__head',
    '.data-grid__body-row[data-index="0"]',
  ]) {
    const box = (id: string) =>
      screen.container
        .querySelector<HTMLElement>(`${parent} [data-column-id="${id}"]`)!
        .getBoundingClientRect()
    await expect.poll(() => box('q1_2021').width).toBe(110)
    expect(box('q1_2021').left).toBe(box('city').right)
    expect(box('q2_2021').left).toBe(box('q1_2021').right)
  }
})

test('DCMP10: после закрытия MUI-меню отказ отмечает целевую строку цветами Mark и MarkText', async ({
  skip,
}) => {
  skip(server.browser === 'webkit', 'WebKit не поддерживает forced-colors')
  await commands.forcedColors(true)
  try {
    const screen = await render(<ComponentsAsyncRowAction />)
    try {
      await ComponentsAsyncRowAction.play!({
        canvasElement: screen.container,
        globals: { catalog: true },
      })
      const target = screen.container.querySelector<HTMLElement>(
        '[data-row-id="Ada"][data-flash="reverted"]',
      )!
      const style = getComputedStyle(target)
      expect(style.backgroundColor).toBe(sys('Mark'))
      expect(style.color).toBe(sys('MarkText'))
    } finally {
      await screen.unmount()
    }
  } finally {
    await commands.forcedColors(false)
  }
})

test.each(['pages', 'feed'] as const)(
  'Loading placeholders (%s) switches a single grid from MUI placeholders to live controls',
  async paging => {
    const screen = await render(
      <ComponentsControlSkeletons loading paging={paging} />,
    )
    try {
      const roots = () => screen.container.querySelectorAll('[data-tsr-grid]')
      await expect.poll(() => roots().length).toBe(1)
      const grid = roots()[0]!
      const counter = paging === 'pages' ? 'pagination' : 'loaded-rows-count'
      await expect
        .poll(() =>
          grid.querySelector(`[data-testid="${counter}"] .MuiSkeleton-root`),
        )
        .not.toBeNull()
      await screen.rerender(
        <ComponentsControlSkeletons loading={false} paging={paging} />,
      )
      await expect
        .poll(() => grid.querySelector('[data-row-id="Engineering"]'))
        .not.toBeNull()
      expect(roots()).toHaveLength(1)
      expect(roots()[0]).toBe(grid)
      expect(grid.querySelector('.MuiSkeleton-root')).toBeNull()
    } finally {
      await screen.unmount()
    }
  },
)
