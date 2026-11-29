import { createContext } from 'react'
import type { HeaderMenuItem } from '../../core/headerActions'

export const PinnedHandleContext = createContext<{
  side: 'top' | 'bottom'
  drop: (target: string) => void
  reason?: string
  items: () => HeaderMenuItem[]
} | null>(null)
