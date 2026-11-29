import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { expect } from 'storybook/test'

import { SegmentedLinks, type SegmentedLinksProps } from '../ui/Segments'
import { defaultControls, noControls } from './__mocks__/utils/dataGridControls'
import { UiCanvas } from './__mocks__/UiCanvas'

function NavigationExample(args: SegmentedLinksProps) {
  const [href, setHref] = useState(args.currentHref)
  return (
    <UiCanvas>
      <SegmentedLinks
        {...args}
        currentHref={href}
        options={args.options.map(option => ({
          ...option,
          onClick: event => {
            event.preventDefault()
            setHref(option.href)
          },
        }))}
      />
    </UiCanvas>
  )
}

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
  render: args => <NavigationExample key={args.currentHref} {...args} />,
} satisfies Meta<typeof SegmentedLinks>

export default meta

export const SegmentedLinksPlayground: StoryObj<typeof meta> = {
  name: 'Playground',
  parameters: defaultControls('currentHref', 'options'),
}

export const SegmentedLinksNavigation: StoryObj<typeof meta> = {
  parameters: noControls(),
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    const link = canvas.getByRole('link', { name: 'Storybook' })
    await userEvent.click(link)
    await expect(link).toHaveAttribute('aria-current', 'page')
  },
}
