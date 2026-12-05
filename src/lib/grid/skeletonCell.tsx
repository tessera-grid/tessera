// Содержимое ячейки скелета (ADR 0060, SL18–SL20): одно правило для первой загрузки,
// хвоста ленты, быстрой прокрутки и слота броска.
import type { CSSProperties } from 'react'
import type { CommonColumnDef } from '../core/commonFeature.types'
import {
  type SkeletonCellKind,
  getSkeletonBarWidth,
  getSkeletonCellKind,
} from '../core/skeletonOptions'
import { Skeleton } from '../ui/Skeleton'
import { useUiRoleSkeleton } from '../ui/components'
import type { Column } from '../types'

const CONTROL_SIZE = 'var(--tsr-comp-skeleton-control-size)'
const CELL_HEIGHT = 'var(--tsr-comp-skeleton-cell-height)'

/**
 * Квадрат контрола служебной колонки. Выбор строки рисует роль Checkbox, раскрытие —
 * IconButton; адаптер роли задаёт размер и скругление статическим `skeleton` (ADR 0243).
 */
function ControlSkeleton({
  role,
  animation,
}: {
  role: 'Checkbox' | 'IconButton'
  animation: 'wave' | false
}) {
  const geometry = useUiRoleSkeleton(role)
  const radius = geometry?.radius
  const style:
    (CSSProperties & { '--tsr-comp-skeleton-radius'?: string }) | undefined =
    radius === undefined
      ? undefined
      : {
          '--tsr-comp-skeleton-radius':
            typeof radius === 'number' ? `${radius}px` : radius,
        }
  return (
    <Skeleton
      width={geometry?.width ?? CONTROL_SIZE}
      height={geometry?.height ?? geometry?.width ?? CONTROL_SIZE}
      animation={animation}
      style={style}
    />
  )
}

/** Вид ячейки скелета колонки: `columnDef.skeletonCell` или умолчание. */
export const skeletonCellKindOf = (column: Column<any, any, unknown>) =>
  getSkeletonCellKind(
    (column.columnDef as CommonColumnDef).skeletonCell,
    column.getIsActionsColumn(),
  )

/** Полоска длиной по колонке, квадрат контрола или пусто; `wave` — бегущий блик. */
export const renderSkeletonCell = (
  columnId: string,
  kind: SkeletonCellKind,
  wave: boolean,
) => {
  const animation = wave && 'wave'
  if (kind === 'control' || kind === 'toggle') {
    return (
      <ControlSkeleton
        role={kind === 'control' ? 'Checkbox' : 'IconButton'}
        animation={animation}
      />
    )
  }
  if (kind === 'bar') {
    return (
      <Skeleton
        width={`${getSkeletonBarWidth(columnId)}%`}
        height={CELL_HEIGHT}
        animation={animation}
      />
    )
  }
  return null
}
