import type { ReactNode } from 'react'

import { PopupGroup } from '../../../src/lib/ui/Popup/PopupGroup'
import { PopupItem, PopupItemMark } from '../../../src/lib/ui/Popup/PopupItem'

/** Пункт сайдбара Starlight (`starlightRoute.sidebar`) — только поля, которые рисует карточка. */
export type SidebarEntry =
  | {
      type: 'link'
      label: string
      href: string
      isCurrent: boolean
      attrs?: Record<string, unknown>
    }
  | {
      type: 'group'
      label: string
      entries: SidebarEntry[]
      collapsed: boolean
    }

const hasCurrent = (entry: SidebarEntry): boolean =>
  entry.type === 'link' ? entry.isCurrent : entry.entries.some(hasCurrent)

/**
 * Сайдбар — серые карточки (ADR 0113, DC18): у карточки заголовок сверху и список пунктов кита.
 * Вложенная группа сворачивается; `sl-sidebar-restore` — точка, по которой Starlight
 * восстанавливает раскрытие групп между страницами (по порядку `<details>`).
 */
export function SidebarCards({ sidebar }: { sidebar: SidebarEntry[] }) {
  let restore = 0
  const list = (entries: SidebarEntry[]): ReactNode => (
    <ul data-sidebar-list="">
      {entries.map(entry => (
        <li key={entry.label + (entry.type === 'link' ? entry.href : '')}>
          {entry.type === 'link' ? (
            <PopupItem
              render={
                <a
                  href={entry.href}
                  className={entry.attrs?.class as string | undefined}
                  aria-current={
                    entry.isCurrent
                      ? entry.href.startsWith('#')
                        ? 'location'
                        : 'page'
                      : undefined
                  }
                />
              }
              data-sidebar-item=""
              data-selected={entry.isCurrent || undefined}
              label={entry.label}
              wrap
            />
          ) : (
            <details open={hasCurrent(entry) || !entry.collapsed}>
              <PopupItem
                render={<summary />}
                data-sidebar-item=""
                label={entry.label}
                wrap
                end={<PopupItemMark status="submenu" />}
              />
              {/* @ts-expect-error -- свой элемент Starlight, у React нет его типа */}
              <sl-sidebar-restore data-index={restore++} />
              {list(entry.entries)}
            </details>
          )}
        </li>
      ))}
    </ul>
  )
  return (
    <div className="tsr-docs-cards">
      {sidebar.map(entry =>
        entry.type === 'group' ? (
          <PopupGroup
            key={entry.label}
            render={<section />}
            label={entry.label}
            labelRender={<h2 />}
          >
            <div data-sidebar-card="">{list(entry.entries)}</div>
          </PopupGroup>
        ) : (
          <section key={entry.href} data-sidebar-card="">
            {list([entry])}
          </section>
        ),
      )}
    </div>
  )
}
