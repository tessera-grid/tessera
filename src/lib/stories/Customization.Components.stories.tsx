import { vrStates } from './__mocks__/catalog'
import { ProductQuestionTable, onBulkCommit } from './demos/MaterialQuestion'
import { pasteInto } from './__mocks__/cellGestures'
import { ProductTooltipTable, datasetName } from './demos/MaterialTooltip'
import { touchPointer } from './__mocks__/touchGuides'
import { ProductRefreshAlertTable } from './demos/MaterialRefreshAlert'
import { ProductJournalBadgeTable } from './demos/MaterialJournalBadge'
import { ProductFilterStatusTable } from './demos/MaterialFilterStatus'
import { ProductCellIssueTable } from './demos/MaterialCellIssue'
import { ProductRefreshTable } from './demos/MaterialRefreshProgress'
import {
  ProductLoadMoreTable,
  requestNextPage,
} from './demos/MaterialLoadMoreError'
import { createHeldServer } from './__mocks__/heldServer'
import { appearanceFeatures } from './demos/appearanceFeatures'
import { StoryComponent } from './DataGridStory'
import { dataGridMeta } from './dataGridMeta'
import { normalizeArgs } from './__mocks__/utils/normalizeArgs'
import {
  ToolbarButtonsTable,
  onToolbarExported,
} from './demos/CustomToolbarTable'
import {
  componentTableHeight,
  directory,
  directoryTeams,
} from './demos/componentDirectory'
import {
  PageButtonsTable,
  CellEditorTable,
} from './demos/MaterialEditingAndPagination'
import { ProductStatusSummaryTable } from './demos/MaterialStatusCounts'
import { MaterialSearchTable } from './demos/MaterialSearchTable'
import {
  MaterialActionButton,
  MaterialMenuContent,
} from './demos/MaterialActionComponents'
import {
  AsyncRowActionTable,
  requestArchive,
} from './demos/AsyncRowActionTable'
import { forwardRef, useMemo, useState, useRef } from 'react'
import MuiIconButton from '@mui/material/IconButton'
import type { IconButtonProps } from '../../ui'
import { materialIcons } from './demos/appearanceIcons'
import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { DataGrid, useCreateTable, type OnDebugAction } from '../../index'

import { MaterialSkeleton } from './demos/MaterialInitialSkeleton'
import { MaterialGridIconButton } from './demos/MaterialGridIconButton'
import {
  rowSelection,
  rowActions,
  rowPinning,
  rowDragging,
  columnPinning,
  columnFiltering,
  quickSearch,
  dataExport,
  pagination,
  infiniteScroll,
  treeLines,
  cellEditing,
  columnVisibility,
  rowExpanding,
  columnSorting,
  headerActionMenu,
  columnSizing,
} from '../../plugins'
import {
  MaterialCheckbox,
  MaterialFavoriteCheckbox,
} from './demos/MaterialCheckbox'
import {
  ProductCheckbox,
  ProductHeaderCheckbox,
} from './_shims/ProductCheckbox'

const columns = [
  { id: 'name', accessorKey: 'name', header: 'Name', size: 220 },
  { id: 'city', accessorKey: 'city', header: 'City', size: 180 },
]
const getRowId = (row: { name: string }) => row.name
const data = [
  { name: 'Ada', city: 'London' },
  { name: 'Grace', city: 'New York' },
  { name: 'Emmy', city: 'Erlangen' },
  ...directory.slice(3),
]
function Example({ product }: { product: boolean }) {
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
      height={componentTableHeight}
      components={product ? { Checkbox: MaterialCheckbox } : undefined}
    />
  )
}

type Adapter = 'built-in' | 'neutral' | 'material'

interface Args {
  knownTotal?: boolean
  onDebugAction?: OnDebugAction
  checkbox: Adapter
  headerCheckbox: 'shared' | 'neutral'
  iconButton: Exclude<Adapter, 'neutral'>
  menuItemContent: Exclude<Adapter, 'neutral'>
  icons: Exclude<Adapter, 'neutral'>
  enableRowSelection: boolean
  enableRowExpanding: boolean
  enableColumnSorting: boolean
  enableHeaderActionMenu: boolean
  enableColumnVisibility: boolean
  narrowColumns: boolean
  paging?: 'pages' | 'feed'
  loading: boolean
}

