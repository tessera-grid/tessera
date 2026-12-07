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
    const head = table.querySelector<HTMLElement>('.data-grid__head')
    // Keep the rounded surface inside the viewport while its rows use the full table width.
    let previousLeft: number | undefined
    const syncScroll = () => {
      const left = viewport.scrollLeft
      if (node.scrollLeft !== left) node.scrollLeft = left
      if (previousLeft !== left) {
        node.style.setProperty('--tsr-edge-scroll-x', `${left}px`)
        previousLeft = left
      }
      const stuck =
        side === 'top'
          ? viewport.scrollTop > 0
          : viewport.scrollTop + viewport.clientHeight <
            viewport.scrollHeight - 1
      node.toggleAttribute('data-stuck', stuck)
    }
    const measure = () => {
      const maxHeight = Math.floor(viewport.clientHeight / 3)
      const height = offsetsStickyRows ? node.offsetHeight : 0
      node.style.setProperty(
        '--tsr-edge-row-width',
        `${head?.offsetWidth ?? table.scrollWidth}px`,
      )
      node.style.maxHeight = `${maxHeight}px`
      node.toggleAttribute('data-overflow', node.scrollHeight > maxHeight)
      // The sticky margin box ends at the scrollport content edge, before its scrollbar.
      node.style.marginInlineEnd = `${viewport.clientWidth - viewport.offsetWidth}px`
      node.style.width = `${viewport.offsetWidth}px`
      node.style.setProperty(
        '--tsr-edge-visible-width',
        `${node.offsetWidth}px`,
      )
      syncScroll()
      if (offsetsStickyRows)
        table.style.setProperty(
          '--tsr-body-edge-top-height',
          `${Math.min(height, maxHeight)}px`,
        )
    }
    const observer = new ResizeObserver(measure)
    measure()
    viewport.addEventListener('scroll', syncScroll, { passive: true })
    if (head) observer.observe(head)
    observer.observe(table)
    observer.observe(node)
    observer.observe(viewport)
    return () => {
      observer.disconnect()
      viewport.removeEventListener('scroll', syncScroll)
      if (offsetsStickyRows)
        table.style.removeProperty('--tsr-body-edge-top-height')
    }
  }, [side, offsetsStickyRows])
  return (
    <div className={styles.track} data-edge-side={side}>
      <div
        ref={ref}
        role="rowgroup"
        data-body-edge={side}
        className={styles[side]}
      >
        {children}
      </div>
    </div>
  )
}
