import type { ComponentType } from 'react'
import type { MenuGroupModel } from '../../util/menuModel'
import type { RowActionMenuProps } from '../../core/headerActions/types'

/** A product surface mounted while the cell context menu is open. */
export interface CellContextMenuProps {
  rowId: string
  columnId: string
  /** Viewport coordinates of the pointer or the active cell's center. */
  anchor: { x: number; y: number }
  label: string
  groups: readonly MenuGroupModel[]
  section: RowActionMenuProps['section']
  /** Request focus on the originating cell when dismissing with Escape. */
  onClose: (options?: { restoreFocus?: boolean }) => void
}

/** Options of the contextMenu plugin (ADR 0030). */
export interface ContextMenuOptions {
  /** `false` — the plugin is present but inert (the browser's native menu). */
  enabled?: boolean
  /** Product presentation of the entire cell menu. */
  components?: { Menu?: ComponentType<CellContextMenuProps> }
}
