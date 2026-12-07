import {
  createContext,
  useContext,
  type ComponentPropsWithRef,
  type ComponentType,
  type Context,
  type PropsWithChildren,
  type KeyboardEventHandler,
  type MouseEventHandler,
  type Ref,
  type ReactNode,
} from 'react'
import type { BubbleProps } from './Bubble/Bubble'
import type { QuestionProps } from './Question/Question'
import type { StatusIconProps } from './StatusIcon/StatusIcon'
import type { CellIssueProps } from './CellIssue/CellIssue'
import type { Checkbox } from './Checkbox/Checkbox'
import type { IconButton } from './IconButton'
import type { Button } from './Button'
import type { SkeletonProps } from './Skeleton/Skeleton'
import type { Switch } from './Switch'

/** Replaceable presentation roles. Components receive the same target bindings as the built-in control. */
export interface UiRoleProps {
  /** Confirmation of a pending action. Submit either answer once and restore focus when closing a modal. */
  Question: QuestionProps
  /** Tooltip surface for controls and clipped text. Forward the ref, DOM attributes and pointer handlers to its root and render children. */
  Tooltip: ComponentPropsWithRef<'div'>
  Checkbox: ComponentPropsWithRef<typeof Checkbox>
  IconButton: ComponentPropsWithRef<typeof IconButton> & {
    /** An action in this menu is running. The trigger remains available for cancellation. */
    'data-action-running'?: boolean
  }
  /** Presentation of toolbar commands. Defaults to the table's IconButton adapter. */
  ToolbarButton: UiRoleProps['IconButton']
  Button: ComponentPropsWithRef<typeof Button>
  Switch: ComponentPropsWithRef<typeof Switch>
  /** Banner presentation. Assign titleId to the visible heading and render the supplied actions. */
  Alert: {
    title: string
    titleId: string
    description?: string
    icon?: ReactNode
    tone?: 'success' | 'neutral'
    layout: 'inline' | 'stacked'
    action?: ReactNode
    dismiss?: { label: string; onClick: () => void }
  }
  /** Count or dot. Forward the placement attributes and ref to the outer span. */
  Bubble: BubbleProps & { ref?: Ref<HTMLSpanElement> }
  /** Focusable status indicator named by its reason. */
  StatusIcon: StatusIconProps
  /** Cell issue trigger and presentation of its reason, details and commands. */
  CellIssue: CellIssueProps
  /** Loading placeholder. Forward dimensions, class and style to its root. */
  Skeleton: SkeletonProps
  /** Refresh indicator, mounted for the grid's timed display interval. Use the label as its accessible name. */
  LinearProgress: { label: string }
  /** Display a status count. Render children as the label to preserve adaptive text and screen reader semantics. */
  StatusBarCount: { full: string; short: string; children: ReactNode }
  /** Contents of a failed data row. Forward retryProps and both handlers to the retry button. */
  LoadMoreErrorContent: {
    title: string
    reason?: string
    retryLabel: string
    onRetry: MouseEventHandler<HTMLButtonElement>
    onRetryKeyDown?: KeyboardEventHandler<HTMLButtonElement>
    /** Grid navigation attributes for the focusable retry button. */
    retryProps?: Record<string, string>
  }
  MenuItemContent: PropsWithChildren<{
    icon?: ReactNode
    label?: ReactNode
    hint?: ReactNode
    caption?: ReactNode
    end?: ReactNode
  }>
}
/** Size and shape of an adapter's loading placeholder; CSS lengths or pixels. */
export interface UiSkeletonGeometry {
  width?: number | string
  height?: number | string
  radius?: number | string
}
/**
 * Props an adapter receives: the role's props with a ref to the adapter's own focus element
 * (an `input`, a `button`), so `forwardRef<HTMLInputElement, CheckboxProps>` needs no cast.
 */
export type UiAdapterProps<P, Target extends HTMLElement = HTMLElement> = Omit<
  P,
  'ref'
