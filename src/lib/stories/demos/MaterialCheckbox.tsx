import { forwardRef, type Ref } from 'react'
import Checkbox from '@mui/material/Checkbox'
import CheckBox from '@mui/icons-material/CheckBox'
import CheckBoxOutlineBlank from '@mui/icons-material/CheckBoxOutlineBlank'
import IndeterminateCheckBox from '@mui/icons-material/IndeterminateCheckBox'
import Favorite from '@mui/icons-material/Favorite'
import FavoriteBorder from '@mui/icons-material/FavoriteBorder'
import type { CheckboxProps } from '../../../ui'

const Control = forwardRef<HTMLElement, CheckboxProps & { favorite?: boolean }>(
  function MaterialCheckbox(
    {
      checked,
      indeterminate,
      disabled,
      invalid,
      pending,
      tooltip,
      label,
      readOnly,
      onCheckedChange,
      className,
      favorite,
      ...bindings
    },
    ref,
  ) {
    const CheckedIcon = favorite ? Favorite : CheckBox
    const UncheckedIcon = favorite ? FavoriteBorder : CheckBoxOutlineBlank
    if (readOnly) {
      const Icon = indeterminate
        ? IndeterminateCheckBox
        : checked
          ? CheckedIcon
          : UncheckedIcon
      return <Icon className={className} fontSize="small" titleAccess={label} />
    }
    const input = {
      ...bindings,
      ref: ref as Ref<HTMLInputElement>,
      role: 'checkbox',
      'aria-label': label,
      'aria-busy': pending || undefined,
      'aria-invalid': invalid || undefined,
      'data-adapter': 'product',
    }
    return (
      <Checkbox
        checked={checked}
        indeterminate={indeterminate}
        disabled={disabled || pending}
        title={tooltip}
        className={className}
        size="small"
        sx={{ p: 0.25 }}
        color={invalid ? 'error' : 'primary'}
        icon={<UncheckedIcon />}
        checkedIcon={<CheckedIcon />}
        indeterminateIcon={<IndeterminateCheckBox />}
        slotProps={{ input }}
        onChange={event =>
          onCheckedChange?.(event.target.checked, event.nativeEvent)
        }
      />
    )
  },
)

/** Placeholder before rows arrive: the 24px box MUI reserves, drawn as a square. */
export const MaterialCheckbox = Object.assign(Control, {
  skeleton: { width: 24, height: 24, radius: 4 },
})

export const MaterialFavoriteCheckbox = Object.assign(
  forwardRef<HTMLElement, CheckboxProps>(
    function MaterialFavoriteCheckbox(props, ref) {
      return <Control {...props} ref={ref} favorite />
    },
  ),
  { skeleton: MaterialCheckbox.skeleton },
)
