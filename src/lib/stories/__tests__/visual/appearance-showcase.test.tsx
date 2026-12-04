import { composeStories } from '@storybook/react-vite'
import { expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as showcase from '../../AppearanceShowcase.dev.stories'

const { HeroUI, MaterialUI } = composeStories(showcase)

test.each([
  { name: 'HeroUI', Story: HeroUI, radius: '12px' },
  { name: 'Material UI', Story: MaterialUI, radius: '4px' },
])(
  '$name keeps the search and pagination controls and themes the Columns popup',
  async ({ Story, radius }) => {
    await page.viewport(1280, 800)
    await render(<Story paginationPageNumbers="input" />)
    await expect.element(page.getByTestId('quick-search')).toBeVisible()
    await expect.element(page.getByTestId('pagination-input')).toBeVisible()
    await page.getByTestId('view-settings-button').click()
    const popup = page.getByTestId('view-settings-popover')
    await popup
      .getByRole('button', { name: /columns/i })
      .first()
      .click()
    const search = page
      .getByTestId('column-visibility-menu')
      .getByPlaceholder(/./)
    await expect.element(search).toBeVisible()
    await expect.element(popup).toHaveStyle({ borderRadius: radius })
    await expect
      .element(
        page.elementLocator(document.querySelector('[data-popup-level-back]')!),
      )
      .toHaveStyle({ borderRadius: radius })
    await expect.element(search).toHaveStyle({ borderRadius: radius })
  },
)
