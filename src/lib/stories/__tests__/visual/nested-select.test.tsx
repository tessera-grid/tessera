import { expect, test, vi } from 'vitest'
import { commands, page, server, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { NestedSelectTable } from '../../demos/NestedSelectTable'
import { settledCenter } from '../helpers'
import { useEffect } from 'react'
import { DataGrid, definePlugin, useCreateTable } from '../../../../index'
import { useNestedPopupRef } from '../../../../ui'

// Продукт монтирует список самостоятельно, вне React-дерева панели.
function ExternalSurface() {
  const register = useNestedPopupRef()
  useEffect(() => {
    const button = document.createElement('button')
    button.textContent = 'Product option'
    document.body.append(button)
    register(button)
    return () => {
      register(null)
      button.remove()
    }
  }, [register])
  return <button type="button">Product trigger</button>
}
const ready = () => Promise.resolve()
const external = definePlugin()({
  id: 'externalSurface',
  viewSettingsSections: [
    {
      id: 'external',
      plugin: 'externalSurface',
      slices: [],
      icon: 'columns',
      label: () => 'External surface',
      value: () => '',
      active: () => false,
      panel: {
        Component: ExternalSurface,
        load: ready,
        reload: ready,
        isLoaded: () => true,
      },
    },
  ],
})
const data = [{ id: 'a' }]
const columns = [{ accessorKey: 'id', header: 'ID' }]
function ExternalGrid() {
  const table = useCreateTable({
    data,
    columns,
    plugins: [external()],
    enableToolbar: true,
  })
  return (
    <>
      <DataGrid table={table} height={200} />
      <button type="button">Outside</button>
    </>
  )
}

test('NPL1: панель принимает фокус и клик в зарегистрированный портал, а наружный клик закрывает её', async () => {
  await render(<ExternalGrid />)
  await page.getByTestId('view-settings-button').click()
  await page.getByRole('button', { name: /External surface/ }).click()
  const option = page.getByRole('button', { name: 'Product option' })
  await expect.element(option).toBeVisible()
  await option.click()
  await expect.element(option).toHaveFocus()
  await expect.element(page.getByTestId('view-settings-popover')).toBeVisible()
  await page.getByRole('button', { name: 'Outside' }).click()
  await expect
    .element(page.getByTestId('view-settings-popover'))
    .not.toBeInTheDocument()
})

async function openPanel(onChange = vi.fn()) {
  await render(<NestedSelectTable onChange={onChange} />)
  const trigger = page.getByTestId('view-settings-button')
  await trigger.click()
  await page.getByRole('button', { name: /Row density/ }).click()
  const select = page.getByRole('combobox', { name: 'Row height' })
  await expect.element(select).toBeVisible()
  return { trigger, select, onChange }
}

const inputs =
  server.browser === 'chromium' || navigator.maxTouchPoints > 0
    ? ['mouse', 'touch']
    : ['mouse']
test.each(inputs)(
  'DCMP20: выбор опции (%s) передаёт одно значение и сохраняет панель',
  async input => {
    const { select, onChange } = await openPanel()
    const activate = async (locator: typeof select) => {
      if (input === 'mouse') return locator.click()
      const touch = commands as unknown as {
        realTap: (at: { x: number; y: number }) => Promise<void>
      }
      await touch.realTap(
        await settledCenter(() => locator.element() as HTMLElement),
      )
    }
    await activate(select)
    const option = page.getByRole('option', { name: 'Compact' })
    await expect.element(option).toBeVisible()
    expect(
      page
        .getByTestId('view-settings-popover')
        .element()
        .contains(option.element()),
    ).toBe(false)
    await activate(option)
    await expect.element(select).toHaveTextContent('Compact')
    expect(onChange.mock.calls).toEqual([[40]])
    expect(
      getComputedStyle(document.querySelector('[data-tsr-grid]')!)
        .getPropertyValue('--tsr-comp-row-height')
        .trim(),
    ).toBe('40px')
    await expect
      .element(page.getByTestId('view-settings-popover'))
      .toBeVisible()
  },
)

test('DCMP21: два Escape возвращают фокус сначала Select, затем триггеру панели', async () => {
  const { trigger, select } = await openPanel()
  await expect.element(select).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}')
  await expect.element(page.getByRole('listbox')).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
  await expect.element(select).toHaveFocus()
  await userEvent.keyboard('{Escape}')
  await expect
    .element(page.getByTestId('view-settings-popover'))
    .not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
})
