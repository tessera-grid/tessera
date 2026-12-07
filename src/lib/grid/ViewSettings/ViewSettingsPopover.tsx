import { ThemePortal } from '../../ui/theme/portalContainer'
/**
 * Поповер «Настроек вида» (ADR 0215, §3): первый уровень — строка на раздел с коротким значением; раздел —
 * строка «назад» и уровни простого раздела или своя панель плагина. Снятие и сброс — функции
 * раздела: пути плагина с каналом действий и серверным действием.
 */
import { useUiComponent } from '../../ui/components'
import {
  isNestedPopupEvent,
  NestedPopupsProvider,
} from '../../ui/Popup/nestedPopup'
import {
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { Popover } from '@base-ui/react/popover'

import { sourceOf } from '../../core/debugActions'
import { type TableLabels, useLocalization } from '../../core/localization'
import { shortcutDefinitions } from '../../core/shortcuts'
import {
  type ViewSettingsPanel,
  type ViewSettingsSection,
  shownViewSettingsSections,
} from '../../core/viewSettings'
import type { Table } from '../../types'
import { Bubble } from '../../ui/Bubble/Bubble'
import { Button as BuiltinButton } from '../../ui/Button'
import { type TableIcons, useIcons } from '../../ui/icons'
import { LoadErrorBlock } from '../../ui/LoadMoreError/LoadMoreError'
import { ItemButton } from '../../ui/Popup/ItemButton'
import { PopupEntry } from '../../ui/Popup/PopupEntry'
import { PopupNavItem } from '../../ui/Popup/PopupNavItem'
import { PopupPanel } from '../../ui/Popup/PopupPanel'
import { PopupSkeletonRows } from '../../ui/Popup/PopupSkeletonRows'
import {
  PopupLevelBack,
  PopupLevels,
  usePopupLevels,
} from '../../ui/Popup/PopupLevels'
import { PopupSurface } from '../../ui/Popup/PopupSurface'
import { useScrollFade } from '../../ui/Popup/useScrollFade'
import { requestProductShortcuts, ShortcutsPanel } from '../Shortcuts/Shortcuts'
import { useVirtualizer } from '../../../vendor/tanstack-virtual/react-virtual'
import { StatusIcon } from '../../ui/StatusIcon/StatusIcon'
import { ToolbarButton } from '../../ui/ToolbarButton'
import { Tooltip } from '../../ui/Tooltip'

import styles from './ViewSettings.module.css'
import shortcutStyles from '../Shortcuts/Shortcuts.module.css'

interface ViewSettingsPopoverProps {
  table: Table<any, any>
  label: string
  icon: ReactNode
  count: number
  open: boolean
  openingOrigin?: HTMLElement | null
  sourceSection?: string
  onOpenChange: (open: boolean, details?: unknown) => void
}

const capitalized = (text: string) =>
  text.charAt(0).toLocaleUpperCase() + text.slice(1)

/** Раздел открывается: своя панель — всегда, простой — когда у него есть уровни. */
const openable = (section: ViewSettingsSection, table: unknown) =>
  !!section.panel || (!!section.levels && section.active(table))

const SectionIcon = ({ name }: { name: string }) => {
  const Icon = useIcons()[name as keyof TableIcons]
  return Icon ? <Icon width={16} height={16} /> : null
}

const SectionRow = ({
  section,
  table,
  labels,
  onOpen,
}: {
  section: ViewSettingsSection
  table: unknown
  labels: TableLabels
  onOpen: () => void
}) => {
  const canOpen = openable(section, table)
  const name = section.label(labels)
  const value = section.value(table, labels)
  const full = section.description?.(table, labels) ?? value
  const descriptionId = useId()
  return (
    <PopupNavItem
      icon={<SectionIcon name={section.icon} />}
      label={name}
      value={value}
      disabled={!canOpen}
      // Имя — видимый текст строки; полное значение — описанием (VW4).
      aria-describedby={descriptionId}
      data-view-settings-section={section.id}
      data-active={section.active(table) || undefined}
      onClick={onOpen}
    >
      <span id={descriptionId} hidden>
        {labels.viewSettingsSectionName(name, full)}
      </span>
    </PopupNavItem>
  )
}

/** Оценка высоты уровня до замера; окно — плюс уровни рядом. */
const LEVEL_ESTIMATE = 56
const LEVEL_OVERSCAN = 4
/** Высота окна до замера — не выше окна списка карточек (`cardsScroll`). */
const LEVEL_WINDOW = 320

const SectionLevels = ({
  section,
  table,
  labels,
  onRemove,
}: {
  section: ViewSettingsSection
  table: unknown
  labels: TableLabels
  onRemove: (index: number, count: number) => void
}) => {
  const { clear: ClearIcon, hideColumn: HiddenIcon } = useIcons()
  const levels = section.levels?.(table, labels) ?? []
  // Уровней бывает столько же, сколько колонок: рисуются окно и несколько рядом (ADR 0215, VW18).
  const scrollRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useScrollFade(scrollRef)
  const virtualizer = useVirtualizer({
    count: levels.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => LEVEL_ESTIMATE,
    overscan: LEVEL_OVERSCAN,
    getItemKey: index => levels[index]!.id,
    // Окно до замера: уровни есть с первого кадра — фокус входа в раздел ставится на первый.
    initialRect: { width: 0, height: LEVEL_WINDOW },
  })
  return (
    <div ref={scrollerRef} className={styles.levels} data-popup-scroller="">
      <ul
        className={styles.levelList}
        data-count={levels.length}
        style={{ height: virtualizer.getTotalSize() }}
      >
        {virtualizer.getVirtualItems().map(item => {
          const index = item.index
          const level = levels[index]!
          return (
            <li
              key={item.key}
              ref={virtualizer.measureElement}
              data-index={index}
              className={styles.level}
              style={{ transform: `translateY(${item.start}px)` }}
              data-view-settings-level={level.id}
              data-hidden-column={level.hidden || undefined}
            >
              <PopupEntry
                fit
                mark={<Bubble size="dot" tone="active" />}
                markHint={labels.viewSettingsLevelHint}
                label={
                  level.hidden ? (
                    <span className={styles.levelLabel}>
                      <span className={styles.levelName}>{level.label}</span>
                      {/* Колонка уровня скрыта — значок у её имени (ADR 0215, §3). */}
                      <StatusIcon
                        tone="neutral"
                        reason={labels.viewSettingsHiddenColumn}
                        icon={<HiddenIcon width={14} height={14} aria-hidden />}
                        data-testid="view-settings-hidden"
                      />
                    </span>
                  ) : (
                    level.label
                  )
                }
                actions={
                  <ItemButton
                    label={level.removeLabel}
                    onClick={event => {
                      onRemove(index, levels.length)
                      level.remove(sourceOf(event))
                    }}
                    data-view-settings-remove=""
                    data-testid="view-settings-remove"
                  >
                    <ClearIcon />
                  </ItemButton>
                }
              >
                {level.description !== undefined && (
                  <Tooltip title={level.description} overflowOnly>
                    <span
                      className={styles.description}
                      data-view-settings-description=""
                    >
                      {capitalized(level.description)}
                    </span>
                  </Tooltip>
                )}
              </PopupEntry>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const PANEL_SKELETON_ROWS = 4

/**
 * Своя панель раздела: строки-скелеты, пока модуль грузится; не загрузился — блок ошибки кита с
 * повтором на их месте, как отказ списка вариантов (ADR 0215, VW17).
 */
const SectionPanel = ({
  panel,
  table,
  name,
  labels,
}: {
  panel: ViewSettingsPanel
  table: unknown
  name: string
  labels: TableLabels
}) => {
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let alive = true
    // Повтор уже начал загрузку заново (`reload` в нажатии): эффект подписывается на неё.
    panel.load().then(undefined, () => {
      if (alive) setFailed(true)
    })
    return () => {
      alive = false
    }
  }, [panel, attempt])
  if (failed)
    return (
      <div className={styles.panelError} role="alert">
        <LoadErrorBlock
          title={labels.loadFailed(name)}
          retryLabel={labels.loadMoreRetry}
          onRetry={() => {
            void panel.reload().catch(() => {})
            setFailed(false)
            setAttempt(count => count + 1)
          }}
          testId="view-settings-panel-retry"
        />
      </div>
    )
  return (
    <panel.Component
      table={table}
      fallback={<PopupSkeletonRows count={PANEL_SKELETON_ROWS} />}
    />
  )
}

export const ViewSettingsPopover = ({
  table,
  label,
  icon,
  count,
  open,
  openingOrigin,
  sourceSection,
  onOpenChange,
}: ViewSettingsPopoverProps) => {
  const Button = useUiComponent('Button', BuiltinButton)
  const labels = useLocalization()
  const { info: ShortcutIcon } = useIcons()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const triggerId = useId()
  const openingShortcuts = useRef(false)
  const shortcutsSearch = useRef<HTMLInputElement>(null)
  const [nestedPopups] = useState(() => new Set<HTMLElement>())
  // Переход между уровнями — сдвигом, как разделы меню (ADR 0079; ADR 0215, §3).
  const levels = usePopupLevels()
  const { levelRef } = levels
  const [selected, setSectionId] = useState<string | null>()
  const sectionId =
    selected === undefined && openingOrigin
      ? (sourceSection ?? 'shortcuts')
      : selected
  // Куда поставить фокус после смены уровня или снятия (VW7).
  const focusAfter = useRef<
    | { kind: 'section' }
    | { kind: 'row'; id: string }
    | { kind: 'removed'; index: number }
    | undefined
  >(undefined)

  const sections = shownViewSettingsSections(table)

  const current = sections.find(section => section.id === sectionId)
  // Простой раздел опустел — первый уровень, фокус на строке раздела.
  const shown =
    current && (current.panel || current.active(table)) ? current : undefined

  useLayoutEffect(() => {
    const target = focusAfter.current
    // Только текущий уровень: снимок уходящего — на своём слое.
    const popup = levelRef.current
    if (!target || !popup) return
    focusAfter.current = undefined
    if (target.kind === 'row') {
      popup
        .querySelector<HTMLElement>(
          `[data-view-settings-section="${target.id}"]`,
        )
        ?.focus()
      return
    }
    if (target.kind === 'removed' && !shown && sectionId) {
      popup
        .querySelector<HTMLElement>(
          `[data-view-settings-section="${sectionId}"]`,
        )
        ?.focus()
      return
    }
    if (target.kind === 'removed') {
      if (popup.contains(document.activeElement)) return
      // Список виртуализирован: кнопка — по месту уровня, а не по порядку в DOM.
      const count = Number(
        popup.querySelector<HTMLElement>('[data-count]')?.dataset.count ?? 0,
      )
      ;(
        popup.querySelector<HTMLElement>(
          `[data-view-settings-level][data-index="${Math.min(target.index, count - 1)}"] [data-view-settings-remove]`,
        ) ??
        popup.querySelector<HTMLElement>('[data-view-settings-reset]') ??
        popup.querySelector<HTMLElement>('[data-popup-level-back]')
      )?.focus()
      return
    }
    // Вход в раздел: на первый элемент; своя панель ставит фокус сама.
    if (sectionId === 'shortcuts') {
      shortcutsSearch.current?.focus({ preventScroll: true })
      return
    }
    if (shown?.panel) return
    ;(
      popup.querySelector<HTMLElement>('[data-view-settings-remove]') ??
      popup.querySelector<HTMLElement>('[data-popup-level-back]')
    )?.focus()
  })

  const enter = (id: string) => {
    focusAfter.current = { kind: 'section' }
    levels.go('forward')
    setSectionId(id)
  }
  const back = () => {
    if (sectionId) focusAfter.current = { kind: 'row', id: sectionId }
    levels.go('back')
    setSectionId(null)
  }

  const reset = shown?.reset
  const isShortcuts =
    sectionId === 'shortcuts' && table.options.enableKeyboardShortcuts !== false
  const level = isShortcuts ? (
    <ShortcutsPanel table={table} searchRef={shortcutsSearch} back={back} />
  ) : shown ? (
    <PopupPanel
      className={styles.panel}
      footer={
        reset && !shown.panel ? (
          // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
          <Button
            variant="ghost"
            onClick={event => {
              focusAfter.current = { kind: 'removed', index: 0 }
              levels.go('back')
              reset.run(table, sourceOf(event))
            }}
            data-view-settings-reset=""
            data-testid="view-settings-reset"
          >
            {reset.label(labels)}
          </Button>
        ) : undefined
      }
    >
      <PopupLevelBack
        label={shown.label(labels)}
        ariaLabel={labels.menuBack(shown.label(labels))}
        onClick={back}
      />
      <div className={styles.section} data-view-settings-open={shown.id}>
        {shown.panel ? (
          <SectionPanel
            panel={shown.panel}
            table={table}
            name={shown.label(labels)}
            labels={labels}
          />
        ) : (
          <SectionLevels
            section={shown}
            table={table}
            labels={labels}
            onRemove={(index, count) => {
              focusAfter.current = { kind: 'removed', index }
              // Последний уровень снят — раздел пуст, назад на первый уровень.
              if (count === 1) levels.go('back')
            }}
          />
        )}
      </div>
    </PopupPanel>
  ) : (
    <PopupPanel title={labels.viewSettings} className={styles.panel}>
      <div
        className={styles.rows}
        data-view-settings-sections=""
        data-popup-scroller=""
      >
        {sections.map(section => (
          <SectionRow
            key={section.id}
            section={section}
            table={table}
            labels={labels}
            onOpen={() => enter(section.id)}
          />
        ))}
        {table.options.enableKeyboardShortcuts !== false && (
          <PopupNavItem
            icon={<ShortcutIcon width={16} height={16} />}
            label={labels.shortcuts}
            value={String(shortcutDefinitions(table).length)}
            data-view-settings-section="shortcuts"
            onClick={() => {
              if (!triggerRef.current) return
              if (requestProductShortcuts(table, triggerRef.current)) {
                openingShortcuts.current = true
                onOpenChange(false)
              } else {
                enter('shortcuts')
              }
            }}
          />
        )}
      </div>
    </PopupPanel>
  )

  return (
    <Popover.Root
      open={open}
      triggerId={open ? triggerId : null}
      onOpenChange={(next, details) => {
        if (
          !next &&
          isNestedPopupEvent(nestedPopups, details.event, details.reason)
        ) {
          details.cancel()
          details.allowPropagation()
          return
        }
        if (next) {
          openingShortcuts.current = false
          setSectionId(undefined)
        }
        onOpenChange(next, details)
        // После фокуса в стороннем портале Base UI может пропустить finalFocus.
        if (!next && details.reason === 'escape-key') {
          const origin = openingOrigin ?? triggerRef.current
          origin?.focus({ preventScroll: true })
        }
      }}
      onOpenChangeComplete={next => {
        if (!next) setSectionId(undefined)
      }}
    >
      <ToolbarButton
        ref={triggerRef}
        id={triggerId}
        label={label}
        icon={icon}
        active={count > 0}
        count={count}
        data-testid="view-settings-button"
        render={<Popover.Trigger />}
      />
      <ThemePortal primitive={Popover.Portal}>
        <PopupSurface
          positioner={<Popover.Positioner side="bottom" align="end" />}
          popup={
            <Popover.Popup
              aria-label={isShortcuts ? labels.shortcuts : labels.viewSettings}
              initialFocus={
                openingOrigin && isShortcuts ? shortcutsSearch : undefined
              }
              finalFocus={() =>
                openingShortcuts.current
                  ? false
                  : (openingOrigin ?? triggerRef.current)
              }
              data-testid="view-settings-popover"
              data-navigation-entry={
                openingOrigin && sourceSection ? '' : undefined
              }
            />
          }
          className={isShortcuts ? shortcutStyles.popup : styles.popup}
        >
          <NestedPopupsProvider value={nestedPopups}>
            <PopupLevels
              sizing="height"
              levels={levels}
              levelKey={isShortcuts ? 'shortcuts' : (shown?.id ?? 'sections')}
            >
              {level}
            </PopupLevels>
          </NestedPopupsProvider>
        </PopupSurface>
      </ThemePortal>
    </Popover.Root>
  )
}
