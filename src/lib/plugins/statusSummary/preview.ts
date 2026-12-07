import type { StatusIndicatorValue } from '../../core/statusIndicators'

export const defaultSummaryOrder = [
  'selection',
  'page',
  'pages',
  'loaded',
  'table',
  'pinned',
  'columns',
  'pinnedColumns',
] as const

export function orderedSummary(
  values: ReadonlyMap<string, StatusIndicatorValue>,
  order: readonly string[] = [],
) {
  const result = new Map<string, StatusIndicatorValue>()
  for (const id of [...order, ...defaultSummaryOrder, ...values.keys()]) {
    const item = values.get(id)
    if (item && !result.has(id)) result.set(id, item)
  }
  return result
}

export const indicatorValue = (
  value: StatusIndicatorValue['value'],
  locale?: string,
) => (typeof value === 'number' ? value.toLocaleString(locale) : value)

/** Order and limit apply only to the preview; the popover keeps every active item. */
export const summaryPreview = (
  values: ReadonlyMap<string, StatusIndicatorValue>,
  preview: readonly string[] | undefined,
  limit: number,
  locale?: string,
) =>
  Array.from(new Set(preview ?? values.keys()))
    .flatMap(id => {
      const item = values.get(id)
      return item
        ? [item.label + ': ' + indicatorValue(item.value, locale)]
        : []
    })
    .slice(0, Math.max(0, limit))
