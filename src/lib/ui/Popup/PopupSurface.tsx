/**
 * Поверхность поповера (ADR 0183, PK1): позиционер и попап любого примитива Base UI —
 * `Popover`, `Menu`, `Combobox`, `Select` — с темой портала, зазором до якоря и видом поверхности
 * (ADR 0017, PP1–PP6). Опции примитива задаются на его элементах, свой класс попапа — размеры.
 */
import {
  cloneElement,
  type FormEvent,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react'

import { useRender } from '@base-ui/react/use-render'
import clsx from 'clsx'

import { usePortalThemeClass, usePortalThemeData } from '../theme'
import { POPUP_SIDE_OFFSET } from './offset'
import { STATIC_COLLISION_AVOIDANCE, StaticPopupsContext } from './staticPopups'

import styles from './Popup.module.css'

export interface PopupSurfaceProps {
  /** Позиционер примитива с его опциями: `<Menu.Positioner side="bottom" align="end" />`. */
  positioner: ReactElement
  /** Попап примитива с его опциями: `<Popover.Popup aria-label="…" />`. */
  popup: ReactElement
  /** Свой класс попапа: ширина и раскладка поверх поверхности. */
  className?: string
  children?: ReactNode
}

/** Снимаем размер полного списка перед тем, как обработчик поля отфильтрует данные. */
const preserveSearchSize = (event: FormEvent<HTMLElement>) => {
  const target = event.target
  const surface = event.currentTarget
  if (
    !(target instanceof HTMLInputElement) ||
    !target.closest('[data-search-field]') ||
    target.closest(`.${styles.popup}`) !== surface
  )
    return
  const results = surface.querySelector<HTMLElement>(
    '[data-popup-search-results]:not([data-popup-level-snapshot] *)',
  )
  if (results && !results.style.getPropertyValue('--_search-initial-size')) {
    results.style.setProperty(
      '--_search-initial-size',
      getComputedStyle(results).blockSize,
    )
  }
}

export const PopupSurface = ({
  positioner,
  popup,
  className,
  children,
}: PopupSurfaceProps) => {
  const themeClass = usePortalThemeClass()
  const themeData = usePortalThemeData()
  const staticPopups = useContext(StaticPopupsContext)
  // Свои опции элемента главнее пропсов useRender: стенд задаёт их клоном позиционера.
  const placed = staticPopups
    ? cloneElement(positioner as ReactElement<Record<string, unknown>>, {
        collisionAvoidance: STATIC_COLLISION_AVOIDANCE,
        ...(staticPopups.anchor
          ? { anchor: staticPopups.anchor, side: 'bottom', align: 'start' }
          : {}),
      })
    : positioner
  const surface = useRender({
    render: popup,
    props: {
      className: clsx(themeClass, styles.popup, className),
      onInputCapture: preserveSearchSize,
      children,
    },
  })
  return useRender({
    render: placed,
    props: {
      ...themeData,
      sideOffset: POPUP_SIDE_OFFSET,
      className: clsx(themeClass, styles.positioner),
      children: surface,
    },
  })
}
