/**
 * Поле быстрого поиска в тулбаре (ADR 0045, §6): ввод применяется через
 * `debounceMs`, кнопка очистки сбрасывает поиск сразу. Внешняя смена среза
 * `globalFilter` (сброс фильтров, контролируемое состояние) переносится в поле.
 * Иконка «и» с тултипом и описание поля называют колонки поиска; без них поле
 * недоступно (ADR 0053), а пока колонки не пришли с сервера — скелет (ADR 0122, TF2).
 */
import { useEffect, useId, useRef } from 'react'

import { Toolbar } from '@base-ui/react/toolbar'

import type { ToolbarComponentProps } from '../../core/createSlots'
import { cancelPending, cancelSourceOf } from '../../core/cancellation'
import { useLocalization } from '../../core/localization'
import { useQuickSearchController } from './useQuickSearchController'
import { ToolbarSkeleton } from '../../ui/ToolbarButton'
import { Field, SearchField as KitSearchField } from '../../ui/Field/Field'
import { useIcons } from '../../ui/icons'

import styles from './SearchField.module.css'
import hidden from '../../ui/visuallyHidden.module.css'
import { quickSearchLabels } from './labels'
import { optionsLabels } from '../../shared/options/labels'

export const SearchField = ({ table }: ToolbarComponentProps) => {
  const labels = useLocalization()
  const { search: SearchIcon, info: InfoIcon } = useIcons()
  const { state, commands, availability } = useQuickSearchController(table)
  const { draft: text, columns } = state
  const inputRef = useRef<HTMLInputElement>(null)
  const hintId = useId()
  useEffect(() => {
    if (!availability.input) return
    return table.navigation.register('quickSearch', {
      canOpen: () => !!inputRef.current && !inputRef.current.disabled,
      async open() {
        const field = inputRef.current
        if (!field || field.disabled) return 'unavailable'
        field.focus()
        return 'opened'
      },
    })
  }, [table.navigation, availability.input])

  const hint =
    columns.length > 0
      ? quickSearchLabels(labels).searchColumnsHint(columns)
      : quickSearchLabels(labels).searchNoColumns

  const clear = () => {
    commands.clear()
    inputRef.current?.focus()
  }

  if (state.loading) {
    return <ToolbarSkeleton kind="field" data-testid="quick-search-skeleton" />
  }

  return (
    <KitSearchField
      className={styles.field}
      icon={<SearchIcon width={16} height={16} />}
      hint={{
        label: hint,
        icon: <InfoIcon width={14} height={14} />,
        render: <Toolbar.Button />,
        'data-testid': 'quick-search-hint',
      }}
      clear={
        text === ''
          ? undefined
          : {
              label: optionsLabels(labels).clearSearch,
              onClick: clear,
              render: <Toolbar.Button />,
              'data-testid': 'quick-search-clear',
            }
      }
    >
      <Field
        ref={inputRef}
        render={<Toolbar.Input />}
        type="search"
        aria-label={quickSearchLabels(labels).search}
        aria-describedby={hintId}
        placeholder={quickSearchLabels(labels).search}
        disabled={!availability.input}
        value={text}
        onChange={event => commands.input(event.target.value)}
        // Escape отменяет ждущее серверное действие (ADR 0153, §5) вместо очистки поля:
        // срез поиска вернётся к прежнему запросу, а с ним и поле.
        onKeyDown={event => {
          if (event.key !== 'Escape') return
          if (
            cancelPending(table, { kind: 'server' }, cancelSourceOf(event)) > 0
          ) {
            commands.discardDraft()
            event.preventDefault()
          }
        }}
        data-testid="quick-search"
      />
      <span
        id={hintId}
        className={hidden['visually-hidden']}
        data-visually-hidden=""
      >
        {hint}
      </span>
    </KitSearchField>
  )
}
