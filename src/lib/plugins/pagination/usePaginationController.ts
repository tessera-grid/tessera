import { useEffect } from 'react'
import type { PaginationState } from '@tanstack/react-table'
import { announceLabel } from '../../core/announcer'
import type { StatusBarComponentProps } from '../../core/createSlots'
import { cancelPending } from '../../core/cancellation'
import type { FeatureController } from '../../shared/featureController'
import { useTableState } from '../../core/reactivity'
import { useServerActionMarks } from '../../core/serverActions'
import {
  isManualPagination,
  pageCountsOf,
  paginationInertReason,
  type PaginationTable,
} from '../paginationModel/model'
import { paginationLabels } from './labels'
import { changePageByUser, clampedPageIndex, type PageControl } from './model'

/** Read the page and invoke the same validated commands as the built-in pager. */
export function usePaginationController(
  instance: Pick<StatusBarComponentProps['table'], 'getPluginDiagnostics'>,
) {
  const table = instance as StatusBarComponentProps['table']
  const t = table as unknown as PaginationTable
  const pagination = useTableState(table, state => state.pagination) as
    PaginationState | undefined

  const inert =
    !pagination ||
    !table.options.pagedRows ||
    paginationInertReason(table) !== undefined
  // Фильтрация и группировка меняют число страниц даже при прежнем индексе.
  const { rowCount, pageCount, known } = useTableState(table, () =>
    inert
      ? { rowCount: 0, pageCount: 0, known: true }
      : pageCountsOf(table, pagination?.pageSize ?? 1),
  )
  const pageIndex = pagination?.pageIndex ?? 0
  const manual = isManualPagination(table)

  // Строк стало меньше, а страница осталась прежней — к последней существующей.
  useEffect(() => {
    if (inert || manual || !known || pageIndex === 0) {
      return
    }
    const clamped = clampedPageIndex(pageIndex, pageCount)
    if (clamped !== pageIndex) {
      t.setPageIndex(clamped)
    }
  }, [inert, manual, known, t, pageIndex, pageCount])

  const pageSize = pagination?.pageSize ?? 1
  const lastIndex = Math.max(0, pageCount - 1)
  const previous = !inert && rowCount > 0 && pageIndex > 0
  const next =
    !inert &&
    rowCount > 0 &&
    (known ? pageIndex < lastIndex : (pageIndex + 1) * pageSize < rowCount)
  const status = useServerActionMarks(table, cause =>
    cause.control.startsWith('pagination:'),
  )
  const announcePage = (index: number, pages: number | undefined) =>
    announceLabel(table, all =>
      pages === undefined
        ? paginationLabels(all).pageAnnouncementOfMany(index + 1)
        : paginationLabels(all).pageAnnouncement(index + 1, pages),
    )

  const goTo = (index: number, control: Exclude<PageControl, 'size'>) => {
    if (
      inert ||
      rowCount === 0 ||
      !Number.isSafeInteger(index) ||
      index < 0 ||
      index > lastIndex ||
      index === pageIndex
    )
      return
    changePageByUser(t, () => t.setPageIndex(index), index, pageSize, control)
    announcePage(index, known ? pageCount : undefined)
  }

  const changeSize = (size: number) => {
    if (inert || !Number.isSafeInteger(size) || size <= 0 || size === pageSize)
      return
    changePageByUser(
      t,
      () => t.setPagination({ pageIndex: 0, pageSize: size }),
      0,
      size,
      'size',
    )
    announcePage(0, known ? Math.max(1, Math.ceil(rowCount / size)) : undefined)
  }

  const state = { pageIndex, pageSize, pageCount, rowCount, known }
  const availability = {
    enabled: !inert,
    first: previous,
    previous,
    next,
    last: next && known,
    goTo: !inert && known && pageCount > 0,
    changeSize: !inert,
    cancel: status.pending,
  }
  const commands = {
    first: () => goTo(0, 'first'),
    previous: () => goTo(pageIndex - 1, 'previous'),
    next: () => goTo(pageIndex + 1, 'next'),
    last: () => {
      if (known) goTo(lastIndex, 'last')
    },
    goTo: (index: number) => {
      if (known) goTo(index, 'page')
    },
    changeSize,
    cancel: () =>
      cancelPending(table, { kind: 'server', id: 'pagination' }, 'api'),
  }
  const controller: FeatureController<
    typeof state,
    typeof availability,
    typeof commands,
    typeof status
  > = { state, availability, commands, status }
  return controller
}
