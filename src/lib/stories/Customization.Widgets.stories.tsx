import { CustomToolbarTable } from './demos/CustomToolbarTable'
import { ProductInitialLoadErrorTable } from './demos/MaterialInitialLoadError'
import { ProductKeyboardShortcutsTable } from './demos/MaterialKeyboardShortcuts'
import { ProductInitialSkeletonTable } from './demos/MaterialInitialSkeleton'
import { createHeldServer } from './__mocks__/heldServer'
import {
  ProductViewSettingsTable,
  onToggleColumnVisibility,
} from './demos/MaterialViewSettings'
import { ProductDraftTable, saveDrafts } from './demos/MaterialUnsavedChanges'
import { ProductHistoryTable } from './demos/MaterialEditHistory'
import {
  ProductFailureLogTable,
  onJournalArchive,
} from './demos/MaterialFailureLogPanel'
import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { useCreateTable, DataGrid } from '../../index'
import {
  columnSorting,
  headerActionMenu,
  pagination,
  usePaginationController,
} from '../../plugins'
import {
  ProductExportTable,
  onProductExported,
} from './demos/MaterialExportPanel'
import { ProductCellMenuTable } from './demos/MaterialCellMenu'
import { NestedSelectTable } from './demos/NestedSelectTable'
import {
  AsyncRowActionTable,
  requestArchive,
} from './demos/AsyncRowActionTable'
import { MaterialHeaderMenu, MaterialRowMenu } from './demos/MaterialRowMenu'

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
  tags: ['!dev', '!autodocs'],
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

export const WidgetsProductRowMenu: Story = {
  name: 'Product row action menu',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0246/S1',
    requirements: ['PRM1'],
    controls: { disable: true },
  },
  render: () => <AsyncRowActionTable menu={MaterialRowMenu} />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    requestArchive.mockClear()
    const canvas = within(canvasElement)
    const trigger = await canvas.findByRole('button', { name: /— Ada$/ })
    const other = await canvas.findByRole('button', { name: /— Grace$/ })
    await userEvent.click(trigger)
    const body = within(canvasElement.ownerDocument.body)
    const menu = within(await body.findByRole('menu'))
    await userEvent.click(
      await menu.findByRole('menuitem', { name: /Archive record/ }),
    )
    await waitFor(() => expect(trigger).toHaveAttribute('aria-busy', 'true'))
    await expect(other).toHaveAttribute('aria-busy', 'false')
    await menu.findByText(
      /Archive denied: Ada still owns active work/,
      {},
      { timeout: 8000 },
    )
    await expect(requestArchive).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
  },
}

function ProductHeaderMenuTable() {
  const table = useCreateTable({
    columns,
    data: people,
    getRowId: row => row.id,
    plugins: [
      columnSorting(),
      headerActionMenu({
        mode: 'always',
        components: { Menu: MaterialHeaderMenu },
      }),
    ],
  })
  return <DataGrid table={table} height={240} />
}

export const WidgetsProductHeaderMenu: Story = {
  name: 'Product column action menu',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0246/S2',
    requirements: ['PRM3'],
    controls: { disable: true },
  },
  render: () => <ProductHeaderMenuTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const header = await canvas.findByRole('columnheader', { name: /Name/ })
    const trigger = within(header).getByRole('button', {
      name: /Column options/,
    })
    await userEvent.click(trigger)
    const first = within(await body.findByRole('menu'))
    const descending = await first.findByRole('menuitem', {
      name: 'Sort descending',
    })
    await expect(descending).not.toHaveAttribute('aria-current')
    await userEvent.click(descending)
    await waitFor(() => expect(body.queryByRole('menu')).toBeNull())
    await waitFor(() =>
      expect(header).toHaveAttribute('aria-sort', 'descending'),
    )
    await expect(
      canvas
        .getAllByRole('cell', {
          name: /Ada Lovelace|Annie Easley|Grace Hopper/,
        })
        .map(cell => cell.textContent),
    ).toEqual(['Grace Hopper', 'Annie Easley', 'Ada Lovelace'])
    await userEvent.click(trigger)
    const reopened = within(await body.findByRole('menu'))
    await expect(
      await reopened.findByRole('menuitem', { name: 'Sort descending' }),
    ).toHaveAttribute('aria-current', 'true')
    await expect(
      reopened.getByRole('menuitem', { name: 'Sort ascending' }),
    ).not.toHaveAttribute('aria-current')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(body.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
  },
}

