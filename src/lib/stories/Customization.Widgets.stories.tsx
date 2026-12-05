import { ProductInitialLoadErrorTable } from './demos/MaterialInitialLoadError'
import { ProductQuestionTable, onBulkCommit } from './demos/MaterialQuestion'
import { pasteInto } from './__mocks__/cellGestures'
import { ProductTooltipTable, datasetName } from './demos/MaterialTooltip'
import { touchPointer } from './__mocks__/touchGuides'
import { ProductKeyboardShortcutsTable } from './demos/MaterialKeyboardShortcuts'
import { ProductRefreshAlertTable } from './demos/MaterialRefreshAlert'
import { ProductJournalBadgeTable } from './demos/MaterialJournalBadge'
import { ProductFilterStatusTable } from './demos/MaterialFilterStatus'
import { ProductCellIssueTable } from './demos/MaterialCellIssue'
import { ProductInitialSkeletonTable } from './demos/MaterialInitialSkeleton'
import { ProductRefreshTable } from './demos/MaterialRefreshProgress'
import { createHeldServer } from './__mocks__/heldServer'
import { ProductStatusCountsTable } from './demos/MaterialStatusCounts'
import {
  ProductLoadMoreTable,
  requestNextPage,
} from './demos/MaterialLoadMoreError'
import { ProductViewSettingsTable } from './demos/MaterialViewSettings'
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
import { CustomToolbarTable } from './demos/CustomToolbarTable'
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

export const WidgetsProductQuestion: Story = {
  name: 'Product bulk edit confirmation',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0223/S3',
    requirements: ['LM13'],
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Paste three lines into the Status column to review the batch before saving.',
      },
    },
  },
  render: () => <ProductQuestionTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    onBulkCommit.mockClear()
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const rows = ['Events', 'Sessions', 'Accounts', 'Invoices']
    const status = (dataset: string) =>
      within(
        canvas.getByRole('row', { name: new RegExp(dataset) }),
      ).getAllByRole('gridcell')[1]!
    await canvas.findByRole('row', { name: /Sessions/ })
    const values = () =>
      rows.map(dataset => status(dataset).textContent?.trim())
    const ask = async () => {
      const cell = status('Sessions')
      await userEvent.click(cell)
      await expect(cell).toHaveFocus()
      pasteInto(cell, 'Ready\nReview\nPublished')
      const dialog = within(
        await body.findByRole('dialog', { name: 'Change 3 cells?' }),
      )
      await waitFor(() =>
        expect(
          dialog.getByRole('button', { name: "Don't change" }),
        ).toHaveFocus(),
      )
      return dialog
    }
    const closed = async () => {
      await waitFor(() => expect(body.queryByRole('dialog')).toBeNull())
      await waitFor(() => expect(status('Sessions')).toHaveFocus())
    }
    for (const answer of ['cancel', 'escape'] as const) {
      const dialog = await ask()
      if (answer === 'escape') await userEvent.keyboard('{Escape}')
      else
        await userEvent.click(
          dialog.getByRole('button', { name: "Don't change" }),
        )
      await closed()
      await expect(values()).toEqual(['Draft', 'Draft', 'Draft', 'Draft'])
      await expect(onBulkCommit).not.toHaveBeenCalled()
    }
    const dialog = await ask()
    await userEvent.click(dialog.getByRole('button', { name: 'Change' }))
    await closed()
    await waitFor(() =>
      expect(values()).toEqual(['Draft', 'Ready', 'Review', 'Published']),
    )
    await expect(onBulkCommit).toHaveBeenCalledTimes(1)
  },
}