interface Person {
  name: string
  city: string
  members?: Person[]
}
const people: Person[] = [
  {
    name: 'Engineering',
    city: 'London',
    members: [
      { name: 'Ada', city: 'London' },
      { name: 'Annie', city: 'Cleveland' },
    ],
  },
  {
    name: 'Research',
    city: 'New York',
    members: [
      { name: 'Grace', city: 'New York' },
      { name: 'Emmy', city: 'Erlangen' },
    ],
  },
  ...directoryTeams.slice(2),
]
const membersOfPerson = (person: Person) => person.members
const CHECKBOXES = {
  'built-in': undefined,
  neutral: ProductCheckbox,
  material: MaterialCheckbox,
}

/** Роли карты `components`, плагины и состояние таблицы — каждое контролом. */
function Playground(args: Args) {
  const narrow = args.narrowColumns
  const playgroundColumns = useMemo(
    () => [
      {
        id: 'name',
        accessorKey: 'name',
        header: 'Name',
        size: narrow ? 96 : 240,
        minSize: 72,
      },
      {
        id: 'city',
        accessorKey: 'city',
        header: 'City',
        size: narrow ? 96 : 200,
        minSize: 72,
      },
    ],
    [narrow],
  )
  const table = useCreateTable({
    columns: playgroundColumns,
    data: people,
    getRowId,
    getSubRows: membersOfPerson,
    enableToolbar: args.enableColumnVisibility,
    loading: args.loading ? 'initial' : false,
    plugins: [
      args.enableRowSelection &&
        rowSelection({
          components:
            args.headerCheckbox === 'neutral'
              ? { HeaderCheckbox: ProductHeaderCheckbox }
              : undefined,
        }),
      args.enableRowExpanding && rowExpanding(),
      args.enableColumnSorting && columnSorting(),
      args.enableColumnSorting && columnSizing(),
      args.enableHeaderActionMenu && headerActionMenu(),
      args.enableColumnVisibility && columnVisibility(),
    ].filter(plugin => plugin !== false),
  })
  const components = useMemo(
    () => ({
      Checkbox: CHECKBOXES[args.checkbox],
      IconButton:
        args.iconButton === 'material' ? MaterialActionButton : undefined,
      MenuItemContent:
        args.menuItemContent === 'material' ? MaterialMenuContent : undefined,
    }),
    [args.checkbox, args.iconButton, args.menuItemContent],
  )
  return (
    <DataGrid
      table={table}
      height={componentTableHeight}
      components={components}
      icons={args.icons === 'material' ? materialIcons : undefined}
    />
  )
}

const withCanvasPadding: Decorator = Story => (
  <div style={{ padding: 16 }}>
    <Story />
  </div>
)