export const WidgetsProductCellMenu: Story = {
  name: 'Product cell context menu',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0246/S3',
    requirements: ['PRM4'],
    controls: { disable: true },
  },
  render: () => <ProductCellMenuTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const cell = await canvas.findByRole('gridcell', { name: 'Lovelace' })
    const box = cell.getBoundingClientRect()
    const x = box.left + 12,
      y = box.top + 8
    await userEvent.pointer({
      target: cell,
      keys: '[MouseRight]',
      coords: { x, y },
    })
    const menu = await body.findByRole('menu')
    const at = async (x: number, y: number) =>
      waitFor(() => {
        const rect = body.getByRole('menu').getBoundingClientRect()
        expect(Math.abs(rect.left - x)).toBeLessThan(3)
        expect(Math.abs(rect.top - y)).toBeLessThan(3)
      })
    await at(x, y)
    await userEvent.click(
      within(menu).getByRole('menuitem', { name: 'Convert to uppercase' }),
    )
    await canvas.findByRole('gridcell', { name: 'LOVELACE' })
    const other = canvas.getByRole('gridcell', { name: 'Grace' })
    await userEvent.click(other)
    const target = other.getBoundingClientRect()
    await userEvent.keyboard('{Shift>}{F10}{/Shift}')
    await body.findByRole('menu')
    await at(target.left + target.width / 2, target.top + target.height / 2)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(body.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(other).toHaveFocus())
  },
}

export const WidgetsProductExport: Story = {
  name: 'Product export panel',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0044/S4',
    requirements: ['EX35'],
    controls: { disable: true },
  },
  render: () => <ProductExportTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    onProductExported.mockClear()
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const trigger = await canvas.findByRole('button', {
      name: 'Export',
    })
    await userEvent.click(trigger)
    const panel = () => within(body.getByRole('dialog', { name: 'Export' }))
    await expect(
      panel().getByRole('option', { name: 'Selected rows' }),
    ).toBeDisabled()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
    await userEvent.click(
      (await canvas.findAllByRole('checkbox', { name: 'Select row' }))[0]!,
    )
    await userEvent.click(trigger)
    const form = panel()
    await userEvent.selectOptions(
      form.getByRole('combobox', { name: 'Format' }),
      'csv',
    )
    await userEvent.selectOptions(
      form.getByRole('combobox', { name: 'Rows' }),
      'selected',
    )
    await userEvent.selectOptions(
      form.getByRole('combobox', { name: 'Columns' }),
      'all',
    )
    await userEvent.click(form.getByRole('button', { name: 'Export' }))
    await waitFor(() => expect(onProductExported).toHaveBeenCalledTimes(1))
    const [request] = onProductExported.mock.calls[0]!
    await expect(request.settings).toEqual({
      format: 'csv',
      rows: 'selected',
      columns: 'all',
    })
    await expect(request.rowCount).toBe(1)
    await expect(request.columns.map(column => column.id)).toEqual([
      'name',
      'city',
      'team',
    ])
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

export const WidgetsProductFailureLog: Story = {
  name: 'Product failure log',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0177/S12',
    requirements: ['JR9'],
    controls: { disable: true },
  },
  render: () => <ProductFailureLogTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    onJournalArchive.mockClear()
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    await userEvent.click(await canvas.findByRole('button', { name: /— Ada$/ }))
    await userEvent.click(
      await body.findByRole('menuitem', { name: /Archive record/ }),
    )
    const trigger = await canvas.findByRole('button', { name: 'Errors: 1' })
    await userEvent.click(trigger)
    const panel = within(await body.findByRole('dialog', { name: 'Error log' }))
    await panel.findByText(/Row 1/i)
    await panel.findByText('Archive temporarily unavailable')
    await expect(onJournalArchive.mock.calls).toEqual([['Ada']])
    await userEvent.click(panel.getByRole('button', { name: 'Retry' }))
    await canvas.findByText('Archived')
    await expect(onJournalArchive.mock.calls).toEqual([['Ada'], ['Ada']])
    await waitFor(() => expect(trigger).toHaveFocus())
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Error log' }),
    )
    await within(
      await body.findByRole('dialog', { name: 'Error log' }),
    ).findByText('No errors')
    await userEvent.keyboard('{Escape}')
  },
}

