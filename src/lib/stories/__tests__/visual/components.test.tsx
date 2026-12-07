import { useState } from 'react'
import { expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  useCreateTable,
  DataGrid,
  definePlugin as publicDefinePlugin,
} from '../../../../index'
import {
  IconButton as PublicIconButton,
  Checkbox as PublicCheckbox,
  useUiComponent,
} from '../../../../ui'
import {
  quickSearch,
  columnSorting,
  headerActionMenu,
  rowExpanding,
  rowSelection,
} from '../../../../plugins'
import { COLUMN_SELECTION_ID } from '../../../plugins/rowSelection/rowSelectionColumn'
import { COLUMN_EXPANDING_ID } from '../../../plugins/rowExpanding/rowExpandingColumn'
import { ProductIconButton } from '../../_shims/ProductIconButton'
import { productMenuContent } from '../../_shims/ProductMenuContent'
import { definePlugin } from '../../../core/definePlugin'
import type { HeaderAction, MenuAction } from '../../../core/headerActions'
import {
  ProductCheckbox,
  ProductHeaderCheckbox,
} from '../../_shims/ProductCheckbox'
import { RowSelectionComponent } from '../../../plugins/rowSelection/RowSelectionComponent'
import { measureWork, renders } from '../work.helpers'
import { tableLabels } from '../labels'
import { columnSortingLabels } from '../../../plugins/columnSorting/labels'
import { rowSelectionLabels } from '../../../plugins/rowSelection/labels'

const selection = rowSelectionLabels(tableLabels)
const sorting = columnSortingLabels(tableLabels)

const columns = [{ id: 'name', accessorKey: 'name', header: 'Name' }]
const data = [{ name: 'Ada' }, { name: 'Grace' }]
const getRowId = (row: (typeof data)[number]) => row.name
function Fixture({
  header = false,
  alternate = false,
  builtin = false,
}: {
  header?: boolean
  alternate?: boolean
  builtin?: boolean
}) {
  const [epoch, setEpoch] = useState(0)
  const table = useCreateTable({
    columns,
    data,
    getRowId,
    plugins: [
      rowSelection({
        components: header
          ? { HeaderCheckbox: ProductHeaderCheckbox }
          : undefined,
      }),
    ],
  })
  return (
    <>
      <button onClick={() => setEpoch(epoch + 1)}>Refresh {epoch}</button>
      <DataGrid
        table={table}
        height={220}
        components={{
          Checkbox: builtin ? undefined : ProductCheckbox,
          Button: alternate ? AlternateButton : undefined,
        }}
      />
    </>
  )
}
function AlternateButton() {
  return <button>Alternate</button>
}
test('DCMP1: отсутствующая роль использует штатный Checkbox', async () => {
  const screen = await render(<Fixture builtin />)
  try {
    await expect
      .poll(() => document.querySelector('.row-select-checkbox'))
      .not.toBeNull()
    expect(document.querySelector('[data-adapter]')).toBeNull()
  } finally {
    await screen.unmount()
  }
})
test('DCMP3: замена HeaderCheckbox действует только в шапке и сохраняет частичный выбор', async () => {
  const screen = await render(<Fixture header />)
  try {
    const header = screen.getByRole('checkbox', { name: selection.selectAll })
    const rows = screen.getByRole('checkbox', { name: selection.selectRow })
    await expect.element(header).toHaveAttribute('data-adapter', 'header')
    await expect
      .element(rows.first())
      .toHaveAttribute('data-adapter', 'product')
    await rows.first().click()
    await expect.element(header).toBePartiallyChecked()
    await header.click()
    await expect.element(rows.first()).toBeChecked()
    await expect.element(rows.last()).toBeChecked()
  } finally {
    await screen.unmount()
  }
})
test('DCMP5: равнозначная карта не будит DataGrid и чекбоксы', async () => {
  const screen = await render(<Fixture />)
  try {
    await expect
      .poll(() => document.querySelector('[data-adapter]'))
      .not.toBeNull()
    const grid = document.querySelector('[data-tsr-grid]')!
    const work = await measureWork(grid, () =>
      screen.getByRole('button', { name: 'Refresh 0' }).click(),
    )
    expect(work.commits).toBeGreaterThan(0)
    expect(
      renders(work, DataGrid, RowSelectionComponent, ProductCheckbox),
    ).toBe(0)
  } finally {
    await screen.unmount()
  }
})
test('DCMP6: смена роли Button не перерисовывает потребителей Checkbox', async () => {
  const screen = await render(<Fixture />)
  try {
    await expect
      .poll(() => document.querySelector('[data-adapter]'))
      .not.toBeNull()
    const work = await measureWork(
      document.querySelector('[data-tsr-grid]')!,
      () => screen.rerender(<Fixture alternate />),
    )
    expect(renders(work, RowSelectionComponent, ProductCheckbox)).toBe(0)
  } finally {
    await screen.unmount()
  }
})

