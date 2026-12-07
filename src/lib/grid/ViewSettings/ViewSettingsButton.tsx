/**
 * Кнопка «Настройки вида» в тулбаре (ADR 0215, §2): разделы плагинов из факта ядра `viewSettingsSections`, бабл —
 * число активных разделов. Поповер грузится лениво; пока модуль не пришёл, стоит та же кнопка без
 * Base UI Popover (ADR 0061). Пока колонки не пришли с сервера — скелет (ADR 0122).
 */
import type { ToolbarComponentProps } from '../../core/createSlots'
import { useEffect, useState } from 'react'
import { openableSettingsSection } from '../../core/viewSettings'
import { useLatest } from '../../util/useLatest'
import { VIEW_SETTINGS_SHORTCUT_EVENT } from '../Shortcuts/Shortcuts'
import { useLazyPopover } from '../../core/lazyOpening'
import { useLocalization } from '../../core/localization'
import { useVisibleViewSettingsSections } from '../../core/useVisibleViewSettingsSections'
import { showColumnControlSkeleton } from '../../core/skeletonOptions'
import { dataColumnsOf } from '../../core/stubs'
import { useIcons } from '../../ui/icons'
import { ToolbarButton, ToolbarSkeleton } from '../../ui/ToolbarButton'
import { preloadable } from '../../util/preloadable'

const ViewSettingsPopover = preloadable(() =>
  import('./ViewSettingsPopover').then(module => module.ViewSettingsPopover),
)

export const ViewSettingsButton = ({ table }: ToolbarComponentProps) => {
  const labels = useLocalization()
  const { viewSettings: ViewIcon } = useIcons()
  const active = useVisibleViewSettingsSections(table).filter(section =>
    section.active(table),
  ).length
  const label =
    active > 0 ? labels.viewSettingsActive(active) : labels.viewSettings
  const icon = <ViewIcon width={16} height={16} />
  const popover = useLazyPopover(
    table,
    ViewSettingsPopover,
    all => all.viewSettings,
    true,
    {
      plugin: 'core',
      detail: () => ({ menu: 'view' }),
    },
  )

  const [openingOrigin, setOpeningOrigin] = useState<HTMLElement | null>(null)
  const [sourceSection, setSourceSection] = useState<string>()
  const skeleton = showColumnControlSkeleton(table)
  const disabled = dataColumnsOf(table).length === 0
  const { onOpenChange } = popover
  const changeOpen = useLatest(onOpenChange)
  const [navigationKey, setNavigationKey] = useState(0)
  useEffect(() => {
    if (skeleton || disabled) return
    const sectionOf = (id: string) => openableSettingsSection(table, id)
    return table.navigation.register('settings', {
      canOpen: target =>
        target.widget === 'settings' && !!sectionOf(target.section),
      async open(target, source, signal) {
        if (target.widget !== 'settings') return 'unavailable'
        const section = sectionOf(target.section)
        if (!section) return 'unavailable'
        await Promise.all([
          ViewSettingsPopover.reload(),
          section.panel?.reload(),
        ])
        if (signal.aborted) return 'cancelled'
        if (!sectionOf(target.section)) return 'unavailable'
        setOpeningOrigin(source.returnFocus ?? source.origin)
        setSourceSection(target.section)
        setNavigationKey(key => key + 1)
        changeOpen.current(true)
        return 'opened'
      },
    })
  }, [table, skeleton, disabled, changeOpen])
  useEffect(() => {
    if (skeleton || disabled) return
    const openShortcuts = (event: Event) => {
      const { detail } = event as CustomEvent<{
        table: unknown
        origin: HTMLElement
      }>
      if (detail.table !== table || event.defaultPrevented) return
      event.preventDefault()
      setSourceSection(undefined)
      setOpeningOrigin(detail.origin)
      onOpenChange(true, event)
    }
    document.addEventListener(VIEW_SETTINGS_SHORTCUT_EVENT, openShortcuts)
    return () => {
      document.removeEventListener(VIEW_SETTINGS_SHORTCUT_EVENT, openShortcuts)
    }
  }, [table, skeleton, disabled, onOpenChange])

  if (skeleton) {
    return <ToolbarSkeleton data-testid="view-settings-skeleton" />
  }

  // Колонок нет совсем — настраивать нечего (ADR 0123, ES10).
  if (disabled) {
    return (
      <ToolbarButton
        label={label}
        icon={icon}
        disabled
        data-testid="view-settings-button"
      />
    )
  }

  const placeholder = (
    <ToolbarButton
      label={label}
      icon={icon}
      active={active > 0}
      count={active}
      aria-haspopup="dialog"
      data-testid="view-settings-button"
      {...popover.trigger}
      onClick={event => {
        setOpeningOrigin(null)
        popover.trigger.onClick(event)
      }}
    />
  )
  if (!popover.ready) return placeholder

  return (
    <ViewSettingsPopover.Component
      key={navigationKey}
      fallback={placeholder}
      table={table}
      label={label}
      icon={icon}
      count={active}
      open={popover.open}
      openingOrigin={openingOrigin}
      sourceSection={sourceSection}
      onOpenChange={(next, details) => {
        if (next) setOpeningOrigin(null)
        onOpenChange(next, details)
      }}
    />
  )
}