export const WidgetsProductTooltip: Story = {
  name: 'Product tooltip',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0075/S4',
    requirements: ['OT12'],
    controls: { disable: true },
  },
  render: () => <ProductTooltipTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const page = within(canvasElement.ownerDocument.body)
    const button = await canvas.findByRole('button', { name: 'Next page' })
    const cell = await canvas.findByRole('gridcell', { name: datasetName })
    const title = within(cell).getByText(datasetName)
    const visible = async (text: string) => {
      const tip = await page.findByTestId('material-tooltip')
      await waitFor(() => expect(tip).toBeVisible())
      await expect(tip).toHaveTextContent(text)
    }
    const hidden = () =>
      waitFor(() => expect(page.queryByTestId('material-tooltip')).toBeNull())
    for (const [target, label] of [
      [button, 'Next page'],
      [title, datasetName],
    ] as const) {
      await userEvent.hover(target)
      await visible(label)
      await userEvent.unhover(target)
      await hidden()
    }
    await userEvent.keyboard('{Tab}')
    button.focus()
    await visible('Next page')
    button.blur()
    await hidden()
    cell.focus()
    await visible(datasetName)
    cell.blur()
    await hidden()
    for (const [target, label] of [
      [button, 'Next page'],
      [title, datasetName],
    ] as const) {
      touchPointer(target, 'pointerdown')
      try {
        await visible(label)
      } finally {
        touchPointer(target, 'pointerup')
      }
      touchPointer(canvas.getByText('Events'), 'pointerdown')
      touchPointer(canvas.getByText('Events'), 'pointerup')
      await hidden()
    }
    const short = canvas.getByText('Events')
    await userEvent.hover(short)
    await new Promise(resolve => setTimeout(resolve, 300))
    await expect(page.queryByTestId('material-tooltip')).toBeNull()
    await userEvent.unhover(short)
  },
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
    const other = canvas.getByRole('gridcell', { name: 'Hopper' })
    await userEvent.click(other)
    await userEvent.keyboard('{Shift>}{F10}{/Shift}')
    await body.findByRole('menu')
    const target = other.getBoundingClientRect()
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
  name: 'Product view settings',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0215/S5',
    requirements: ['VW23', 'VW24'],
    controls: { disable: true },
  },
  render: () => <ProductViewSettingsTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const trigger = await canvas.findByRole('button', { name: 'View settings' })
    const open = async () => {
      await userEvent.click(trigger)
      return within(await body.findByRole('menu', { name: 'View settings' }))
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
    const team = menu.getByRole('menuitemcheckbox', {
      name: 'Team',
      checked: true,
    })
    await userEvent.click(team)
    await expect(team).toHaveAttribute('aria-checked', 'false')
    await close()
    await waitFor(() =>
      expect(canvas.queryByRole('columnheader', { name: 'Team' })).toBeNull(),
    )
    await expect(canvas.queryByRole('cell', { name: 'Research' })).toBeNull()
    const reopened = await open()
    await userEvent.click(reopened.getByRole('menuitem', { name: 'Columns' }))
    await userEvent.click(
      await body.findByRole('menuitemcheckbox', {
        name: 'Team',
        checked: false,
      }),
    )
    await close()
    await canvas.findByRole('columnheader', { name: 'Team' })
    await canvas.findByRole('cell', { name: 'Research' })
  },
}

export const WidgetsProductLoadMoreError: Story = {
  name: 'Product load error and retry',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0081/S4',
    requirements: ['IS21'],
    controls: { disable: true },
  },
  beforeEach: () => {
    requestNextPage.mockClear()
  },
  render: () => <ProductLoadMoreTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const alert = within(await canvas.findByRole('alert'))
    await alert.findByText('The next page is temporarily unavailable.')
    const original = await canvas.findByRole('gridcell', {
      name: 'Ada Lovelace',
    })
    const priorCalls = requestNextPage.mock.calls.length
    await expect(requestNextPage).toHaveBeenLastCalledWith(2)
    const lastCell = canvas.getByRole('gridcell', { name: 'Grace Hopper' })
    const retry = alert.getByRole('button', { name: 'Retry' })
    await userEvent.click(lastCell)
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(retry).toHaveFocus())
    await userEvent.keyboard('{ArrowUp}')
    await waitFor(() => expect(lastCell).toHaveFocus())
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expect(original).toBeVisible()
    await canvas.findByRole('gridcell', { name: 'Mary Jackson' })
    for (const name of [
      'Ada Lovelace',
      'Grace Hopper',
      'Annie Easley',
      'Mary Jackson',
    ]) {
      await expect(canvas.getAllByRole('gridcell', { name })).toHaveLength(1)
    }
    await expect(canvas.queryByRole('alert')).toBeNull()
    await expect(requestNextPage.mock.calls.slice(priorCalls)).toEqual([[2]])
  },
}