const ADAPTERS = ['built-in', 'neutral', 'material'] as const
const meta = {
  title: 'Tessera/Customization/Components',
  parameters: { livePalette: true },
  decorators: [withCanvasPadding],
  render: args => <Playground {...args} />,
  args: {
    checkbox: 'material',
    headerCheckbox: 'shared',
    iconButton: 'material',
    menuItemContent: 'material',
    icons: 'material',
    enableRowSelection: true,
    enableRowExpanding: true,
    enableColumnSorting: true,
    enableHeaderActionMenu: true,
    enableColumnVisibility: true,
    narrowColumns: false,
    loading: false,
  },
  argTypes: {
    checkbox: {
      name: 'components.Checkbox',
      description: 'Checkbox for rows, the header and the columns menu',
      control: 'inline-radio',
      options: ADAPTERS,
    },
    headerCheckbox: {
      name: 'rowSelection components.HeaderCheckbox',
      description: 'Own view of the select-all checkbox over the shared role',
      control: 'inline-radio',
      options: ['shared', 'neutral'],
    },
    iconButton: {
      name: 'components.IconButton',
      description: 'Icon buttons: expanding, sorting, menu triggers',
      control: 'inline-radio',
      options: ['built-in', 'material'],
    },
    menuItemContent: {
      name: 'components.MenuItemContent',
      description: 'Label, icon and hint inside menu items',
      control: 'inline-radio',
      options: ['built-in', 'material'],
    },
    icons: {
      name: 'icons',
      description: 'Icon set of the table',
      control: 'inline-radio',
      options: ['built-in', 'material'],
    },
    enableRowSelection: { control: 'boolean' },
    enableRowExpanding: { control: 'boolean' },
    enableColumnSorting: { control: 'boolean' },
    enableHeaderActionMenu: { control: 'boolean' },
    enableColumnVisibility: { control: 'boolean' },
    narrowColumns: {
      description: 'Narrow columns move header actions into the menu',
      control: 'boolean',
    },
    loading: {
      description: 'Initial loading: skeletons of the replaced controls',
      control: 'boolean',
    },
  },
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const ComponentsPlayground: Story = { name: 'Playground' }

const quarters = Array.from({ length: 24 }, (_, index) => {
  const quarter = (index % 4) + 1
  const year = 2021 + Math.floor(index / 4)
  return { id: `q${quarter}_${year}`, header: `Q${quarter} ${year}` }
})
const reportColumns = [
  ...columns,
  ...quarters.map(({ id, header }) => ({
    id,
    accessorKey: header,
    header,
    size: 110,
  })),
]
const reportRows = data.map((row, i) => ({
  ...row,
  ...Object.fromEntries(
    quarters.map(({ header }, j) => [header, (i + 2) * (j + 12)]),
  ),
}))

function PortalExample() {
  const host = useRef<HTMLDivElement>(null)
  const table = useCreateTable({
    columns: reportColumns,
    data: reportRows,
    getRowId,
    plugins: [columnVisibility()],
  })
  return (
    <section>
      <DataGrid
        table={table}
        portalContainer={host}
        height={componentTableHeight}
      />
      <div ref={host} data-portal-host="" />
    </section>
  )
}

export const ComponentsPortalTheme: Story = {
  name: 'Portal theme',
  parameters: {
    scenario: '0243/S10',
    controls: { disable: true },
  },
  render: () => <PortalExample />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const trigger = await canvas.findByTestId('view-settings-button')
    if (!canvas.queryByTestId('view-settings-popover'))
      await userEvent.click(trigger)
    const popup = await canvas.findByTestId('view-settings-popover')
    if (!within(popup).queryByTestId('column-visibility-menu')) {
      const columnsButton = await waitFor(() => {
        const button = popup.querySelector<HTMLElement>(
          '[data-view-settings-section="columns"]',
        )
        expect(button).toBeTruthy()
        return button!
      })
      await userEvent.click(columnsButton)
    }
    const panel = await within(popup).findByTestId('column-visibility-menu')
    const grid = canvasElement.querySelector<HTMLElement>('[data-tsr-grid]')!
    expect(getComputedStyle(panel).fontFamily).toBe(
      getComputedStyle(grid).fontFamily,
    )
    const selected = globals.palette
    if (selected === 'plum' || selected === 'mint') {
      const plum = selected === 'plum'
      const padding = plum ? 12 : 8
      const dark =
        globals.theme === 'dark' ||
        (globals.theme === 'system' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches)
      const [background, foreground] = plum
        ? dark
          ? ['rgb(52, 36, 56)', 'rgb(243, 229, 245)']
          : ['rgb(243, 229, 245)', 'rgb(48, 19, 52)']
        : dark
          ? ['rgb(25, 53, 50)', 'rgb(214, 238, 235)']
          : ['rgb(214, 238, 235)', 'rgb(21, 59, 56)']
      await waitFor(() => {
        expect(getComputedStyle(popup).backgroundColor).toBe(background)
        expect(getComputedStyle(popup).color).toBe(foreground)
      })
      expect(getComputedStyle(popup).padding).toBe(`${padding}px`)
      await waitFor(() => {
        expect(popup.offsetWidth).toBeGreaterThanOrEqual(
          Math.min(plum ? 400 : 260, window.innerWidth - 16),
        )
        expect(popup.offsetWidth).toBeLessThanOrEqual(
          Math.min(plum ? 448 : 300, window.innerWidth - 16),
        )
      })
      const list = panel.querySelector<HTMLElement>('[data-popup-scroller]')!
      expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
    }
  },
}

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
    await userEvent.click(await canvas.findByTestId('view-settings-button'))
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
  ...directoryTeams.filter(
    team => !['Engineering', 'Design'].includes(team.name),
  ),
]
const teamColumns = [
  { id: 'name', accessorKey: 'name', header: 'Team / Member' },
]
const membersOf = (team: Team) => team.members
const MaterialExpandControl = forwardRef<HTMLButtonElement, IconButtonProps>(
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
/** Placeholder before rows arrive: the round 26px small MUI icon button. */
const MaterialExpandButton = Object.assign(MaterialExpandControl, {
  skeleton: { width: 26, height: 26, radius: '50%' },
})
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
      height={componentTableHeight}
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
    await waitFor(() => expect(canvas.getByText('Ada')).toBeVisible())
    await waitFor(() => expect(canvas.queryByText('Grace')).toBeNull())
    await userEvent.click(all)
    await waitFor(() => expect(canvas.getByText('Grace')).toBeVisible())
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse all' }))
    await waitFor(() => expect(canvas.queryByText('Ada')).toBeNull())
    await waitFor(() => expect(canvas.queryByText('Grace')).toBeNull())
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
    trigger().focus()
    await userEvent.keyboard('{Enter}')
    const failedItem = await portal.findByRole('menuitem', {
      name: /Archive record/,
    })
    const errorIcon = failedItem.querySelector('[data-action-failed] svg')!
    const centerY = (element: Element) => {
      const rect = element.getBoundingClientRect()
      return rect.top + rect.height / 2
    }
    await waitFor(() =>
      expect(Math.abs(centerY(errorIcon) - centerY(failedItem))).toBeLessThan(
        1,
      ),
    )
    await userEvent.keyboard('{Escape}')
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
      height={componentTableHeight}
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
    const ascending = data
      .map(row => row.name)
      .sort((a, b) => a.localeCompare(b))
    const descending = [...ascending].reverse()
    await waitFor(() =>
      expect(rowNames()).toEqual(descending.slice(0, rowNames().length)),
    )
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
    await expect(rowNames()).toEqual(descending.slice(0, rowNames().length))
    await userEvent.click(
      header.getByRole('button', { name: /Column options/i }),
    )
    const portal = within(canvasElement.ownerDocument.body)
    await userEvent.click(
      await portal.findByRole('menuitem', { name: /Sort ascending/i }),
    )
    await waitFor(() =>
      expect(rowNames()).toEqual(ascending.slice(0, rowNames().length)),
    )
  },
}