/** Считает вызовы `setup` записи плагина: локальная роль не входит в его аргументы. */
function countingSetup<T extends { setup?: (table: unknown) => unknown }>(
  entry: T,
  count: { setups: number },
): T {
  const setup = entry.setup
  if (setup)
    entry.setup = (table: unknown) => {
      count.setups += 1
      return setup(table)
    }
  return entry
}
test('DCMP4: замена локального HeaderCheckbox обновляет смонтированную шапку без повторного setup и новой таблицы', async () => {
  const count = { setups: 0 }
  const tables = new Set<unknown>()
  function Swap({ alternate }: { alternate: boolean }) {
    const table = useCreateTable({
      columns,
      data,
      getRowId,
      plugins: [
        countingSetup(
          rowSelection({
            components: {
              HeaderCheckbox: alternate
                ? ProductCheckbox
                : ProductHeaderCheckbox,
            },
          }),
          count,
        ),
      ],
    })
    tables.add(table)
    return <DataGrid table={table} height={220} />
  }
  const screen = await render(<Swap alternate={false} />)
  try {
    const header = screen.getByRole('checkbox', { name: selection.selectAll })
    await expect.element(header).toHaveAttribute('data-adapter', 'header')
    await screen
      .getByRole('checkbox', { name: selection.selectRow })
      .first()
      .click()
    await expect.element(header).toBePartiallyChecked()
    const setups = count.setups
    const before = tables.size
    await screen.rerender(<Swap alternate />)
    await expect.element(header).toHaveAttribute('data-adapter', 'product')
    await expect.element(header).toBePartiallyChecked()
    expect(count.setups).toBe(setups)
    expect(tables.size).toBe(before)
  } finally {
    await screen.unmount()
  }
})

const sortColumns = [
  { id: 'name', accessorKey: 'name', header: 'Name', size: 240 },
  { id: 'code', accessorKey: 'name', header: 'Code', size: 56, minSize: 56 },
]
const ACTION_COMPONENTS = { IconButton: ProductIconButton }
function ActionsFixture() {
  const table = useCreateTable({
    columns: sortColumns,
    data,
    getRowId,
    plugins: [columnSorting(), headerActionMenu()],
  })
  return <DataGrid table={table} height={220} components={ACTION_COMPONENTS} />
}
test('DCMP7: ref, tabIndex, data- и aria-атрибуты Tessera доходят до узла адаптера, на нём фокус и возврат фокуса', async () => {
  const screen = await render(<ActionsFixture />)
  try {
    // Широкая колонка: кнопка действия в ряду несёт `data-action-id` и имя от Tessera.
    const name = screen.getByRole('columnheader', { name: /Name/ })
    await name.hover()
    const sort = name.element().querySelector<HTMLElement>('[data-action-id]')
    expect(sort?.dataset.adapter).toBe('product-button')
    expect(sort?.getAttribute('aria-label')).toBeTruthy()
    // Узкая колонка: действия свёрнуты в меню, его триггер получает ref и aria Base UI.
    const code = screen.getByRole('columnheader', { name: /Code/ })
    await code.hover()
    await expect
      .poll(() => code.element().querySelector('[data-action-menu]'))
      .not.toBeNull()
    const node = code
      .element()
      .querySelector<HTMLButtonElement>('[data-action-menu]')!
    expect(node.dataset.adapter).toBe('product-button')
    expect(node.dataset.actionMenu).toBe('cell')
    expect(node.getAttribute('aria-haspopup')).toBe('menu')
    expect(node.getAttribute('aria-expanded')).toBe('false')
    expect(node.getAttribute('aria-label')).toContain(tableLabels.headerMenu)
    expect(node.tabIndex).toBeGreaterThanOrEqual(-1)
    node.focus()
    await userEvent.keyboard('{Enter}')
    await expect
      .element(
        page.getByRole('menuitem', {
          name: new RegExp(sorting.sortAscending),
        }),
      )
      .toBeVisible()
    expect(node.getAttribute('aria-expanded')).toBe('true')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => document.activeElement).toBe(node)
  } finally {
    await screen.unmount()
  }
})

