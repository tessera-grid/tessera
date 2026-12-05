// usePanelOpening: открытие поповера действия с панелью после `SlotAction.preload`
// (ADR 0024, AM28–AM30) — общий договор ленивого открытия (ADR 0061) для действия.
import { actionDetailOf, actionOwnerOf } from '../actionOwners'
import { reportAction, sourceOf } from '../debugActions'
import { useLazyOpening } from '../lazyOpening'
import type { Preloadable } from '../../util/preloadable'
import type { SlotAction } from './index'
import { actionRefOf, menuActionLabel } from '../actions'
import { useLocalization } from '../localization'

interface Context {
  table: unknown
}

export const usePanelOpening = (context: Context) => {
  const opening = useLazyOpening(context.table)
  const labels = useLocalization()

  /**
   * Открыть панель `action`, когда загрузятся её содержимое и, если ещё не пришёл,
   * модуль поповера `module`; `onFail` — при ошибке.
   */
  const request = (
    action: SlotAction,
    open: () => void,
    onFail?: () => void,
    module?: Preloadable,
  ) => {
    // Панель слот-действия — действие его владельца (ADR 0125, AL4).
    reportAction(context.table, {
      plugin: actionOwnerOf(action),
      action: 'openPanel',
      detail: () => ({ ...actionDetailOf(context), action: action.id }),
      source: sourceOf(globalThis.event),
    })
    const loadModule = module && !module.isLoaded()
    opening.request(
      action.preload || loadModule
        ? {
            load: () =>
              Promise.all([
                loadModule ? module.reload() : undefined,
                action.preload?.(context),
              ]),
            label: labels => menuActionLabel(action, context, labels),
            action: actionRefOf(action, context, labels),
          }
        : undefined,
      open,
      onFail,
    )
  }

  return { ...opening, request }
}
