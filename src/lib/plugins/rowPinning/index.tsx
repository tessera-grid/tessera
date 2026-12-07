import {
  definePlugin,
  pluginStateKey,
  readPluginHooks,
} from '../../core/definePlugin'
import { bodyEdgesOf } from '../../core/bodyEdges'
import type { RowAction, DisabledResult } from '../../core/headerActions'
import { announcerLabels } from '../../core/announcer'
import { changePin } from './changePin'
import { cancelMenuAction } from '../../core/headerActions/actionStatus'
import { pinLimitReached } from '../rowPinningModel/capacity'
import { ENGLISH_LABELS } from '../../core/localization'
import { useIcons } from '../../ui/icons'
import type { Row } from '../../types'
import {
  rowPinningModel,
  pinningInert,
  hiddenPins,
  type RowPinningModelOptions,
  type PinPosition,
  type PinTable,
} from '../rowPinningModel'
import { rowPinningLabels } from '../../shared/rowPinning/labels'
import { SortablePins } from './SortablePins'

export interface RowPinningOptions extends RowPinningModelOptions {
  /** Edges offered by the row menu. */
  sides?: readonly ('top' | 'bottom')[]
  /** Eligibility or the reason why the row cannot be pinned. */
  canPinRow?: (
    row: Row<any, any>,
  ) => boolean | string | Promise<boolean | string>
  /** Confirm an optimistic pin, unpin or move. */
  onRowPin?: (event: {
    rowId: string
    position: PinPosition
    index: number
    previous: PinPosition
    signal: AbortSignal
  }) => void | Promise<void>
}

const PinIcon = () => {
  const { pin: Icon } = useIcons()
  return <Icon width={16} height={16} />
}

const limitReason = (
  table: PinTable,
  labels: ReturnType<typeof rowPinningLabels>,
) => {
  const hidden = hiddenPins(table)
  const parts = [
    hidden.filtered ? labels.hiddenByFilter(hidden.filtered) : '',
    hidden.otherPages ? labels.onOtherPages(hidden.otherPages) : '',
    hidden.filtered === undefined && hidden.total
      ? labels.hiddenNow(hidden.total)
      : '',
  ].filter(Boolean)
  const limit = labels.limit(table.options.maxPinnedRows)
  return parts.length ? `${[limit, ...parts].join('. ')}.` : limit
}

const pinAction = (side: 'top' | 'bottom'): RowAction => {
  const name = side === 'top' ? 'pinTop' : 'pinBottom'
  return {
    slot: 'actionRowSlot',
    id: name,
    icon: () => <PinIcon />,
    active: ({ row }) => row.getIsPinned() === side,
    visible: ({ table, row }) => {
      if (pinningInert(table)) return false
      const { sides } = readPluginHooks<RowPinningOptions>(table, 'rowPinning')
      return !sides || sides.includes(side) || row.getIsPinned() === side
    },
    disabled: ({ table, row }) => {
      const pinned = row.getIsPinned()
      // Unpinning returns the row to the list: no limit or app rule applies.
      if (pinned === side) return false
      const t = table as unknown as PinTable
      const labels = rowPinningLabels(announcerLabels(table) ?? ENGLISH_LABELS)
      if (row.subRows.length || row.getIsGrouped?.() || row.getCanExpand?.())
        return { kind: 'forbidden', reason: labels.hasChildren }
      if (!pinned && pinLimitReached(t, row.id)) {
        return {
          kind: 'forbidden',
          reason: limitReason(t, labels),
        }
      }
      const result =
        readPluginHooks<RowPinningOptions>(table, 'rowPinning').canPinRow?.(
          row,
        ) ?? true
      const disabled = (answer: boolean | string): DisabledResult =>
        answer === true
          ? false
          : {
              kind: 'forbidden',
              reason: typeof answer === 'string' ? answer : labels.unavailable,
            }
      return typeof result === 'object'
        ? result.then(disabled)
        : disabled(result)
    },
    target: ({ row }) => ({ row: row.id }),
    onSelect: (ctx, _event, context) => {
      const { table, row } = ctx
      const previous = row.getIsPinned()
      const position = previous === side ? false : side
      return changePin(table, row, position, undefined, context?.signal, () =>
        cancelMenuAction({ id: name }, ctx, 'api'),
      )
    },
  }
}

const actions = [pinAction('top'), pinAction('bottom')]
const groupLabel: NonNullable<RowAction['menuGroupLabel']> = labels =>
  rowPinningLabels(labels).group

const pinMenu: RowAction = {
  slot: 'actionRowSlot',
  id: 'rowPinning',
  label: groupLabel,
  icon: () => <PinIcon />,
  active: ({ row }) => !!row.getIsPinned(),
  visible: ctx =>
    !ctx.table.options.actionMenu?.actionRowSlot &&
    actions.some(action => action.visible?.(ctx)),
  submenu: (ctx, labels) => ({
    title: groupLabel(labels),
    items: actions.filter(action => action.visible?.(ctx)),
  }),
  onSelect: () => {},
}

export const rowPinning = definePlugin<RowPinningOptions>()({
  id: 'rowPinning',
  labels: [rowPinningLabels],
  statusIndicators: [
    {
      id: 'pinned',
      slices: [
        'rowPinning',
        pluginStateKey('rowPinningModel'),
        'globalFilter',
        'columnFilters',
        'pagination',
        'sorting',
        'grouping',
      ],
      read(table, labels) {
        const t = table as unknown as PinTable
        const { top, bottom } = t.atoms.rowPinning.get()
        if (!top.length && !bottom.length) return undefined
        const strings = rowPinningLabels(labels)
        const edges = bodyEdgesOf(t)
        const above = edges?.top.length ?? 0
        const below = edges?.bottom.length ?? 0
        const hidden = hiddenPins(t)
        const positions = [
          above && strings.topLabel + ': ' + above,
          below && strings.bottomLabel + ': ' + below,
        ]
          .filter(Boolean)
          .join(', ')
        return {
          icon: 'pinned',
          label: strings.pinnedRowsLabel,
          value: above + below,
          detail: [positions, hidden.total && labels.summaryHasHidden]
            .filter(Boolean)
            .join('. '),
        }
      },
    },
  ],
  actions: {
    pinTop: labels => rowPinningLabels(labels).pinTop,
    pinBottom: labels => rowPinningLabels(labels).pinBottom,
    unpin: labels => rowPinningLabels(labels).unpin,
    move: labels => rowPinningLabels(labels).move,
  },
  diagnose: pinningInert,
  model: {
    plugin: ({ enabled: _enabled, ...options }) => rowPinningModel(options),
    keys: [
      'visibility',
      'getPinnedRows',
      'maxPinnedRows',
      'rowPinning',
      'initialRowPinning',
      'onRowPinningChange',
    ],
  },
  features: rowPinningModel().features,
  options: o => ({
    pinnedRowsRenderer: o.enabled === false ? undefined : SortablePins,
  }),
  hooks: o => ({
    onRowPin: o.onRowPin,
    canPinRow: o.canPinRow,
    sides: o.sides,
  }),
  slotActions: [
    pinMenu,
    ...actions.map((action): RowAction => ({
      ...action,
      placement: 'menu',
      menuGroupLabel: groupLabel,
      visible: ctx =>
        !!ctx.table.options.actionMenu?.actionRowSlot &&
        !!action.visible?.(ctx),
    })),
  ],
  contextMenuActions: actions,
})
