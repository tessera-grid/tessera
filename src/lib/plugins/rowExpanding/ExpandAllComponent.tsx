/**
 * Кнопка «Раскрыть всё / Свернуть всё» в шапке колонки раскрытия (ADR 0160, §2): «Раскрыть
 * всё», если есть свёрнутые строки, иначе «Свернуть всё». В серверной модели строк
 * раскрытие всего — срез «всё, кроме»; в клиентском — `expanded: true`, с которым
 * ленивые строки окна грузят детей.
 */
import clsx from 'clsx'

import { reportAction, sourceOf } from '../../core/debugActions'
import { type PluginHeaderProps, savedSliceOf } from '../../core/definePlugin'
import { isExpandedAll } from '../../core/expandAll'
import { useLocalization } from '../../core/localization'
import { serverRowModelReason } from '../../core/pluginDiagnostics'
import { useSlice } from '../../core/reactivity'
import { usePredicateResult } from '../../core/renderVersion'
import { useUiComponent } from '../../ui/components'
import { IconButton as BuiltinIconButton } from '../../ui/IconButton'
import { useIcons } from '../../ui/icons'
import styles from './ExpandButton.module.css'
import type { Row } from '../../types'
import type { RowExpandingHooks } from './types'
import { rowExpandingLabels } from './labels'
import { rowsOf } from '../../core/rowEngine/rows'

interface ExpandAllTable {
  setExpanded: (value: unknown) => void
}

/** Есть раскрываемая строка, показанная свёрнутой. */
const hasCollapsedRows = (table: ExpandAllTable) =>
  rowsOf<Row<any, any>>(table, 'sorted').flatRows.some(
    row => row.getCanExpand() && !row.getIsExpanded(),
  )

export const ExpandAllComponent = ({
  table,
}: PluginHeaderProps<Partial<RowExpandingHooks>>) => {
  const IconButton = useUiComponent('IconButton', BuiltinIconButton)
  useSlice(table, 'expanded')
  const value = savedSliceOf(table, 'expanded')
  const labels = useLocalization()
  const { expandAll: ExpandAllIcon, collapseAll: CollapseAllIcon } = useIcons()
  const t = table as unknown as ExpandAllTable
  const server = !!serverRowModelReason(table)
  // Кнопку выключает аргумент фабрики `expandAll: false` (ADR 0160, §2).
  const enabled = table.options.rowExpandAllButton

  // Свёрнутые раскрываемые строки — по ответам раскрываемости (ADR 0193).
  const collapsed = usePredicateResult(
    () =>
      value !== true && !isExpandedAll(value) && !server && hasCollapsedRows(t),
  )
  const allOpen =
    value === true ||
    (isExpandedAll(value) ? value.except.length === 0 : !server && !collapsed)
  const label = allOpen
    ? rowExpandingLabels(labels).collapseAll
    : rowExpandingLabels(labels).expandAll
  // Как у кнопки строки: свой значок «свернуть всё» заменяет шеврон и не поворачивается.
  const swapped = allOpen && CollapseAllIcon !== ExpandAllIcon
  const Icon = swapped ? CollapseAllIcon : ExpandAllIcon

  if (!enabled) return null

  const onClick = (event: unknown) => {
    reportAction(table, {
      plugin: 'rowExpanding',
      action: allOpen ? 'collapseAll' : 'expandAll',
      source: sourceOf(event),
    })
    if (allOpen) {
      t.setExpanded({})
      return
    }
    if (server) {
      t.setExpanded({ all: true, except: [] })
      return
    }
    t.setExpanded(true)
  }

  return (
    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: выбираем существующий тип из карты приложения.
    <IconButton
      className="row-expand-all-button"
      label={label}
      onClick={onClick}
    >
      <Icon
        width={16}
        height={16}
        className={clsx(styles.icon, allOpen && !swapped && styles.expanded)}
      />
    </IconButton>
  )
}

ExpandAllComponent.displayName = 'ExpandAllComponent'
