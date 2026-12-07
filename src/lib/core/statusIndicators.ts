import type { StatusBarComponentProps } from './createSlots'
import type { TableLabels } from './localization'

/** An active status and its optional, currently reachable source. */
export interface StatusIndicatorValue {
  /** Table icon key shown alongside the label in the summary. */
  icon?: string
  label: string
  value: string | number
  detail?: string
  /** Optional settings destination. The grid exposes the link when that section is reachable. */
  settingsSection?: string
  openSource?: (origin: HTMLElement) => void
}

/** A plugin-owned status. Return undefined while it has nothing to report. */
export interface StatusIndicator {
  id: string
  slices: readonly string[]
  read: (
    table: StatusBarComponentProps['table'],
    labels: TableLabels,
  ) => StatusIndicatorValue | undefined
}
