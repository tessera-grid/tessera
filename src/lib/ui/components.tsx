import {
  createContext,
  useContext,
  type ComponentPropsWithRef,
  type ComponentType,
  type Context,
  type PropsWithChildren,
  type ReactNode,
} from 'react'
import type { Checkbox } from './Checkbox/Checkbox'
import type { IconButton } from './IconButton'
import type { Button } from './Button'
import type { Switch } from './Switch'

/** Replaceable presentation roles. Components receive the same target bindings as the built-in control. */
export interface UiRoleProps {
  Checkbox: ComponentPropsWithRef<typeof Checkbox>
  IconButton: ComponentPropsWithRef<typeof IconButton> & {
    /** An action in this menu is running. The trigger remains available for cancellation. */
    'data-action-running'?: boolean
  }
  Button: ComponentPropsWithRef<typeof Button>
  Switch: ComponentPropsWithRef<typeof Switch>
  MenuItemContent: PropsWithChildren<{
    icon?: ReactNode
    label?: ReactNode
    hint?: ReactNode
    caption?: ReactNode
    end?: ReactNode
  }>
}
export type UiComponents = {
  [K in keyof UiRoleProps]?: ComponentType<UiRoleProps[K]>
}
type RoleContexts = { [K in keyof UiRoleProps]: Context<UiComponents[K]> }
const roles: RoleContexts = {
  Checkbox: createContext<UiComponents['Checkbox']>(undefined),
  IconButton: createContext<UiComponents['IconButton']>(undefined),
  Button: createContext<UiComponents['Button']>(undefined),
  Switch: createContext<UiComponents['Switch']>(undefined),
  MenuItemContent: createContext<UiComponents['MenuItemContent']>(undefined),
}

/** Resolve one role in the current grid, including its React portals. */
export function useUiComponent<K extends keyof UiRoleProps>(
  key: K,
  fallback: ComponentType<UiRoleProps[K]>,
): ComponentType<UiRoleProps[K]> {
  return useContext<UiComponents[K]>(roles[key]) ?? fallback
}

export function UiComponentsProvider({
  components,
  children,
}: PropsWithChildren<{ components?: UiComponents }>) {
  return (
    <roles.Checkbox.Provider value={components?.Checkbox}>
      <roles.IconButton.Provider value={components?.IconButton}>
        <roles.Button.Provider value={components?.Button}>
          <roles.Switch.Provider value={components?.Switch}>
            <roles.MenuItemContent.Provider value={components?.MenuItemContent}>
              {children}
            </roles.MenuItemContent.Provider>
          </roles.Switch.Provider>
        </roles.Button.Provider>
      </roles.IconButton.Provider>
    </roles.Checkbox.Provider>
  )
}
