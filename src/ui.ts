export {
  useGridPortalContainer,
  type GridPortalContainer,
} from './lib/ui/theme/portalContainer'
export {
  useUiComponent,
  type UiComponents,
  type UiAdapterProps,
  type UiRoleComponent,
  type UiRoleProps,
  type UiSkeletonGeometry,
} from './lib/ui/components'
export {
  CellButton,
  type CellButtonProps,
} from './lib/ui/CellButton/CellButton'
export { RowButton, type RowButtonProps } from './lib/ui/RowButton/RowButton'
export { Button, type ButtonProps } from './lib/ui/Button'
export { TextLink } from './lib/ui/TextLink/TextLink'
export {
  IconButton,
  type ActiveProps,
  type DerivedButtonProps,
  type ToneProps,
  type IconButtonProps,
} from './lib/ui/IconButton'
export {
  Segments,
  SegmentedLinks,
  type SegmentedLinksProps,
  type SegmentOption,
  type SegmentsProps,
} from './lib/ui/Segments'
export { Skeleton, type SkeletonProps } from './lib/ui/Skeleton'
export { Stub, type StubProps } from './lib/ui/Stub'
export { Switch, type SwitchProps } from './lib/ui/Switch'
export { ToolbarButton, type ToolbarButtonProps } from './lib/ui/ToolbarButton'

// Контролы встроенных плагинов — для сборки своих колонок/слотов в их визуале.
// Импортируются с конкретных файлов; сами контролы UI-агностичны.
export {
  SortButton,
  type SortButtonProps,
} from './lib/plugins/columnSorting/SortButton'
export {
  PinButton,
  type PinButtonProps,
} from './lib/plugins/columnPinning/PinButton'
export {
  ResizeHandler,
  type ResizeSplitterProps,
} from './lib/plugins/columnSizing/ResizeHandler'
export { Checkbox, type CheckboxProps } from './lib/ui/Checkbox/Checkbox'
export {
  ExpandButton,
  type ExpandButtonProps,
} from './lib/plugins/rowExpanding/ExpandButton'
export {
  GroupButton,
  type GroupButtonProps,
} from './lib/plugins/rowGrouping/GroupButton'

// Types that public signatures reference (ADR 0113, DC7): the API reference links to them.
export type {
  CellIssueAction,
  CellIssueDetail,
  CellIssueProps,
} from './lib/ui/CellIssue/CellIssue'
export type { BubbleProps } from './lib/ui/Bubble/Bubble'
export type { QuestionProps } from './lib/ui/Question'
export type { StatusIconProps } from './lib/ui/StatusIcon/StatusIcon'
export type { TooltipSide } from './lib/ui/Tooltip/Tooltip'
export { useNestedPopupRef } from './lib/ui/Popup/nestedPopup'
