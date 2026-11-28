/**
 * Кнопка выпадающего списка (ADR 0183, PK13): значение и шеврон; ожидание дугой по контуру,
 * отказ её останавливает (ADR 0127, ADR 0177, §2); взведённая отмена (ADR 0153) — «стоп» поверх
 * значения, нажатие отменяет, а не открывает. Триггер примитива — через `render`
 * (`<Select.Trigger render={<SelectTrigger />} />`), заглушка до загрузки списка — сама кнопка.
 */
import { type ButtonHTMLAttributes, forwardRef, type ReactNode } from 'react'

import clsx from 'clsx'
import { ChevronDown, ChevronsUpDown } from 'lucide-react'

import {
  type ButtonStatesProps,
  type FailureProps,
  useButtonStates,
} from '../buttonStates'
import { useIcons } from '../icons'

import styles from './SelectTrigger.module.css'

export interface SelectTriggerVariantProps {
  /** `outline` — поле в рамке; `ghost` — строка без рамки со значком и двойным шевроном (PK38). */
  variant?: 'outline' | 'ghost'
  /** Значок слева в квадрате — у варианта `ghost`. */
  icon?: ReactNode
}

export const SelectTrigger = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> &
    ButtonStatesProps &
    FailureProps &
    SelectTriggerVariantProps
>(
  (
    {
      variant = 'outline',
      icon,
      pending,
      failed,
      onCancel,
      cancelLabel,
      onClick,
      className,
      children,
      ...rest
    },
    forwardedRef,
  ) => {
    const marked = rest['aria-busy'] === true || rest['aria-busy'] === 'true'
    const {
      ref: setButton,
      className: ringClassName,
      'aria-busy': busy,
      arc,
      active: _active,
      armed,
      ...states
    } = useButtonStates(
      forwardedRef,
      { pending, failed, onCancel },
      onClick,
      marked,
    )
    const CancelIcon = useIcons().cancelAction
    // Взведённая кнопка — своё имя, а нажатие не открывает список: его открывают
    // `pointerdown`, `mousedown` и клавиши Base UI.
    const cancelOverrides = armed
      ? {
          'aria-labelledby': undefined,
          'aria-label': cancelLabel,
          title: cancelLabel,
          onPointerDown: undefined,
          onMouseDown: undefined,
          onKeyDown: undefined,
        }
      : {}
    return (
      <button
        type="button"
        {...rest}
        {...states}
        {...cancelOverrides}
        aria-busy={busy ?? rest['aria-busy']}
        data-cancel-armed={armed || undefined}
        data-variant={variant}
        ref={setButton}
        className={clsx(
          styles.trigger,
          variant === 'ghost' && styles.ghost,
          ringClassName,
          className,
        )}
      >
        {variant === 'ghost' && icon !== undefined && (
          <span className={styles.lead} aria-hidden data-select-trigger-icon="">
            {icon}
          </span>
        )}
        <span className={styles.value}>{children}</span>
        <span className={styles.icon} aria-hidden>
          {variant === 'ghost' ? (
            <ChevronsUpDown data-icon="selectUpDown" width={14} height={14} />
          ) : (
            <ChevronDown data-icon="selectDown" width={14} height={14} />
          )}
        </span>
        {armed && (
          <span className={styles.cancelIcon} aria-hidden data-cancel-icon="">
            <CancelIcon />
          </span>
        )}
        {arc}
      </button>
    )
  },
)

SelectTrigger.displayName = 'SelectTrigger'
