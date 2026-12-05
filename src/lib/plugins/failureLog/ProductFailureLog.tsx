import { type ComponentType, useEffect, useMemo, useState } from 'react'
import { reportFailureLogAction as report } from './reportAction'
import { announceLabel } from '../../core/announcer'
import { type Failures, failureName } from '../../core/failures/failuresFeature'
import { useLocalization } from '../../core/localization'
import { useSliceProjection } from '../../core/reactivity'
import {
  canShowTarget,
  showTarget,
  objectTargetText,
} from '../../shared/objectTarget'
import { registerFailureLogOpener } from './failureLogFeature'
import {
  closeAll,
  discardAll,
  editsIn,
  journalCount,
  journalOf,
  newestFirst,
  retryAll,
} from './journal'
import { failureLogLabels } from './labels'

/** A single journal entry or a batch sharing the same failure reason. */
export interface ProductFailureLogEntry {
  key: string
  action: string
  targets: readonly {
    key: string
    label: string
    show?: (event?: unknown) => Promise<boolean>
  }[]
  /** Available for entries without edits. */
  dismiss?: (event?: unknown) => void
  /** Revert the underlying edits and remove their failure entries. */
  discard?: (event?: unknown) => void
  reason: string
  time: number
  /** Retry through the original source, including its bulk command if present. */
  retry?: (event?: unknown) => void
}

/** Controlled product trigger and panel for the table's failure journal. */
export interface ProductFailureLogPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  count: number
  triggerLabel: string
  title: string
  emptyLabel: string
  showLabel: string
  dismissLabel: string
  discardLabel: string
  missingTargetLabel: string
  retryLabel: string
  /** Newest first. Available while the panel is open. */
  entries: readonly ProductFailureLogEntry[]
}

export function ProductFailureLog({
  table,
  view: View,
}: {
  table: unknown
  view: ComponentType<ProductFailureLogPanelProps>
}) {
  const [open, setOpen] = useState(false)
  const labels = useLocalization()
  const own = failureLogLabels(labels)
  useEffect(() => registerFailureLogOpener(table, () => setOpen(true)), [table])
  const count = useSliceProjection(
    table,
    'failures',
    (all: Failures | undefined) => journalCount(all),
  )
  const failures = useSliceProjection(
    table,
    'failures',
    (all: Failures | undefined) => (open ? all : undefined),
  )
  const entries = useMemo(
    () =>
      journalOf(newestFirst(failures)).map(entry => {
        const members =
          entry.kind === 'single' ? [entry.failure] : entry.failures
        const first = members[0]!
        const hasEdits = editsIn(members) > 0
        return {
          key: entry.key,
          action: failureName(table, first, labels),
          targets: members.map(failure => ({
            key: failure.key,
            label: objectTargetText(table, failure.target, labels),
            show: canShowTarget(failure.target)
              ? async (event?: unknown) => {
                  report(table, 'show', [failure], event)
                  const found = await showTarget(table, failure.target)
                  if (found) setOpen(false)
                  else
                    announceLabel(
                      table,
                      all => failureLogLabels(all).targetNotFound,
                    )
                  return found
                }
              : undefined,
          })),
          dismiss: hasEdits
            ? undefined
            : (event?: unknown) => {
                report(table, 'close', members, event)
                closeAll(table, members)
              },
          discard: hasEdits
            ? (event?: unknown) => {
                report(
                  table,
                  entry.kind === 'group' ? 'discardGroup' : 'discard',
                  members,
                  event,
                )
                discardAll(table, members)
              }
            : undefined,
          reason: first.reason,
          time: first.time,
          retry: members.some(failure => failure.retry)
            ? (event?: unknown) => {
                report(
                  table,
                  entry.kind === 'single' ? 'retry' : 'retryGroup',
                  members,
                  event,
                )
                setOpen(false)
                retryAll(members)
              }
            : undefined,
        }
      }),
    [failures, labels, table],
  )
  return (
    <View
      open={open}
      onOpenChange={setOpen}
      count={count}
      triggerLabel={count ? own.failureLogButton(count) : own.failureLog}
      title={own.failureLog}
      emptyLabel={own.failureLogEmpty}
      showLabel={own.failureShow}
      dismissLabel={own.failureClose}
      discardLabel={labels.failureDiscard}
      missingTargetLabel={own.targetNotFound}
      retryLabel={labels.failureRetry}
      entries={entries}
    />
  )
}
