import { useUiComponent } from '../components'
import { ReactNode, memo } from 'react'

import clsx from 'clsx'

import {
  IconButton as BuiltinIconButton,
  type ActiveProps,
  type DerivedButtonProps,
  type RevealProps,
} from '../IconButton'
import { HiddenButtonContext } from '../IconButton/iconReveal'

import '../cellControls/buttonVisibility.css'

export interface RowButtonProps
  extends DerivedButtonProps, RevealProps, ActiveProps {
  /** Tooltip and accessible name of the button (`aria-label`). */
  label: string
  icon: ReactNode
}

export const RowButton = memo(
  ({
    label,
    icon,
    active,
    revealOnHover = true,
    ...button
  }: RowButtonProps) => {
    const IconButton = useUiComponent('IconButton', BuiltinIconButton)
    return (
      <div
        className={clsx('row__button', revealOnHover && 'row__button--hidden')}
        data-button-active={active || undefined}
      >
        <HiddenButtonContext.Provider value={revealOnHover && !active}>
          {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
          <IconButton
            variant="overlay"
            label={label}
            active={active}
            {...button}
          >
            {icon}
          </IconButton>
        </HiddenButtonContext.Provider>
      </div>
    )
  },
)

RowButton.displayName = 'RowButton'
