import { CustomToolbarTable } from './demos/CustomToolbarTable'
import {
  MaterialActionButton,
  MaterialMenuContent,
} from './demos/MaterialActionComponents'
import {
  AsyncRowActionTable,
  requestArchive,
} from './demos/AsyncRowActionTable'
import { forwardRef } from 'react'
import MuiIconButton from '@mui/material/IconButton'
import type { IconButtonProps } from '../../ui'
import { materialIcons } from './demos/appearanceIcons'
import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { DataGrid, useCreateTable } from '../../index'
import {
  rowSelection,
  columnVisibility,
  rowExpanding,
  columnSorting,
  headerActionMenu,
  columnSizing,
} from '../../plugins'
import { MaterialCheckbox } from './demos/MaterialCheckbox'

const columns = [
  { id: 'name', accessorKey: 'name', header: 'Name', size: 220 },
  { id: 'city', accessorKey: 'city', header: 'City', size: 180 },
]
const getRowId = (row: { name: string }) => row.name
const data = [
  { name: 'Ada', city: 'London' },
  { name: 'Grace', city: 'New York' },
  { name: 'Emmy', city: 'Erlangen' },
]
interface Args {
  product: boolean
}

function Example({ product }: Args) {
  const table = useCreateTable({
    columns,
    data,
    getRowId,
    enableToolbar: true,
    plugins: [rowSelection(), columnVisibility()],
  })
  return (
    <DataGrid
      table={table}
      height={280}
      components={product ? { Checkbox: MaterialCheckbox } : undefined}
    />
  )
}

const withCanvasPadding: Decorator = Story => (
  <div style={{ padding: 16 }}>
    <Story />
  </div>
)

const meta = {
  title: 'Tessera/Customization/Components',
  decorators: [withCanvasPadding],
  globals: { palette: 'mui' },
  render: args => <Example {...args} />,
  args: { product: true },
  argTypes: {
    product: { name: 'MUI Checkbox', control: 'boolean' },
  },
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const ComponentsPlayground: Story = { name: 'Playground' }

export const ComponentsSelection: Story = {
  name: 'Selection',
  parameters: {
    scenario: '0243/S1',
    requirements: ['DCMP2'],
    controls: { disable: true },
  },
  render: () => <Example product />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const row = (
      await canvas.findAllByRole('checkbox', { name: 'Select row' })
    )[0]!
    const header = () => canvas.getByRole('checkbox', { name: /select all/i })
    await expect(row).toHaveAttribute('data-adapter', 'product')
    await expect(header()).toHaveAttribute('data-adapter', 'product')
    for (let i = 0; i < 30 && document.activeElement !== row; i++)
      await userEvent.tab()
    await expect(row).toHaveFocus()
    await userEvent.keyboard('[Space]')
    await expect(header()).toBePartiallyChecked()
    await userEvent.click(canvas.getByTestId('view-settings-button'))
    const popup = within(
      await within(document.body).findByTestId('view-settings-popover'),
    )
    await userEvent.click(
      await popup.findByRole('button', { name: /columns/i }),
    )
    const city = await popup.findByRole('checkbox', { name: 'City' })
    await expect(city).toHaveAttribute('data-adapter', 'product')
    await userEvent.click(city)
    await expect(city).not.toBeChecked()
    await expect(row).toBeChecked()
  },
}

interface Team {
  name: string
  members?: Team[]
}
const teams: Team[] = [
  { name: 'Engineering', members: [{ name: 'Ada' }] },
  { name: 'Design', members: [{ name: 'Grace' }] },
]
const teamColumns = [
  { id: 'name', accessorKey: 'name', header: 'Team / Member' },
]
const membersOf = (team: Team) => team.members
const MaterialExpandButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function MaterialExpandButton(
    {
      label,
      tooltip,
      children,
      className,
      onClick,
      disabled,
      pending,
      onCancel,
      cancelLabel,
      ...bindings
    },
    ref,
  ) {
    return (
      <MuiIconButton
        {...bindings}
        type="button"
        size="small"
        color="primary"
        ref={ref}
        className={className}
        disabled={disabled || (pending && !onCancel)}
        aria-busy={pending || undefined}
        aria-label={pending && onCancel ? cancelLabel : label}
        title={tooltip ?? label}
        onClick={pending ? onCancel : onClick}
        data-adapter="material-expansion"
      >
        {children}
      </MuiIconButton>
    )
  },
)
function ExpansionTable() {
  const table = useCreateTable({
    data: teams,
    columns: teamColumns,
    getRowId,
    getSubRows: membersOf,
    plugins: [rowExpanding()],
  })
  return (
    <DataGrid
      table={table}
      height={280}
      components={{ IconButton: MaterialExpandButton }}
      icons={materialIcons}
    />
  )
}
export const ComponentsExpansion: Story = {
  name: 'Expansion',
  parameters: {
    controls: { disable: true },
    scenario: '0243/S2',
    requirements: ['DCMP11'],
  },
  render: () => <ExpansionTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const row = (
      await canvas.findAllByRole('button', { name: 'Expand row' })
    )[0]!
    const all = canvas.getByRole('button', { name: 'Expand all' })
    await expect(row).toHaveAttribute('data-adapter', 'material-expansion')
    await expect(all).toHaveAttribute('data-adapter', 'material-expansion')
    await userEvent.click(row)
    await expect(await canvas.findByText('Ada')).toBeVisible()
    await expect(canvas.queryByText('Grace')).toBeNull()
    await userEvent.click(all)
    await expect(await canvas.findByText('Grace')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse all' }))
    await expect(canvas.queryByText('Ada')).toBeNull()
    await expect(canvas.queryByText('Grace')).toBeNull()
  },
}

