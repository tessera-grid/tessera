import type { Meta, StoryObj } from '@storybook/react'
import { useArgs } from 'storybook/preview-api'
import { expect } from 'storybook/test'

import { SegmentedLinks } from '../ui/Segments'
import { UiCanvas } from './__mocks__/UiCanvas'

const meta = {
  title: 'Tessera/UI/SegmentedLinks',
  component: SegmentedLinks,
  args: {
    'aria-label': 'Documentation',
    currentHref: '#api',
    options: [
      { href: '#api', label: 'API' },
      { href: '#storybook', label: 'Storybook' },
    ],
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs()
    return (
      <UiCanvas>
        <SegmentedLinks
          {...args}
          options={args.options.map(option => ({
            ...option,
            onClick: event => {
              event.preventDefault()
              updateArgs({ currentHref: option.href })
            },
          }))}
        />
      </UiCanvas>
    )
  },
} satisfies Meta<typeof SegmentedLinks>

export default meta

export const Playground: StoryObj<typeof meta> = {
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: 'Storybook' })
    await userEvent.click(link)
    await expect(link).toHaveAttribute('aria-current', 'page')
  },
}
