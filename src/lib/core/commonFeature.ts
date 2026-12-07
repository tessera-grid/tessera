/**
 * Рантайм always-on фичи `commonFeature`. Тип-контракт и declaration merging —
 * в [commonFeature.types.ts].
 *
 * Ключевые идиомы:
 *  - методы объектов ставятся на ОБЩИЙ прототип (`assign*Prototype`) и работают
 *    через переданный первым аргументом объект;
 *  - флаги групп заголовков — через `initHeaderGroupInstanceData` (для HeaderGroup
 *    нет prototype-хука);
 *  - рендер идёт через `FlexRender`.
 */
import {
  assignPrototypeAPIs,
  assignTableAPIs,
  functionalUpdate,
} from '@tanstack/react-table'

import { serviceColumnOf } from './createColumns'
import { createWidgetNavigation } from './widgetNavigation'
import type { ColumnSizingState, TableFeature, Updater } from '../types'
import type { CommonOptions } from './commonFeature.types'
import { announce } from './announcer'
import { type ActionRef, actionLabelOf } from './actions'
import { createActionReporter } from './debugActions'
import { formatAggregateValue, formatDataTypeValue } from './dataTypeFormat'
import { resolveDataType } from './dataTypes'
import {
  createPluginErrorRegistry,
  resolvePluginDiagnostics,
} from './pluginDiagnostics'
import { createClientRowSource, rowSourceOf } from './rowSource'
import { childrenOf } from './rowEngine/displayChildren'
import { engineOf } from './rowEngine/engine'
import { DEFAULT_SKELETON_OPTIONS } from './skeletonOptions'
import { applyRowTransaction, type RowTransaction } from './rowTransactions'
import { type CellWrite, type CellWriteOptions, writeCells } from './cellWrites'
import { tableHeaderGroups } from './headerGroups'
import { setFlexContentMins } from './flexColumns'

// Побочка импорта типов: подключает declaration merging из commonFeature.types.
export type { CommonOptions } from './commonFeature.types'

/** Опции `commonFeature`: они есть у таблицы при любом наборе фич (ADR 0164). */
export const commonOptionsOf = (table: unknown): CommonOptions =>
  (table as { options: CommonOptions }).options

interface DefaultCellProps {
  table: object
  column: { id: string; columnDef: object }
  row?: { original: unknown; groupingColumnId?: string }
  getValue: () => unknown
  renderValue: () => unknown
}

/**
 * Ячейка по умолчанию; грид узнаёт её, чтобы нарисовать значок булева (ADR 0172, DT6). В строке-
 * группе значение колонки — агрегат: счётная функция даёт целое число (ADR 0230, §5).
 */
export const defaultCell = (props: DefaultCellProps) => {
  // Колонка без типа показывает запасное значение таблицы, как стоковая ячейка.
  const value = resolveDataType(props.table as never, props.column)
    ? props.getValue()
    : props.renderValue()
  const grouping = props.row?.groupingColumnId
  const format =
    grouping !== undefined && grouping !== props.column.id
      ? formatAggregateValue
      : formatDataTypeValue
  return (
    format(props.table as never, props.column, value, props.row?.original) ||
    null
  )
}

