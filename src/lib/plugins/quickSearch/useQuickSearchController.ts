import { useEffect, useRef, useState } from 'react'
import type { ToolbarComponentProps } from '../../core/createSlots'
import { cancelPending, type CancelSource } from '../../core/cancellation'
import type { FeatureController } from '../../shared/featureController'
import { useTableState } from '../../core/reactivity'
import { useServerActionMarks } from '../../core/serverActions'
import { showColumnControlSkeleton } from '../../core/skeletonOptions'
import { setSearchByUser } from '../../shared/filtering/filtering'
import {
  searchColumnsOf,
  searchColumnLabel,
} from '../../shared/filtering/searchColumns'
import { useDebouncedCallback } from '../../util/useDebouncedCallback'
import { DEFAULT_SEARCH_DEBOUNCE_MS } from '../quickSearchModel/search'

/** Draft, applied query and commands shared with the built-in search field. */
export function useQuickSearchController(
  instance: Pick<ToolbarComponentProps['table'], 'getPluginDiagnostics'>,
) {
  const table = instance as ToolbarComponentProps['table']
  const applied = useTableState(table, state =>
    typeof state.globalFilter === 'string' ? state.globalFilter : '',
  )
  const [text, setText] = useState(applied)
  const lastApplied = useRef(applied)

  // Набор колонок поиска зависит от видимости, пиннинга и порядка колонок.
  useTableState(table, state => {
    const s = state as unknown as Record<string, unknown>
    return {
      visibility: s.columnVisibility,
      pinning: s.columnPinning,
      order: s.columnOrder,
    }
  })
  const columns = searchColumnsOf(table)

  const loading = showColumnControlSkeleton(table)
  const enabled =
    !loading &&
    table.options.enableGlobalFilter !== false &&
    columns.length > 0 &&
    typeof table.setGlobalFilter === 'function'
  const status = useServerActionMarks(
    table,
    cause => cause.control === 'quickSearch',
  )
  const apply = useDebouncedCallback((value: string) => {
    if (!enabled) return
    lastApplied.current = value
    setSearchByUser(table, value)
  }, table.options.quickSearchDebounceMs ?? DEFAULT_SEARCH_DEBOUNCE_MS)

  useEffect(() => {
    if (applied !== lastApplied.current) {
      lastApplied.current = applied
      apply.cancel()
      setText(applied)
    }
  }, [applied, apply])

  const state = {
    draft: text,
    applied,
    columns: columns.map(searchColumnLabel),
    loading,
  }
  const availability = {
    input: enabled,
    apply: enabled,
    clear: enabled,
    cancel: status.pending,
    discardDraft: text !== applied,
  }
  const commands = {
    input(value: string) {
      if (!enabled) return
      setText(value)
      apply.schedule(value)
    },
    apply: apply.flush,
    discardDraft() {
      apply.cancel()
      setText(applied)
    },
    clear() {
      if (!enabled) return
      setText('')
      apply.schedule('')
      apply.flush()
    },
    cancel(source: CancelSource = 'api') {
      const cancelled = cancelPending(
        table,
        { kind: 'server', id: 'search' },
        source,
      )
      if (cancelled) apply.cancel()
      return cancelled
    },
  }
  const controller: FeatureController<
    typeof state,
    typeof availability,
    typeof commands,
    typeof status
  > = { state, availability, commands, status }
  return controller
}