export const WidgetsProductEditHistory: Story = {
  name: 'Product edit history',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0222/S14',
    requirements: ['UD46'],
    controls: { disable: true },
  },
  render: () => <ProductHistoryTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const undo = await canvas.findByRole('button', { name: 'Undo' })
    const redo = canvas.getByRole('button', { name: 'Redo' })
    const history = canvas.getByRole('button', { name: 'History' })
    await expect(undo).toHaveAttribute('aria-disabled', 'true')
    await expect(redo).toHaveAttribute('aria-disabled', 'true')
    const cell = await canvas.findByRole('cell', { name: /Research/ })
    await userEvent.hover(cell)
    await userEvent.click(
      within(cell).getByRole('button', { name: /Edit cell/i }),
    )
    const field = await canvas.findByRole('textbox')
    await userEvent.clear(field)
    await userEvent.type(field, 'Design{Enter}')
    await canvas.findByText('Design')
    const checkEntry = async (state: 'Applied' | 'Undone') => {
      await userEvent.click(history)
      const dialog = within(
        await body.findByRole('dialog', { name: 'Edit history' }),
      )
      const row = await dialog.findByRole('listitem')
      await expect(row).toHaveTextContent(state)
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(history).toHaveFocus())
    }
    await checkEntry('Applied')
    await userEvent.click(undo)
    await canvas.findByText('Research')
    await expect(undo).toHaveAttribute('aria-disabled', 'true')
    await checkEntry('Undone')
    await userEvent.click(redo)
    await canvas.findByText('Design')
    await expect(redo).toHaveAttribute('aria-disabled', 'true')
    await checkEntry('Applied')
  },
}

export const WidgetsProductUnsavedChanges: Story = {
  name: 'Product unsaved changes',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0178/S11',
    requirements: ['DR58'],
    controls: { disable: true },
  },
  render: () => <ProductDraftTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    saveDrafts.mockClear()
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const edit = async (value: string, next: string) => {
      const cell = await canvas.findByRole('cell', { name: new RegExp(value) })
      await userEvent.hover(cell)
      await userEvent.click(
        within(cell).getByRole('button', { name: /Edit cell/i }),
      )
      const field = await canvas.findByRole('textbox')
      await userEvent.clear(field)
      await userEvent.type(field, next + '{Enter}')
      await canvas.findByRole('cell', { name: new RegExp(next) })
    }
    await edit('Research', 'Design')
    await edit('Engineering', 'Operations')
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Unsaved changes: 2' }),
    )
    const panel = within(
      await body.findByRole('dialog', { name: 'Unsaved changes' }),
    )
    const ada = within(await panel.findByRole('group', { name: /Team.*1/i }))
    const grace = within(await panel.findByRole('group', { name: /Team.*2/i }))
    await ada.findByText('Research → Design')
    await grace.findByText('Engineering → Operations')
    await userEvent.click(ada.getByRole('button', { name: 'Revert' }))
    await waitFor(() => expect(panel.getAllByRole('group')).toHaveLength(1))
    await expect(saveDrafts).not.toHaveBeenCalled()
    await userEvent.click(grace.getByRole('button', { name: 'Apply' }))
    const trigger = await canvas.findByRole('button', {
      name: 'Unsaved changes',
    })
    await waitFor(() => expect(trigger).toHaveFocus())
    await canvas.findByRole('cell', { name: /Research/ })
    await canvas.findByRole('cell', { name: /Operations/ })
    await expect(saveDrafts.mock.calls).toEqual([
      [[{ rowId: 'Grace', value: 'Operations' }]],
    ])
    await userEvent.click(trigger)
    await within(await body.findByRole('dialog')).findByText(
      'No unsaved changes',
    )
    await userEvent.keyboard('{Escape}')
  },
}