export const commonFeature: TableFeature = {
  getDefaultTableOptions: () => ({
    skeletonOptions: DEFAULT_SKELETON_OPTIONS,
  }),

  // Ячейка по умолчанию — текст по типу колонки (ADR 0172), у вариантов — подпись
  // (ADR 0048, SF15). Свой `cell` колонки её перекрывает.
  getDefaultColumnDef: () => ({ cell: defaultCell }),

  constructTableAPIs: table => {
    Object.assign(table, { navigation: createWidgetNavigation() })
    const options = () => commonOptionsOf(table)
    const pluginErrors = createPluginErrorRegistry(table)
    const rowSource = createClientRowSource(table)

    // Группы шапки — линейная сборка вместо квадратичной TanStack (ADR 0209); зависимости мемо —
    // те же, что у `coreHeadersFeature` (страж HG3).
    const atoms = table.atoms as Record<
      string,
      { get: () => unknown } | undefined
    >
    assignTableAPIs('commonFeature', table, {
      table_getHeaderGroups: {
        fn: () => tableHeaderGroups(table) as never,
        memoDeps: () => [
          table.options.columns,
          atoms.columnOrder?.get(),
          atoms.grouping?.get(),
          atoms.columnPinning?.get(),
          atoms.columnVisibility?.get(),
          'groupedColumnMode' in table.options
            ? table.options.groupedColumnMode
            : undefined,
        ],
      },
      table_getHooks: { fn: () => options().hooks },
      table_getActionLabel: {
        fn: (action: ActionRef) => actionLabelOf(table, action),
      },
      table_applyRowTransaction: {
        fn: (transaction: RowTransaction) =>
          applyRowTransaction(table, transaction),
      },
      table_writeCells: {
        fn: (changes: readonly CellWrite[], options?: CellWriteOptions) =>
          writeCells(table, changes, { source: options?.source }),
      },
      table_getRowSource: {
        fn: () => {
          const server = options().getRowSource?.(table)
          const source = server
            ? ((
                table as {
                  projectServerCenter?: (s: typeof server) => typeof server
                }
              ).projectServerCenter?.(server) ?? server)
            : rowSource
          return options().rowSourceLayer?.(source, table) ?? source
        },
      },
      // Итог выборки сервера, иначе итог плагина (ADR 0184, §4).
      table_getColumnTotal: {
        fn: (columnId: string) => {
          const totals = rowSourceOf(table).totals?.()
          return totals
            ? totals[columnId]
            : options().columnTotalOf?.(table, columnId)
        },
      },
      table_getRenderSlots: { fn: () => options().slots },
      table_getSlotActions: { fn: () => options().slotActions },
      table_getContextMenuActions: { fn: () => options().contextMenuActions },
      table_getKeyboardActions: { fn: () => options().keyboardActions },
      table_getPluginDiagnostics: {
        fn: () =>
          resolvePluginDiagnostics(
            options().pluginDiagnostics ?? [],
            table,
            pluginErrors,
          ),
      },
      table_reportPluginError: {
        fn: (pluginId: string, error: unknown) =>
          pluginErrors.report(pluginId, error),
      },
      table_getIsAnyColumnResizing: {
        fn: () =>
          // getAllLeafColumns — ядровый метод (не зависит от columnVisibilityFeature).
          table.getAllLeafColumns().some(column => {
            // getIsResizing существует только при columnResizingFeature — гардим.
            const resizable = column as { getIsResizing?: () => boolean }
            return typeof resizable.getIsResizing === 'function'
              ? resizable.getIsResizing()
              : false
          }),
      },
      table_reportAction: {
        fn: createActionReporter(() => options().onDebugAction),
      },
      table_announce: {
        fn: (message: string) => announce(table, message),
      },
      table_setColumnAutoSizing: {
        fn: (updater: Updater<ColumnSizingState>) =>
          options().onColumnAutoSizingChange?.(old =>
            functionalUpdate(updater, old),
          ),
      },
      table_setColumnFlexSizing: {
        fn: (updater: Updater<ColumnSizingState>) =>
          options().onColumnFlexSizingChange?.(old =>
            functionalUpdate(updater, old),
          ),
      },
      table_setColumnFlexMinSizing: {
        fn: (updater: Updater<ColumnSizingState>) =>
          setFlexContentMins(table, updater),
      },
    })
  },

  assignColumnPrototype: (prototype, table) => {
    assignPrototypeAPIs('commonFeature', prototype, table, {
      column_getIsActionsColumn: {
        fn: (column: { columnDef: object }) =>
          serviceColumnOf(column.columnDef) !== undefined,
      },
      column_getServiceColumn: {
        fn: (column: { columnDef: object }) =>
          serviceColumnOf(column.columnDef),
      },
      column_getDataType: {
        fn: (column: { id: string; columnDef: object }) =>
          resolveDataType(table as never, column),
      },
    })
  },

  assignHeaderPrototype: (prototype, table) => {
    assignPrototypeAPIs('commonFeature', prototype, table, {
      header_getIsFirstHeader: {
        fn: (header: {
          id: string
          headerGroup: { headers: { id: string }[] }
        }) => header.headerGroup.headers[0]?.id === header.id,
      },
      header_getIsLastHeader: {
        fn: (header: {
          id: string
          headerGroup: { headers: { id: string }[] }
        }) => header.headerGroup.headers.at(-1)?.id === header.id,
      },
      header_getIsFullHeightHeader: {
        fn: (header: {
          rowSpan: number
          table: { getHeaderGroups: () => unknown[] }
        }) => header.rowSpan === header.table.getHeaderGroups().length,
      },
    })
  },

  assignRowPrototype: (prototype, table) => {
    assignPrototypeAPIs('commonFeature', prototype, table, {
      row_getIsFirstRow: {
        fn: (row: { id: string; table: unknown }) =>
          rowSourceOf<{ id: string }>(row.table).at(0)?.id === row.id,
      },
      row_getIsLastRow: {
        fn: (row: { id: string; table: unknown }) => {
          const source = rowSourceOf<{ id: string }>(row.table)
          return source.at(source.count() - 1)?.id === row.id
        },
      },
      row_getIsLastSubRow: {
        fn: (row: { id: string; parentId?: string | null }) => {
          if (row.parentId == null) {
            return false
          }
          // Серверная модель: детей массивом нет — место строки в ветке (ADR 0159).
          const source = rowSourceOf<{ id: string }>(
            (row as { table?: unknown }).table,
          )
          if (source.treeAria) {
            const aria = source.treeAria(source.indexOf(row.id))
            return !!aria && aria.posInSet === aria.setSize
          }
          // Последняя среди детей показа родителя (ADR 0200, §4): без копий стокового вида.
          const parent = source.byId(row.parentId!) as
            { id: string; subRows: { id: string }[] } | undefined
          const shown = parent
            ? childrenOf(engineOf(table).input('page') as object, parent)
            : []
          return row.id === shown.at(-1)?.id
        },
      },
    })
  },

  initHeaderGroupInstanceData: headerGroup => {
    // В v9 у header group нет back-ref `.table` (только id/depth/headers) — берём
    // таблицу через первый заголовок группы (у Header ссылка на table есть).
    const group = headerGroup as unknown as {
      id: string
      headers: { table: { getHeaderGroups: () => { id: string }[] } }[]
      getIsFirstGroup: () => boolean
      getIsLastGroup: () => boolean
    }
    const groups = () => group.headers[0]?.table.getHeaderGroups() ?? []
    group.getIsFirstGroup = () => groups()[0]?.id === group.id
    group.getIsLastGroup = () => groups().at(-1)?.id === group.id
  },
}