export const ComponentsAsyncRowAction: Story = {
  name: 'Async row action',
  parameters: {
    controls: { disable: true },
    scenario: '0243/S3',
    requirements: ['DCMP8', 'DCMP9'],
  },
  render: () => <AsyncRowActionTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    requestArchive.mockClear()
    const canvas = within(canvasElement)
    const ada = (await canvas.findByText('Ada')).closest('[data-row-id]')!
    const grace = canvas.getByText('Grace').closest('[data-row-id]')!
    const trigger = () =>
      ada.querySelector<HTMLButtonElement>('[data-action-menu="row"]')!
    trigger().focus()
    await userEvent.keyboard('{Enter}')
    const portal = within(canvasElement.ownerDocument.body)
    const item = await portal.findByRole('menuitem', { name: /Archive record/ })
    await expect(item.querySelector('button, [role="button"]')).toBeNull()
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(trigger()).toHaveFocus())
    await expect(trigger()).toHaveAttribute('aria-busy', 'true')
    await expect(requestArchive).toHaveBeenCalledTimes(1)
    await expect(
      ada.querySelector('[aria-busy="true"][data-column-id]'),
    ).toBeTruthy()
    await userEvent.keyboard('{Enter}')
    await portal.findByRole('menuitem', { name: /Cancel.*Archive record/i })
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(ada).toHaveAttribute('data-flash', 'reverted'), {
      timeout: 6000,
    })
    await expect(requestArchive).toHaveBeenCalledTimes(1)
    await expect(grace).not.toHaveAttribute('data-flash', 'reverted')
    await expect(trigger()).not.toHaveAttribute('aria-busy', 'true')
  },
}

const sortableColumns = [
  { id: 'name', accessorKey: 'name', header: 'Name', size: 220, minSize: 72 },
  {
    id: 'city',
    accessorKey: 'city',
    header: 'City',
    enableSorting: false,
    enableResizing: false,
  },
]
function HeaderActionsTable() {
  const table = useCreateTable({
    columns: sortableColumns,
    data,
    getRowId,
    enableToolbar: false,
    plugins: [columnSorting(), columnSizing(), headerActionMenu()],
  })
  return (
    <DataGrid
      table={table}
      height={220}
      icons={materialIcons}
      components={{
        IconButton: MaterialActionButton,
        MenuItemContent: MaterialMenuContent,
      }}
    />
  )
}
export const ComponentsHeaderActions: Story = {
  name: 'Header sorting',
  parameters: {
    controls: { disable: true },
    scenario: '0243/S4',
    requirements: ['DCMP15'],
  },
  render: () => <HeaderActionsTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const name = await canvas.findByRole('columnheader', { name: /Name/ })
    const header = within(name)
    const rowNames = () =>
      Array.from(
        canvasElement.querySelectorAll('.data-grid__body-row[data-row-id]'),
        row => row.getAttribute('data-row-id'),
      )
    await userEvent.hover(name)
    await userEvent.click(
      await header.findByRole('button', { name: 'Sort descending' }),
    )
    const descending = ['Grace', 'Emmy', 'Ada']
    await waitFor(() => expect(rowNames()).toEqual(descending))
    const grip = header.getByRole('separator')
    grip.focus()
    await userEvent.keyboard(
      '{Shift>}{ArrowLeft}{ArrowLeft}{ArrowLeft}{/Shift}',
    )
    await waitFor(() =>
      expect(
        header.queryByRole('button', { name: /Sort ascending/ }),
      ).toBeNull(),
    )
    await expect(rowNames()).toEqual(descending)
    await userEvent.click(
      header.getByRole('button', { name: /Column options/i }),
    )
    const portal = within(canvasElement.ownerDocument.body)
    await userEvent.click(
      await portal.findByRole('menuitem', { name: /Sort ascending/i }),
    )
    await waitFor(() => expect(rowNames()).toEqual(['Ada', 'Emmy', 'Grace']))
  },
}

export const ComponentsToolbar: Story = {
  name: 'Custom toolbar',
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
    await userEvent.click(
      canvas.getByRole('button', { name: 'Sort ascending' }),
    )
    await waitFor(() =>
      expect(names()).toEqual(['Ada Lovelace', 'Grace Hopper']),
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }))
    await expect(field).toHaveFocus()
    await waitFor(() =>
      expect(names()).toEqual(['Ada Lovelace', 'Annie Easley', 'Grace Hopper']),
    )
    await userEvent.click(
      canvas.getByRole('button', { name: 'Sort descending' }),
    )
    await waitFor(() =>
      expect(names()).toEqual(['Grace Hopper', 'Annie Easley', 'Ada Lovelace']),
    )
  },
}