export const WidgetsProductViewSettings: Story = {
  name: 'Product settings',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0215/S5',
    requirements: ['VW23', 'VW24', 'VW25'],
    controls: { disable: true },
  },
  beforeEach: () => {
    onToggleColumnVisibility.mockClear()
  },
  render: () => <ProductViewSettingsTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const trigger = await canvas.findByRole('button', { name: 'Settings' })
    const open = async () => {
      await userEvent.click(trigger)
      return within(await body.findByRole('menu', { name: 'Settings' }))
    }
    const close = async () => {
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(trigger).toHaveFocus())
    }
    await canvas.findByRole('columnheader', { name: 'Team' })
    const menu = await open()
    const visibleSections = () =>
      menu.getAllByRole('menuitem').map(item => item.getAttribute('aria-label'))
    await expect(visibleSections()).toEqual(['Sorting', 'Columns', 'Search'])
    await userEvent.click(menu.getByRole('menuitem', { name: 'Search' }))
    await userEvent.click(
      await body.findByRole('menuitem', { name: /Clear search/ }),
    )
    await waitFor(() =>
      expect(visibleSections()).toEqual(['Sorting', 'Columns']),
    )
    await userEvent.click(menu.getByRole('menuitem', { name: 'Columns' }))
    await expect(
      menu.getByRole('menuitemcheckbox', { name: 'Name' }),
    ).toHaveAttribute('aria-disabled', 'true')
    const group = menu.getByRole('menuitemcheckbox', {
      name: 'Organization',
      checked: true,
    })
    await userEvent.click(group)
    await expect(group).toHaveAttribute('aria-checked', 'false')
    await expect(onToggleColumnVisibility).toHaveBeenCalledTimes(1)
    await expect(onToggleColumnVisibility).toHaveBeenCalledWith(
      ['team', 'region'],
      false,
    )
    await close()
    await waitFor(() =>
      expect(canvas.queryByRole('columnheader', { name: 'Team' })).toBeNull(),
    )
    await expect(canvas.queryByRole('cell', { name: 'Research' })).toBeNull()
    await expect(
      canvas.queryByRole('columnheader', { name: 'Region' }),
    ).toBeNull()
    const reopened = await open()
    await userEvent.click(reopened.getByRole('menuitem', { name: 'Columns' }))
    await expect(
      reopened.getByRole('menuitemcheckbox', {
        name: 'Organization',
        checked: false,
      }),
    ).toBeVisible()
    await userEvent.click(reopened.getByRole('menuitem', { name: 'Reset' }))
    await expect(onToggleColumnVisibility).toHaveBeenCalledTimes(2)
    await expect(onToggleColumnVisibility).toHaveBeenLastCalledWith(
      ['team', 'region'],
      true,
    )
    await close()
    await canvas.findByRole('columnheader', { name: 'Region' })
    await canvas.findByRole('columnheader', { name: 'Team' })
    await canvas.findByRole('cell', { name: 'Research' })
  },
}

const initialResponse = createHeldServer()
export const WidgetsProductInitialSkeleton: Story = {
  name: 'Product initial skeleton',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0060/S4',
    requirements: ['SL29'],
    controls: { disable: true },
  },
  beforeEach: () => initialResponse.hold(),
  render: (_args, { globals }) => (
    <ProductInitialSkeletonTable
      waitForResponse={globals.catalog ? initialResponse.save : undefined}
    />
  ),
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const pagination = await canvas.findByTestId('pagination')
    const toolbar = await canvas.findByTestId('data-grid-toolbar')
    const rows = (selector: string) =>
      Array.from(canvasElement.querySelectorAll(selector))
    const boxes = (body: Element[]) =>
      [
        toolbar,
        pagination,
        ...within(pagination).getAllByRole('button'),
        ...body,
      ].map(element => {
        const { x, y, width, height } = element.getBoundingClientRect()
        return [x, y, width, height].map(Math.round)
      })
    const placeholders = () => rows('.data-grid__body-row--skeleton')
    await waitFor(() => expect(placeholders()).toHaveLength(3))
    for (const area of [
      ...placeholders(),
      canvas.getByTestId('quick-search-skeleton'),
      canvas.getByTestId('pagination-range'),
    ]) {
      await expect(
        area.querySelector('[data-testid="product-skeleton"]'),
      ).toBeVisible()
    }
    const before = boxes(placeholders())
    initialResponse.answer(true)
    await expect(await canvas.findByText('Events')).toBeVisible()
    await expect(canvas.getByTestId('quick-search')).toBeVisible()
    await expect(canvas.getByTestId('pagination-range')).toHaveTextContent('4')
    await expect(canvas.queryAllByTestId('product-skeleton')).toHaveLength(0)
    await waitFor(() =>
      expect(boxes(rows('.data-grid__body-row[data-row-id]'))).toEqual(before),
    )
  },
}

