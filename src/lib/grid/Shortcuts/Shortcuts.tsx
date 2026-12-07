import { ThemePortal } from '../../ui/theme/portalContainer'
import { type RefObject, useEffect, useRef, useState } from 'react'

import { Popover } from '@base-ui/react/popover'

import {
  keyboardPlatformOf,
  primaryModifier,
} from '../../core/keyboardPlatform'
import {
  shortcutView,
  shortcutSectionLabel,
  type ShortcutSection,
} from '../../core/keyboardShortcut'
import { useLocalization } from '../../core/localization'
import { shortcutDefinitions } from '../../core/shortcuts'
import type { DataGridProps } from '../dataGridTypes'
import { Field, SearchField } from '../../ui/Field/Field'
import { Tooltip } from '../../ui/Tooltip'
import { useIcons } from '../../ui/icons'
import { PopupSearchResults } from '../../ui/Popup/PopupSearchResults'
import { PopupGroup } from '../../ui/Popup/PopupGroup'
import { SearchMatch } from '../../ui/Field/SearchMatch'
import { createSearchMatch } from '../../util/searchMatch'
import { PopupItem } from '../../ui/Popup/PopupItem'
import { PopupNavItem } from '../../ui/Popup/PopupNavItem'
import { PopupPanel } from '../../ui/Popup/PopupPanel'
import {
  PopupLevelBack,
  PopupLevels,
  usePopupLevels,
} from '../../ui/Popup/PopupLevels'
import { PopupSurface } from '../../ui/Popup/PopupSurface'

import styles from './Shortcuts.module.css'

export const OPEN_SHORTCUTS_EVENT = 'tessera:open-shortcuts'
export const VIEW_SETTINGS_SHORTCUT_EVENT = 'tessera:view-settings-shortcuts'

/** Let the product handle the request before navigating to the built-in section. */
export const requestProductShortcuts = (table: unknown, anchor: HTMLElement) =>
  !document.dispatchEvent(
    new CustomEvent(OPEN_SHORTCUTS_EVENT, {
      cancelable: true,
      detail: { table, anchor },
    }),
  )

const SECTIONS: readonly ShortcutSection[] = [
  'navigation',
  'selection',
  'editing',
  'moving',
  'menu',
]

interface ShortcutsProps {
  onOpenShortcuts?: DataGridProps['onOpenShortcuts']
  table: unknown
  getRootElement: () => HTMLElement | null
}

export const Shortcuts = ({
  table,
  getRootElement,
  onOpenShortcuts,
}: ShortcutsProps) => {
  const labels = useLocalization()
  const [open, setOpen] = useState(false)
  const returnFocus = useRef<HTMLElement | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const show = (anchor: HTMLElement) => {
      if (onOpenShortcuts) {
        onOpenShortcuts({
          returnFocusTo: anchor,
          title: labels.shortcuts,
          or: labels.shortcutOr,
          moreBindings: labels.shortcutMore,
          shortcuts: shortcutDefinitions(table).map(definition => ({
            section: definition.section,
            label: definition.label(labels),
            ...shortcutView(table, labels, definition),
          })),
        })
        return
      }
      returnFocus.current = anchor
      setOpen(true)
    }
    const root = getRootElement()
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.code !== 'Slash' ||
        event.altKey ||
        event.shiftKey ||
        !primaryModifier(event, keyboardPlatformOf(table))
      )
        return
      event.preventDefault()
      if (!(event.target instanceof HTMLElement)) return
      if (
        !onOpenShortcuts &&
        !document.dispatchEvent(
          new CustomEvent(VIEW_SETTINGS_SHORTCUT_EVENT, {
            cancelable: true,
            detail: { table, origin: event.target },
          }),
        )
      )
        return
      show(event.target)
    }
    const onOpen = (event: Event) => {
      const { detail } = event as CustomEvent<{
        table: unknown
        anchor: HTMLElement
      }>
      if (detail?.table === table && onOpenShortcuts) {
        event.preventDefault()
        show(detail.anchor)
      }
    }
    root?.addEventListener('keydown', onKeyDown)
    document.addEventListener(OPEN_SHORTCUTS_EVENT, onOpen)
    return () => {
      root?.removeEventListener('keydown', onKeyDown)
      document.removeEventListener(OPEN_SHORTCUTS_EVENT, onOpen)
    }
  }, [getRootElement, table, labels, onOpenShortcuts])

  const close = () => {
    setOpen(false)
    setTimeout(() => returnFocus.current?.focus(), 0)
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={next => (next ? setOpen(true) : close())}
    >
      <ThemePortal primitive={Popover.Portal}>
        <PopupSurface
          positioner={
            <Popover.Positioner
              anchor={returnFocus}
              side="bottom"
              align="end"
            />
          }
          popup={
            <Popover.Popup
              aria-label={labels.shortcuts}
              initialFocus={searchRef}
              finalFocus={returnFocus}
              data-testid="keyboard-shortcuts"
            />
          }
          className={styles.popup}
        >
          <ShortcutsPanel table={table} searchRef={searchRef} />
        </PopupSurface>
      </ThemePortal>
    </Popover.Root>
  )
}

