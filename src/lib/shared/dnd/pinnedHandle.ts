import { createContext } from 'react'
import type { HeaderMenuItem } from '../../core/headerActions'

export const PinnedHandleContext = createContext<{
  reason?: string
  items: () => HeaderMenuItem[]
} | null>(null)