const firstPageResponse = createHeldServer()
export const WidgetsProductShortcuts: Story = {
  name: 'Product keyboard shortcuts',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0232/S6',
    requirements: ['KX21'],
    controls: { disable: true },
  },
  render: () => <ProductKeyboardShortcutsTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const page = within(canvasElement.ownerDocument.body)
    const settings = await canvas.findByTestId('view-settings-button')
    const verifyDialog = async (target: HTMLElement) => {
      const dialog = within(
        await page.findByRole('dialog', { name: 'Keyboard shortcuts' }),
      )
      await waitFor(() =>
        expect(
          dialog.getByText('Select or deselect the current row'),
        ).toBeVisible(),
      )
      await expect(dialog.getByText('Copy the selected cells')).toBeVisible()
      await expect(dialog.queryByText('Undo the last edit')).toBeNull()
      const copy = dialog.getByText('Copy the selected cells').closest('li')
      const modifier =
        copy?.getAttribute('aria-keyshortcuts') === 'Meta+C'
          ? 'Meta'
          : 'Control'
      await expect(copy).toHaveAttribute('aria-keyshortcuts', modifier + '+C')
      const movement = dialog
        .getByText('Move to the next cell in the arrow’s direction')
        .closest('li')
      await expect(movement).toHaveAttribute(
        'aria-keyshortcuts',
        'ArrowUp ArrowDown ArrowLeft ArrowRight',
      )
      await expect(movement).toHaveTextContent('↑or↓and +2 more')
      await expect(
        dialog.getByText('Select or deselect the current row').closest('li'),
      ).toHaveAttribute('aria-keyshortcuts', 'Space Shift+Space')
      await expect(
        dialog.queryByText('Paste clipboard values into the selection'),
      ).toBeNull()
      await waitFor(() =>
        expect(dialog.getByRole('button', { name: 'Close' })).toHaveFocus(),
      )
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(target).toHaveFocus())
      await expect(
        page.queryByRole('dialog', { name: 'Keyboard shortcuts' }),
      ).toBeNull()
      return modifier
    }
    await userEvent.click(settings)
    await userEvent.click(await page.findByText('Keyboard shortcuts'))
    const modifier = await verifyDialog(
      canvas.getByTestId('view-settings-button'),
    )
    const cell = canvas.getByRole('gridcell', { name: 'Ada' })
    cell.focus()
    await userEvent.keyboard(`{${modifier}>}[Slash]{/${modifier}}`)
    await verifyDialog(cell)
  },
}

export const WidgetsProductInitialLoadError: Story = {
  name: 'Product initial load error',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0096/S4',
    requirements: ['LE27'],
    controls: { disable: true },
  },
  beforeEach: () => firstPageResponse.hold(),
  render: (_, { globals }) => (
    <ProductInitialLoadErrorTable
      waitForResponse={globals.catalog ? firstPageResponse.save : undefined}
    />
  ),
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const stub = () =>
      canvas.queryByRole('group', { name: 'Datasets unavailable' })
    await expect(canvas.queryByRole('table')).toBeNull()
    await expect(stub()).toBeNull()
    firstPageResponse.answer(true)
    const error = within(
      await canvas.findByRole('group', { name: 'Datasets unavailable' }),
    )
    await expect(
      error.getByText('The dataset service did not respond.'),
    ).toBeVisible()
    await expect(canvas.queryByRole('cell', { name: 'Events' })).toBeNull()
    const retry = error.getByRole('button', { name: 'Retry' })
    await expect(retry).toBeVisible()
    firstPageResponse.hold()
    try {
      await userEvent.click(retry)
      await waitFor(() => expect(stub()).toBeNull())
      await expect(canvas.queryByRole('cell', { name: 'Sessions' })).toBeNull()
    } finally {
      firstPageResponse.answer(true)
    }
    await expect(
      await canvas.findByRole('cell', { name: 'Events' }),
    ).toBeVisible()
    await expect(canvas.getByRole('cell', { name: 'Sessions' })).toBeVisible()
    await expect(stub()).toBeNull()
  },
}

export const WidgetsCustomToolbar: Story = {
  name: 'Toolbar search and buttons',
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
