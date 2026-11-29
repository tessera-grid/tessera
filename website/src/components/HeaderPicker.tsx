import { Select } from '@base-ui/react/select'
import { useState } from 'react'
import { PopupItem } from '../../../src/lib/ui/Popup/PopupItem'
import { PopupSurface } from '../../../src/lib/ui/Popup/PopupSurface'
import { Languages, Moon, Sun, Sunrise, Tag } from 'lucide-react'
import { SelectTrigger } from '../../../src/lib/ui/SelectTrigger/SelectTrigger'
import { Tooltip } from '../../../src/lib/ui/Tooltip'
import { useTriggerWidth } from '../../../src/lib/ui/Popup/useTriggerWidth'

const themeIcons = { light: Sun, dark: Moon, auto: Sunrise }
const themeOrder = Object.keys(themeIcons)

/** Starlight supplies the localized options and handles navigation and theme persistence. */
export function HeaderPicker({
  select,
  onChange,
  label,
  kind,
  languageCodes = {},
}: {
  select: HTMLSelectElement
  onChange: (value: string) => void
  kind: 'theme' | 'language' | 'version'
  label: string
  languageCodes?: Record<string, string>
}) {
  const [value, setValue] = useState(select.value)
  // Меню версии — шириной своей кнопки (DC19).
  const { setTrigger, onOpenChange, minWidth } = useTriggerWidth()
  const items = Array.from(select.options, option => ({
    value: option.value,
    label: option.text,
  }))
  if (kind === 'theme') {
    items.sort(
      (a, b) => themeOrder.indexOf(a.value) - themeOrder.indexOf(b.value),
    )
  }
  if (kind === 'language') {
    items.sort(
      (a, b) =>
        Number(languageCodes[b.label] === 'ru') -
        Number(languageCodes[a.label] === 'ru'),
    )
  }
  function choose(next: string | null) {
    if (next === null) return
    setValue(next)
    onChange(next)
  }
  const current = select.selectedOptions[0]?.text ?? ''
  const tooltipLabels =
    document.documentElement.lang === 'ru'
      ? { theme: 'Тема', language: 'Язык' }
      : { theme: 'Theme', language: 'Language' }
  function itemIcon(item: (typeof items)[number]) {
    if (kind === 'theme') {
      const Icon = themeIcons[item.value as keyof typeof themeIcons]
      return <Icon size={16} />
    }
    if (kind === 'language') {
      return (
        <span className="docs-language-code">
          {languageCodes[item.label]?.toUpperCase()}
        </span>
      )
    }
  }
  const TriggerIcon = {
    version: Tag,
    language: Languages,
    theme: themeIcons[value as keyof typeof themeIcons],
  }[kind]
  return (
    <Select.Root
      items={items}
      value={value}
      onValueChange={choose}
      onOpenChange={onOpenChange}
    >
      <Tooltip
        title={kind === 'version' ? undefined : tooltipLabels[kind]}
        side="bottom"
      >
        <Select.Trigger
          ref={setTrigger}
          aria-label={label + ': ' + current}
          render={<SelectTrigger variant="ghost" icon={<TriggerIcon />} />}
        >
          {current}
          {kind === 'version' && select.selectedOptions[0]?.dataset.latest && (
            <span className="latest">latest</span>
          )}
        </Select.Trigger>
      </Tooltip>
      <Select.Portal container={select.closest('docs-header-picker')}>
        <PopupSurface
          positioner={
            <Select.Positioner
              align={kind === 'version' ? 'start' : 'end'}
              alignItemWithTrigger={false}
            />
          }
          popup={
            <Select.Popup
              data-header-picker-popup={kind}
              style={kind === 'version' ? { width: minWidth } : undefined}
            />
          }
        >
          <Select.List>
            {items.map(item => (
              <PopupItem
                key={item.value}
                render={<Select.Item value={item.value} />}
                icon={itemIcon(item)}
                label={<Select.ItemText>{item.label}</Select.ItemText>}
                wrap
              />
            ))}
          </Select.List>
        </PopupSurface>
      </Select.Portal>
    </Select.Root>
  )
}
