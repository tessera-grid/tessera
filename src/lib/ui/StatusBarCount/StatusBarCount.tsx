/**
 * Счётчик нижней панели (ADR 0083, TX6–TX7): в полном виде панели — полная форма, в
 * компактном и двухстрочном — короткая. Текст элемента — всегда полная форма; короткая
 * рисуется псевдоэлементом узла `aria-hidden` и вспомогательным технологиям не видна.
 * Обе не обрезаются.
 */
import { useContext } from 'react'
import { useUiComponent, type UiRoleProps } from '../components'
import { Tooltip } from '../Tooltip'
import { CompactStatusBarContext } from './compactStatusBar'
import styles from './StatusBarCount.module.css'

interface StatusBarCountProps {
  full: string
  short: string
  'data-testid'?: string
}

const DefaultCount = ({ children }: UiRoleProps['StatusBarCount']) => (
  <>{children}</>
)

export const StatusBarCount = ({
  full,
  short,
  'data-testid': testId,
}: StatusBarCountProps) => {
  const Count = useUiComponent('StatusBarCount', DefaultCount)
  const compact = useContext(CompactStatusBarContext)
  return (
    <Tooltip title={full} disabled={!compact || full === short} longPress>
      <span className={styles.count} data-testid={testId} data-status-count="">
        {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
        <Count full={full} short={short}>
          <span className={styles.full}>{full}</span>
          <span
            className={styles.short}
            aria-hidden="true"
            data-short={short}
          />
        </Count>
      </span>
    </Tooltip>
  )
}