const MENU_A = {
  IconButton: ProductIconButton,
  MenuItemContent: productMenuContent('a'),
}
const MENU_B = {
  IconButton: ProductIconButton,
  MenuItemContent: productMenuContent('b'),
}
const menuLeaf = (id: string, label: string): MenuAction => ({
  id,
  icon: () => <span aria-hidden>{label[0]}</span>,
  label: () => label,
  onSelect: () => {},
})
const sectionPlugin = definePlugin()({
  id: 'componentsSectionProbe',
  slotActions: [
    {
      id: 'freeze',
      slot: 'rightHeaderSlot',
      order: 20,
      icon: () => <span aria-hidden>F</span>,
      label: () => 'Freeze',
      onSelect: () => {},
      submenu: () => ({
        title: 'Freeze',
        items: [menuLeaf('freezeStart', 'At start')],
      }),
    } satisfies HeaderAction,
  ],
})
const narrowColumns = [
  { id: 'code', accessorKey: 'name', header: 'Code', size: 56, minSize: 56 },
]
function MenuGrid({ components }: { components: typeof MENU_A }) {
  const table = useCreateTable({
    columns: narrowColumns,
    data,
    getRowId,
    plugins: [headerActionMenu({ mode: 'always' }), sectionPlugin()],
  })
  return <DataGrid table={table} height={180} components={components} />
}
test('DCMP12: два грида с разными картами показывают свои компоненты в портале меню и во вложенном разделе', async () => {
  const screen = await render(
    <>
      <div data-testid="grid-a">
        <MenuGrid components={MENU_A} />
      </div>
      <div data-testid="grid-b">
        <MenuGrid components={MENU_B} />
      </div>
    </>,
  )
  try {
    for (const instance of ['a', 'b']) {
      const head = screen
        .getByTestId(`grid-${instance}`)
        .getByRole('columnheader', { name: /Code/ })
      await head.hover()
      await expect
        .poll(() => head.element().querySelector('[data-action-menu]'))
        .not.toBeNull()
      const trigger = head
        .element()
        .querySelector<HTMLButtonElement>('[data-action-menu]')!
      trigger.focus()
      await userEvent.keyboard('{Enter}')
      const section = page.getByRole('menuitem', { name: /Freeze/ })
      await expect.element(section).toBeVisible()
      expect(
        section
          .element()
          .querySelector('[data-adapter]')
          ?.getAttribute('data-adapter'),
      ).toBe(`menu-${instance}`)
      await section.click()
      const nested = page.getByRole('menuitem', { name: /At start/ })
      await expect.element(nested).toBeVisible()
      expect(
        nested
          .element()
          .querySelector('[data-adapter]')
          ?.getAttribute('data-adapter'),
      ).toBe(`menu-${instance}`)
      await userEvent.keyboard('{Escape}')
      await userEvent.keyboard('{Escape}')
      await expect.element(nested).not.toBeInTheDocument()
    }
  } finally {
    await screen.unmount()
  }
})

