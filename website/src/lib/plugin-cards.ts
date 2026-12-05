import {
  ArrowDownWideNarrow,
  ArrowUpToLine,
  BookOpen,
  BoxSelect,
  Calculator,
  CircleAlert,
  ClipboardX,
  Columns3,
  EllipsisVertical,
  Eye,
  FileDown,
  GitFork,
  GripVertical,
  History,
  Infinity as InfinityIcon,
  Layers,
  ListChecks,
  ListCollapse,
  ListFilter,
  ListPlus,
  ListTodo,
  MousePointer2,
  MoveHorizontal,
  NotebookPen,
  PanelLeftClose,
  Pin,
  Search,
  Server,
  Sigma,
  SquarePen,
  WrapText,
  Zap,
} from 'lucide-react'

export const pluginCards = [
  {
    id: 'columnSorting',
    tone: 'data',
    icon: ArrowDownWideNarrow,
    guide: 'data/sorting',
    en: { title: 'Sorting', description: 'Sort rows by column values.' },
    ru: {
      title: 'Сортировка',
      description: 'Упорядочивайте строки по значениям колонок.',
    },
  },
  {
    id: 'columnFiltering',
    tone: 'data',
    icon: ListFilter,
    guide: 'data/filtering',
    en: {
      title: 'Column filters',
      description: 'Filter rows from the column headers.',
    },
    ru: {
      title: 'Фильтры колонок',
      description: 'Отбирайте строки по условиям в заголовках.',
    },
  },
  {
    id: 'cellEditing',
    tone: 'cells',
    icon: SquarePen,
    guide: 'features/cells',
    en: {
      title: 'Cell editing',
      description: 'Edit values directly in cells.',
    },
    ru: {
      title: 'Правка ячеек',
      description: 'Меняйте значения прямо в ячейках.',
    },
  },
  {
    id: 'columnPinning',
    tone: 'layout',
    icon: PanelLeftClose,
    guide: 'display/layout',
    en: {
      title: 'Column pinning',
      description: 'Keep columns visible as you scroll.',
    },
    ru: {
      title: 'Закрепление колонок',
      description: 'Оставляйте колонки на виду при прокрутке.',
    },
  },
  {
    id: 'pagination',
    tone: 'data',
    icon: BookOpen,
    guide: 'data/pagination',
    en: {
      title: 'Pagination',
      description: 'Browse pages and change their size.',
    },
    ru: {
      title: 'Пагинация',
      description: 'Листайте страницы и выбирайте число строк на странице.',
    },
  },
  {
    id: 'quickSearch',
    tone: 'data',
    icon: Search,
    guide: 'data/filtering',
    en: {
      title: 'Quick search',
      description: 'Search across multiple columns at once.',
    },
    ru: {
      title: 'Быстрый поиск',
      description: 'Ищите текст сразу в нескольких колонках.',
    },
  },
  {
    id: 'rowGrouping',
    tone: 'rows',
    icon: Layers,
    guide: 'features/rows',
    en: {
      title: 'Row grouping',
      description: 'Group rows that share a value.',
    },
    ru: {
      title: 'Группировка строк',
      description: 'Объединяйте строки с одинаковыми значениями.',
    },
  },
  {
    id: 'cellSelection',
    tone: 'cells',
    icon: BoxSelect,
    guide: 'features/cells',
    en: {
      title: 'Cell selection',
      description: 'Select ranges to copy and paste.',
    },
    ru: {
      title: 'Выбор ячеек',
      description: 'Выделяйте диапазоны для копирования и вставки.',
    },
  },
  {
    id: 'editHistory',
    tone: 'cells',
    icon: History,
    guide: 'features/cells',
    en: { title: 'Edit history', description: 'Undo and redo changes.' },
    ru: {
      title: 'История правок',
      description: 'Отменяйте и повторяйте изменения.',
    },
  },
  {
    id: 'rowSelection',
    tone: 'rows',
    icon: ListChecks,
    guide: 'features/rows',
    en: {
      title: 'Row selection',
      description: 'Mark rows for an action on the selection.',
    },
    ru: {
      title: 'Выбор строк',
      description: 'Отмечайте строки для совместных действий.',
    },
  },
  {
    id: 'rowPinning',
    tone: 'rows',
    icon: Pin,
    guide: 'features/rows',
    en: {
      title: 'Row pinning',
      description: 'Pin rows to the top or bottom of the grid.',
    },
    ru: {
      title: 'Закрепление строк',
      description: 'Закрепляйте строки сверху или снизу таблицы.',
    },
  },
  {
    id: 'rowExpanding',
    tone: 'rows',
    icon: ListCollapse,
    guide: 'features/rows',
    en: {
      title: 'Row expansion',
      description: 'Expand a row to see its children.',
    },
    ru: {
      title: 'Раскрытие строк',
      description: 'Раскрывайте строку, чтобы увидеть вложенные данные.',
    },
  },
  {
    id: 'treeLines',
    tone: 'rows',
    icon: GitFork,
    guide: 'features/rows',
    en: {
      title: 'Tree lines',
      description: 'Trace the branches between parent and child rows.',
    },
    ru: {
      title: 'Линии дерева',
      description: 'Показывайте связи между уровнями вложенности.',
    },
  },
  {
    id: 'rowDragging',
    tone: 'rows',
    icon: GripVertical,
    guide: 'features/rows',
    en: { title: 'Row dragging', description: 'Drag rows into a new order.' },
    ru: {
      title: 'Перенос строк',
      description: 'Меняйте порядок строк перетаскиванием.',
    },
  },
  {
    id: 'rowActions',
    tone: 'rows',
    icon: ListTodo,
    guide: 'features/rows',
    en: {
      title: 'Row actions',
      description: 'Put row actions in a dedicated column.',
    },
    ru: {
      title: 'Действия строки',
      description: 'Соберите действия строки в отдельной колонке.',
    },
  },
  {
    id: 'rowActionMenu',
    tone: 'rows',
    icon: EllipsisVertical,
    guide: 'features/rows',
    en: {
      title: 'Row action menu',
      description: 'Collapse row actions into a menu.',
    },
    ru: {
      title: 'Меню строки',
      description: 'Сворачивайте действия строки в компактное меню.',
    },
  },
  {
    id: 'contextMenu',
    tone: 'cells',
    icon: MousePointer2,
    guide: 'features/cells',
    en: {
      title: 'Context menu',
      description: 'Right-click to see the available actions.',
    },
    ru: {
      title: 'Контекстное меню',
      description: 'Открывайте доступные действия по правому клику.',
    },
  },
  {
    id: 'cellErrors',
    tone: 'error',
    icon: CircleAlert,
    guide: 'features/cells',
    en: {
      title: 'Cell errors',
      description: 'Show errors beside the affected values.',
    },
    ru: {
      title: 'Ошибки ячеек',
      description: 'Показывайте ошибки рядом с проблемными значениями.',
    },
  },
  {
    id: 'valueChangeFlash',
    tone: 'notice',
    icon: Zap,
    guide: 'features/cells',
    en: {
      title: 'Change flash',
      description: 'Highlight cells when their values change.',
    },
    ru: {
      title: 'Подсветка изменений',
      description: 'Подсвечивайте ячейки при обновлении значения.',
    },
  },
  {
    id: 'textWrap',
    tone: 'layout',
    icon: WrapText,
    guide: 'display/sizing',
    en: {
      title: 'Text wrapping',
      description: 'Wrap long text within a cell.',
    },
    ru: {
      title: 'Перенос текста',
      description: 'Переносите длинный текст внутри ячейки.',
    },
  },
  {
    id: 'columnSizing',
    tone: 'layout',
    icon: MoveHorizontal,
    guide: 'display/sizing',
    en: {
      title: 'Column sizing',
      description: 'Drag a column edge to resize it.',
    },
    ru: {
      title: 'Ширина колонок',
      description: 'Меняйте ширину колонки за её границу.',
    },
  },
  {
    id: 'columnDragging',
    tone: 'layout',
    icon: Columns3,
    guide: 'display/layout',
    en: {
      title: 'Column dragging',
      description: 'Drag headers to reorder columns.',
    },
    ru: {
      title: 'Перенос колонок',
      description: 'Перетаскивайте заголовки, чтобы переставить колонки.',
    },
  },
  {
    id: 'columnVisibility',
    tone: 'layout',
    icon: Eye,
    guide: 'display/layout',
    en: {
      title: 'Column visibility',
      description: 'Hide columns and bring them back.',
    },
    ru: {
      title: 'Видимость колонок',
      description: 'Скрывайте колонки и возвращайте их в таблицу.',
    },
  },
  {
    id: 'headerActionMenu',
    tone: 'layout',
    icon: ListPlus,
    guide: 'display/headers',
    en: {
      title: 'Header action menu',
      description: 'Collect header actions in one menu.',
    },
    ru: {
      title: 'Меню заголовка',
      description: 'Соберите действия заголовка в одном меню.',
    },
  },
  {
    id: 'columnTotals',
    tone: 'cells',
    icon: Sigma,
    guide: 'display/panels',
    en: {
      title: 'Column totals',
      description: 'Display totals beneath the columns.',
    },
    ru: {
      title: 'Итоги колонок',
      description: 'Выводите итоги под колонками таблицы.',
    },
  },
  {
    id: 'columnAggregation',
    tone: 'cells',
    icon: Calculator,
    guide: 'display/panels',
    en: {
      title: 'Aggregation',
      description: 'Choose how to calculate summary values.',
    },
    ru: {
      title: 'Агрегация',
      description: 'Выбирайте способ расчёта сводных значений.',
    },
  },
  {
    id: 'infiniteScroll',
    tone: 'data',
    icon: InfinityIcon,
    guide: 'data/pagination',
    en: {
      title: 'Infinite scroll',
      description: 'Load the next batch as the reader scrolls.',
    },
    ru: {
      title: 'Дозагрузка строк',
      description: 'Подгружайте следующую порцию строк при прокрутке.',
    },
  },
  {
    id: 'backToTop',
    tone: 'data',
    icon: ArrowUpToLine,
    guide: 'display/panels',
    en: { title: 'Back to top', description: 'Jump back to the first rows.' },
    ru: {
      title: 'К началу таблицы',
      description: 'Возвращайтесь к первым строкам одним нажатием.',
    },
  },
  {
    id: 'dataExport',
    tone: 'data',
    icon: FileDown,
    guide: 'features/data',
    en: { title: 'Data export', description: 'Export grid data to a file.' },
    ru: { title: 'Экспорт данных', description: 'Выгружайте таблицу в файл.' },
  },
  {
    id: 'failureLog',
    tone: 'error',
    icon: ClipboardX,
    guide: 'data/loading',
    en: { title: 'Failure log', description: 'Review operations that failed.' },
    ru: {
      title: 'Журнал ошибок',
      description: 'Просматривайте историю неудачных операций.',
    },
  },
  {
    id: 'unsavedChanges',
    tone: 'notice',
    icon: NotebookPen,
    guide: 'features/cells',
    en: {
      title: 'Unsaved changes',
      description: 'Review, apply or discard pending edits.',
    },
    ru: {
      title: 'Черновики',
      description: 'Применяйте или сбрасывайте накопленные правки.',
    },
  },
  {
    id: 'serverRowModel',
    tone: 'data',
    icon: Server,
    guide: 'features/data',
    en: {
      title: 'Server-side data',
      description: 'Fetch rows from the server on demand.',
    },
    ru: {
      title: 'Серверные данные',
      description: 'Запрашивайте строки у сервера по мере необходимости.',
    },
  },
]
