/**
 * Раздел «Фильтр» «Настроек вида» (ADR 0215, §1): условия колонок — колонка, текст условия, отметка скрытой
 * колонки, снятие условия и «Сбросить фильтры» путями пользователя плагина (ADR 0045, §5).
 */
import { formatDataTypeValue } from '../../core/dataTypeFormat'
import type { TableLabels } from '../../core/localization'
import { DRAFTS_KEY } from '../../core/drafts/drafts'
import {
  type ViewSettingsSection,
  type ViewSettingsLevel,
  countViewSettingsValue,
} from '../../core/viewSettings'
import {
  setColumnFilterByUser,
  setColumnFiltersByUser,
  searchOf,
  setSearchByUser,
} from '../../shared/filtering/filtering'
import { optionsLabels } from '../../shared/options/labels'
import { filteringLabels } from '../../shared/filtering/labels'
import { filterOptionLabelOf } from '../columnFilteringModel/options'
import { describeFilter } from './describeFilter'
import { filterDraftCount } from './filterDraft'
import { type FilterSummaryItem, filterSummaryOf } from './filterSummary'
import { columnFilteringLabels } from './labels'

const conditionOf = (
  table: unknown,
  labels: TableLabels,
  item: FilterSummaryItem,
) =>
  describeFilter(item.filter, labels, {
    locale: (table as { options: { dateLocale?: { code?: string } } }).options
      .dateLocale?.code,
    optionLabel: value =>
      filterOptionLabelOf(table as never, item.column as never, value),
    numberText: value =>
      formatDataTypeValue(table as never, item.column, value, undefined),
  })

export const filterSection: ViewSettingsSection = {
  id: 'filter',
  order: 10,
  plugin: 'columnFiltering',
  icon: 'filter',
  slices: ['columnFilters', 'columnVisibility', 'globalFilter', DRAFTS_KEY],
  label: labels => columnFilteringLabels(labels).filters,
  active: table =>
    filterSummaryOf(table).length > 0 || !!searchOf(table).trim(),
  value: (table, labels) =>
    countViewSettingsValue(
      labels,
      filterSummaryOf(table).length + Number(!!searchOf(table).trim()),
      filterDraftCount(table),
    ),
  description: (table, labels) => {
    const items = filterSummaryOf(table)
    const descriptions = items.map(
      item => `${item.header} ${conditionOf(table, labels, item)}`,
    )
    const query = searchOf(table)
    if (query.trim())
      descriptions.unshift(filteringLabels(labels).tableSearchQuery(query))
    return descriptions.join('; ') || labels.viewSettingsNone
  },
  levels: (table, labels) => {
    const levels: ViewSettingsLevel[] = filterSummaryOf(table).map(item => ({
      id: item.columnId,
      label: item.header,
      description: conditionOf(table, labels, item),
      hidden: item.hidden,
      removeLabel: columnFilteringLabels(labels).removeFilter(item.header),
      remove: () => setColumnFilterByUser(table, item.columnId, undefined),
    }))
    const query = searchOf(table)
    if (query.trim()) {
      let id = 'quickSearch'
      while (levels.some(level => level.id === id)) id += '_'
      levels.unshift({
        id,
        label: filteringLabels(labels).tableSearchQuery(query),
        removeLabel: optionsLabels(labels).clearSearch,
        remove: () => setSearchByUser(table, ''),
      })
    }
    return levels
  },
  reset: {
    label: labels => filteringLabels(labels).resetFilters,
    run: table => {
      if (filterSummaryOf(table).length) setColumnFiltersByUser(table, [])
      if (searchOf(table).trim()) setSearchByUser(table, '')
    },
  },
}
