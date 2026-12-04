import { useState } from 'react'
import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
import { useCreateTable, DataGrid } from '../../../../index'
import { rowSelection } from '../../../../plugins'
import {
  ProductCheckbox,
  ProductHeaderCheckbox,
} from '../../_shims/ProductCheckbox'
import { RowSelectionComponent } from '../../../plugins/rowSelection/RowSelectionComponent'
import { measureWork, renders } from '../work.helpers'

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
    const header = screen.getByRole('checkbox', { name: /select all/i })
    const rows = screen.getByRole('checkbox', { name: 'Select row' })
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
