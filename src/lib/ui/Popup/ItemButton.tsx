/**
 * Кнопка в пункте и записи поповера (ADR 0183, PK34): компактный квадрат кита справа в строке —
 * одна на все поповеры; пункт и запись вмещают её целиком, а её значок стоит на их поле справа,
 * как метка пункта.
 */
import { useUiComponent } from '../components'
import { forwardRef } from 'react'

import {
  IconButton as BuiltinIconButton,
  type IconButtonProps,
} from '../IconButton'

export interface ItemButtonProps extends Omit<
  IconButtonProps,
  'shape' | 'size' | 'variant'
> {
  /** Тултип и доступное имя кнопки. */
  label: string
}

export const ItemButton = forwardRef<HTMLButtonElement, ItemButtonProps>(
  (props, ref) => {
    const IconButton = useUiComponent('IconButton', BuiltinIconButton)
    return (
      // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
      <IconButton
        ref={ref}
        {...props}
        // Пункт и запись по нему отводят кнопке место: значок — на их поле справа.
        data-item-button=""
        shape="square"
        size="compact"
      />
    )
  },
)

ItemButton.displayName = 'ItemButton'
