/**
 * Значок состояния кита (ADR 0183, PK16): фокусируемый значок с причиной — её имя для
 * скринридера и текст тултипа; тон ошибки или обычный.
 */
import type { ReactNode } from 'react'

import { useUiComponent } from '../components'
import { Tooltip } from '../Tooltip'

import styles from './StatusIcon.module.css'

export interface StatusIconProps {
  /** Reason displayed in the tooltip and exposed as the accessible name. */
  reason: string
  icon: ReactNode
  tone?: 'error' | 'neutral'
  'data-testid'?: string
}

const BuiltinStatusIcon = ({
  reason,
  icon,
  tone = 'error',
  ...rest
}: StatusIconProps) => (
  <Tooltip title={reason}>
    <span
      {...rest}
      className={styles.icon}
      data-tone={tone}
      role="img"
      aria-label={reason}
      tabIndex={0}
    >
      {icon}
    </span>
  </Tooltip>
)

export function StatusIcon(props: StatusIconProps) {
  const Indicator = useUiComponent('StatusIcon', BuiltinStatusIcon)
  // eslint-disable-next-line react-hooks/static-components -- ADR 0243: роль задаёт экземпляр таблицы.
  return <Indicator {...props} />
}