const favoriteHeader = { HeaderCheckbox: MaterialFavoriteCheckbox }
function SelectionTable() {
  const table = useCreateTable({
    columns,
    data,
    getRowId,
    plugins: [rowSelection({ components: favoriteHeader })],
  })
  return (
    <DataGrid
      table={table}
      height={componentTableHeight}
      components={{ Checkbox: MaterialCheckbox }}
    />
  )
}
/** One feature gets its own control over the shared role: the select-all checkbox is replaced, rows keep the shared Checkbox. */
export const ComponentsHeaderCheckbox: Story = {
  name: 'Select-all checkbox',
  parameters: { controls: { disable: true }, scenario: '0243/S11' },
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const header = await canvas.findByRole('checkbox', { name: /select all/i })
    const rows = await canvas.findAllByRole('checkbox', { name: 'Select row' })
    await userEvent.click(rows[0]!)
    await expect(header).toBePartiallyChecked()
    header.focus()
    await userEvent.keyboard('[Space]')
    for (const row of rows) await expect(row).toBeChecked()
    await expect(header).toBeChecked()
    await userEvent.click(header)
    for (const row of rows) await expect(row).not.toBeChecked()
  },
  render: () => <SelectionTable />,
}

const touchComponents = {
  Checkbox: MaterialCheckbox,
  IconButton: MaterialActionButton,
  MenuItemContent: MaterialMenuContent,
}

