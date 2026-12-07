// Ленивая граница кебаб-/инлайн-меню: `@base-ui/react/menu` тянет
// floating-ui-позиционирование, поэтому ActionMenu/ActionInlineMenu живут в
// отдельном чанке. Обёртки эагерные: держат состояние `open` и рисуют
// плейсхолдер-триггер, пока чанк грузится. Клик по плейсхолдеру ставит `open`, а
// контролируемый impl открывается сразу после догрузки — без потери клика. Замену
// плейсхолдера ведёт состояние (`usePreloaded`), а не повтор Suspense-границы: React
// может отложить этот повтор до следующего рендера кнопки, и тогда она сменится
// посреди клика.
import { actionDetailOf, actionOwnerOf } from '../../core/actionOwners'
import { type ComponentType, useState } from 'react'
import { usePluginView } from '../../core/pluginViews'
import { usePanelOpening } from '../../core/headerActions/usePanelOpening'
import { commonOptionsOf } from '../../core/commonFeature'
import clsx from 'clsx'

import { useLocalization } from '../../core/localization'
import { useLazyPopover } from '../../core/lazyOpening'
import { preloadable, usePreloaded } from '../../util/preloadable'
import { useUiComponent } from '../../ui/components'
import { IconButton as BuiltinIconButton } from '../../ui/IconButton'
import { HiddenButtonContext } from '../../ui/IconButton/iconReveal'
import { useIcons } from '../../ui/icons'
import {
  countActiveActions,
  preloadActionPanel,
  type SlotAction,
} from '../../core/headerActions'
import { kebabActive } from './kebabActive'
import type { ActionMenuProps } from './ActionMenu'
import type { ActionInlineMenuProps } from './ActionInlineMenu'
import type { ActionPanelProps } from './ActionPanel'
import { type PanelButtonState, panelButtonProps } from './usePanelOpening'
import {
  type KebabState,
  useKebabState,
} from '../../core/headerActions/useKebabState'

import styles from '../../ui/Popup/ActionMenu.module.css'
import { actionLook } from './actionLook'
import { menuActionLabel } from '../../core/actions'
import '../../ui/cellControls/buttonVisibility.css'

const ActionMenuImpl = preloadable(() =>
  import('./ActionMenu').then(m => m.ActionMenu),
)

const ActionInlineMenuImpl = preloadable(() =>
  import('./ActionInlineMenu').then(m => m.ActionInlineMenu),
)

const ActionPanelImpl = preloadable(() =>
  import('./ActionPanel').then(m => m.ActionPanel),
)

type Variant = 'cell' | 'row'

/** Ожидание и ошибка загрузки модуля — для кнопки-заглушки (ADR 0061). */
const loadingOf = (
  popover: ReturnType<typeof useLazyPopover>,
): PanelButtonState => ({
  pending: popover.trigger.pending,
  failed: popover.trigger.failed,
  onIntent: () => {},
  onCancel: popover.opening.cancel,
  onFocus: popover.trigger.onFocus,
})

