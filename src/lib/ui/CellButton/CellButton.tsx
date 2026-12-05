import { useUiComponent } from '../components'
import { ReactNode, memo } from 'react'

import clsx from 'clsx'

import {
  IconButton as BuiltinIconButton,
  type ActiveProps,
  type DerivedButtonProps,
  type RevealProps,
} from '../IconButton'
import { SimpleIconButton } from '../IconButton/IconButton'
import { HiddenButtonContext } from '../IconButton/iconReveal'

import '../cellControls/buttonVisibility.css'

export interface CellButtonProps
  extends DerivedButtonProps, RevealProps, ActiveProps {
  /** Tooltip and accessible name of the button (`aria-label`). */
  label: string
  icon: ReactNode
}

export const CellButton = memo(
  ({
    label,
    icon,
    active,
    revealOnHover = true,
    ...button
  }: CellButtonProps) => {
    const IconButton = useUiComponent('IconButton', BuiltinIconButton)
    return (
      <div
        className={clsx(
          'cell__button',
          revealOnHover && 'cell__button--hidden',
        )}
        data-button-active={active || undefined}
      >
        <HiddenButtonContext.Provider value={revealOnHover && !active}>
          {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
          <IconButton label={label} active={active} {...button}>
            {icon}
          </IconButton>
        </HiddenButtonContext.Provider>
      </div>
    )
  },
)

CellButton.displayName = 'CellButton'

export const SimpleCellButton = ({
  label,
  icon,
  onClick,
}: Pick<CellButtonProps, 'label' | 'icon' | 'onClick'>) => {
  // Без адаптера роли — лёгкая кнопка тела, с ним — адаптер приложения (ADR 0243).
  const Button = useUiComponent('IconButton', SimpleIconButton)
  return (
    <div className="cell__button cell__button--hidden">
      <HiddenButtonContext.Provider value={true}>
        {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
        <Button label={label} onClick={onClick}>
          {icon}
        </Button>
      </HiddenButtonContext.Provider>
    </div>
  )
}
