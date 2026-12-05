import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { useCreateTable, DataGrid } from '../../index'
import { pagination, usePaginationController } from '../../plugins'
import { CustomToolbarTable } from './demos/CustomToolbarTable'
import { NestedSelectTable } from './demos/NestedSelectTable'

/**
 * Whole widgets of the product: own controls built from the table's public state and
 * commands.
 */
const withCanvasPadding: Decorator = Story => (
  <div style={{ padding: 16 }}>
    <Story />
  </div>
)

const meta = {
  title: 'Tessera/Customization/Widgets',
  decorators: [withCanvasPadding],
  args: { enableStatusBar: true },
  argTypes: { enableStatusBar: { control: 'boolean' } },
} satisfies Meta<{ enableStatusBar: boolean }>
export default meta
type Story = StoryObj<typeof meta>

export const WidgetsPlayground: Story = {
  name: 'Playground',
  render: args => <InlinePaginationDemo {...args} />,
}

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

export const WidgetsNestedSelect: Story = {
  name: 'Select in a popover',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0243/S6',
    controls: { disable: true },
  },
  render: () => <NestedSelectTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const body = within(canvasElement.ownerDocument.body)
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByTestId('view-settings-button'))
    await userEvent.click(
      await body.findByRole('button', { name: /Row density/ }),
    )
    const select = await body.findByRole('combobox', { name: 'Row height' })
    await waitFor(() => expect(select).toHaveFocus())
    await userEvent.keyboard('{ArrowDown}')
    await body.findByRole('listbox')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(select).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await waitFor(() =>
      expect(canvas.getByTestId('view-settings-button')).toHaveFocus(),
    )
  },
}

const people = ['Ada Lovelace', 'Annie Easley', 'Grace Hopper'].map(name => ({
  id: name,
  name,
}))
const columns = [{ accessorKey: 'name', header: 'Name' }]

function InlinePaginationDemo({
  enableStatusBar = true,
}: {
  enableStatusBar?: boolean
}) {
  const table = useCreateTable({
    columns,
    data: people,
    enableStatusBar,
    plugins: [
      pagination({ initialPageSize: 1, pageNumbers: false, pageSizes: false }),
    ],
  })
  const pager = usePaginationController(table)
  return (
    <>
      <DataGrid table={table} height={185} />
      <button
        type="button"
        disabled={!pager.availability.next}
        onClick={pager.commands.next}
      >
        Next person (page {pager.state.pageIndex + 1})
      </button>
    </>
  )
}

export const ComponentsInlinePagination: Story = {
  name: 'Inline pagination',
  render: () => <InlinePaginationDemo />,
  parameters: {
    scenario: '0243/S7',
    requirements: ['DCMP23'],
    controls: { disable: true },
  },
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Next person (page 1)' }),
    )
    await canvas.findByText('Annie Easley')
    await canvas.findByRole('button', { name: 'Next person (page 2)' })
    await userEvent.click(canvas.getByRole('button', { name: 'Previous page' }))
    await canvas.findByText('Ada Lovelace')
    await canvas.findByRole('button', { name: 'Next person (page 1)' })
  },
}
