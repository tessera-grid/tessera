import { type AnchorHTMLAttributes, forwardRef } from 'react'
import clsx from 'clsx'

import styles from './TextLink.module.css'

/** A text link with a themed color transition and a visible keyboard focus ring. */
export const TextLink = forwardRef<
  HTMLAnchorElement,
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string
    /** Muted links use the selected segment's text color on hover and keyboard focus. */
    variant?: 'default' | 'muted'
  }
>(({ className, variant, ...props }, ref) => (
  <a
    {...props}
    ref={ref}
    className={clsx(
      styles.link,
      variant === 'muted' && styles.muted,
      className,
    )}
  />
))

TextLink.displayName = 'TextLink'
