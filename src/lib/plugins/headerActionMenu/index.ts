/**
 * Плагин схлопывания кнопок заголовка в кебаб-меню на `definePlugin`. Не
 * вносит фичи/слота — лишь объявляет `actionMenu` для слотов заголовка; зона действий
 * грида решает подачу (инлайн/кебаб) поверх дескрипторов SlotAction.
 */
import type { ComponentType } from 'react'
import type { HeaderActionMenuProps } from '../../core/headerActions/types'
import { ProductHeaderMenuHost } from '../../shared/ProductActionMenu'
import { definePlugin } from '../../core/definePlugin'
import type { HeaderActionSlot } from '../../core/headerActions'
import { menuSlotsOf, noSlotActionsReason } from '../../core/pluginDiagnostics'

export interface HeaderActionMenuOptions {
  /** Replace the trigger and popup of the collapsed header menu together. */
  components?: { Menu?: ComponentType<HeaderActionMenuProps> }
  enabled?: boolean
  /** `auto` — by threshold; `always` — always. `auto` by default. */
  mode?: 'auto' | 'always'
  /** Collapse threshold for `auto` (3 by default). */
  threshold?: number
  /** Header slots (`['rightHeaderSlot']` by default). */
  slots?: HeaderActionSlot[]
}

export const DEFAULT_HEADER_ACTION_MENU = {
  mode: 'auto',
  threshold: 3,
} as const satisfies HeaderActionMenuOptions

const buildHeaderActionMenu = definePlugin<
  Omit<HeaderActionMenuOptions, 'components'>
>()({
  id: 'headerActionMenu',
  diagnose: table =>
    noSlotActionsReason(
      table,
      menuSlotsOf(table, ['leftHeaderSlot', 'rightHeaderSlot']),
    ),
  features: {},
  actionMenu: o => ({
    mode: o.mode ?? DEFAULT_HEADER_ACTION_MENU.mode,
    threshold: o.threshold ?? DEFAULT_HEADER_ACTION_MENU.threshold,
    slots: o.slots ?? ['rightHeaderSlot'],
  }),
})

/** Collapse header actions, optionally presenting them with product components. */
export function headerActionMenu({
  components,
  ...options
}: HeaderActionMenuOptions = {}) {
  const entry = buildHeaderActionMenu(options)
  if (components?.Menu)
    entry.views = { Menu: components.Menu, MenuHost: ProductHeaderMenuHost }
  return entry
}
