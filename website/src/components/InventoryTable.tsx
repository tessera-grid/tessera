import { Layers, PackageMinus, PackagePlus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DataGrid, preloadGridToolbar } from '../../../src/lib/grid/DataGrid'
import { useCreateTable } from '../../../src/lib/core/useCreateTable'
import { columnFiltering } from '../../../src/lib/plugins/columnFiltering'
import { columnSizing } from '../../../src/lib/plugins/columnSizing'
import { columnSorting } from '../../../src/lib/plugins/columnSorting'
import { columnVisibility } from '../../../src/lib/plugins/columnVisibility'
import { dataExport } from '../../../src/lib/plugins/dataExport'
import { pagination } from '../../../src/lib/plugins/pagination'
import { quickSearch } from '../../../src/lib/plugins/quickSearch'
import { rowSelection } from '../../../src/lib/plugins/rowSelection'
import type { RU_LABELS } from '../../../src/lib/stories/__mocks__/localization.ru'

import { cellEditing } from '../../../src/lib/plugins/cellEditing'
import { columnDragging } from '../../../src/lib/plugins/columnDragging'
import { headerActionMenu } from '../../../src/lib/plugins/headerActionMenu'
import { rowDragging } from '../../../src/lib/plugins/rowDragging'
import { rowGrouping } from '../../../src/lib/plugins/rowGrouping'
import { rowExpanding } from '../../../src/lib/plugins/rowExpanding'
import { rowActionMenu } from '../../../src/lib/plugins/rowActionMenu'
import {
  rowActions,
  ROW_ACTIONS_COLUMN_ID,
} from '../../../src/lib/plugins/rowActions'
import { editHistory } from '../../../src/lib/plugins/editHistory'
import type { RowAction } from '../../../src/lib/core/headerActions'

import type { ToolbarComponentProps } from '../../../src/lib/core/createSlots'
import { useSlice } from '../../../src/lib/core/reactivity'
import { isSkeletonShown } from '../../../src/lib/core/skeletonOptions'
import {
  ToolbarButton,
  ToolbarSkeleton,
} from '../../../src/lib/ui/ToolbarButton'

const actionColumnWidth = 40
const initialSizing = {
  columnSizing: { [ROW_ACTIONS_COLUMN_ID]: actionColumnWidth },
}

const products = [
  ['Desk lamp', 'Настольная лампа', 79],
  ['Wall shelf', 'Настенная полка', 48],
  ['Side table', 'Журнальный столик', 129],
  ['Bookend', 'Держатель для книг', 18],
  ['Wall clock', 'Настенные часы', 59],
  ['Floor lamp', 'Торшер', 149],
  ['Coat rack', 'Вешалка', 95],
  ['Desk tray', 'Лоток для бумаг', 25],
] as const
const colors = [
  ['Ivory', 'Слоновая кость'],
  ['Graphite', 'Графит'],
  ['Sage', 'Шалфей'],
  ['Sand', 'Песочный'],
  ['Navy', 'Тёмно-синий'],
  ['Ochre', 'Охра'],
]
const warehouses = ['Berlin', 'Oslo', 'Lyon', 'Porto', 'Turin']

function inventory(locale: 'en' | 'ru') {
  const ru = locale === 'ru'
  const language = ru ? 1 : 0
  const data = Array.from(
    { length: products.length * colors.length * warehouses.length },
    (_, index) => {
      const productIndex = index % products.length
      const batch = Math.floor(index / products.length)
      const colorIndex = (productIndex + batch) % colors.length
      const product = products[productIndex]!
      return {
        id: 'stock-' + index,
        sku: 'ST-' + (1000 + productIndex * colors.length + colorIndex),
        product: product[language],
        available: (index * 19 + 32) % 125,
        warehouse:
          warehouses[
            (productIndex + Math.floor(batch / colors.length)) %
              warehouses.length
          ]!,
        color: colors[colorIndex]![language],
        reserved: (index * 3 + 1) % 13,
        price: product[2],
      }
    },
  )
  return { data, columns: inventoryColumns(locale) }
}

function inventoryColumns(locale: 'en' | 'ru') {
  const ru = locale === 'ru'
  const columns = [
    {
      id: 'product',
      accessorKey: 'product',
      header: ru ? 'Товар' : 'Product',
      size: 155,
    },
    {
      id: 'available',
      accessorKey: 'available',
      header: ru ? 'Доступно' : 'Available',
      size: 98,
      dataType: 'number' as const,
    },
    {
      id: 'warehouse',
      accessorKey: 'warehouse',
      header: ru ? 'Склад' : 'Warehouse',
      size: 110,
    },
    { id: 'sku', accessorKey: 'sku', header: 'SKU', size: 102 },
    {
      id: 'color',
      accessorKey: 'color',
      header: ru ? 'Цвет' : 'Colour',
      size: 135,
    },
    {
      id: 'reserved',
      accessorKey: 'reserved',
      header: ru ? 'В резерве' : 'Reserved',
      size: 104,
      dataType: 'number' as const,
    },
    {
      id: 'price',
      accessorKey: 'price',
      header: ru ? 'Цена' : 'Price',
      size: 108,
      dataType: 'number' as const,
      format: { style: 'currency' as const, currency: 'EUR' },
    },
  ]
  const movable = columns.map(column => ({
    ...column,
    enableDragging: true,
    enableSorting: true,
    enableResizing: true,
    enableGrouping: ['warehouse', 'product', 'color'].includes(column.id),
  }))
  return [
    {
      id: 'inventory',
      header: ru ? 'Остатки' : 'Inventory',
      enableDragging: true,
      columns: movable.slice(0, 3),
    },
    {
      id: 'details',
      header: ru ? 'Карточка товара' : 'Item details',
      enableDragging: true,
      columns: movable.slice(3),
    },
  ]
}

