import {
  MaterialActionButton,
  MaterialMenuContent,
} from './demos/MaterialActionComponents'
import {
  AsyncRowActionTable,
  requestArchive,
} from './demos/AsyncRowActionTable'
import { forwardRef, useMemo, useRef, useState } from 'react'
import MuiIconButton from '@mui/material/IconButton'
import type { IconButtonProps } from '../../ui'
import { materialIcons } from './demos/appearanceIcons'
import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  DataGrid,
  definePlugin,
  useCreateTable,
  type OnDebugAction,
} from '../../index'
import { Checkbox as BuiltinCheckbox, useUiComponent } from '../../ui'
import { ProductIconButton } from './_shims/ProductIconButton'
import {
  rowSelection,
  columnVisibility,
  rowExpanding,
  columnSorting,
  headerActionMenu,
  columnSizing,
} from '../../plugins'
import { MaterialCheckbox } from './demos/MaterialCheckbox'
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
      height={280}
      components={product ? { Checkbox: MaterialCheckbox } : undefined}
    />
  )
}

type Adapter = 'built-in' | 'neutral' | 'material'
interface Args {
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
      height={320}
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

function PortalExample({ accent }: { accent: 'plum' | 'teal' }) {
  const host = useRef<HTMLDivElement>(null)
  const table = useCreateTable({
    columns,
    data,
    getRowId,
    plugins: [columnVisibility()],
  })
  return (
    <section data-palette={accent}>
      <DataGrid table={table} portalContainer={host} height={190} />
      <div ref={host} data-portal-host="" />
    </section>
  )
}

export const ComponentsPortalTheme: Story = {
  name: 'Portal theme',
  parameters: {
    scenario: '0243/S10',
    requirements: ['DCMP27'],
    controls: { disable: true },
  },
  render: () => (
    <>
      <style>{`
        section[data-palette="plum"] .data-grid-theme {
          --tsr-comp-popup-bg: #f3e5f5;
          --tsr-comp-popup-color: #301334;
          --tsr-comp-font-family: Georgia, serif;
        }
        section[data-palette="teal"] .data-grid-theme {
          --tsr-comp-popup-bg: #d6eeeb;
          --tsr-comp-popup-color: #153b38;
          --tsr-comp-font-family: monospace;
        }
      `}</style>
      <PortalExample accent="plum" />
      <PortalExample accent="teal" />
    </>
  ),
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    for (const scope of canvasElement.querySelectorAll<HTMLElement>(
      'section[data-palette]',
    )) {
      await userEvent.click(
        await within(scope).findByTestId('view-settings-button'),
      )
      const host = scope.querySelector<HTMLElement>('[data-portal-host]')!
      const popup = await within(host).findByTestId('view-settings-popover')
      const original = scope.dataset.palette!
      const shade =
        original === 'plum' ? 'rgb(243, 229, 245)' : 'rgb(214, 238, 235)'
      await waitFor(() =>
        expect(getComputedStyle(popup).backgroundColor).toBe(shade),
      )
      const alternate = original === 'plum' ? 'teal' : 'plum'
      const other = canvasElement.querySelector<HTMLElement>(
        `section[data-palette="${alternate}"] [data-tsr-grid]`,
      )!
      const otherFont = getComputedStyle(other).fontFamily
      const otherShade = getComputedStyle(other).getPropertyValue(
        '--tsr-comp-popup-bg',
      )
      expect(getComputedStyle(popup).fontFamily).not.toBe(otherFont)
      try {
        scope.dataset.palette = alternate
        await waitFor(() =>
          expect(getComputedStyle(popup).fontFamily).toBe(otherFont),
        )
        expect(getComputedStyle(other).fontFamily).toBe(otherFont)
        expect(
          getComputedStyle(other).getPropertyValue('--tsr-comp-popup-bg'),
        ).toBe(otherShade)
        await waitFor(() =>
          expect(getComputedStyle(popup).backgroundColor).not.toBe(shade),
        )
        await userEvent.click(
          within(popup).getByRole('button', { name: /columns/i }),
        )
        const columnsPanel = await within(host).findByTestId(
          'column-visibility-menu',
        )
        expect(getComputedStyle(columnsPanel).fontFamily).toBe(otherFont)
      } finally {
        scope.dataset.palette = original
      }
      await userEvent.keyboard('{Escape}{Escape}')
      await waitFor(() =>
        expect(
          host.querySelector('[data-testid="view-settings-popover"]'),
        ).toBeNull(),
      )
    }
  },
}

export const ComponentsSelection: Story = {
  name: 'Selection',
  globals: { palette: 'mui' },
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
      height={280}
      components={{ IconButton: MaterialExpandButton }}
      icons={materialIcons}
    />
  )
}
export const ComponentsExpansion: Story = {
  name: 'Expansion',
  globals: { palette: 'mui' },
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
  globals: { palette: 'mui' },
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
  globals: { palette: 'mui' },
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

const NEUTRAL = { Checkbox: ProductCheckbox, IconButton: ProductIconButton }
const NEUTRAL_HEADER = { HeaderCheckbox: ProductHeaderCheckbox }
function SelectionTable({ header }: { header: boolean }) {
  const table = useCreateTable({
    columns,
    data,
    getRowId,
    plugins: [
      rowSelection({ components: header ? NEUTRAL_HEADER : undefined }),
    ],
  })
  return <DataGrid table={table} height={240} components={NEUTRAL} />
}
/** One feature gets its own control over the shared role: the select-all checkbox is replaced, rows keep the shared Checkbox. */
export const ComponentsHeaderCheckbox: Story = {
  name: 'Select-all checkbox',
  parameters: { controls: { disable: true }, scenario: '0243/S11' },
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    await expect(
      await canvas.findByRole('checkbox', { name: /select all/i }),
    ).toHaveAttribute('data-adapter', 'header')
  },
  render: () => <SelectionTable header />,
}

