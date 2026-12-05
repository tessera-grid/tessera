import { type ComponentType, useState } from 'react'
import {
  activeDrafts,
  applyAllDrafts,
  applyDraft,
  discardDraft,
  DRAFTS_KEY,
  draftKeyOf,
  draftKindLabel,
  draftKindOf,
  type Draft,
} from '../../core/drafts/drafts'
import { useSliceProjection } from '../../core/reactivity'
import { useLocalization } from '../../core/localization'
import {
  canShowTarget,
  objectTargetText,
  showTarget,
} from '../../shared/objectTarget'
import { reportDraftAction as report } from './reportAction'

/** A draft with owner-formatted values and the same commands as the built-in panel. */
export interface ProductDraftEntry {
  key: string
  kind: string
  label: string
  target: string
  /** Scroll to the target. A successful jump closes the panel. */
  show?: (event?: unknown) => Promise<boolean>
  previous?: string
  current?: string
  apply: (event?: unknown) => void
  discard: (event?: unknown) => void
}
/** The product owns the draft trigger, dialog layout and focus. */
export interface ProductUnsavedChangesPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  triggerLabel: string
  /** Active drafts plus open editors that can be applied. */
  count: number
  /** Active records in insertion order, available while open. */
  entries: readonly ProductDraftEntry[]
  applyAll: (event?: unknown) => void
  discardAll: (event?: unknown) => void
}

export function ProductUnsavedChanges({
  table,
  view: View,
  count,
  label,
}: {
  table: unknown
  view: ComponentType<ProductUnsavedChangesPanelProps>
  count: number
  label: string
}) {
  const [open, setOpen] = useState(false)
  const labels = useLocalization()
  const drafts = useSliceProjection(
    table,
    DRAFTS_KEY,
    (all: readonly Draft[] | undefined) => (open ? all : undefined),
  )
  const entries: ProductDraftEntry[] = []
  for (const draft of drafts ?? []) {
    const kind = draftKindOf(table, draft.kind)
    if (!kind) continue
    const current = kind.describe?.(labels, draft, table)
    entries.push({
      key: draftKeyOf(draft.kind, draft.target),
      kind: draft.kind,
      label: draftKindLabel(table, kind, labels),
      target: objectTargetText(table, draft.target, labels),
      show: canShowTarget(draft.target)
        ? async event => {
            report(table, 'show', draft, event)
            const found = await showTarget(table, draft.target, 'arrived')
            if (found) setOpen(false)
            return found
          }
        : undefined,
      current,
      previous:
        current === undefined
          ? undefined
          : kind.previous?.(labels, draft, table),
      apply: event => {
        report(table, 'apply', draft, event)
        setOpen(false)
        void applyDraft(table, draft)
      },
      discard: event => {
        report(table, 'discard', draft, event)
        discardDraft(table, draft)
      },
    })
  }
  return (
    <View
      open={open}
      onOpenChange={setOpen}
      triggerLabel={label}
      count={count}
      entries={entries}
      applyAll={event => {
        report(table, 'applyAll', undefined, event)
        setOpen(false)
        applyAllDrafts(table)
      }}
      discardAll={event => {
        report(table, 'discardAll', undefined, event)
        for (const draft of activeDrafts(table)) discardDraft(table, draft)
      }}
    />
  )
}
