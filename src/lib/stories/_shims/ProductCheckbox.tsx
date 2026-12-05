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

/** Placeholder of the adapter before rows arrive: the same 24px box and radius. */
const SKELETON = { width: 24, height: 24, radius: 7 }
export const ProductCheckbox = Object.assign(checkbox('product'), {
  skeleton: SKELETON,
})
export const ProductHeaderCheckbox = checkbox('header')
