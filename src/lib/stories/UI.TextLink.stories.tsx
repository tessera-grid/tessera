import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'

import { TextLink } from '../ui/TextLink/TextLink'
import { defaultControls, noControls } from './__mocks__/utils/dataGridControls'
import { UiCanvas } from './__mocks__/UiCanvas'

const meta = {
  title: 'Tessera/UI/TextLink',
  component: TextLink,
  args: { href: '#tessera', children: 'Tessera' },
  render: args => (
    <UiCanvas>
      <TextLink {...args} />
    </UiCanvas>
  ),
} satisfies Meta<typeof TextLink>

export default meta

export const TextLinkPlayground: StoryObj<typeof meta> = {
  name: 'Playground',
  parameters: defaultControls('variant', 'children', 'href'),
}

export const TextLinkKeyboardFocus: StoryObj<typeof meta> = {
  parameters: noControls(),
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    await userEvent.tab()
    await expect(canvas.getByRole('link')).toHaveFocus()
  },
}

export const TextLinkMuted: StoryObj<typeof meta> = {
  name: 'Muted',
  parameters: noControls(),
  args: { variant: 'muted' },
}
