/**
 * Плагин схлопывания действий СТРОКИ (`actionRowSlot`) в кебаб-меню на
 * `definePlugin`. Как headerActionMenu — только декларация `actionMenu`.
 */
import { definePlugin } from '../../core/definePlugin'
import { noSlotActionsReason } from '../../core/pluginDiagnostics'
import type { ComponentType } from 'react'
import type { RowActionMenuProps } from '../../core/headerActions/types'
import { ProductRowMenuHost } from '../../shared/ProductActionMenu'

export interface RowActionMenuOptions {
  /** Replace the trigger and popup of the collapsed row menu together. */
  components?: { Menu?: ComponentType<RowActionMenuProps> }
  enabled?: boolean
  /** `auto` — by threshold; `always` — always. `auto` by default. */
  mode?: 'auto' | 'always'
  /** Collapse threshold for `auto` (2 by default — more aggressive than headers). */
  threshold?: number
}

export const DEFAULT_ROW_ACTION_MENU = {
  mode: 'auto',
  threshold: 2,
} as const satisfies RowActionMenuOptions

const buildRowActionMenu = definePlugin<
  Omit<RowActionMenuOptions, 'components'>
>()({
  id: 'rowActionMenu',
  diagnose: table => noSlotActionsReason(table, ['actionRowSlot']),
  features: {},
  actionMenu: o => ({
    mode: o.mode ?? DEFAULT_ROW_ACTION_MENU.mode,
    threshold: o.threshold ?? DEFAULT_ROW_ACTION_MENU.threshold,
    slots: ['actionRowSlot'],
  }),
})

/** Collapse row actions, optionally presenting the menu with product components. */
export function rowActionMenu({
  components,
  ...options
}: RowActionMenuOptions = {}) {
  const entry = buildRowActionMenu(options)
  if (components?.Menu)
    entry.views = { Menu: components.Menu, MenuHost: ProductRowMenuHost }
  return entry
}
