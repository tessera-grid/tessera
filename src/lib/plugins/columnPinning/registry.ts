/**
 * Запись плагина columnPinning на `definePlugin`. Поведение даёт встроенный
 * `columnPinningFeature` (state {start,end}).
 *  - гранулярность под вложенной шапкой — в `visible` дескриптора (нет опции
 *    per-column canPin);
 *  - `enableLeafPinning` (opt-in reorder-out) — доп. табличная опция.
 */
import {
  columnPinningFeature,
  type RowData,
  type TableFeatures,
} from '@tanstack/react-table'

import { definePlugin } from '../../core/definePlugin'
import { neverInert } from '../../core/pluginDiagnostics'
import { columnPinSidesFeature } from './columnPinSidesFeature'
import { narrowLeafPinning } from './narrowPinning'
import { pinHeaderAction } from './pinHeaderAction'
import type { ColumnPinningHooks } from './types'
import { columnPinningLabels } from './labels'

export interface ColumnPinningOptions {
  /** `false` disables the plugin. */
  enabled?: boolean
  /** Reorder-out mode: pin any unit under a nested header. */
  leafPinning?: boolean
  /** Pinning business callback (a factory argument); read live. */
  onTogglePin?: ColumnPinningHooks['onTogglePin']
}

export const columnPinning = definePlugin<ColumnPinningOptions>()({
  id: 'columnPinning',
  labels: [columnPinningLabels],
  actions: {
    menu: labels => columnPinningLabels(labels).menu,
    pin: labels => columnPinningLabels(labels).pin,
    unpin: labels => columnPinningLabels(labels).unpin,
    pinLeft: labels => columnPinningLabels(labels).pinLeft,
    pinRight: labels => columnPinningLabels(labels).pinRight,
  },
  diagnose: neverInert,
  features: { columnPinningFeature, columnPinSidesFeature },
  hooks: o => ({ onTogglePin: o.onTogglePin }),
  // Единый дескриптор: ядро решает подачу (инлайн/кебаб).
  slotActions: [pinHeaderAction],
  narrow: o =>
    o.enabled === false || o.leafPinning
      ? undefined
      : { columnPinning: narrowLeafPinning },
  options: o => ({
    enableColumnPinning: o.enabled !== false,
    enableLeafPinning: !!o.leafPinning,
  }),
})

/* eslint-disable @typescript-eslint/no-unused-vars -- generics карт обязаны
   повторять сигнатуры v9, иначе declaration merging не склеится */
declare module '@tanstack/react-table' {
  interface TableOptions_FeatureMap<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
  > {
    /** Опции таблицы, которые выставляет плагин (ADR 0167). */
    columnPinningPlugin: {
      enableLeafPinning?: boolean
    }
  }
}
/* eslint-enable @typescript-eslint/no-unused-vars */