/** Плагин автора из публичных входов: чекбокс в нижней панели через роль экземпляра. */
const authorPlugin = publicDefinePlugin()({
  id: 'authorCheckbox',
  slots: [
    {
      id: 'authorCheckbox',
      slot: 'statusBarSlot',
      component: function AuthorCheckbox() {
        const Checkbox = useUiComponent('Checkbox', PublicCheckbox)
        const [checked, setChecked] = useState(false)
        return (
          <Checkbox
            checked={checked}
            label="Author option"
            onCheckedChange={next => setChecked(next)}
          />
        )
      },
    },
  ],
})
function AuthorGrid({ adapted }: { adapted: boolean }) {
  const table = useCreateTable({
    columns,
    data,
    getRowId,
    enableStatusBar: true,
    plugins: [authorPlugin()],
  })
  return (
    <DataGrid
      table={table}
      height={200}
      components={adapted ? AUTHOR_COMPONENTS : undefined}
    />
  )
}
const AUTHOR_COMPONENTS = { Checkbox: ProductCheckbox }
test('DCMP16: плагин автора из публичных входов получает Checkbox своего экземпляра: штатный в одном гриде, адаптер в другом', async () => {
  const screen = await render(
    <>
      <div data-testid="builtin">
        <AuthorGrid adapted={false} />
      </div>
      <div data-testid="adapted">
        <AuthorGrid adapted />
      </div>
    </>,
  )
  try {
    const builtin = screen
      .getByTestId('builtin')
      .getByRole('checkbox', { name: 'Author option' })
    const adapted = screen
      .getByTestId('adapted')
      .getByRole('checkbox', { name: 'Author option' })
    await expect.element(adapted).toHaveAttribute('data-adapter', 'product')
    await expect.element(builtin).not.toHaveAttribute('data-adapter')
    await adapted.click()
    await expect.element(adapted).toBeChecked()
    await expect.element(builtin).not.toBeChecked()
  } finally {
    await screen.unmount()
  }
})

interface Team {
  id: string
  name: string
  members?: Team[]
}
const TEAMS: Team[] = [
  { id: 'eng', name: 'Engineering', members: [{ id: 'ada', name: 'Ada' }] },
  { id: 'res', name: 'Research', members: [{ id: 'grace', name: 'Grace' }] },
]
const SKELETON_ADAPTERS = {
  Checkbox: ProductCheckbox,
  IconButton: ProductIconButton,
}
function LoadingTree({ loading }: { loading: boolean }) {
  const table = useCreateTable({
    columns: [{ id: 'name', accessorKey: 'name', header: 'Name' }],
    data: TEAMS,
    getRowId: (row: Team) => row.id,
    getSubRows: (row: Team) => row.members,
    loading: loading ? 'initial' : false,
    plugins: [rowSelection(), rowExpanding()],
  })
  return <DataGrid table={table} height={260} components={SKELETON_ADAPTERS} />
}
/** Размер и скругление первого скелета или адаптера в колонке. */
const boxIn = (columnId: string, selector: string) => {
  const node = document.querySelector<HTMLElement>(
    `[data-column-id='${columnId}'] ${selector}`,
  )
  if (!node) return undefined
  const rect = node.getBoundingClientRect()
  return {
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    radius: getComputedStyle(node).borderTopLeftRadius,
  }
}
test('DCMP26: скелеты выбора и раскрытия при начальной загрузке повторяют размер и скругление адаптеров Checkbox и IconButton', async () => {
  const screen = await render(<LoadingTree loading />)
  try {
    const skeletons = [COLUMN_SELECTION_ID, COLUMN_EXPANDING_ID].map(id => {
      const box = boxIn(id, '[data-skeleton]')
      expect(box, id).toBeDefined()
      return box
    })
    await screen.rerender(<LoadingTree loading={false} />)
    await expect
      .poll(() => boxIn(COLUMN_SELECTION_ID, "[data-adapter='product']"))
      .toEqual(skeletons[0])
    await expect
      .poll(() => boxIn(COLUMN_EXPANDING_ID, "[data-adapter='product-button']"))
      .toEqual(skeletons[1])
  } finally {
    await screen.unmount()
  }
})

function ToolbarFixture({ local }: { local: boolean }) {
  const table = useCreateTable({
    data,
    columns,
    getRowId,
    plugins: [quickSearch()],
  })
  return (
    <DataGrid
      table={table}
      components={{
        IconButton: ProductIconButton,
        ToolbarButton: local ? PublicIconButton : undefined,
      }}
    />
  )
}
test('DCMP33: toolbar commands prefer ToolbarButton and fall back to IconButton, while search controls keep IconButton', async () => {
  const screen = await render(<ToolbarFixture local={false} />)
  const command = page.getByTestId('view-settings-button')
  const hint = page.getByTestId('quick-search-hint')
  await expect
    .element(command)
    .toHaveAttribute('data-adapter', 'product-button')
  await screen.rerender(<ToolbarFixture local />)
  await expect.element(command).not.toHaveAttribute('data-adapter')
  await expect.element(hint).toHaveAttribute('data-adapter', 'product-button')
})
