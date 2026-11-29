import { createContext } from 'react'
import type { HeaderMenuItem } from '../../core/headerActions'

export const PinnedHandleContext = createContext<{
  side: 'top' | 'bottom'
  drop: (target: string) => void
  reason?: string
  items: () => HeaderMenuItem[]
} | null>(null)

type DragData = { data: { current?: { pinned?: { side: string } } } }

/** A pinned row may only land on a row of its own edge, while dragging and on drop alike. */
export const overOwnPinnedEdge = (
  active: DragData,
  over: DragData | null | undefined,
) => {
  const side = active.data.current?.pinned?.side
  return !!side && over?.data.current?.pinned?.side === side
}