export async function prepareInventory(
  locale: 'en' | 'ru',
  loading: 'initial' | false = false,
) {
  const [localization] = await Promise.all([
    locale === 'ru'
      ? import('../../../src/lib/stories/__mocks__/localization.ru').then(
          module => module.RU_LABELS,
        )
      : undefined,
    preloadGridToolbar(),
  ])
  return (
    <InventoryTable
      locale={locale}
      localization={localization}
      loading={loading}
    />
  )
}

function InventoryTable({
  locale,
  localization,
  loading,
}: {
  locale: 'en' | 'ru'
  localization?: typeof RU_LABELS
  loading: 'initial' | false
}) {
  const dataset = useMemo(() => inventory(locale), [locale])
  const [data, setData] = useState(dataset.data)
  const ru = locale === 'ru'
  const stockActions = useMemo(() => {
    const changeReservation = (id: string, delta: number) => {
      setData(rows =>
        rows.map(row =>
          row.id === id && row.available >= delta && row.reserved >= -delta
            ? {
                ...row,
                available: row.available - delta,
                reserved: row.reserved + delta,
              }
            : row,
        ),
      )
    }
    const slotActions: RowAction[] = [
      {
        id: 'reserve',
        slot: 'actionRowSlot',
        order: 0,
        icon: () => <PackagePlus size={16} />,
        label: () => (ru ? 'Зарезервировать единицу' : 'Reserve one unit'),
        visible: ({ row }) => !row.getIsGrouped?.(),
        disabled: ({ row }) => row.original.available < 1,
        onSelect: ({ row }) => changeReservation(row.id, 1),
      },
      {
        id: 'release',
        slot: 'actionRowSlot',
        order: 1,
        icon: () => <PackageMinus size={16} />,
        label: () => (ru ? 'Снять единицу с резерва' : 'Release one unit'),
        visible: ({ row }) => !row.getIsGrouped?.(),
        disabled: ({ row }) => row.original.reserved < 1,
        onSelect: ({ row }) => changeReservation(row.id, -1),
      },
    ]
    function WarehouseGroups({ table }: ToolbarComponentProps) {
      const grouped =
        useSlice(table, 'grouping')?.includes('warehouse') ?? false
      if (isSkeletonShown(table)) return <ToolbarSkeleton />
      return (
        <ToolbarButton
          label={ru ? 'Группировать по складам' : 'Group by warehouse'}
          icon={<Layers size={16} />}
          active={grouped}
          aria-pressed={grouped}
          onClick={() => table.getColumn('warehouse')?.toggleGrouping()}
        />
      )
    }
    return {
      id: 'inventoryActions',
      slotActions,
      slots: [
        {
          id: 'warehouseGroups',
          slot: 'toolbarSlot' as const,
          component: WarehouseGroups,
        },
      ],
    }
  }, [ru])
  const table = useCreateTable({
    loading,
    columns: dataset.columns,
    state: loading === 'initial' ? initialSizing : undefined,
    skeletonOptions: { columnControls: true },
    data: loading === 'initial' ? [] : data,
    getRowId: row => row.id,
    enableKeyboardNavigation: true,
    enableIncrementalRender: false,
    rowHeight: 40,
    headerHeight: 40,
    enableToolbar: true,
    enableStatusBar: true,
    enableFooter: false,
    plugins: [
      columnDragging(),
      rowGrouping(),
      rowExpanding({ initialExpanded: true }),
      rowDragging({
        onRowOrderChange: setData,
        onRowDragEnd: ({ rowId, groupValues }) => {
          if (groupValues)
            setData(rows =>
              rows.map(row =>
                row.id === rowId ? { ...row, ...groupValues } : row,
              ),
            )
        },
      }),
      cellEditing({
        canEditCell: ({ row, column }) =>
          !row.getIsGrouped?.() &&
          ['available', 'reserved', 'price'].includes(column.id),
        validate: (value, { column }) =>
          typeof value === 'number' &&
          Number.isFinite(value) &&
          value >= 0 &&
          (column.id === 'price' || Number.isInteger(value))
            ? null
            : ru
              ? 'Введите допустимое неотрицательное число'
              : 'Enter a valid non-negative number',
        onCellEdit: ({ rowId, columnId, value }) => {
          setData(rows =>
            rows.map(row =>
              row.id === rowId ? { ...row, [columnId]: value } : row,
            ),
          )
        },
      }),
      editHistory(),
      stockActions,
      rowActions({ collapsedWidth: actionColumnWidth }),
      rowActionMenu({ mode: 'always' }),
      headerActionMenu({ mode: 'always' }),
      quickSearch(),
      dataExport(),
      columnFiltering(),
      columnVisibility(),
      columnSorting(),
      columnSizing(),
      rowSelection({ selectedCount: true }),
      pagination({ initialPageSize: 25 }),
    ],
    locale: locale === 'ru' ? 'ru-RU' : 'en-US',
  })
  return <DataGrid table={table} height={448} localization={localization} />
}
