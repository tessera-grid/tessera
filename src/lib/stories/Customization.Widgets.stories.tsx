import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { CustomToolbarTable } from './demos/CustomToolbarTable'

/**
 * Whole widgets of the product: own controls built from the table's public state and
 * commands. Search and pagination controllers come with stage 2 of ADR 0243.
 */
const withCanvasPadding: Decorator = Story => (
  <div style={{ padding: 16 }}>
    <Story />
  </div>
)

const meta = {
  title: 'Tessera/Customization/Widgets',
  decorators: [withCanvasPadding],
  parameters: { controls: { disable: true } },
} satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const WidgetsCustomToolbar: Story = {
  name: 'Custom toolbar',
  globals: { palette: 'mui' },
  parameters: { scenario: '0035/S2', controls: { disable: true } },
  render: () => <CustomToolbarTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const field = await canvas.findByRole('searchbox', {
      name: 'Search people',
    })
    const names = () =>
      Array.from(
        canvasElement.querySelectorAll('.data-grid__body-row[data-row-id]'),
        row => row.getAttribute('data-row-id'),
      )
    await userEvent.type(field, 'Engineering')
    await userEvent.click(canvas.getByRole('button', { name: 'Apply search' }))
    await waitFor(() =>
      expect(names()).toEqual(['Grace Hopper', 'Ada Lovelace']),
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Sort A–Z' }))
    await waitFor(() =>
      expect(names()).toEqual(['Ada Lovelace', 'Grace Hopper']),
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }))
    await expect(field).toHaveFocus()
    await waitFor(() =>
      expect(names()).toEqual(['Ada Lovelace', 'Annie Easley', 'Grace Hopper']),
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Sort Z–A' }))
    await waitFor(() =>
      expect(names()).toEqual(['Grace Hopper', 'Annie Easley', 'Ada Lovelace']),
    )
  },
}
