/**
 * Контрол пагинации в нижней панели (ADR 0038): выбор размера, диапазон
 * «from–to of total», кнопки «первая/назад/вперёд/последняя». Размечен как
 * `navigation`; бизнес-колбэк — на действие пользователя.
 */
import { useId } from 'react'

import { useLazyPopover } from '../../core/lazyOpening'
import { preloadable } from '../../util/preloadable'
import type { StatusBarComponentProps } from '../../core/createSlots'
import { useLocalization } from '../../core/localization'
import { isSkeletonShown } from '../../core/skeletonOptions'
import { Skeleton } from '../../ui/Skeleton'
import { useIcons } from '../../ui/icons'
import { pageRange, resolvePageSizes } from './model'
import { usePaginationController } from './usePaginationController'
import { PageButton } from './PageButton'
import { PageNumberButtons, PageNumberInput } from './PageNumbers'
import { SelectTrigger } from '../../ui/SelectTrigger/SelectTrigger'
import styles from './Pagination.module.css'
import { paginationLabels } from './labels'

const PageSizeSelect = preloadable(() =>
  import('./PageSizeSelect').then(module => module.PageSizeSelect),
)

const ICON_SIZE = 16
const empty = (rowCount: number) => rowCount === 0
/** Ширина скелета диапазона «1–25 of 1000» на время первой загрузки. */
const RANGE_SKELETON_WIDTH = 96

export const PaginationControl = ({ table }: StatusBarComponentProps) => {
  const labels = useLocalization()
  const icons = useIcons()
  const { state, commands, availability } = usePaginationController(table)
  const { pageIndex, pageSize, known, rowCount, pageCount } = state
  // Заглушку сменяет выбор по состоянию: клик по ней до загрузки не теряется (PG20),
  // ожидание и ошибка загрузки видны на ней (ADR 0061, LZ15–LZ16).
  const sizeSelect = useLazyPopover(
    table,
    PageSizeSelect,
    all => paginationLabels(all).rowsPerPage,
    true,
    { plugin: 'pagination', detail: () => ({ menu: 'pageSize' }) },
  )
  const sizeLabelId = useId()
  const sizeTriggerId = useId()

  if (!availability.enabled) return null
  const { from, to } = pageRange(state, rowCount)
  const pageSizesOption = table.options.paginationPageSizes
  // Номера — только при известном итоге: прыжок мог бы уйти за конец данных (ADR 0192, §6).
  const pageNumbers =
    known && !empty(rowCount)
      ? (table.options.paginationPageNumbers ?? false)
      : false

  const sizePlaceholder = (
    <>
      <span id={sizeLabelId} className={styles.label}>
        {paginationLabels(labels).rowsPerPage}
      </span>
      {/* Имя — подпись и видимое значение, как у настоящего списка (WCAG 2.5.3). */}
      <SelectTrigger
        id={sizeTriggerId}
        aria-labelledby={`${sizeLabelId} ${sizeTriggerId}`}
        aria-haspopup="listbox"
        {...sizeSelect.trigger}
      >
        {pageSize}
      </SelectTrigger>
    </>
  )

  return (
    <nav
      aria-label={paginationLabels(labels).pagination}
      className={styles.pagination}
      data-testid="pagination"
    >
      {pageSizesOption !== false && (
        <div className={styles.pageSize}>
          {sizeSelect.ready ? (
            <PageSizeSelect.Component
              fallback={sizePlaceholder}
              label={paginationLabels(labels).rowsPerPage}
              pageSize={pageSize}
              pageSizes={resolvePageSizes(pageSizesOption ?? [], pageSize)}
              onChange={commands.changeSize}
              open={sizeSelect.open}
              onOpenChange={sizeSelect.onOpenChange}
            />
          ) : (
            sizePlaceholder
          )}
        </div>
      )}
      <span className={styles.range} data-testid="pagination-range">
        {isSkeletonShown(table) ? (
          <Skeleton
            width={RANGE_SKELETON_WIDTH}
            height="var(--tsr-comp-skeleton-text-height)"
          />
        ) : known ? (
          paginationLabels(labels).pageRange(from, to, rowCount)
        ) : (
          paginationLabels(labels).pageRangeOfMany(from, to)
        )}
      </span>
      <div
        className={styles.buttons}
        data-page-numbers={pageNumbers || undefined}
      >
        <PageButton
          action="first"
          className={styles.edge}
          label={paginationLabels(labels).firstPage}
          icon={<icons.firstPage width={ICON_SIZE} height={ICON_SIZE} />}
          disabled={!availability.first}
          onClick={commands.first}
        />
        <PageButton
          action="previous"
          label={paginationLabels(labels).previousPage}
          icon={<icons.previousPage width={ICON_SIZE} height={ICON_SIZE} />}
          disabled={!availability.previous}
          onClick={commands.previous}
        />
        {pageNumbers === 'buttons' && (
          <PageNumberButtons
            pageIndex={pageIndex}
            pageCount={pageCount}
            onChange={commands.goTo}
          />
        )}
        {pageNumbers === 'input' && (
          <PageNumberInput
            pageIndex={pageIndex}
            pageCount={pageCount}
            onChange={commands.goTo}
          />
        )}
        <PageButton
          action="next"
          label={paginationLabels(labels).nextPage}
          icon={<icons.nextPage width={ICON_SIZE} height={ICON_SIZE} />}
          disabled={!availability.next}
          onClick={commands.next}
        />
        <PageButton
          action="last"
          className={styles.edge}
          label={paginationLabels(labels).lastPage}
          icon={<icons.lastPage width={ICON_SIZE} height={ICON_SIZE} />}
          disabled={!availability.last}
          onClick={commands.last}
        />
      </div>
    </nav>
  )
}
