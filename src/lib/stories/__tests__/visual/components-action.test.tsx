import { composeStories } from '@storybook/react-vite'
import { expect, test } from 'vitest'
import { commands, server } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as stories from '../../Customization.Components.stories'
import { sys } from './contrast-helpers'

const { ComponentsAsyncRowAction } = composeStories(stories)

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