export const WidgetsProductStatusCounts: Story = {
  name: 'Product status counts',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0083/S3',
    requirements: ['TX14'],
    controls: { disable: true },
  },
  render: () => <ProductStatusCountsTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const frame = canvas.getByTestId('counter-frame')
    const bar = canvas.getByTestId('data-grid-status-bar')
    const chip = (id: string) =>
      within(within(canvas.getByTestId(id)).getByTestId('product-status-count'))
    const loaded = chip('loaded-rows-count')
    const selected = chip('selected-rows-count')
    await loaded.findByText('Loaded 16 of 24')
    await selected.findByText('1 row selected')
    const row = await canvas.findByRole('row', { name: /Dataset 2$/ })
    await userEvent.click(within(row).getByRole('checkbox'))
    await selected.findByText('2 rows selected')
    const scroller = canvasElement.querySelector<HTMLElement>(
      '.data-grid__container',
    )!
    scroller.scrollTop = scroller.scrollHeight
    await loaded.findByText('Loaded 24 of 24')
    const fullWidth = frame.style.width
    try {
      frame.style.width = '195px'
      await waitFor(() =>
        expect(bar).toHaveAttribute('data-status-bar-layout', 'compact'),
      )
      for (const [element, long, short] of [
        [loaded, 'Loaded 24 of 24', '24 / 24'],
        [selected, '2 rows selected', '2 selected'],
      ] as const) {
        const full = element.getByText(long)
        const abbreviated = full.nextElementSibling!
        await expect(full.closest('[aria-hidden="true"]')).toBeNull()
        await expect(getComputedStyle(full).clipPath).toBe('inset(50%)')
        await expect(abbreviated).toHaveAttribute('aria-hidden', 'true')
        await expect(abbreviated).toHaveAttribute('data-short', short)
        await expect(abbreviated.getBoundingClientRect().width).toBeGreaterThan(
          1,
        )
      }
    } finally {
      frame.style.width = fullWidth
    }
    await waitFor(() =>
      expect(bar).toHaveAttribute('data-status-bar-layout', 'full'),
    )
  },
}

const refreshResponse = createHeldServer()
export const WidgetsProductRefreshProgress: Story = {
  name: 'Product refresh progress',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0094/S2',
    requirements: ['GL15'],
    controls: { disable: true },
  },
  render: (_args, { globals }) => (
    <ProductRefreshTable
      waitForResponse={globals.catalog ? refreshResponse.save : undefined}
    />
  ),
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const table = await canvas.findByRole('table')
    const records = within(table)
    const version = (name: string, value: string) =>
      within(records.getByRole('row', { name: new RegExp(name) })).getByRole(
        'cell',
        { name: value },
      )
    await expect(canvas.queryByRole('progressbar')).toBeNull()
    refreshResponse.hold()
    try {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Refresh data' }),
      )
      await expect(table).toHaveAttribute('aria-busy', 'true')
      const progress = await canvas.findByRole('progressbar', {
        name: 'Loading',
      })
      await expect(progress).toBe(
        canvas.getByTestId('product-refresh-progress'),
      )
      await expect(progress).toBeVisible()
      await expect(version('Events', '7')).toBeVisible()
      await expect(version('Sessions', '3')).toBeVisible()
    } finally {
      refreshResponse.answer(true)
    }
    await waitFor(() => expect(version('Events', '8')).toBeVisible())
    await expect(version('Sessions', '4')).toBeVisible()
    await expect(table).not.toHaveAttribute('aria-busy', 'true')
    await waitFor(() => expect(canvas.queryByRole('progressbar')).toBeNull())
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