function TouchControlsTable({
  onDebugAction,
}: {
  onDebugAction?: OnDebugAction
}) {
  const table = useCreateTable({
    columns: [{ id: 'name', accessorKey: 'name', header: 'Name' }],
    data: people,
    getRowId,
    getSubRows: membersOfPerson,
    onDebugAction,
    plugins: [
      rowSelection(),
      rowExpanding(),
      columnSorting(),
      headerActionMenu(),
    ],
  })
  return (
    <DataGrid
      table={table}
      height={componentTableHeight}
      components={touchComponents}
      icons={materialIcons}
    />
  )
}
/** Tap to select or expand a row. Hold the column menu button for its tooltip, then release to open the menu. */
export const ComponentsTouchControls: Story = {
  name: 'Touch controls',
  parameters: { controls: { disable: true }, scenario: '0243/S8' },
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const box = (
      await within(canvasElement).findAllByRole('checkbox', {
        name: 'Select row',
      })
    )[0]!.getBoundingClientRect()
    await expect(box.width).toBeGreaterThanOrEqual(24)
    await expect(box.height).toBeGreaterThanOrEqual(24)
  },
  render: ({ onDebugAction }) => (
    <TouchControlsTable onDebugAction={onDebugAction} />
  ),
}

const skeletonComponents = {
  ...touchComponents,
  Skeleton: MaterialSkeleton,
}
const loadingPlugins = [
  rowSelection({ selectedCount: true }),
  rowExpanding(),
  treeLines(),
  rowDragging(),
  rowActions(),
  rowPinning(),
  columnPinning(),
  columnFiltering(),
  columnVisibility(),
  quickSearch(),
  dataExport(),
]
const noPeople: Person[] = []
const loadingColumns = columns.map(column =>
  column.id === 'name'
    ? { ...column, footer: () => people.length + ' teams' }
    : column,
)
const pages = [...loadingPlugins, pagination({ initialPageSize: 25 })]
const feed = [
  ...loadingPlugins,
  infiniteScroll({ loadedCount: true, hasMore: false }),
]
function LoadingPlaceholdersTable({
  loading,
  paging,
}: Pick<Args, 'loading' | 'paging'>) {
  const table = useCreateTable({
    columns: loadingColumns,
    data: loading ? noPeople : people,
    getRowId,
    getSubRows: membersOfPerson,
    loading: loading ? 'initial' : false,
    skeletonOptions: { columnControls: true },
    plugins: paging === 'feed' ? feed : pages,
    enableFooter: true,
    enableToolbar: true,
    enableStatusBar: true,
  })
  return (
    <DataGrid
      table={table}
      height={componentTableHeight}
      components={skeletonComponents}
      icons={materialIcons}
    />
  )
}

