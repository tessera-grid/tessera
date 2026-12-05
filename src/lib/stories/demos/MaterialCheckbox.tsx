import { forwardRef, type Ref } from 'react'
import Checkbox from '@mui/material/Checkbox'
import CheckBox from '@mui/icons-material/CheckBox'
import CheckBoxOutlineBlank from '@mui/icons-material/CheckBoxOutlineBlank'
import IndeterminateCheckBox from '@mui/icons-material/IndeterminateCheckBox'
import type { CheckboxProps } from '../../../ui'

const Control = forwardRef<HTMLElement, CheckboxProps>(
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
      ...bindings
    },
    ref,
  ) {
    if (readOnly) {
      const Icon = indeterminate
        ? IndeterminateCheckBox
        : checked
          ? CheckBox
          : CheckBoxOutlineBlank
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
        icon={<CheckBoxOutlineBlank />}
        checkedIcon={<CheckBox />}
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
