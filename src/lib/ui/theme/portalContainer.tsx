import {
  createContext,
  useContext,
  type ComponentType,
  type PropsWithChildren,
  type RefObject,
} from 'react'

/** A portal mount in the app's theme scope, outside the table's scroll area. */
export type GridPortalContainer = HTMLElement | RefObject<HTMLElement | null>

const ContainerContext = createContext<GridPortalContainer | undefined>(
  undefined,
)
export const PortalContainerProvider = ContainerContext.Provider

/** Host of this grid's floating controls; undefined uses the primitive's default. */
export const useGridPortalContainer = () => useContext(ContainerContext)

export function ThemePortal({
  primitive: Portal,
  children,
}: PropsWithChildren<{
  primitive: ComponentType<
    PropsWithChildren<{ container?: GridPortalContainer }>
  >
}>) {
  const container = useGridPortalContainer()
  return <Portal container={container}>{children}</Portal>
}