export const ComponentsControlSkeletons: Story = {
  name: 'Loading placeholders',
  args: { loading: true, paging: 'pages' },
  argTypes: { paging: { control: 'inline-radio', options: ['pages', 'feed'] } },
  parameters: {
    controls: { include: ['loading', 'paging'] },
    scenario: '0243/S9',
  },
  render: ({ loading, paging }) => (
    <LoadingPlaceholdersTable loading={loading} paging={paging} />
  ),
  play: async ({ canvasElement, globals, args }) => {
    if (!globals.catalog || !args.loading) return
    const canvas = within(canvasElement)
    for (const id of [
      'quick-search-skeleton',
      'view-settings-skeleton',
      'export-skeleton',
      'selected-rows-count',
      args.paging === 'feed' ? 'loaded-rows-count' : 'pagination',
    ]) {
      const area = await canvas.findByTestId(id)
      await expect(
        area.matches('.MuiSkeleton-root') ||
          !!area.querySelector('.MuiSkeleton-root'),
      ).toBe(true)
    }
    for (const area of [
      '.data-grid__body-row--skeleton',
      '.data-grid__footer-cell--skeleton',
    ]) {
      await waitFor(() =>
        expect(
          canvasElement.querySelector(area + ' .MuiSkeleton-root'),
        ).not.toBeNull(),
      )
    }
  },
}
export const WidgetsProductStatusCounts: Story = {
  name: 'Table status',
  args: { knownTotal: true },
  argTypes: { knownTotal: { name: 'Known row count', control: 'boolean' } },
  parameters: {
    controls: { include: ['knownTotal'] },
  },
  render: ({ knownTotal }) => (
    <ProductStatusSummaryTable knownTotal={knownTotal} />
  ),
  play: async ({ canvasElement, globals, args }) => {
    if (!globals.catalog) return
    const ru = globals.locale === 'ru'
    const title = ru ? 'Состояние таблицы' : 'Table status'
    const selected = ru ? 'Выбрано записей' : 'Selected rows'
    const rows = ru ? 'Загружено записей' : 'Loaded records'
    const value = (n: number) =>
      args.knownTotal === false || n === 48
        ? String(n)
        : n + (ru ? ' из 48' : ' of 48')
    const preview = (n: number, count: number) =>
      selected + ': ' + n + ' · ' + rows + ': ' + value(count)
    const canvas = within(canvasElement)
    const bar = canvas.getByTestId('data-grid-status-bar')
    const summary = await within(bar).findByRole('button', {
      name: title + ': ' + preview(1, 24),
    })
    await expect(summary).toHaveClass('MuiButton-root')
    await expect(bar.querySelector('[data-status-count]')).toBeNull()
    const frame = canvasElement.querySelector<HTMLElement>(
      '[data-summary-frame]',
    )!
    const width = frame.style.width
    try {
      for (const [size, layout, visible] of [
        [185, 'compact', selected + ': 1'],
        [85, 'stacked', ''],
        [600, 'full', preview(1, 24)],
      ] as const) {
        frame.style.width = size + 'px'
        await waitFor(() => {
          expect(bar).toHaveAttribute('data-status-bar-layout', layout)
          expect(summary.innerText.trim()).toBe(visible)
          expect(summary).toHaveAccessibleName(title + ': ' + preview(1, 24))
        })
      }
    } finally {
      frame.style.width = width
    }
    const row = await canvas.findByRole('row', { name: /Dataset 2$/ })
    await userEvent.click(within(row).getByRole('checkbox'))
    const scroller = canvasElement.querySelector<HTMLElement>(
      '.data-grid__container',
    )!
    scroller.scrollTop = scroller.scrollHeight
    await waitFor(() =>
      expect(summary).toHaveAccessibleName(title + ': ' + preview(2, 48)),
    )
    await userEvent.click(summary)
    const dialog = await within(canvasElement.ownerDocument.body).findByRole(
      'dialog',
      { name: title },
    )
    for (const label of [selected, '2', rows, value(48)])
      await waitFor(() => expect(within(dialog).getByText(label)).toBeVisible())
    await expect(dialog.querySelector('[data-popup-item-mark]')).toBeNull()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(summary).toHaveFocus())
  },
}

export const ComponentsPageButtons: Story = {
  name: 'Pagination buttons',
  parameters: { scenario: '0243/S14', controls: { disable: true } },
  render: () => <PageButtonsTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const second = (await canvas.findAllByRole('button')).find(
      el => el.dataset.pageNumber === '2',
    )!
    await userEvent.click(second)
    await canvas.findByText(directory[12]!.name)
    await expect(second).toHaveAttribute('aria-current', 'page')
  },
}

export const ComponentsCellEditor: Story = {
  name: 'Editable cell text field',
  parameters: { scenario: '0243/S15', controls: { disable: true } },
  render: () => <CellEditorTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const edit = async (name: string) => {
      const cell = await canvas.findByRole('cell', { name: new RegExp(name) })
      await userEvent.hover(cell)
      await userEvent.click(
        within(cell).getByRole('button', { name: /edit cell/i }),
      )
      return canvas.findByRole('textbox')
    }
    const field = await edit('Ada Lovelace')
    await userEvent.clear(field)
    await userEvent.type(field, 'Ada King{Enter}')
    const again = await edit('Ada King')
    await userEvent.type(again, ' draft{Escape}')
    await canvas.findByText('Ada King')
    await expect(canvas.queryByRole('textbox')).toBeNull()
    const last = await edit('Ada King')
    await userEvent.clear(last)
    await userEvent.type(last, 'Ada Byron')
    await userEvent.click(canvas.getByText('Grace Hopper'))
    await canvas.findByText('Ada Byron')
    await expect(canvas.queryByRole('textbox')).toBeNull()
  },
}

export const ComponentsSearchField: Story = {
  name: 'Search field',
  parameters: { scenario: '0243/S16', controls: { disable: true } },
  render: () => <MaterialSearchTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const field = await canvas.findByRole('searchbox', {
      name: 'Search people',
    })
    await expect(getComputedStyle(field).fontSize).toBe('14px')
    await userEvent.type(field, 'Grace')
    await waitFor(() => expect(canvas.queryByText('Ada Lovelace')).toBeNull())
    await expect(
      canvasElement.querySelector('[data-row-id="Grace Hopper"]'),
    ).toHaveTextContent('Grace Hopper')
    await userEvent.clear(field)
    await canvas.findByText('Ada Lovelace')
    await expect(field).toHaveFocus()
  },
}

