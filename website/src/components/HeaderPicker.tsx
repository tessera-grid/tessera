import { Select } from '@base-ui/react/select'
import { useState } from 'react'
import { PopupItem, PopupItemMark } from '../../../src/lib/ui/Popup/PopupItem'
import { PopupSurface } from '../../../src/lib/ui/Popup/PopupSurface'
import { Languages, Moon, Sun, Sunrise } from 'lucide-react'
import { IconButton } from '../../../src/lib/ui/IconButton'
import { SelectTrigger } from '../../../src/lib/ui/SelectTrigger/SelectTrigger'

/** Starlight supplies the localized options and handles navigation and theme persistence. */
export function HeaderPicker({
  select,
  label,
  kind,
}: {
  select: HTMLSelectElement
  kind: 'theme' | 'language' | 'version'
  label: string
}) {
  const [value, setValue] = useState(select.value)
  const items = Array.from(select.options, option => ({
    value: option.value,
    label: option.text,
  }))
  function choose(next: string | null) {
    if (next === null) return
    setValue(next)
    select.value = next
    select.dispatchEvent(new Event('change', { bubbles: true }))
  }
  const current = select.selectedOptions[0]?.text ?? ''
  const russian = document.documentElement.lang === 'ru'
  if (kind === 'theme') {
    const next =
      value === 'auto' ? 'light' : value === 'light' ? 'dark' : 'auto'
    const nextLabel = items.find(item => item.value === next)?.label
    const Icon = value === 'auto' ? Sunrise : value === 'light' ? Sun : Moon
    const action = russian ? 'Переключить на' : 'Switch to'
    return (
      <IconButton
        shape="square"
        label={label + ': ' + current + '. ' + action + ': ' + nextLabel}
        tooltip={`${russian ? 'Тема' : 'Theme'}: ${current}`}
        tooltipSide="bottom"
        onClick={() => choose(next)}
      >
        <Icon size={18} aria-hidden />
      </IconButton>
    )
  }
  return (
    <Select.Root items={items} value={value} onValueChange={choose}>
      <Select.Trigger
        aria-label={label + ': ' + current}
        render={
          kind === 'version' ? (
            <SelectTrigger />
          ) : (
            <IconButton
              shape="square"
              label={label + ': ' + current}
              tooltip={`${russian ? 'Язык' : 'Language'}: ${current}`}
              tooltipSide="bottom"
            />
          )
        }
      >
        {kind === 'version' ? (
          <>
            {current}
            {select.selectedOptions[0]?.dataset.latest && (
              <span className="latest">latest</span>
            )}
          </>
        ) : (
          <Languages size={18} aria-hidden />
        )}
      </Select.Trigger>
      <Select.Portal container={select.closest('docs-header-picker')}>
        <PopupSurface
          positioner={
            <Select.Positioner
              align={kind === 'version' ? 'start' : 'end'}
              alignItemWithTrigger={false}
            />
          }
          popup={<Select.Popup />}
        >
          <Select.List>
            {items.map(item => (
              <PopupItem
                key={item.value}
                render={<Select.Item value={item.value} />}
                label={<Select.ItemText>{item.label}</Select.ItemText>}
                end={
                  <PopupItemMark
                    render={<Select.ItemIndicator />}
                    status="checked"
                  />
                }
              />
            ))}
          </Select.List>
        </PopupSurface>
      </Select.Portal>
    </Select.Root>
  )
}
