import { expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  DataGrid,
  definePlugin,
  useCreateTable,
  type RowAction,
} from '../../../../index'
import {
  rowActions,
  rowActionMenu,
  type RowActionMenuProps,
} from '../../../../plugins'

function Menu({
  open,
  onOpenChange,
  groups,
  section,
  panel,
}: RowActionMenuProps) {
  return (
    <>
      <button onClick={() => onOpenChange(!open)}>Product menu</button>
      {open && (
        <>
          {section.depth > 0 && (
            <button onClick={() => section.back()}>Back</button>
          )}
          {panel ??
            groups.flatMap(group =>
              group.items.map(item => (
                <button
                  key={item.key}
                  disabled={item.disabled}
                  onClick={item.onClick}
                >
                  {item.label}
                </button>
              )),
            )}
        </>
      )}
    </>
  )
}

const data = [{ id: 'ada' }]
const columns = [{ accessorKey: 'id', header: 'ID' }]
const action = {
  icon: () => null,
  slot: 'actionRowSlot',
  onSelect: () => {},
} as const
const selected = vi.fn()
const actions: RowAction[] = [
  {
    ...action,
    id: 'section',
    label: () => 'Section',
    submenu: () => ({
      title: 'Section',
      items: [
        { ...action, id: 'child', label: () => 'Child', onSelect: selected },
      ],
    }),
  },
  {
    ...action,
    id: 'panel',
    label: () => 'Panel',
    preload: async () => {},
    panel: (_, controls) => (
      <button onClick={controls.close}>Finish panel</button>
    ),
  },
  {
    ...action,
    id: 'blocked',
    label: () => 'Blocked',
    disabled: async () => true,
  },
  { ...action, id: 'hidden', label: () => 'Hidden', visible: () => false },
]
const entries = definePlugin()({ id: 'rowMenuFixture', slotActions: actions })
function Fixture() {
  const table = useCreateTable({
    data,
    columns,
    plugins: [
      entries(),
      rowActions(),
      rowActionMenu({ mode: 'always', components: { Menu } }),
    ],
  })
  return <DataGrid table={table} height={180} />
}

test('PRM2: продукт получает доступность, вложенный раздел и панель; повторное открытие начинается с корня', async () => {
  selected.mockClear()
  await render(<Fixture />)
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true })
  await button('Product menu').click()
  await expect.element(button('Blocked')).toBeDisabled()
  await expect.element(button('Hidden')).not.toBeInTheDocument()
  await button('Section').click()
  await button('Child').click()
  expect(selected).toHaveBeenCalledTimes(1)
  await button('Back').click()
  await button('Panel').click()
  await button('Finish panel').click()
  await expect.element(button('Section')).not.toBeInTheDocument()
  await button('Product menu').click()
  await expect.element(button('Section')).toBeVisible()
})
