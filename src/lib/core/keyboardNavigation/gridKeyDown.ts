import { bodyEdgeCount, navigationRowsOf } from '../bodyEdges'
/**
 * Обработчик клавиш корня грида в режиме навигации (фокус на ячейке): стрелки,
 * действия плагинов, вход в режим действия, Tab-выход, синхронизация с выделением.
 */
import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react'

import { setPluginState } from '../definePlugin'
import { getDisplayColumns } from '../displayColumns'
import { isFooterInline } from '../footer'
import { keyComboOf, runKeyboardAction } from '../keyboardActions'
import {
  type KeyboardPlatform,
  anyModifier,
  keyboardPlatformOf,
  keyboardShortcutsEnabled,
  primaryModifier,
} from '../keyboardPlatform'
import {
  ACTION_KEYS,
  findKeyboardAction,
  getCellWidgets,
  handleActionModeKey,
  isContextMenuKey,
  openContextMenuAt,
  resolveActionTarget,
  resolveRowFocusKey,
  restoreFocusIfLost,
} from './actions'
import { batch } from '@tanstack/react-store'

import { notifyActiveCellChange, runNavigationKeys } from '../bodyContributions'
import { applyFollow, trackingOf } from './focus'
import { getPageRows } from './geometry'
import { skipHeaderSpans } from './header'
import {
  ARROW_DIRECTIONS,
  KEYBOARD_NAVIGATION,
  reportNavigation,
  NAV_BODY_END_ATTR,
  NAV_TARGET_SELECTOR,
  type NavTable,
  ROW_FOCUS_COLUMN,
  getNavRowCount,
  isFooterRowIndex,
  isTreeGrid,
  resolveActive,
} from './model'
import { resolveNavigationKey } from './resolveKey'

interface GridKeyDownContext {
  table: unknown
  getScrollElement: () => HTMLElement | null
  guardBeforeRef: RefObject<HTMLDivElement | null>
  guardAfterRef: RefObject<HTMLDivElement | null>
}

