/**
 * Отметка проблемы ячейки (ADR 0177, §5): красный треугольник в правом верхнем углу — отказ
 * сохранения значения или ошибка данных. Рисует его ячейка, а не её кнопки, поэтому он один
 * и тот же для любого содержимого. Наведение — подсказка с причиной, только чтение; нажатие,
 * касание или Enter — поповер с причиной и действиями.
 */
import { useId, useRef, useState } from 'react'

import { preloadable } from '../../util/preloadable'
import { useUiComponent } from '../components'
import { Tooltip } from '../Tooltip'

import hidden from '../visuallyHidden.module.css'
import styles from './CellIssue.module.css'

// Поповер — отдельный чанк по первому нажатию: Base UI-попап тянет позиционирование, а
// треугольников в теле много (ADR 0061).
const CellIssuePopup = preloadable(() =>
  import('./CellIssuePopup').then(module => module.default),
)

export interface CellIssueAction {
  id: string
  label: string
  onSelect: () => void
  /** Emphasize the primary action. */
  primary?: boolean
  /** Destructive action that discards user data. */
  tone?: 'danger'
}

/** A labeled value, such as the original or edited value. */
export interface CellIssueDetail {
  label: string
  value: string
}

export interface CellIssueProps {
  /** Reason to display and expose as the accessible description. */
  reason: string
  /** Accessible name of the trigger. */
  label: string
  /** Title of the issue details. Defaults to the trigger label. */
  title?: string
  /** Optional detail rows for the issue presentation. */
  details?: readonly CellIssueDetail[]
  /** Available commands, such as retrying or discarding the edit. */
  actions?: readonly CellIssueAction[]
  /** Visual tone for a failure or an unsaved draft. Defaults to error. */
  tone?: 'error' | 'draft'
}

const BuiltinCellIssue = ({
  reason,
  label,
  title = label,
  details,
  actions = [],
  tone = 'error',
}: CellIssueProps) => {
  const [open, setOpen] = useState(false)
  // Поповер остаётся смонтированным после первого открытия: закрытие доигрывает уход.
  const [mounted, setMounted] = useState(false)
  const reasonId = useId()
  const button = useRef<HTMLButtonElement>(null)
  return (
    <>
      <Tooltip title={reason} disabled={open}>
        <button
          ref={button}
          type="button"
          className={styles.issue}
          aria-label={label}
          aria-describedby={reasonId}
          aria-haspopup="dialog"
          aria-expanded={open}
          data-cell-issue={tone === 'error' ? '' : undefined}
          data-cell-draft={tone === 'draft' ? '' : undefined}
          data-tone={tone}
          onClick={() => {
            setMounted(true)
            setOpen(true)
          }}
        >
          <span className={styles.mark} aria-hidden />
          <span
            id={reasonId}
            className={hidden['visually-hidden']}
            data-visually-hidden=""
          >
            {reason}
          </span>
        </button>
      </Tooltip>
      {mounted && (
        <CellIssuePopup.Component
          fallback={null}
          open={open}
          anchor={button}
          title={title}
          reason={reason}
          details={details}
          actions={actions}
          tone={tone}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}

export function CellIssue(props: CellIssueProps) {
  const Issue = useUiComponent('CellIssue', BuiltinCellIssue)
  // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип роли задаёт экземпляр таблицы.
  return <Issue {...props} />
}