export const ComponentsToolbarButtons: Story = {
  name: 'Toolbar buttons',
  parameters: { scenario: '0035/S3', controls: { disable: true } },
  render: () => <ToolbarButtonsTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const toolbar = await canvas.findByTestId('data-grid-toolbar')
    const groups = [
      ['search', ['quick-search']],
      ['view', ['view-settings-button']],
      ['data', ['export-button']],
      ['history', ['undo-button', 'redo-button', 'edit-history-button']],
      ['drafts', ['unsaved-changes-button']],
      ['failures', ['failure-log-button']],
    ] as const
    for (const [group, ids] of groups) {
      for (const id of ids) {
        await waitFor(() => {
          const container = canvas
            .getByTestId('data-grid-toolbar')
            .querySelector<HTMLElement>(`[data-group="${group}"]`)!
          const button = within(container).getByTestId(id)
          expect(button).toBeVisible()
          if (group !== 'search') {
            expect(button).toHaveClass('MuiIconButton-root')
            expect(button.querySelector('.MuiSvgIcon-root')).not.toBeNull()
          }
        })
      }
    }
    await expect(
      Array.from(toolbar.querySelectorAll('[data-group]'), el =>
        el.getAttribute('data-group'),
      ),
    ).toEqual(groups.map(([group]) => group))
    await expect(within(toolbar).getAllByRole('separator')).toHaveLength(4)
    const hint = await canvas.findByTestId('quick-search-hint')
    await expect(hint).not.toHaveClass('MuiIconButton-root')
    await expect(hint.querySelector('.lucide')).not.toBeNull()
    const undo = canvas.getByTestId('undo-button')
    const redo = canvas.getByTestId('redo-button')
    await userEvent.click(canvas.getByTestId('view-settings-button'))
    const settings = await within(document.body).findByTestId(
      'view-settings-popover',
    )
    const filters = await within(settings).findByRole('button', {
      name: /filters/i,
    })
    await waitFor(() => expect(filters).toBeVisible())
    await userEvent.keyboard('{Escape}')
    await expect(undo).toHaveAttribute('aria-disabled', 'true')
    await expect(redo).toHaveAttribute('aria-disabled', 'true')
    const row = within(await canvas.findByRole('row', { name: /Ada Lovelace/ }))
    const cell = await row.findByText('Engineering')
    await userEvent.hover(cell)
    const edit = row.getByRole('button', { name: /edit cell/i })
    await expect(edit).not.toHaveClass('MuiIconButton-root')
    await expect(edit.querySelector('.lucide')).not.toBeNull()
    await userEvent.click(edit)
    const input = await row.findByRole('textbox')
    await userEvent.clear(input)
    await userEvent.type(input, 'Product{Enter}')
    await row.findByText('Product')
    await userEvent.click(undo)
    await row.findByText('Engineering')
    await userEvent.click(redo)
    await row.findByText('Product')
    onToolbarExported.mockClear()
    await userEvent.click(canvas.getByTestId('export-button'))
    const body = within(canvasElement.ownerDocument.body)
    await body.findByTestId('export-panel')
    await userEvent.keyboard('{Escape}')
    await waitFor(() =>
      expect(canvas.getByTestId('export-button')).toHaveFocus(),
    )
    await userEvent.click(canvas.getByTestId('export-button'))
    await userEvent.click(
      within(await body.findByTestId('export-panel')).getByTestId('export-run'),
    )
    await waitFor(() => expect(onToolbarExported).toHaveBeenCalledTimes(1))
    await expect(onToolbarExported.mock.calls[0]![0].rowCount).toBe(
      directory.length,
    )
  },
}

