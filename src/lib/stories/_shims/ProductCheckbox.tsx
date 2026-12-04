import { forwardRef, useCallback, type ForwardedRef } from 'react'
import type { CheckboxProps } from '../../../ui'
import styles from './ProductCheckbox.module.css'

function checkbox(kind: 'product' | 'header') {
  return forwardRef<HTMLElement, CheckboxProps>(function ProductControl(
    {
      checked,
      indeterminate = false,
      disabled,
      invalid,
      pending,
      tooltip,
      label,
      readOnly,
      onCheckedChange,
      className,
      ...bindings
    },
    ref: ForwardedRef<HTMLElement>,
  ) {
    const target = useCallback(
      (node: HTMLInputElement | null) => {
        if (node) node.indeterminate = indeterminate
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      },
      [ref, indeterminate],
    )
    if (readOnly)
      return (
        <span role="img" aria-label={label}>
          {checked ? '✓' : '−'}
        </span>
      )
    return (
      <input
        {...bindings}
        ref={target}
        className={[styles.control, className].filter(Boolean).join(' ')}
        type="checkbox"
        checked={checked}
        disabled={disabled || pending}
        aria-label={label}
        title={tooltip}
        aria-busy={pending || undefined}
        aria-invalid={invalid || undefined}
        data-adapter={kind}
        onChange={event =>
          onCheckedChange?.(event.target.checked, event.nativeEvent)
        }
      />
    )
  })
}

export const ProductCheckbox = checkbox('product')
export const ProductHeaderCheckbox = checkbox('header')