/** Фолбэк кебаб-триггера: тот же IconButton с иконкой ⋮, но без Base UI-обвязки. */
const KebabPlaceholder = ({
  variant,
  open,
  onOpen,
  onTouchContact,
  loading,
  activeCount,
  active,
  kebab,
}: {
  variant: Variant
  activeCount: number
  /** Включён кебаб — узел бабла только у кебаба с включаемыми действиями (ADR 0129). */
  active: boolean | undefined
  open: boolean
  onOpen: () => void
  onTouchContact: (held: boolean) => void
  loading: PanelButtonState
  kebab: KebabState
}) => {
  const MenuButton = useUiComponent('IconButton', BuiltinIconButton)
  const { menu: MenuIcon } = useIcons()

  const trigger = (
    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: роль выбирает существующий тип из карты приложения.
    <MenuButton
      className={styles.trigger}
      label={kebab.title}
      aria-label={kebab.ariaLabel}
      aria-haspopup="menu"
      aria-expanded={open}
      data-action-menu={variant}
      data-action-running={kebab.running || undefined}
      onPointerDownCapture={event => {
        if (event.pointerType === 'touch') onTouchContact(true)
      }}
      onPointerCancel={() => onTouchContact(false)}
      onClick={onOpen}
      onPointerLeave={kebab.leave}
      active={active}
      {...panelButtonProps(loading)}
    >
      <MenuIcon width={16} height={16} />
    </MenuButton>
  )

  const shown = open || loading.pending || activeCount > 0 || kebab.running
  return variant === 'row' ? (
    <div className={clsx('row__button', !shown && 'row__button--hidden')}>
      <HiddenButtonContext.Provider value={!shown}>
        {trigger}
      </HiddenButtonContext.Provider>
    </div>
  ) : (
    <div
      className="cell__button cell__button--hidden"
      data-button-active={shown}
    >
      <HiddenButtonContext.Provider value={!shown}>
        {trigger}
      </HiddenButtonContext.Provider>
    </div>
  )
}

/** Фолбэк инлайн-триггера: кнопка действия без Base UI-обвязки. */
const InlinePlaceholder = ({
  action,
  context,
  variant,
  open,
  onOpen,
  loading,
  popup = 'menu',
}: {
  action: SlotAction
  context: any
  variant: Variant
  open: boolean
  onOpen: () => void
  loading?: PanelButtonState
  popup?: 'menu' | 'dialog'
}) => {
  const IconButton = useUiComponent('IconButton', BuiltinIconButton)
  const labels = useLocalization()

  const { active, draft, shown, label, ariaLabel } = actionLook(
    action,
    context,
    labels,
  )

  const button = (
    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
    <IconButton
      className={action.className?.(context)}
      active={active}
      draft={draft}
      count={action.count?.(context)}
      label={label}
      aria-label={ariaLabel}
      aria-haspopup={popup}
      aria-expanded={open}
      onClick={onOpen}
      {...panelButtonProps(loading)}
    >
      {action.icon(context)}
    </IconButton>
  )

  const hiddenClass =
    variant === 'row' ? 'row__button--hidden' : 'cell__button--hidden'
  const wrapperBase = variant === 'row' ? 'row__button' : 'cell__button'

  return (
    <div
      className={clsx(wrapperBase, !open && hiddenClass)}
      data-button-active={shown || !!loading?.pending}
    >
      <HiddenButtonContext.Provider
        value={!open && !(shown || !!loading?.pending)}
      >
        {button}
      </HiddenButtonContext.Provider>
    </div>
  )
}

type MenuProps = Pick<ActionMenuProps, 'actions' | 'context' | 'variant'>
const PluginActionMenu = (props: MenuProps) => {
  const Host = usePluginView<ComponentType<MenuProps>>(
    commonOptionsOf(props.context.table).pluginViews,
    props.variant === 'row'
      ? 'rowActionMenu/MenuHost'
      : 'headerActionMenu/MenuHost',
  )
  // eslint-disable-next-line react-hooks/static-components -- ADR 0246: плагин передаёт стабильный тип компонента.
  return Host ? <Host {...props} /> : <BuiltinActionMenu {...props} />
}

export const ActionMenu = (props: MenuProps) =>
  props.variant === 'row' || props.context.header ? (
    <PluginActionMenu {...props} />
  ) : (
    <BuiltinActionMenu {...props} />
  )