const gridButtons = { IconButton: MaterialGridIconButton }
function CellAndRowButtonsTable() {
  const [rows, setRows] = useState(directory)
  const table = useCreateTable({
    columns,
    data: rows,
    getRowId: row => row.id,
    enableToolbar: false,
    enableStatusBar: false,
    plugins: [
      columnSorting(),
      rowActions(),
      rowPinning(),
      cellEditing({
        onCellEdit: ({ rowId, columnId, value }) =>
          setRows(previous =>
            previous.map(row =>
              row.id === rowId ? { ...row, [columnId]: value } : row,
            ),
          ),
      }),
    ],
  })
  return (
    <DataGrid
      table={table}
      height={componentTableHeight}
      components={gridButtons}
      icons={materialIcons}
    />
  )
}
export const ComponentsCellAndRowButtons: Story = {
  name: 'Header, cell and row buttons',
  parameters: { controls: { disable: true }, scenario: '0243/S17' },
  render: () => <CellAndRowButtonsTable />,
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const person = () => canvas.getByRole('row', { name: /Ada Lovelace/ })
    const city = within(person()).getByText('London')
    await userEvent.hover(city)
    const edit = within(
      city.closest<HTMLElement>('[data-column-id]')!,
    ).getByRole('button', { name: /edit cell/i })
    await expect(edit).toHaveClass('MuiIconButton-root')
    await userEvent.click(edit)
    const input = await within(person()).findByRole('textbox')
    await userEvent.clear(input)
    await userEvent.type(input, 'Oxford{Enter}')
    await within(person()).findByText('Oxford')
    await userEvent.hover(person())
    const pin = within(person()).getByRole('button', { name: /row pinning/i })
    await expect(pin).toHaveClass('MuiIconButton-root')
    await userEvent.click(pin)
    const body = within(canvasElement.ownerDocument.body)
    await userEvent.click(
      await body.findByRole('menuitem', { name: /pin to top/i }),
    )
    await waitFor(() =>
      expect(person()).toHaveAttribute(
        'aria-description',
        expect.stringMatching(/pinned to top/i),
      ),
    )
    const header = await canvas.findByRole('columnheader', { name: /Name/ })
    await userEvent.hover(header)
    const sort = await within(header).findByRole('button', {
      name: 'Sort descending',
    })
    await expect(sort).toHaveClass('MuiIconButton-root')
    await userEvent.click(sort)
    await waitFor(() =>
      expect(header).toHaveAttribute('aria-sort', 'descending'),
    )
  },
}

export const ComponentsMuiIcons: Story = {
  name: 'MUI icons',
  parameters: {
    ...vrStates('panel.toolbar'),
    controls: { disable: true },
    scenario: '0017/S1',
  },
  render: () => (
    <StoryComponent
      {...normalizeArgs({
        ...dataGridMeta.args,
        ...appearanceFeatures,
        dataCount: 100,
        dataNesting: 'nested',
        height: componentTableHeight,
        icons: materialIcons,
        actionsDemo: 'none',
        enableRowPinning: true,
        enableTreeLines: true,
        enableColumnTotals: true,
        enableColumnAggregation: true,
        enableUnsavedChanges: true,
        enableFailureLog: true,
        enableBackToTop: true,
        enableFooter: true,
        enableKeyboardNavigation: true,
        enableCellErrors: true,
        enableValueChangeFlash: true,
        enableTextWrap: true,
      })}
    />
  ),
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    for (const id of ['view-settings-button', 'export-button', 'undo-button']) {
      const button = await canvas.findByTestId(id)
      await expect(button.querySelector('.MuiSvgIcon-root')).not.toBeNull()
    }
    await userEvent.click(canvas.getByTestId('view-settings-button'))
    const settings = await within(
      canvasElement.ownerDocument.body,
    ).findByTestId('view-settings-popover')
    await expect(settings.querySelector('.MuiSvgIcon-root')).not.toBeNull()
    await userEvent.keyboard('{Escape}')
  },
}

export const WidgetsProductQuestion: Story = {
  name: 'Confirmation dialog',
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
  name: 'Tooltip',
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

const refreshResponse = createHeldServer()
export const WidgetsProductRefreshProgress: Story = {
  name: 'Refresh progress',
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

const cellSaveResponse = createHeldServer()
export const WidgetsProductCellIssue: Story = {
  name: 'Cell issue',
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
  name: 'Status icon',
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
  name: 'Badge',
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
  name: 'Alert',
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

export const WidgetsProductLoadMoreError: Story = {
  name: 'Load more error',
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
