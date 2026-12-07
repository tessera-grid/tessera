/**
 * Модель пунктов меню действий: её строит ядро (`useMenuItemGroups`), рисует кит
 * (`ui/Popup/MenuItems`). Подписи, признаки и обработчики уже решены.
 */
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'

export interface MenuItemModel {
  key: string
  actionId: string
  itemId: string
  icon?: ReactNode
  label: string
  /** Opens a nested section. Expose it with aria-haspopup. */
  section: boolean | 'dialog'
  hint?: string
  /** Keyboard shortcut in platform-specific display and ARIA formats. */
  shortcut?: { text: string; aria: string }
  /** Secondary text describing what happens on selection. */
  caption?: string
  /** Marks an irreversible action for danger styling. */
  tone?: 'danger'
  /** A checkable menu item that stays open when selected. */
  checkbox: boolean
  active: boolean
  disabled: boolean
  pending: boolean
  failed: boolean
  checkFailed: boolean
  done: boolean
  locked: boolean
  closeOnClick: boolean
  /** Full error message or reason the action is blocked. */
  tooltip?: string
  description?: string
  onClick: (event: MouseEvent<HTMLElement>) => void
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
  preload?: () => void
}

/** Пункт меню ручки перетаскивания или грипа ширины (ADR 0034). */
export interface HandleMenuItemModel {
  id: string
  label: string
  disabled?: boolean
  onSelect: () => void
  /** Пункты раздела: пункт открывает их, а не выполняется. */
  items?: HandleMenuItemModel[]
}

export interface MenuGroupModel {
  key: string
  label?: string
  divided: boolean
  items: MenuItemModel[]
}

/** Уровень меню с разделами для вида (ADR 0079). */
export interface MenuLevelModel<TAction = unknown> {
  path: readonly string[]
  title?: string
  closeOnSelect?: boolean
  items:
    | { status: 'loading' }
    | { status: 'done'; items: TAction[] }
    | { status: 'failed'; error: unknown }
}
