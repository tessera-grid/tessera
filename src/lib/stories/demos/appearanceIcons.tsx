import type { SvgIconComponent } from '@mui/icons-material'
import AccountTree from '@mui/icons-material/AccountTree'
import ArrowDownward from '@mui/icons-material/ArrowDownward'
import ArrowUpward from '@mui/icons-material/ArrowUpward'
import Article from '@mui/icons-material/Article'
import Check from '@mui/icons-material/Check'
import CheckBox from '@mui/icons-material/CheckBox'
import CheckBoxOutlineBlank from '@mui/icons-material/CheckBoxOutlineBlank'
import CheckCircle from '@mui/icons-material/CheckCircle'
import ChevronLeft from '@mui/icons-material/ChevronLeft'
import ChevronRight from '@mui/icons-material/ChevronRight'
import Close from '@mui/icons-material/Close'
import CompareArrows from '@mui/icons-material/CompareArrows'
import DragIndicator from '@mui/icons-material/DragIndicator'
import Edit from '@mui/icons-material/Edit'
import EditNote from '@mui/icons-material/EditNote'
import Error from '@mui/icons-material/Error'
import ExpandMore from '@mui/icons-material/ExpandMore'
import FileDownload from '@mui/icons-material/FileDownload'
import FilterAlt from '@mui/icons-material/FilterAlt'
import FirstPage from '@mui/icons-material/FirstPage'
import Functions from '@mui/icons-material/Functions'
import FormatListBulleted from '@mui/icons-material/FormatListBulleted'
import History from '@mui/icons-material/History'
import Info from '@mui/icons-material/Info'
import KeyboardDoubleArrowDown from '@mui/icons-material/KeyboardDoubleArrowDown'
import KeyboardDoubleArrowUp from '@mui/icons-material/KeyboardDoubleArrowUp'
import LastPage from '@mui/icons-material/LastPage'
import Lock from '@mui/icons-material/Lock'
import MoreVert from '@mui/icons-material/MoreVert'
import MyLocation from '@mui/icons-material/MyLocation'
import WidthNormal from '@mui/icons-material/WidthNormal'
import PushPin from '@mui/icons-material/PushPin'
import Redo from '@mui/icons-material/Redo'
import Refresh from '@mui/icons-material/Refresh'
import Remove from '@mui/icons-material/Remove'
import ReportProblem from '@mui/icons-material/ReportProblem'
import RestartAlt from '@mui/icons-material/RestartAlt'
import Schedule from '@mui/icons-material/Schedule'
import Search from '@mui/icons-material/Search'
import Stop from '@mui/icons-material/Stop'
import TableRows from '@mui/icons-material/TableRows'
import TaskAlt from '@mui/icons-material/TaskAlt'
import Tune from '@mui/icons-material/Tune'
import Undo from '@mui/icons-material/Undo'
import UnfoldMore from '@mui/icons-material/UnfoldMore'
import VerticalAlignTop from '@mui/icons-material/VerticalAlignTop'
import ViewColumn from '@mui/icons-material/ViewColumn'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import {
  AdjustmentsHorizontalIcon,
  ArrowDownIcon,
  ArrowDownTrayIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  ArrowUpIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  ArrowsRightLeftIcon,
  Bars3Icon,
  CalculatorIcon,
  CheckBadgeIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDoubleDownIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  ChevronDoubleUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpDownIcon,
  ClockIcon,
  DocumentTextIcon,
  EllipsisVerticalIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  EyeSlashIcon,
  FunnelIcon,
  InformationCircleIcon,
  ListBulletIcon,
  LockClosedIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  MinusIcon,
  PencilSquareIcon,
  RectangleGroupIcon,
  StopIcon,
  TableCellsIcon,
  ViewColumnsIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import type { IconComponent, TableIcons } from '../../../index'

// Material SvgIcon sizes itself in em; forward the dimensions requested by the grid.
const material = (Icon: SvgIconComponent): IconComponent =>
  function MaterialIcon({ width, height, ...rest }) {
    return <Icon {...rest} style={{ width, height }} />
  }

export const materialIcons: TableIcons = {
  drag: material(DragIndicator),
  sort: material(UnfoldMore),
  sortAsc: material(ArrowUpward),
  sortDesc: material(ArrowDownward),
  pin: material(PushPin),
  pinned: material(PushPin),
  group: material(AccountTree),
  grouped: material(AccountTree),
  summary: material(Functions),
  expand: material(ChevronRight),
  expanded: material(ExpandMore),
  expandAll: material(KeyboardDoubleArrowDown),
  collapseAll: material(KeyboardDoubleArrowUp),
  checkboxOutline: material(CheckBoxOutlineBlank),
  checkboxChecked: material(Check),
  checkboxIndeterminate: material(Remove),
  menu: material(MoreVert),
  edit: material(Edit),
  columns: material(ViewColumn),
  viewSettings: material(Tune),
  statusSummary: material(FormatListBulleted),
  download: material(FileDownload),
  filter: material(FilterAlt),
  filterActive: material(FilterAlt),
  search: material(Search),
  clear: material(Close),
  info: material(Info),
  hideColumn: material(VisibilityOff),
  clearColumnTransforms: material(RestartAlt),
  firstPage: material(FirstPage),
  previousPage: material(ChevronLeft),
  nextPage: material(ChevronRight),
  lastPage: material(LastPage),
  previousMonth: material(ChevronLeft),
  nextMonth: material(ChevronRight),
  chooseTime: material(Schedule),
  saveFailed: material(Error),
  actionFailed: material(Error),
  cancelAction: material(Stop),
  pasteConfirm: material(Check),
  loadMoreFailed: material(Error),
  retry: material(Refresh),
  emptyState: material(TableRows),
  loadFailed: material(Error),
  alertSuccess: material(CheckCircle),
  alertNeutral: material(Info),
  backToTop: material(VerticalAlignTop),
  failureLog: material(ReportProblem),
  failureShow: material(MyLocation),
  failureLogEmpty: material(TaskAlt),
  unsavedChanges: material(EditNote),
  draftApply: material(Check),
  draftDiscard: material(Close),
  unsavedChangesEmpty: material(TaskAlt),
  undo: material(Undo),
  redo: material(Redo),
  editHistory: material(History),
  editHistoryEmpty: material(History),
  backToStart: material(FirstPage),
  actionBlocked: material(Lock),
  submenu: material(ChevronRight),
  menuBack: material(ChevronLeft),
  autosizeColumn: material(WidthNormal),
  autosizeAllColumns: material(CompareArrows),
  exportRowsAll: material(TableRows),
  exportRowsView: material(Visibility),
  exportRowsPage: material(Article),
  exportRowsSelected: material(CheckBox),
  exportColumnsVisible: material(Visibility),
  exportColumnsAll: material(ViewColumn),
}

export const heroIcons: TableIcons = {
  drag: Bars3Icon,
  sort: ChevronUpDownIcon,
  sortAsc: ArrowUpIcon,
  sortDesc: ArrowDownIcon,
  pin: MapPinIcon,
  pinned: MapPinIcon,
  group: RectangleGroupIcon,
  grouped: RectangleGroupIcon,
  summary: CalculatorIcon,
  expand: ChevronRightIcon,
  expanded: ChevronDownIcon,
  expandAll: ChevronDoubleDownIcon,
  collapseAll: ChevronDoubleUpIcon,
  checkboxOutline: StopIcon,
  checkboxChecked: CheckIcon,
  checkboxIndeterminate: MinusIcon,
  menu: EllipsisVerticalIcon,
  edit: PencilSquareIcon,
  columns: ViewColumnsIcon,
  viewSettings: AdjustmentsHorizontalIcon,
  statusSummary: ListBulletIcon,
  download: ArrowDownTrayIcon,
  filter: FunnelIcon,
  filterActive: FunnelIcon,
  search: MagnifyingGlassIcon,
  clear: XMarkIcon,
  info: InformationCircleIcon,
  hideColumn: EyeSlashIcon,
  clearColumnTransforms: ArrowPathIcon,
  firstPage: ChevronDoubleLeftIcon,
  previousPage: ChevronLeftIcon,
  nextPage: ChevronRightIcon,
  lastPage: ChevronDoubleRightIcon,
  previousMonth: ChevronLeftIcon,
  nextMonth: ChevronRightIcon,
  chooseTime: ClockIcon,
  saveFailed: ExclamationCircleIcon,
  actionFailed: ExclamationCircleIcon,
  cancelAction: StopIcon,
  pasteConfirm: CheckIcon,
  loadMoreFailed: ExclamationCircleIcon,
  retry: ArrowPathIcon,
  emptyState: TableCellsIcon,
  loadFailed: ExclamationCircleIcon,
  alertSuccess: CheckCircleIcon,
  alertNeutral: InformationCircleIcon,
  backToTop: ArrowUpIcon,
  failureLog: ExclamationTriangleIcon,
  failureShow: MapPinIcon,
  failureLogEmpty: CheckCircleIcon,
  unsavedChanges: PencilSquareIcon,
  draftApply: CheckIcon,
  draftDiscard: XMarkIcon,
  unsavedChangesEmpty: CheckCircleIcon,
  undo: ArrowUturnLeftIcon,
  redo: ArrowUturnRightIcon,
  editHistory: ClockIcon,
  editHistoryEmpty: ClockIcon,
  backToStart: ArrowLeftIcon,
  actionBlocked: LockClosedIcon,
  submenu: ChevronRightIcon,
  menuBack: ChevronLeftIcon,
  autosizeColumn: ArrowsRightLeftIcon,
  autosizeAllColumns: ArrowsRightLeftIcon,
  exportRowsAll: TableCellsIcon,
  exportRowsView: EyeIcon,
  exportRowsPage: DocumentTextIcon,
  exportRowsSelected: CheckBadgeIcon,
  exportColumnsVisible: EyeIcon,
  exportColumnsAll: ViewColumnsIcon,
}
