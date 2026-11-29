import { type ReactNode, useRef } from 'react'
import { useIsomorphicLayoutEffect } from '../../util/useIsomorphicLayoutEffect'
import styles from './BodyEdges.module.css'

export const EdgeBlock = ({
  side,
  offsetsStickyRows = false,
  children,
}: {
  side: 'top' | 'bottom'
  offsetsStickyRows?: boolean
  children: ReactNode
}) => {
  const ref = useRef<HTMLDivElement>(null)
  useIsomorphicLayoutEffect(() => {
    const node = ref.current!
    const viewport = node.closest<HTMLElement>('.data-grid__container')
    const table = node.closest<HTMLElement>('.data-grid__table')
    if (!viewport || !table) return
    // An overflowing edge becomes its own sticky containing block. Its pinned
    // columns still follow the horizontal viewport of the whole grid.
    let previousLeft: number | undefined
    let widthDifference = 0
    const syncColumns = () => {
      const left = viewport.scrollLeft
      if (left === previousLeft) return
      previousLeft = left
      const right = Math.min(0, left + widthDifference)
      node.style.setProperty('--tsr-edge-scroll-left', `${left}px`)
      node.style.setProperty('--tsr-edge-scroll-right', `${right}px`)
    }
    const measure = () => {
      const maxHeight = Math.floor(viewport.clientHeight / 3)
      const height = offsetsStickyRows ? node.offsetHeight : 0
      const overflow = node.scrollHeight > maxHeight
      node.style.maxHeight = `${maxHeight}px`
      node.toggleAttribute('data-overflow', overflow)
      if (overflow) {
        widthDifference = viewport.clientWidth - node.clientWidth
        previousLeft = undefined
        syncColumns()
        viewport.addEventListener('scroll', syncColumns, { passive: true })
      } else viewport.removeEventListener('scroll', syncColumns)
      if (offsetsStickyRows)
        table.style.setProperty(
          '--tsr-body-edge-top-height',
          `${Math.min(height, maxHeight)}px`,
        )
    }
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    observer.observe(viewport)
    return () => {
      observer.disconnect()
      viewport.removeEventListener('scroll', syncColumns)
      if (offsetsStickyRows)
        table.style.removeProperty('--tsr-body-edge-top-height')
    }
  }, [offsetsStickyRows])
  return (
    <div
      ref={ref}
      role="rowgroup"
      data-body-edge={side}
      className={styles[side]}
    >
      {children}
    </div>
  )
}
