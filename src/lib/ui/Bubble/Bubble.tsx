import { HTMLAttributes, ReactNode, forwardRef, memo } from 'react'

import clsx from 'clsx'

import { useUiComponent } from '../components'
import styles from './Bubble.module.css'

export interface BubbleProps extends HTMLAttributes<HTMLSpanElement> {
  /** Small count or content-free dot. */
  size?: 'sm' | 'dot'
  /**
   * Tone for an active state, a draft, an error, or an accent count.
   */
  tone?: 'accent' | 'active' | 'draft' | 'error'
  children?: ReactNode
}

// Позиционирование задаёт потребитель через className — пузырёк только рисует себя.
const BuiltinBubble = memo(
  forwardRef<HTMLSpanElement, BubbleProps>(function Bubble(
    { size = 'sm', tone = 'accent', className, children, ...rest },
    ref,
  ) {
    return (
      <span
        ref={ref}
        className={clsx(styles.bubble, styles[size], styles[tone], className)}
        {...rest}
      >
        {children}
      </span>
    )
  }),
)

export const Bubble = memo(
  forwardRef<HTMLSpanElement, BubbleProps>(function Bubble(props, ref) {
    const Indicator = useUiComponent('Bubble', BuiltinBubble)
    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: роль задаёт экземпляр таблицы.
    return <Indicator {...props} ref={ref} />
  }),
)

Bubble.displayName = 'Bubble'
