import type { ComponentType } from 'react'
import type { ProductFailureLogPanelProps } from './ProductFailureLog'
/**
 * Плагин журнала отказов (ADR 0177, §7; ADR 0227, §4): кнопка тулбара с красным счётчиком записей
 * журнала, пока в реестре отказов ядра есть записи; поповер — записи и группы с переходом к цели,
 * повтором, сбрасыванием правки и закрытием; `table.showFailureLog()` открывает его.
 * Тулбар кнопка не вызывает: она встаёт в тулбар, который у таблицы уже есть.
 */
import { announceLabel } from '../../core/announcer'
import type { Failures } from '../../core/failures/failuresFeature'
import {
  placeToolbarSlot,
  type ToolbarPlacementOption,
} from '../../shared/toolbarPlacement'
import { definePlugin } from '../../core/definePlugin'
import { neverInert } from '../../core/pluginDiagnostics'
import { FailureLogButton } from './FailureLogButton'
import { failureLogFeature } from './failureLogFeature'
import { journalCount } from './journal'
import { failureLogLabels } from './labels'

/** Группа тулбара: последней справа, после групп потребителя (ранг — `core/toolbar`). */
export const FAILURE_LOG_TOOLBAR_GROUP = 'failures'

export interface FailureLogOptions extends ToolbarPlacementOption {
  /** `false` disables the plugin. */
  enabled?: boolean
  /** Product trigger and failure journal surface. */
  components?: { Panel?: ComponentType<ProductFailureLogPanelProps> }
}

type FailuresAtom = {
  get: () => Failures | undefined
  subscribe: (listener: (next: Failures) => void) => {
    unsubscribe: () => void
  }
}

/**
 * Новая запись — объявление числа записей журнала (JR4). Отдельной задачей: источник отказа
 * объявляет причину в том же кадре, и live-область оставила бы только одно из двух.
 */
const announceNewRecords = (table: unknown) => {
  const atom = (table as { atoms: { failures?: FailuresAtom } }).atoms.failures
  if (!atom) return undefined
  let known = new Set(Object.keys(atom.get() ?? {}))
  let timer: ReturnType<typeof setTimeout> | undefined
  const subscription = atom.subscribe(next => {
    const keys = Object.keys(next ?? {})
    const added = keys.some(key => !known.has(key))
    known = new Set(keys)
    if (!added) return
    clearTimeout(timer)
    timer = setTimeout(() =>
      announceLabel(table, labels =>
        failureLogLabels(labels).announceFailureLogged(
          journalCount(atom.get()),
        ),
      ),
    )
  })
  return () => {
    clearTimeout(timer)
    subscription.unsubscribe()
  }
}

const buildFailureLog = definePlugin<Omit<FailureLogOptions, 'components'>>()({
  id: 'failureLog',
  labels: [failureLogLabels],
  actions: {
    clearAll: labels => failureLogLabels(labels).failureClearAll,
    discardAll: labels => failureLogLabels(labels).failureDiscardAll,
    close: labels => failureLogLabels(labels).failureClose,
    discard: labels => labels.failureDiscard,
    show: labels => failureLogLabels(labels).failureShow,
    retry: labels => labels.failureRetry,
    retryGroup: labels => labels.failureRetry,
    discardGroup: labels => failureLogLabels(labels).failureDiscardGroup,
  },
  features: { failureLogFeature },
  diagnose: neverInert,
  setup: () => table => announceNewRecords(table),
  slots: o =>
    placeToolbarSlot(
      {
        id: 'failureLogButton',
        slot: 'toolbarSlot',
        group: FAILURE_LOG_TOOLBAR_GROUP,
        order: 0,
        showsPanel: false,
        component: FailureLogButton,
      },
      o.toolbar,
    ),
})

/** Add the failure journal and its toolbar trigger. */
export function failureLog({ components, ...options }: FailureLogOptions = {}) {
  const entry = buildFailureLog(options)
  if (components?.Panel) entry.views = { Panel: components.Panel }
  return entry
}
