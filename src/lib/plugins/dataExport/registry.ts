/**
 * Запись плагина dataExport на `definePlugin` (ADR 0044, ADR 0120): интерфейс выгрузки —
 * кнопка с панелью настроек в тулбаре (группа `data`). Модель — `dataExportModel`
 * (`table.exportData`, форматы, оси, наборы, колбэки), плагин её включает и передаёт ей
 * свои аргументы.
 */
import {
  placeToolbarSlot,
  type ToolbarPlacementOption,
} from '../../shared/toolbarPlacement'
import { definePlugin } from '../../core/definePlugin'
import {
  dataExportModel,
  dataExportModelFeatures,
  type DataExportModelOptions,
} from '../dataExportModel/registry'
import { exportInertReason } from '../dataExportModel/inertReason'
import { ExportButton } from './ExportButton'
import { dataExportLabels } from './labels'

export const EXPORT_TOOLBAR_GROUP = 'data'

import type { ComponentType } from 'react'
import type { ProductExportPanelProps } from './panelModel'

export type ExportOptions = DataExportModelOptions &
  ToolbarPlacementOption & {
    /** Product trigger and settings surface in the export toolbar slot. */
    components?: { Panel?: ComponentType<ProductExportPanelProps> }
  }

const buildDataExport = definePlugin<Omit<ExportOptions, 'components'>>()({
  id: 'dataExport',
  labels: [dataExportLabels],
  actions: {
    export: labels => dataExportLabels(labels).export,
    chooseSettings: labels => dataExportLabels(labels).actionChooseSettings,
  },
  diagnose: exportInertReason,
  model: {
    plugin: dataExportModel,
    keys: [
      'formats',
      'allow',
      'maxLoadedRows',
      'presets',
      'filename',
      'formatValue',
      'onExport',
      'onExported',
    ],
  },
  features: dataExportModelFeatures,
  slots: o =>
    placeToolbarSlot(
      {
        id: 'exportButton',
        slot: 'toolbarSlot',
        group: EXPORT_TOOLBAR_GROUP,
        order: 0,
        component: ExportButton,
      },
      o.toolbar,
    ),
})

/** Add the export model and its toolbar widget. */
export function dataExport({ components, ...options }: ExportOptions = {}) {
  const entry = buildDataExport(options)
  if (components?.Panel) entry.views = { Panel: components.Panel }
  return entry
}
