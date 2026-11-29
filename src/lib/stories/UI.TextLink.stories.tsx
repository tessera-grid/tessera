import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'

import { TextLink } from '../ui/TextLink/TextLink'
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

export const Muted: StoryObj<typeof meta> = {
  args: { variant: 'muted' },
}

export const Playground: StoryObj<typeof meta> = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('link')).toHaveFocus()
  },
}
