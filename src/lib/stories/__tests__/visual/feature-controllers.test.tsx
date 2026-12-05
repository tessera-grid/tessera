import { memo } from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { DataGrid, useCreateTable } from '../../../../index'
import {
  pagination,
  quickSearch,
  usePaginationController,
  useQuickSearchController,
} from '../../../../plugins'

const columns = [{ accessorKey: 'name', header: 'Name' }]
const data = ['Ada', 'Annie', 'Grace'].map(name => ({ id: name, name }))

function Fixture({
  onPageChange,
  onSearchChange,
  server = false,
}: {
  onPageChange?: () => void | Promise<void>
  onSearchChange?: () => void
  server?: boolean
}) {
  const table = useCreateTable({
    columns,
    data,
    ...(server
      ? { dataMode: { pagination: 'server' as const }, rowCount: 3 }
      : {}),
    plugins: [
      quickSearch({ debounceMs: 80, onSearchChange }),
      pagination({ initialPageSize: 1, onPageChange }),
    ],
  })
  const pager = usePaginationController(table)
  const search = useQuickSearchController(table)
  return (
    <>
      <DataGrid table={table} height={170} />
      <output data-testid="page">{pager.state.pageIndex}</output>
      <output data-testid="query">{search.state.applied}</output>
      <output data-testid="draft">{search.state.draft}</output>
      <output data-testid="status">
        {pager.status.pending
          ? 'waiting'
          : pager.status.failure
            ? 'failed'
            : 'idle'}
      </output>
      <button onClick={() => search.commands.input('Ada')}>Type Ada</button>
      <button onClick={search.commands.apply}>Apply query</button>
      <button onClick={search.commands.clear}>Clear query</button>
      <button onClick={() => table.setGlobalFilter('Grace')}>
        External query
      </button>
      <button onClick={pager.commands.next}>Advance</button>
      <button onClick={() => pager.commands.goTo(99)}>Invalid page</button>
      <button onClick={() => pager.commands.changeSize(2)}>Resize</button>
      <button onClick={() => pager.commands.cancel()}>Cancel request</button>
    </>
  )
}

it('FCTL1: общий черновик применяется сразу, по задержке и очищается; внешний запрос отменяет таймер', async () => {
  const changed = vi.fn()
  const screen = await render(<Fixture onSearchChange={changed} />)
  const click = (name: string) =>
    screen.getByRole('button', { name, exact: true }).click()
  await click('Type Ada')
  await click('Apply query')
  expect(changed).toHaveBeenCalledTimes(1)
  await expect.element(screen.getByTestId('query')).toHaveTextContent('Ada')
  await click('Clear query')
  await expect.element(screen.getByTestId('query')).toBeEmptyDOMElement()
  await click('Type Ada')
  await expect.element(screen.getByTestId('query')).toHaveTextContent('Ada')
  await click('Clear query')
  await click('Type Ada')
  await click('External query')
  await expect.element(screen.getByTestId('draft')).toHaveTextContent('Grace')
  await new Promise(resolve => setTimeout(resolve, 120))
  await expect.element(screen.getByTestId('query')).toHaveTextContent('Grace')
})

it('FCTL2: пагинатор меняет страницу и размер один раз, отбрасывает недопустимый индекс', async () => {
  const changed = vi.fn()
  const screen = await render(<Fixture onPageChange={changed} />)
  await screen.getByText('Advance', { exact: true }).click()
  await expect.element(screen.getByTestId('page')).toHaveTextContent('1')
  expect(changed).toHaveBeenCalledTimes(1)
  await screen.getByText('Invalid page', { exact: true }).click()
  expect(changed).toHaveBeenCalledTimes(1)
  await screen.getByText('Resize', { exact: true }).click()
  await expect.element(screen.getByTestId('page')).toHaveTextContent('0')
  expect(changed).toHaveBeenCalledTimes(2)
})

it('FCTL3: серверный контроллер показывает ожидание, отмену и отказ', async () => {
  let reject!: (error: Error) => void
  const screen = await render(
    <Fixture
      server
      onPageChange={() =>
        new Promise<void>((_, fail) => {
          reject = fail
        })
      }
    />,
  )
  const status = screen.getByTestId('status')
  await screen.getByText('Advance', { exact: true }).click()
  await expect.element(status).toHaveTextContent('waiting')
  await screen.getByText('Cancel request', { exact: true }).click()
  await expect.element(status).toHaveTextContent('idle')
  await screen.getByText('Advance', { exact: true }).click()
  await expect.element(status).toHaveTextContent('waiting')
  reject(new Error('Page unavailable'))
  await expect.element(status).toHaveTextContent('failed')
})

const ProductNext = memo(function ProductNext({
  table,
}: {
  table: Parameters<typeof usePaginationController>[0]
}) {
  const pager = usePaginationController(table)
  return (
    <button disabled={!pager.availability.next} onClick={pager.commands.next}>
      Next of {pager.state.pageCount}
    </button>
  )
})

function FilterPages() {
  const table = useCreateTable({
    columns,
    data,
    plugins: [quickSearch(), pagination({ initialPageSize: 1 })],
  })
  return (
    <>
      <DataGrid table={table} height={170} />
      <ProductNext table={table} />
      <button onClick={() => table.setGlobalFilter('Ada')}>
        Filter to one
      </button>
    </>
  )
}

it('Внешний фильтр обновляет число страниц и доступность отдельного пагинатора на первой странице', async () => {
  const screen = await render(<FilterPages />)
  await expect
    .element(screen.getByRole('button', { name: 'Next of 3' }))
    .toBeEnabled()
  await screen.getByRole('button', { name: 'Filter to one' }).click()
  await expect
    .element(screen.getByRole('button', { name: 'Next of 1' }))
    .toBeDisabled()
})