> & { ref?: Ref<Target> }
/** An adapter for a role; `skeleton` describes its placeholder before rows exist. */
export type UiRoleComponent<P> = (
  | ComponentType<UiAdapterProps<P>>
  | ComponentType<UiAdapterProps<P, HTMLButtonElement>>
  | ComponentType<UiAdapterProps<P, HTMLInputElement>>
) & {
  skeleton?: UiSkeletonGeometry
}
export type UiComponents = {
  [K in keyof UiRoleProps]?: UiRoleComponent<UiRoleProps[K]>
}
type RoleContexts = { [K in keyof UiRoleProps]: Context<UiComponents[K]> }
const roles: RoleContexts = {
  Question: createContext<UiComponents['Question']>(undefined),
  Tooltip: createContext<UiComponents['Tooltip']>(undefined),
  Checkbox: createContext<UiComponents['Checkbox']>(undefined),
  IconButton: createContext<UiComponents['IconButton']>(undefined),
  ToolbarButton: createContext<UiComponents['ToolbarButton']>(undefined),
  Button: createContext<UiComponents['Button']>(undefined),
  Switch: createContext<UiComponents['Switch']>(undefined),
  Alert: createContext<UiComponents['Alert']>(undefined),
  Bubble: createContext<UiComponents['Bubble']>(undefined),
  StatusIcon: createContext<UiComponents['StatusIcon']>(undefined),
  CellIssue: createContext<UiComponents['CellIssue']>(undefined),
  Skeleton: createContext<UiComponents['Skeleton']>(undefined),
  LinearProgress: createContext<UiComponents['LinearProgress']>(undefined),
  StatusBarCount: createContext<UiComponents['StatusBarCount']>(undefined),
  LoadMoreErrorContent:
    createContext<UiComponents['LoadMoreErrorContent']>(undefined),
  MenuItemContent: createContext<UiComponents['MenuItemContent']>(undefined),
}

/** Placeholder geometry of the role's adapter in the current grid, if it declares one. */
export function useUiRoleSkeleton<K extends keyof UiRoleProps>(
  key: K,
): UiSkeletonGeometry | undefined {
  return useContext<UiComponents[K]>(roles[key])?.skeleton
}

/** Resolve one role in the current grid, including its React portals. */
export function useOptionalUiComponent<K extends keyof UiRoleProps>(key: K) {
  const adapter = useContext<UiComponents[K]>(roles[key])
  return adapter as ComponentType<UiRoleProps[K]> | undefined
}

/** Resolve a role or use its built-in component. */
export function useUiComponent<K extends keyof UiRoleProps>(
  key: K,
  fallback: ComponentType<UiRoleProps[K]>,
): ComponentType<UiRoleProps[K]> {
  return useOptionalUiComponent(key) ?? fallback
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
              <roles.LoadMoreErrorContent.Provider
                value={components?.LoadMoreErrorContent}
              >
                <roles.StatusBarCount.Provider
                  value={components?.StatusBarCount}
                >
                  <roles.LinearProgress.Provider
                    value={components?.LinearProgress}
                  >
                    <roles.Skeleton.Provider value={components?.Skeleton}>
                      <roles.CellIssue.Provider value={components?.CellIssue}>
                        <roles.StatusIcon.Provider
                          value={components?.StatusIcon}
                        >
                          <roles.Bubble.Provider value={components?.Bubble}>
                            <roles.Alert.Provider value={components?.Alert}>
                              <roles.Tooltip.Provider
                                value={components?.Tooltip}
                              >
                                <roles.Question.Provider
                                  value={components?.Question}
                                >
                                  <roles.ToolbarButton.Provider
                                    value={
                                      components?.ToolbarButton ??
                                      components?.IconButton
                                    }
                                  >
                                    {children}
                                  </roles.ToolbarButton.Provider>
                                </roles.Question.Provider>
                              </roles.Tooltip.Provider>
                            </roles.Alert.Provider>
                          </roles.Bubble.Provider>
                        </roles.StatusIcon.Provider>
                      </roles.CellIssue.Provider>
                    </roles.Skeleton.Provider>
                  </roles.LinearProgress.Provider>
                </roles.StatusBarCount.Provider>
              </roles.LoadMoreErrorContent.Provider>
            </roles.MenuItemContent.Provider>
          </roles.Switch.Provider>
        </roles.Button.Provider>
      </roles.IconButton.Provider>
    </roles.Checkbox.Provider>
  )
}
