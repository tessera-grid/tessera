import { useState } from 'react'
import type { PluginInertReason } from '../../core/pluginDiagnostics'
import type { ExportSettings, ExportPreset } from '../dataExportModel/types'
import type { Table } from '../../types'
import {
  type ExportAxes,
  resolveSettings,
  exportConfigOf,
  exportsOnServer,
  whereOf,
  applyPreset,
  warnUnusablePresets,
} from '../dataExportModel/settings'
import { useLocalization } from '../../core/localization'
import { reportAction, sourceOf } from '../../core/debugActions'
import { rowsOf } from '../../core/rowEngine/rows'
import { rowLabel } from './rowLabel'
import { dataExportLabels, type DataExportLabels } from './labels'

/** A localized export option and its availability in this table. */
export interface ExportPanelChoice<T> {
  value: T
  label: string
  disabled: boolean
  reason?: PluginInertReason
}

/** Input to a product-owned export trigger and settings panel. */
export interface ProductExportPanelProps {
  labels: DataExportLabels
  settings: ExportSettings
  formats: readonly ExportPanelChoice<string>[]
  rows: readonly ExportPanelChoice<ExportSettings['rows']>[]
  columns: readonly ExportPanelChoice<ExportSettings['columns']>[]
  presets: readonly ExportPreset[]
  /** Only one settings combination is available. The trigger may run it directly. */
  direct: boolean
  disabled: boolean
  busy: boolean
  failed: boolean
  canRun: boolean
  choose: (changes: Partial<ExportSettings>) => void
  choosePreset: (id: string) => void
  run: () => void
  cancel?: () => void
}

export function useExportPanelModel(table: Table<any, any>, axes: ExportAxes) {
  const all = useLocalization()
  const labels = dataExportLabels(all)
  const config = exportConfigOf(table)!
  const [chosen, setChosen] = useState<Partial<ExportSettings>>({})
  const settings = resolveSettings(axes, chosen)
  if (!settings) return null
  const choose = (changes: Partial<ExportSettings>) => {
    const next = resolveSettings(axes, { ...settings, ...changes })!
    reportAction(table, {
      plugin: 'dataExport',
      action: 'chooseSettings',
      detail: next,
      source: sourceOf(globalThis.event),
    })
    setChosen(next)
  }
  const loaded =
    !exportsOnServer(table) && table.options.partialData
      ? rowsOf(table, 'core').rows.length
      : undefined
  const presets = config.presets ?? []
  warnUnusablePresets(table, axes, presets)
  return {
    labels,
    settings,
    choose,
    presets,
    choosePreset: (id: string) => {
      const preset = presets.find(item => item.id === id)
      if (preset) choose(applyPreset(axes, settings, preset))
    },
    isServer: whereOf(table, settings) === 'server',
    rows: axes.rows.map(choice => ({
      ...choice,
      label: rowLabel(all, choice.value, axes.viewBy, loaded),
    })),
    columns: axes.columns.map(choice => ({
      ...choice,
      label:
        choice.value === 'all'
          ? labels.exportColumnsAll
          : labels.exportColumnsVisible,
    })),
    formats: axes.formats.map(choice => ({
      ...choice,
      label:
        config.formats.find(format => format.id === choice.value)?.label ??
        choice.value,
    })),
  }
}
