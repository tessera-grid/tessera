/**
 * Наборы подписей всех встроенных владельцев (ADR 0182, §9) — для проверки словаря в тесте
 * приложения: `unknownLabelKeys(dictionary, allLabelSets)`. В сборку попадает только по
 * явному импорту. Тип без аннотации: так декларация этого модуля ссылается на `labels.d.ts`
 * всех владельцев, иначе их дополнения `PluginLabels` не доходят до потребителя (AN18).
 */
import type { LabelSet } from './lib/core/localization'
import { backToTopLabels } from './lib/plugins/backToTop/labels'
import { cellEditingLabels } from './lib/plugins/cellEditing/labels'
import { cellSelectionLabels } from './lib/plugins/cellSelection/labels'
import { columnDraggingLabels } from './lib/plugins/columnDragging/labels'
import { columnFilteringLabels } from './lib/plugins/columnFiltering/labels'
import { columnPinningLabels } from './lib/plugins/columnPinning/labels'
import { columnSizingLabels } from './lib/plugins/columnSizing/labels'
import { columnSortingLabels } from './lib/plugins/columnSorting/labels'
import { columnAggregationLabels } from './lib/plugins/columnAggregation/labels'
import { columnVisibilityLabels } from './lib/plugins/columnVisibility/labels'
import { contextMenuLabels } from './lib/plugins/contextMenu/labels'
import { dataExportLabels } from './lib/plugins/dataExport/labels'
import { dataExportModelLabels } from './lib/plugins/dataExportModel/labels'
import { failureLogLabels } from './lib/plugins/failureLog/labels'
import { editHistoryLabels } from './lib/plugins/editHistory/labels'
import { infiniteScrollLabels } from './lib/plugins/infiniteScroll/labels'
import { paginationLabels } from './lib/plugins/pagination/labels'
import { quickSearchLabels } from './lib/plugins/quickSearch/labels'
import { rowActionsLabels } from './lib/plugins/rowActions/labels'
import { rowDraggingLabels } from './lib/plugins/rowDragging/labels'
import { rowExpandingLabels } from './lib/plugins/rowExpanding/labels'
import { rowGroupingLabels } from './lib/plugins/rowGrouping/labels'
import { rowPinningLabels } from './lib/shared/rowPinning/labels'
import { rowSelectionLabels } from './lib/plugins/rowSelection/labels'
import { rowSelectionModelLabels } from './lib/plugins/rowSelectionModel/labels'
import { serverRowModelLabels } from './lib/plugins/serverRowModel/labels'
import { unsavedChangesLabels } from './lib/plugins/unsavedChanges/labels'
import { calendarLabels } from './lib/shared/calendar/labels'
import { filteringLabels } from './lib/shared/filtering/labels'
import { optionsLabels } from './lib/shared/options/labels'

export const allLabelSets = [
  backToTopLabels,
  cellEditingLabels,
  cellSelectionLabels,
  columnDraggingLabels,
  columnFilteringLabels,
  columnPinningLabels,
  columnSizingLabels,
  columnSortingLabels,
  columnAggregationLabels,
  columnVisibilityLabels,
  contextMenuLabels,
  dataExportLabels,
  dataExportModelLabels,
  failureLogLabels,
  editHistoryLabels,
  infiniteScrollLabels,
  paginationLabels,
  quickSearchLabels,
  rowActionsLabels,
  rowDraggingLabels,
  rowExpandingLabels,
  rowGroupingLabels,
  rowPinningLabels,
  rowSelectionLabels,
  rowSelectionModelLabels,
  serverRowModelLabels,
  unsavedChangesLabels,
  calendarLabels,
  filteringLabels,
  optionsLabels,
] as const satisfies readonly LabelSet[]

// Типы наборов подписей — для справочника API (ADR 0113, DC7).
export type { BackToTopLabels } from './lib/plugins/backToTop/labels'
export type { CalendarLabels } from './lib/shared/calendar/labels'
export type { CellEditingLabels } from './lib/plugins/cellEditing/labels'
export type { CellSelectionLabels } from './lib/plugins/cellSelection/labels'
export type { ColumnAggregationLabels } from './lib/plugins/columnAggregation/labels'
export type { ColumnDraggingLabels } from './lib/plugins/columnDragging/labels'
export type { ColumnFilteringLabels } from './lib/plugins/columnFiltering/labels'
export type { ColumnPinningLabels } from './lib/plugins/columnPinning/labels'
export type { ColumnSizingLabels } from './lib/plugins/columnSizing/labels'
export type { ColumnSortingLabels } from './lib/plugins/columnSorting/labels'
export type { ColumnVisibilityLabels } from './lib/plugins/columnVisibility/labels'
export type { ContextMenuLabels } from './lib/plugins/contextMenu/labels'
export type { DataExportLabels } from './lib/plugins/dataExport/labels'
export type { DataExportModelLabels } from './lib/plugins/dataExportModel/labels'
export type { EditHistoryLabels } from './lib/plugins/editHistory/labels'
export type { FailureLogLabels } from './lib/plugins/failureLog/labels'
export type { FilteringLabels } from './lib/shared/filtering/labels'
export type { InfiniteScrollLabels } from './lib/plugins/infiniteScroll/labels'
export type { OptionsLabels } from './lib/shared/options/labels'
export type { PaginationLabels } from './lib/plugins/pagination/labels'
export type { QuickSearchLabels } from './lib/plugins/quickSearch/labels'
export type { RowActionsLabels } from './lib/plugins/rowActions/labels'
export type { RowDraggingLabels } from './lib/plugins/rowDragging/labels'
export type { RowExpandingLabels } from './lib/plugins/rowExpanding/labels'
export type { RowGroupingLabels } from './lib/plugins/rowGrouping/labels'
export type { RowPinningLabels } from './lib/shared/rowPinning/labels'
export type { RowSelectionLabels } from './lib/plugins/rowSelection/labels'
export type { RowSelectionModelLabels } from './lib/plugins/rowSelectionModel/labels'
export type { ServerRowModelLabels } from './lib/plugins/serverRowModel/labels'
export type { UnsavedChangesLabels } from './lib/plugins/unsavedChanges/labels'