/** Кебаб схлопнутых действий слота. Base UI-меню грузится лениво. */
const BuiltinActionMenu = ({
  actions,
  context,
  variant = 'cell',
}: Pick<ActionMenuProps, 'actions' | 'context' | 'variant'>) => {
  const labels = useLocalization()
  const menu = useLazyPopover(
    context.table,
    ActionMenuImpl,
    labels => (variant === 'row' ? labels.rowMenu : labels.headerMenu),
    true,
    {
      plugin: variant === 'row' ? 'rowActionMenu' : 'headerActionMenu',
      detail: () => actionDetailOf(context),
    },
  )
  const activeCount = countActiveActions(actions, context)
  const label = variant === 'row' ? labels.rowMenu : labels.headerMenu
  const kebab = useKebabState(
    actions,
    context,
    {
      label,
      ariaLabel: activeCount
        ? labels.withActiveCount(label, activeCount)
        : label,
    },
    menu.open,
    menu.onOpenChange,
  )
  const loading: PanelButtonState = {
    pending: menu.trigger.pending,
    failed: menu.trigger.failed,
    onIntent: kebab.intent,
    onFocus: menu.trigger.onFocus,
    onCancel: () => {
      menu.opening.cancel()
      kebab.leave()
    },
  }
  // Keep the touched DOM node until the compatibility click, even if the menu chunk arrives during a long press.
  const [touchContact, setTouchContact] = useState(false)
  const placeholder = (
    <KebabPlaceholder
      variant={variant}
      activeCount={activeCount}
      active={kebabActive(actions, activeCount)}
      open={menu.open}
      onTouchContact={setTouchContact}
      onOpen={() => {
        setTouchContact(false)
        kebab.openChange(true)
      }}
      loading={loading}
      kebab={kebab}
    />
  )
  if (!menu.ready || touchContact) return placeholder

  return (
    <ActionMenuImpl.Component
      fallback={placeholder}
      actions={actions}
      context={context}
      variant={variant}
      open={menu.open}
      onOpenChange={kebab.openChange}
      kebab={kebab}
    />
  )
}

/** Инлайн-действие как мини-меню (поповер). Base UI-меню грузится лениво. */
export const ActionInlineMenu = ({
  action,
  context,
  variant = 'cell',
}: Omit<ActionInlineMenuProps, 'open' | 'onOpenChange'>) => {
  const menu = useLazyPopover(
    context.table,
    ActionInlineMenuImpl,
    labels => menuActionLabel(action, context, labels),
    true,
    {
      plugin: actionOwnerOf(action),
      detail: () => ({ ...actionDetailOf(context), action: action.id }),
    },
  )
  const placeholder = (
    <InlinePlaceholder
      action={action}
      context={context}
      variant={variant}
      open={menu.open}
      onOpen={() => menu.onOpenChange(true)}
      loading={loadingOf(menu)}
    />
  )
  if (!menu.ready) return placeholder

  return (
    <ActionInlineMenuImpl.Component
      fallback={placeholder}
      action={action}
      context={context}
      variant={variant}
      open={menu.open}
      onOpenChange={menu.onOpenChange}
    />
  )
}

/**
 * Инлайн-действие с панелью (поповер). Base UI-поповер грузится лениво; поповер
 * открывается, когда готово содержимое панели (`SlotAction.preload`).
 */
export const ActionPanel = ({
  action,
  context,
  variant = 'cell',
}: Omit<ActionPanelProps, 'open' | 'onOpenChange' | 'loading'>) => {
  const [open, setOpen] = useState(false)
  const opening = usePanelOpening(context)
  const onOpenChange = (next: boolean) => {
    if (next)
      opening.request(action, () => setOpen(true), undefined, ActionPanelImpl)
    else {
      opening.cancel()
      setOpen(false)
    }
  }
  const loading: PanelButtonState = {
    pending: opening.pending,
    failed: opening.failed,
    onIntent: () => preloadActionPanel(action, context),
    onCancel: opening.cancel,
  }
  const ready = usePreloaded(ActionPanelImpl)
  const placeholder = (
    <InlinePlaceholder
      action={action}
      context={context}
      variant={variant}
      open={open}
      onOpen={() => onOpenChange(true)}
      loading={loading}
      popup="dialog"
    />
  )
  if (!ready) return placeholder

  return (
    <ActionPanelImpl.Component
      fallback={placeholder}
      action={action}
      context={context}
      variant={variant}
      open={open}
      onOpenChange={onOpenChange}
      loading={loading}
    />
  )
}