export const handleGridKeyDown = (
  event: ReactKeyboardEvent<HTMLElement>,
  {
    table,
    getScrollElement,
    guardBeforeRef,
    guardAfterRef,
  }: GridKeyDownContext,
) => {
  const target = event.target as HTMLElement
  const cell = target.closest?.<HTMLElement>(NAV_TARGET_SELECTOR)
  if (!cell) {
    return
  }
  if (cell !== target) {
    handleActionModeKey(event, cell, table)
    return
  }

  const t = table as NavTable
  const modified = anyModifier(event)
  const platform = keyboardPlatformOf(table)
  trackingOf(t).follow = undefined

  // Tab — выход из грида: фокус на стража, нативный обход продолжится от него.
  if (event.key === 'Tab' && !modified) {
    const guard = event.shiftKey
      ? guardBeforeRef.current
      : guardAfterRef.current
    guard?.focus({ preventScroll: true })
    return
  }

  const shortcuts = keyboardShortcutsEnabled(t)
  if (!shortcuts && (modified || event.shiftKey)) return

  // Клавиша меню — событие `contextmenu` на ячейке: меню открывает тот, кто его слушает.
  if (isContextMenuKey(event, platform)) {
    if (openContextMenuAt(cell)) event.preventDefault()
    return
  }

  const active = resolveActive(t, t.store.get())

  // Фокус на строке treegrid: свои клавиши, действия ячеек не применяются.
  if (active.columnIndex === ROW_FOCUS_COLUMN) {
    if (modified || event.shiftKey) {
      return
    }
    const next = resolveRowFocusKey(t, active, event)
    if (next || ACTION_KEYS.has(event.key)) {
      event.preventDefault()
    }
    if (next && next !== 'handled') {
      trackingOf(t).pending = true
      reportNavigation(t, 'moveActiveCell', 'keyboard', () => ({
        from: active,
        to: next,
      }))
      setPluginState(t, KEYBOARD_NAVIGATION, next)
    }
    return
  }
  // `←` на первой ячейке строки treegrid — фокус на саму строку.
  if (
    event.key === 'ArrowLeft' &&
    !modified &&
    !event.shiftKey &&
    active.columnIndex === 0 &&
    active.rowIndex >= 0 &&
    !isFooterRowIndex(t, active.rowIndex) &&
    isTreeGrid(t)
  ) {
    event.preventDefault()
    trackingOf(t).pending = true
    reportNavigation(t, 'moveActiveCell', 'keyboard', () => ({
      from: active,
      to: { rowIndex: active.rowIndex, columnIndex: ROW_FOCUS_COLUMN },
    }))
    setPluginState(t, KEYBOARD_NAVIGATION, {
      rowIndex: active.rowIndex,
      columnIndex: ROW_FOCUS_COLUMN,
    })
    return
  }

  // Ctrl+Enter — к кнопкам ячейки без её действия: замена F2 (KB12).
  if (
    event.key === 'Enter' &&
    primaryModifier(event, platform) &&
    !event.altKey &&
    !event.shiftKey
  ) {
    event.preventDefault()
    enterActionMode(t, cell)
    return
  }

  if (ACTION_KEYS.has(event.key) && !modified) {
    if (!shortcuts) {
      if (event.key !== ' ' && getCellWidgets(cell).length) {
        event.preventDefault()
        enterActionMode(t, cell)
      }
      return
    }
    // Пробел не должен прокручивать контейнер, даже если действия нет.
    event.preventDefault()
    const actionTarget = resolveActionTarget(t, active)
    // Shift+Space — своё действие (выбор строки, WAI-ARIA APG), не пробел ячейки (ADR 0175, ED20).
    const key = event.key === ' ' && event.shiftKey ? 'Shift+ ' : event.key
    const action = actionTarget && findKeyboardAction(t, actionTarget, key)
    if (action && actionTarget) {
      runKeyboardAction(t, action, actionTarget.ctx, event)
      restoreFocusIfLost(cell)
      return
    }
    if (event.key !== ' ' && !event.shiftKey) {
      enterActionMode(t, cell)
    }
    return
  }

  // Сочетания с Alt — действия плагинов (перестановка строк/колонок, ADR 0031).
  if (event.altKey) {
    const actionTarget = resolveActionTarget(t, active)
    const action =
      actionTarget && findKeyboardAction(t, actionTarget, keyComboOf(event))
    if (action && actionTarget) {
      event.preventDefault()
      trackingOf(t).follow = {
        rowId:
          active.rowIndex >= 0
            ? navigationRowsOf(t).at(active.rowIndex)?.id
            : undefined,
        columnId: getDisplayColumns(t).ids[active.columnIndex],
      }
      runKeyboardAction(t, action, actionTarget.ctx, event)
      applyFollow(t)
      return
    }
    // Без действия плагина Alt+↑/↓ листают на экран (KB13).
    const altPage =
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      (event.key === 'ArrowUp' || event.key === 'ArrowDown')
    if (!altPage) {
      return
    }
  }

  // Клавишу сначала берут плагины (ADR 0170, §4): выделение — Shift со стрелками и
  // листанием, Ctrl+Shift+Home и End, Ctrl+A.
  // Листание вверх — PageUp и Alt+↑ (KB13); место на экран — от активной строки (ADR 0218, §7).
  const pageUp =
    event.key === 'PageUp' || (event.altKey && event.key === 'ArrowUp')
  const pageRows = getPageRows(getScrollElement(), {
    table: t,
    rowIndex: active.rowIndex,
    direction: pageUp ? -1 : 1,
  })
  if (shortcuts && runNavigationKeys(t as never, event, { active, pageRows })) {
    event.preventDefault()
    return
  }
  // Без плагина Ctrl+A — браузеру, Shift со стрелкой ячейку не двигает.
  if (isSelectAllKey(event, platform)) {
    return
  }
  if (event.shiftKey && !event.altKey && ARROW_DIRECTIONS[event.key]) {
    return
  }

  // Строка за последней строкой тела (ошибка догрузки, ADR 0081) — в порядке экрана:
  // `↓` с последней строки, а под незакреплённым футером — с футера; над закреплённым
  // футером в неё же ведёт `↑` с футера (ADR 0118, §3).
  const lastBodyRow = navigationRowsOf(t).count() - 1
  const inlineFooter = isFooterInline(t)
  if (
    !modified &&
    ((event.key === 'ArrowDown' &&
      active.rowIndex === lastBodyRow + (inlineFooter ? 1 : 0)) ||
      (event.key === 'ArrowUp' &&
        !inlineFooter &&
        isFooterRowIndex(t, active.rowIndex)))
  ) {
    const bodyEnd = event.currentTarget.querySelector<HTMLElement>(
      `[${NAV_BODY_END_ATTR}]`,
    )
    if (bodyEnd) {
      event.preventDefault()
      bodyEnd.focus()
      return
    }
  }

  const resolved = resolveNavigationKey(active, event, {
    platform,
    rowCount: getNavRowCount(t),
    columnCount: getDisplayColumns(t).ids.length,
    pageRows,
    headerRowCount: t.getHeaderGroups().length,
  })
  if (!resolved) {
    return
  }
  if (
    primaryModifier(event, platform) &&
    (event.key === 'Home' || event.key === 'End')
  ) {
    if (bodyEdgeCount(t))
      resolved.rowIndex = event.key === 'Home' ? 0 : lastBodyRow
  }
  // Прыжки (Ctrl/Alt+стрелка) приземляются как PageUp/Home — без обхода спанов.
  const next = skipHeaderSpans(t, active, resolved, modified ? '' : event.key)
  // Навигационная клавиша не должна прокручивать контейнер нативно.
  event.preventDefault()
  // Запись вкладчиков клавиш и активная ячейка — одним оповещением подписчиков (CH15).
  batch(() => {
    notifyActiveCellChange(t as never, next)
    if (
      next.rowIndex === active.rowIndex &&
      next.columnIndex === active.columnIndex
    ) {
      return
    }
    trackingOf(t).pending = true
    reportNavigation(t, 'moveActiveCell', 'keyboard', () => ({
      from: active,
      to: next,
    }))
    setPluginState(t, KEYBOARD_NAVIGATION, next)
  })
}

/** Ctrl/Cmd+A — по коду клавиши, на любой раскладке (ADR 0220, KC1). */
const isSelectAllKey = (
  event: { code: string } & Modifiers,
  platform: KeyboardPlatform,
) =>
  primaryModifier(event, platform) &&
  !event.altKey &&
  !event.shiftKey &&
  event.code === 'KeyA'

interface Modifiers {
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  shiftKey: boolean
}

/** Вход в режим действия — фокус на первый виджет ячейки. */
const enterActionMode = (t: NavTable, cell: HTMLElement) => {
  const widget = getCellWidgets(cell)[0]
  if (!widget) return
  reportNavigation(t, 'enterActionMode', 'keyboard')
  widget.focus()
}