const MATERIAL = {
  Checkbox: MaterialCheckbox,
  IconButton: MaterialActionButton,
  MenuItemContent: MaterialMenuContent,
}
function InstanceTable({
  components,
  title,
}: {
  components: typeof NEUTRAL | typeof MATERIAL
  title: string
}) {
  const table = useCreateTable({
    columns,
    data,
    getRowId,
    plugins: [rowSelection(), columnSorting(), headerActionMenu()],
  })
  return (
    <section aria-label={title} style={{ flex: '1 1 320px' }}>
      <DataGrid table={table} height={220} components={components} />
    </section>
  )
}
/** Two tables on one page, each with its own component map, also inside its menus. */
export const ComponentsTwoInstances: Story = {
  name: 'Two tables',
  parameters: { controls: { disable: true }, scenario: '0243/S12' },
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const neutral = within(
      canvas.getByRole('region', { name: 'Neutral adapters' }),
    )
    await expect(
      (await neutral.findAllByRole('checkbox', { name: 'Select row' }))[0],
    ).toHaveAttribute('data-adapter', 'product')
  },
  render: () => (
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <InstanceTable components={NEUTRAL} title="Neutral adapters" />
      <InstanceTable components={MATERIAL} title="Material UI adapters" />
    </div>
  ),
}

/** A plugin author's control: resolves the table's Checkbox role through the public `/ui` entry. */
const authorOption = definePlugin()({
  id: 'authorOption',
  slots: [
    {
      id: 'authorOption',
      slot: 'statusBarSlot',
      component: function AuthorOption() {
        const Checkbox = useUiComponent('Checkbox', BuiltinCheckbox)
        const [checked, setChecked] = useState(false)
        return (
          // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
          <Checkbox
            checked={checked}
            label="Show archived"
            onCheckedChange={next => setChecked(next)}
          />
        )
      },
    },
  ],
})
function AuthorTable({ adapted }: { adapted: boolean }) {
  const table = useCreateTable({
    columns,
    data,
    getRowId,
    enableStatusBar: true,
    plugins: [authorOption()],
  })
  return (
    <DataGrid
      table={table}
      height={200}
      components={adapted ? NEUTRAL : undefined}
    />
  )
}
/** The same author plugin in two tables: the built-in checkbox in one, the app's adapter in the other. */
export const ComponentsPluginAuthor: Story = {
  name: 'Plugin author',
  parameters: { controls: { disable: true }, scenario: '0243/S13' },
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const options = await within(canvasElement).findAllByRole('checkbox', {
      name: 'Show archived',
    })
    await expect(options[0]).not.toHaveAttribute('data-adapter')
    await expect(options[1]).toHaveAttribute('data-adapter', 'product')
  },
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <AuthorTable adapted={false} />
      <AuthorTable adapted />
    </div>
  ),
}

function TreeTable({
  loading = false,
  touch = false,
  onDebugAction,
}: {
  loading?: boolean
  touch?: boolean
  onDebugAction?: OnDebugAction
}) {
  const table = useCreateTable({
    columns: [{ id: 'name', accessorKey: 'name', header: 'Name' }],
    data: people,
    getRowId,
    getSubRows: membersOfPerson,
    onDebugAction,
    loading: loading ? 'initial' : false,
    plugins: [
      rowSelection(),
      rowExpanding(),
      ...(touch ? [columnSorting(), headerActionMenu()] : []),
    ],
  })
  return (
    <DataGrid
      table={table}
      height={260}
      components={touch ? MATERIAL : NEUTRAL}
      icons={touch ? materialIcons : undefined}
    />
  )
}
/** Tap to select or expand a row. Hold the column menu button for its tooltip, then release to open the menu. */
export const ComponentsTouchControls: Story = {
  name: 'Touch controls',
  globals: { palette: 'mui' },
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
    <TreeTable touch onDebugAction={onDebugAction} />
  ),
}

/** Before rows arrive, the selection and expand placeholders take the size and radius of the adapters (`skeleton`). */
export const ComponentsControlSkeletons: Story = {
  name: 'Loading placeholders',
  parameters: { controls: { disable: true }, scenario: '0243/S9' },
  play: async ({ canvasElement, globals }) => {
    if (!globals.catalog) return
    const loading = within(canvasElement).getByRole('region', {
      name: 'Loading',
    })
    await waitFor(() =>
      expect(loading.querySelector('[data-skeleton]')).not.toBeNull(),
    )
  },
  render: () => (
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <section aria-label="Loading" style={{ flex: '1 1 280px' }}>
        <TreeTable loading />
      </section>
      <section aria-label="Loaded" style={{ flex: '1 1 280px' }}>
        <TreeTable />
      </section>
    </div>
  ),
}
