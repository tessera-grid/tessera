// ActionInlineMenu: инлайн-действие как мини-меню (поповер) — сама иконка-кнопка
// служит триггером, раскрывая menuItems тем же телом, что и кебаб. Применяется при
// неоднозначном инлайн-клике (закрепление при обеих сторонах, inlineAsMenu).
import { useUiComponent } from '../../ui/components'
import { useEffect } from 'react'

import { Menu } from '@base-ui/react/menu'
import clsx from 'clsx'

import { useLocalization } from '../../core/localization'
import { IconButton as BuiltinIconButton } from '../../ui/IconButton'
import { HiddenButtonContext } from '../../ui/IconButton/iconReveal'
import { type SlotAction, toneOf } from '../../core/headerActions'
import { ActionMenuPopup } from './ActionMenuPopup'
import { useLatest } from '../../util/useLatest'
import { useCloseOnGridScroll } from '../../ui/Popup/useCloseOnGridScroll'
import { useClosingVisible } from './useClosingVisible'
import { GRID_SCROLL_REASON, useMenuLeave } from '../../ui/Popup/useMenuLeave'
import {
  useAvailabilityChecks,
  useMenuSections,
} from '../../core/headerActions'
import { useStateWhileOpen } from '../../core/headerActions/useStateWhileOpen'

import '../../ui/cellControls/buttonVisibility.css'
import { actionLook } from './actionLook'

export interface ActionInlineMenuProps {
  action: SlotAction
  context: any
  variant?: 'cell' | 'row'
  open: boolean
  onOpenChange: (open: boolean) => void
}

export const ActionInlineMenu = ({
  action,
  context,
  variant = 'cell',
  open,
  onOpenChange,
}: ActionInlineMenuProps) => {
  const IconButton = useUiComponent('IconButton', BuiltinIconButton)
  const labels = useLocalization()
  const [visible, onOpenChangeComplete] = useClosingVisible(open)
  useStateWhileOpen(context.table, visible)
  // Действие с разделом: мини-меню открывается сразу в нём (ADR 0079).
  const section = action.submenu ? action : undefined
  const checks = useAvailabilityChecks()
  const { extend } = checks
  const sections = useMenuSections([action], context, labels, section, items =>
    extend(items, context),
  )
  // Открытие (и первое — через ленивую заглушку): сессия проверок и загрузка раздела.
  const opened = useLatest(() => {
    if (!section) return
    checks.start([], context)
    sections.prime()
  })
  useEffect(() => {
    if (open) opened.current()
  }, [open, opened])

  const leave = useMenuLeave()
  const onMenuOpenChange = (next: boolean, details?: { reason?: string }) => {
    leave.track(next, details?.reason)
    if (!next && details?.reason === 'escape-key' && sections.back()) return
    if (!next) {
      checks.stop()
      sections.abort()
    }
    onOpenChange(next)
  }

  useCloseOnGridScroll(open, () =>
    onMenuOpenChange(false, { reason: GRID_SCROLL_REASON }),
  )

  const { active, draft, shown, label, ariaLabel } = actionLook(
    action,
    context,
    labels,
  )

  const button = (
    <Menu.Trigger
      render={
        // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
        <IconButton
          className={action.className?.(context)}
          active={active}
          draft={draft}
          tone={toneOf(action, context)}
          count={action.count?.(context)}
          label={label}
          aria-label={ariaLabel}
        >
          {action.icon(context)}
        </IconButton>
      }
    />
  )

  const hiddenClass =
    variant === 'row' ? 'row__button--hidden' : 'cell__button--hidden'
  const wrapperBase = variant === 'row' ? 'row__button' : 'cell__button'

  return (
    <Menu.Root
      modal={false}
      open={open}
      onOpenChange={onMenuOpenChange}
      onOpenChangeComplete={next => {
        onOpenChangeComplete(next)
        if (!next) sections.reset()
      }}
    >
      {/* Попап — внутри обёртки: служебные узлы портала не встают между кнопками ряда. */}
      <div
        className={clsx(wrapperBase, !visible && hiddenClass)}
        data-button-active={shown}
      >
        <HiddenButtonContext.Provider value={!visible && !shown}>
          {button}
        </HiddenButtonContext.Provider>
        {section ? (
          <ActionMenuPopup
            actions={[action]}
            context={context}
            session={checks}
            sections={sections}
            close={() => onMenuOpenChange(false)}
            finalFocus={leave.returnFocus}
            popupRef={leave.popupRef}
          />
        ) : (
          <ActionMenuPopup
            actions={[action]}
            context={context}
            finalFocus={leave.returnFocus}
            popupRef={leave.popupRef}
          />
        )}
      </div>
    </Menu.Root>
  )
}

ActionInlineMenu.displayName = 'ActionInlineMenu'