const cellSaveResponse = createHeldServer()
export const WidgetsProductCellIssue: Story = {
  name: 'Product cell issue',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0177/S13',
    requirements: ['OB20'],
    controls: { disable: true },
  },
  beforeEach: () => cellSaveResponse.hold(),
  render: (_args, { globals }) => (
    <ProductCellIssueTable
      waitForResponse={globals.catalog ? cellSaveResponse.save : undefined}
    />
  ),
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const cell = await canvas.findByRole('cell', { name: /^4/ })
    const edit = async (value: string) => {
      await userEvent.hover(cell)
      await userEvent.click(
        within(cell).getByRole('button', { name: /edit cell/i }),
      )
      const input = await canvas.findByRole('textbox')
      await userEvent.clear(input)
      await userEvent.type(input, value + '{Enter}')
    }
    await edit('0')
    cellSaveResponse.answer(true)
    const issue = await within(cell).findByRole('button', {
      name: 'Cell error',
    })
    const reason = 'Enter a whole number of seats greater than zero.'
    await expect(issue).toBeVisible()
    await expect(cell).toHaveAttribute('aria-invalid', 'true')
    for (
      let i = 0;
      i < 10 && canvasElement.ownerDocument.activeElement !== issue;
      i++
    )
      await userEvent.tab()
    await expect(issue).toHaveFocus()
    await expect(issue).toHaveAccessibleDescription(reason)
    await userEvent.keyboard('{Enter}')
    const dialog = await body.findByRole('dialog', { name: 'Not saved' })
    await waitFor(() => expect(within(dialog).getByText(reason)).toBeVisible())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(issue).toHaveFocus())
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull())
    cellSaveResponse.hold()
    await edit('6')
    cellSaveResponse.answer(true)
    await waitFor(() => {
      expect(cell).not.toHaveAttribute('aria-busy', 'true')
      expect(within(cell).getByText('6')).toBeVisible()
    })
    await waitFor(() =>
      expect(
        within(cell).queryByRole('button', { name: 'Cell error' }),
      ).toBeNull(),
    )
    await expect(cell).not.toHaveAttribute('aria-invalid')
  },
}

export const WidgetsProductFilterStatus: Story = {
  name: 'Product filter status',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0116/S2',
    requirements: ['SA21'],
    controls: { disable: true },
  },
  render: () => <ProductFilterStatusTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const header = await canvas.findByRole('columnheader', { name: /Name/ })
    const openFilter = async () => {
      await userEvent.hover(header)
      await userEvent.click(
        within(header).getByRole('button', { name: /filter/i }),
      )
      return within(await body.findByTestId('filter-panel'))
    }
    const panel = await openFilter()
    await userEvent.type(await panel.findByTestId('filter-value'), 'Alice')
    await userEvent.click(panel.getByTestId('filter-apply'))
    const reason = 'The filter service is unavailable.'
    const indicator = await panel.findByRole('img', { name: reason })
    await expect(indicator).toBeVisible()
    await expect(
      within(indicator).getByTestId('ReportProblemIcon'),
    ).toBeVisible()
    await userEvent.hover(indicator)
    await expect(
      await body.findByRole('tooltip', { name: reason }),
    ).toBeVisible()
    await userEvent.unhover(indicator)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(body.queryByTestId('filter-panel')).toBeNull())
    await expect(canvas.getByText('Bob 1')).toBeVisible()
    await userEvent.click(canvas.getByTestId('load-error-retry'))
    await waitFor(() => expect(canvas.queryByText('Bob 1')).toBeNull())
    await expect(canvas.getByText('Alice 0')).toBeVisible()
    await expect(canvas.getByText('Alice 7')).toBeVisible()
    const applied = await openFilter()
    await expect(await applied.findByTestId('filter-value')).toHaveValue(
      'Alice',
    )
    await expect(applied.queryByTestId('filter-failure')).toBeNull()
  },
}

