import {
  Checkbox as DefaultCheckbox,
  useUiComponent,
} from '@tessera-grid/tessera/ui'

export function PluginOption({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const Checkbox = useUiComponent('Checkbox', DefaultCheckbox)
  return (
    // eslint-disable-next-line react-hooks/static-components -- The grid supplies a stable component for this role.
    <Checkbox
      label="Show archived"
      checked={checked}
      onCheckedChange={onChange}
    />
  )
}
