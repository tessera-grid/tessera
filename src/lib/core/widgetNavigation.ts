/** Public destinations handled by the table's mounted widget presentations. */
export type WidgetTarget =
  { widget: 'settings'; section: string } | { widget: 'quickSearch' }

export type NavigationResult = 'opened' | 'unavailable' | 'cancelled' | 'failed'
export interface NavigationOrigin {
  origin: HTMLElement
  /** Stable return target for a trigger inside a closing popup. */
  returnFocus?: HTMLElement
}

export interface WidgetDestination {
  canOpen(target: WidgetTarget): boolean
  open(
    target: WidgetTarget,
    source: NavigationOrigin,
    signal: AbortSignal,
  ): Promise<NavigationResult>
}

export function createWidgetNavigation() {
  const handlers = new Map<WidgetTarget['widget'], WidgetDestination>()
  const lazy = new Map<WidgetTarget['widget'], WidgetDestination>()
  const mounted = new Map<
    WidgetTarget['widget'],
    (handler: WidgetDestination) => void
  >()
  let pending:
    { handler: WidgetDestination; controller: AbortController } | undefined
  return {
    declareLazy(
      widget: WidgetTarget['widget'],
      canOpen: WidgetDestination['canOpen'],
      load: () => Promise<unknown>,
    ) {
      const ready = new Promise<WidgetDestination>(resolve =>
        mounted.set(widget, resolve),
      )
      const declaration: WidgetDestination = {
        canOpen,
        async open(target, source, signal) {
          await load()
          if (signal.aborted) return 'cancelled'
          const handler = handlers.get(widget) ?? (await ready)
          if (signal.aborted) return 'cancelled'
          return handler.canOpen(target)
            ? handler.open(target, source, signal)
            : 'unavailable'
        },
      }
      lazy.set(widget, declaration)
      return () => {
        if (lazy.get(widget) !== declaration) return
        lazy.delete(widget)
        mounted.delete(widget)
        if (pending?.handler === declaration) pending.controller.abort()
      }
    },
    register(widget: WidgetTarget['widget'], handler: WidgetDestination) {
      if (pending?.handler === handlers.get(widget)) pending?.controller.abort()
      handlers.set(widget, handler)
      mounted.get(widget)?.(handler)
      return () => {
        if (handlers.get(widget) !== handler) return
        handlers.delete(widget)
        if (pending?.handler === handler) pending.controller.abort()
      }
    },
    canOpen(target: WidgetTarget) {
      return (
        (handlers.get(target.widget) ?? lazy.get(target.widget))?.canOpen(
          target,
        ) ?? false
      )
    },
    async open(
      target: WidgetTarget,
      source: NavigationOrigin,
    ): Promise<NavigationResult> {
      pending?.controller.abort()
      const handler = handlers.get(target.widget) ?? lazy.get(target.widget)
      if (!handler?.canOpen(target)) return 'unavailable'
      const controller = new AbortController()
      pending = { handler, controller }
      const cancelled = new Promise<'cancelled'>(resolve => {
        controller.signal.addEventListener(
          'abort',
          () => resolve('cancelled'),
          { once: true },
        )
      })
      try {
        return await Promise.race([
          cancelled,
          handler.open(target, source, controller.signal),
        ])
      } catch {
        return 'failed'
      } finally {
        if (pending?.controller === controller) pending = undefined
      }
    },
  }
}
export type WidgetNavigation = ReturnType<typeof createWidgetNavigation>
