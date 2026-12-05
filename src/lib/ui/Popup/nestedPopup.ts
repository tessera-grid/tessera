import {
  createContext,
  useCallback,
  useContext,
  useRef,
  type RefCallback,
} from 'react'

const NestedPopups = createContext<Set<HTMLElement> | null>(null)
export const NestedPopupsProvider = NestedPopups.Provider

/** Attach to the portaled surface of a product control inside a view settings panel. */
export function useNestedPopupRef(): RefCallback<HTMLElement> {
  const roots = useContext(NestedPopups)
  const previous = useRef<HTMLElement | null>(null)
  return useCallback(
    (node: HTMLElement | null) => {
      if (previous.current) roots?.delete(previous.current)
      if (node) roots?.add(node)
      previous.current = node
    },
    [roots],
  )
}

export function isNestedPopupEvent(
  roots: Set<HTMLElement>,
  event: Event,
  reason: string,
) {
  if (reason === 'focus-out') {
    const next = (event as FocusEvent).relatedTarget
    return (
      next instanceof Node &&
      Array.from(roots).some(root => root.contains(next))
    )
  }
  if (reason !== 'outside-press' && reason !== 'escape-key') return false
  const path = event.composedPath()
  for (const root of roots) {
    if (
      path.includes(root) ||
      (event.target instanceof Node && root.contains(event.target))
    )
      return true
  }
  return false
}