export const WidgetsProductJournalBadge: Story = {
  name: 'Product journal badge',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0177/S14',
    requirements: ['JR11'],
    controls: { disable: true },
  },
  render: () => <ProductJournalBadgeTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const badge = (button: HTMLElement) =>
      within(button).getByTestId('material-bubble')
    for (const name of ['Ada', 'Grace']) {
      await userEvent.click(
        await canvas.findByRole('button', {
          name: new RegExp('— ' + name + '$'),
        }),
      )
      await userEvent.click(
        await body.findByRole('menuitem', { name: /Archive record/ }),
      )
    }
    const trigger = await canvas.findByRole('button', { name: 'Errors: 2' })
    await expect(badge(trigger)).toHaveTextContent('2')
    await expect(badge(trigger)).toBeVisible()
    await userEvent.click(trigger)
    const panel = within(await body.findByTestId('failure-log'))
    const entries = await panel.findAllByRole('listitem')
    await expect(entries).toHaveLength(2)
    await userEvent.click(
      within(entries[0]!).getByRole('button', { name: 'Close' }),
    )
    const one = await canvas.findByRole('button', { name: 'Errors: 1' })
    await expect(badge(one)).toHaveTextContent('1')
    await expect(badge(one)).toBeVisible()
    await userEvent.click(
      within(panel.getByRole('listitem')).getByRole('button', {
        name: 'Close',
      }),
    )
    await expect(await panel.findByTestId('failure-log-empty')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    const empty = await canvas.findByRole('button', { name: 'Error log' })
    await waitFor(() => expect(badge(empty)).not.toBeVisible())
  },
}

const alertResponse = createHeldServer()
export const WidgetsProductRefreshAlert: Story = {
  name: 'Product refresh alert',
  globals: { palette: 'mui' },
  parameters: {
    scenario: '0096/S3',
    requirements: ['LE26'],
    controls: { disable: true },
  },
  beforeEach: () => alertResponse.hold(),
  render: (_, { globals }) => (
    <ProductRefreshAlertTable
      waitForResponse={globals.catalog ? alertResponse.save : undefined}
    />
  ),
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const table = await canvas.findByRole('table')
    const records = within(table)
    const version = (name: string, value: string) =>
      within(records.getByRole('row', { name: new RegExp(name) })).getByRole(
        'cell',
        { name: value },
      )
    await userEvent.click(canvas.getByRole('button', { name: 'Refresh data' }))
    await expect(table).toHaveAttribute('aria-busy', 'true')
    alertResponse.answer(true)
    const banner = await canvas.findByRole('group', {
      name: "Couldn't refresh the data",
    })
    const alert = within(
      await within(banner).findByTestId('material-refresh-alert'),
    )
    await waitFor(() =>
      expect(
        alert.getByText('The dataset service is unavailable.'),
      ).toBeVisible(),
    )
    await expect(version('Events', '7')).toBeVisible()
    await expect(version('Sessions', '3')).toBeVisible()
    const header = records.getByRole('columnheader', { name: 'Dataset' })
    await expect(banner.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      header.getBoundingClientRect().bottom,
    )
    alertResponse.hold()
    try {
      await userEvent.click(alert.getByRole('button', { name: 'Retry' }))
      await expect(table).toHaveAttribute('aria-busy', 'true')
      await expect(version('Events', '7')).toBeVisible()
    } finally {
      alertResponse.answer(true)
    }
    await waitFor(() => expect(version('Events', '8')).toBeVisible())
    await expect(version('Sessions', '4')).toBeVisible()
    await expect(table).not.toHaveAttribute('aria-busy', 'true')
    await waitFor(() =>
      expect(canvas.queryByTestId('load-error-banner')).toBeNull(),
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
      await waitFor(() => expect(dialog.getByText('Select row')).toBeVisible())
      await expect(dialog.getByText('Copy')).toBeVisible()
      await expect(dialog.queryByText('Undo')).toBeNull()
      const copy = dialog.getByText('Copy').closest('li')
      const modifier =
        copy?.getAttribute('aria-keyshortcuts') === 'Meta+C'
          ? 'Meta'
          : 'Control'
      await expect(copy).toHaveAttribute('aria-keyshortcuts', modifier + '+C')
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
