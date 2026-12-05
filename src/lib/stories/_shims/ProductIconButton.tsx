import { forwardRef } from 'react'
import type { UiRoleProps } from '../../../ui'
import styles from './ProductIconButton.module.css'

/** Neutral IconButton adapter: a plain `<button>` that keeps every binding Tessera passes. */
const Button = forwardRef<HTMLButtonElement, UiRoleProps['IconButton']>(
  function ProductIconButton(
    {
      label,
      tooltip,
      tooltipSide: _tooltipSide,
      tooltipWhenDisabled: _tooltipWhenDisabled,
      variant: _variant,
      shape: _shape,
      size: _size,
      focusableWhenDisabled: _focusableWhenDisabled,
      render: _render,
      disabledClassName: _disabledClassName,
      active,
      count,
      activeIcon: _activeIcon,
      indicator: _indicator,
      indicatorTone: _indicatorTone,
      draft,
      tone,
      pending,
      failed,
      onCancel,
      cancelLabel,
      'data-action-running': running,
      className,
      children,
      onClick,
      ...bindings
    },
    ref,
  ) {
    return (
      <button
        type="button"
        {...bindings}
        ref={ref}
        className={[styles.button, className].filter(Boolean).join(' ')}
        aria-label={
          pending && onCancel ? cancelLabel : (bindings['aria-label'] ?? label)
        }
        title={tooltip ?? label}
        aria-busy={running || pending || undefined}
        data-adapter="product-button"
        data-active={active || undefined}
        data-draft={draft || undefined}
        data-count={count || undefined}
        data-tone={tone}
        data-failed={failed || undefined}
        onClick={pending && onCancel ? onCancel : onClick}
      >
        {children}
      </button>
    )
  },
)

/** Placeholder of the adapter before rows arrive: the same 24px box and radius. */
export const ProductIconButton = Object.assign(Button, {
  skeleton: { width: 24, height: 24, radius: 7 },
})
