import type { StubsOverride } from '../core/stubs'
import type { ShortcutSection } from '../core/keyboardShortcut'
import type { CSSProperties } from 'react'

import type {
  ExactLabelDictionary,
  LabelDictionary,
} from '../core/localization'
import type { ColorMode, ContrastMode } from '../ui/theme'
import type { GridPortalContainer } from '../ui/theme/portalContainer'
import type { UiComponents } from '../ui/components'
import type { TableIcons } from '../ui/icons'
import type { PluginDiagnostic } from '../core/pluginDiagnostics'

/**
 * The table from `useCreateTable` (ADR 0091): typed by shape, without TanStack parameters — a
 * table with specific plugins and data isn't assignable to `Table<any, any>`.
 */
export interface DataGridTable {
  getPluginDiagnostics: () => PluginDiagnostic[]
}

/** Current grid shortcuts and the persistent focus target for a product-owned help dialog. */
export interface KeyboardShortcutsRequest {
  returnFocusTo: HTMLElement
  title: string
  /** Localized separator between alternative bindings. */
  or: string
  /** Formats the number of additional bindings in the current locale. */
  moreBindings: (count: number) => string
  shortcuts: readonly {
    section: ShortcutSection
    label: string
    text: string
    /** Individual bindings formatted for the grid's platform. */
    bindings: readonly string[]
    aria: string
  }[]
}

export interface DataGridProps<D extends LabelDictionary = LabelDictionary> {
  /** The table instance returned by useCreateTable. */
  table: DataGridTable
  /**
   * Theme (ADR 0090): 'auto' follows `.dark` on an ancestor, 'light' and 'dark' are fixed.
   * @default 'auto'
   */
  colorMode?: ColorMode
  /**
   * Increased contrast (ADR 0088): 'auto' follows the system setting prefers-contrast: more,
   * 'more' — always, 'standard' — never.
   * @default 'auto'
   */
  contrast?: ContrastMode
  /** Overrides the table's icons. */
  icons?: Partial<TableIcons>
  /** Component adapters scoped to this grid and its portals. */
  components?: UiComponents
  /** Open product shortcut help instead of the built-in sheet. Restore focus when it closes. */
  onOpenShortcuts?: (request: KeyboardShortcutsRequest) => void
  /** Mount floating controls in this element or ref inside the app theme and outside the scroll area. */
  portalContainer?: GridPortalContainer
  /**
   * Table labels: a template string with `{name}` or a function; word forms use
   * `<key>_<form>` keys (ADR 0132).
   */
  localization?: ExactLabelDictionary<D>
  /**
   * number — height in px; string — in percent (50%, 100%); auto — a flexbox container with
   * flex: 1.
   */
  height?: number | string | 'auto'
  /** number — max height in px; string — in percent. */
  maxHeight?: number | string
  /**
   * Custom empty-table stubs by reason (ADR 0123): `noData`, `noColumns`, `columnsHidden`,
   * `filtered`, `loadError` and plugin reasons — a node or a function of `{ action, error }`.
   * The grid decides which stub to show.
   */
  stubs?: StubsOverride
  /** Extra CSS class on the grid wrapper (the one with `.data-grid-theme`). */
  className?: string
  /** Inline style of the grid wrapper (per-instance theme token overrides). */
  style?: CSSProperties
}
