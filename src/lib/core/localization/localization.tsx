import { createContext, useContext } from 'react'

import type { TableLabels } from './labels'
import { ENGLISH_LABELS } from './resolveLabels'

/** Подписи смонтированной таблицы: умолчания или разрешённый словарь приложения. */
export const LocalizationContext = createContext<TableLabels>(ENGLISH_LABELS)

/**
 * Read the current grid's labels, including plugin labels and application overrides.
 */
export const useLocalization = (): TableLabels =>
  useContext(LocalizationContext)
