import { CSSProperties, memo } from 'react'

import clsx from 'clsx'

import { useUiComponent } from '../components'
import styles from './Skeleton.module.css'

export interface SkeletonProps {
  width?: number | string
  height?: number | string
  animation?: 'wave' | false
  className?: string
  style?: CSSProperties
}

/** Скелет с волной: в рамке грида его блик — часть общей полосы (ADR 0121). */
export const SKELETON_WAVE_ATTRIBUTE = 'data-tsr-skeleton-wave'

/**
 * A skeleton placeholder for loading data.
 */
const StockSkeleton = memo(
  ({ width, height, animation = 'wave', className, style }: SkeletonProps) => (
    <span
      className={clsx(
        styles.skeleton,
        animation === 'wave' && styles.wave,
        className,
      )}
      data-skeleton=""
      {...(animation === 'wave' && { [SKELETON_WAVE_ATTRIBUTE]: '' })}
      style={{ width, height, ...style }}
    />
  ),
)

export const Skeleton = memo((props: SkeletonProps) => {
  const Placeholder = useUiComponent('Skeleton', StockSkeleton)
  // eslint-disable-next-line react-hooks/static-components -- ADR 0243: роль экземпляра таблицы.
  return <Placeholder animation="wave" {...props} />
})

Skeleton.displayName = 'Skeleton'
