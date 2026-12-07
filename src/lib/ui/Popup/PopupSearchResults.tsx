import { type ReactNode, useRef } from 'react'

import clsx from 'clsx'

import { useIsomorphicLayoutEffect } from '../../util/useIsomorphicLayoutEffect'
import { useScrollFade } from './useScrollFade'
import styles from './Popup.module.css'

/** Область выдачи сохраняет размер при поиске и показывает края прокрутки (PK31, PK40). */
export const PopupSearchResults = ({
  className,
  children,
  filtering,
}: {
  className?: string
  children: ReactNode
  filtering?: boolean
}) => {
  const ref = useRef<HTMLDivElement>(null)
  useIsomorphicLayoutEffect(() => {
    if (filtering === false)
      ref.current?.style.removeProperty('--_search-initial-size')
  }, [filtering])
  return (
    <div
      ref={useScrollFade(ref)}
      className={clsx(styles.scrollFade, className)}
      data-popup-search-results=""
    >
      {children}
    </div>
  )
}