export function ShortcutsPanel({
  table,
  searchRef,
  back,
}: {
  table: unknown
  searchRef: RefObject<HTMLInputElement | null>
  back?: () => void
}) {
  const labels = useLocalization()
  const { search: SearchIcon } = useIcons()
  const [query, setQuery] = useState('')
  const levels = usePopupLevels()
  const [section, setSection] = useState<ShortcutSection>()
  const panelRef = useRef<HTMLDivElement>(null)
  const focusAfter = useRef<string | null>(null)
  useEffect(() => {
    if (focusAfter.current) {
      panelRef.current?.querySelector<HTMLElement>(focusAfter.current)?.focus()
      focusAfter.current = null
    }
  }, [section])
  const enter = (next: ShortcutSection) => {
    levels.go('forward')
    focusAfter.current = '[data-popup-level-back]'
    setSection(next)
  }
  const leave = () => {
    levels.go('back')
    setQuery('')
    focusAfter.current = `[data-shortcut-section="${section}"]`
    setSection(undefined)
  }
  const needle = query.trim()
  const match = createSearchMatch(needle)
  const definitions = shortcutDefinitions(table)
  const groups = SECTIONS.flatMap(group => {
    if (!match && section && section !== group) return []
    const items = definitions.filter(
      definition =>
        definition.section === group &&
        (!match || match.test(definition.label(labels))),
    )
    return items.length ? [{ section: group, items }] : []
  })

  const title = section
    ? shortcutSectionLabel(labels, section)
    : labels.shortcuts
  return (
    <PopupPanel
      ref={panelRef}
      title={section || back ? undefined : title}
      data-testid={back ? 'keyboard-shortcuts' : undefined}
    >
      {(section || back) && (
        <PopupLevelBack
          label={title}
          ariaLabel={labels.menuBack(title)}
          onClick={section ? leave : back!}
        />
      )}
      <SearchField
        icon={<SearchIcon width={16} height={16} />}
        clear={
          query
            ? {
                label: labels.shortcutsSearch,
                onClick: () => {
                  setQuery('')
                  searchRef.current?.focus()
                },
              }
            : undefined
        }
      >
        <Field
          ref={searchRef}
          type="search"
          aria-label={labels.shortcutsSearch}
          placeholder={labels.shortcutsSearch}
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
      </SearchField>
      <PopupLevels
        levels={levels}
        levelKey={section ?? 'shortcut-groups'}
        sizing="content"
      >
        <PopupSearchResults filtering={Boolean(needle)}>
          <div data-shortcuts-list="">
            {groups.length === 0 && (
              <p className={styles.empty}>{labels.shortcutsEmpty}</p>
            )}
            {groups.map(({ section: group, items }, index) => {
              if (!section && !needle)
                return (
                  <PopupNavItem
                    key={group}
                    className={styles.group}
                    label={shortcutSectionLabel(labels, group)}
                    value={String(items.length)}
                    data-shortcut-section={group}
                    onClick={() => enter(group)}
                  />
                )
              return (
                <PopupGroup
                  key={group}
                  label={
                    needle ? shortcutSectionLabel(labels, group) : undefined
                  }
                  divided={!!needle && index > 0}
                >
                  <ul className={styles.items}>
                    {items.map(definition => {
                      const shortcut = shortcutView(table, labels, definition)
                      const label = definition.label(labels)
                      return (
                        <PopupItem
                          key={`${definition.section}:${shortcut.aria}:${label}`}
                          render={<li aria-keyshortcuts={shortcut.aria} />}
                          label={<SearchMatch text={label} query={needle} />}
                        >
                          <ShortcutKeys
                            bindings={shortcut.bindings}
                            or={labels.shortcutOr}
                            moreBindings={labels.shortcutMore}
                          />
                        </PopupItem>
                      )
                    })}
                  </ul>
                </PopupGroup>
              )
            })}
          </div>
        </PopupSearchResults>
      </PopupLevels>
    </PopupPanel>
  )
}

function ShortcutKeys({
  bindings,
  or,
  moreBindings,
}: {
  bindings: string[]
  or: string
  moreBindings: (count: number) => string
}) {
  const [first, second, ...more] = bindings
  const keys = (
    <span className={styles.keys} tabIndex={more.length ? 0 : undefined}>
      <kbd>{first}</kbd>
      {second && (
        <>
          <span>{or}</span>
          <kbd>{second}</kbd>
        </>
      )}
      {more.length > 0 && <span>{moreBindings(more.length)}</span>}
    </span>
  )
  if (!more.length) return keys
  return (
    <Tooltip
      longPress
      title={
        <ul className={styles.items}>
          {more.map(key => (
            <li key={key}>{key}</li>
          ))}
        </ul>
      }
    >
      {keys}
    </Tooltip>
  )
}
