import { useRef, useState } from 'react'
import { indicatorValue, orderedSummary, summaryPreview } from './preview'
import { Popover } from '@base-ui/react/popover'
import type { StatusBarComponentProps } from '../../core/createSlots'
import { useLocalization } from '../../core/localization'
import { useTableState } from '../../core/reactivity'
import type { StatusIndicatorValue } from '../../core/statusIndicators'
import { useVisibleViewSettingsSections } from '../../core/useVisibleViewSettingsSections'
import { type TableIcons, useIcons } from '../../ui/icons'
import { Button as BuiltinButton } from '../../ui/Button'
import { useUiComponent } from '../../ui/components'
import { PopupSurface } from '../../ui/Popup/PopupSurface'
import { PopupItem, PopupItemMark } from '../../ui/Popup/PopupItem'
import { PopupNavItem, PopupNavValue } from '../../ui/Popup/PopupNavItem'
import styles from './StatusSummary.module.css'
import popupStyles from '../../ui/Popup/Popup.module.css'
import { PopupPanel } from '../../ui/Popup/PopupPanel'
import { useScrollFade } from '../../ui/Popup/useScrollFade'
import { ThemePortal } from '../../ui/theme/portalContainer'

function IndicatorIcon({ name }: { name?: string }) {
  const icons = useIcons()
  const Icon = icons[name as keyof TableIcons] ?? icons.info
  return <Icon width={16} height={16} />
}

export function StatusSummaryButton({ table }: StatusBarComponentProps) {
  const Button = useUiComponent('Button', BuiltinButton)
  const labels = useLocalization()
  const { statusSummary: ListIcon } = useIcons()
  useVisibleViewSettingsSections(table)
  const indicators = table.options.statusIndicators ?? []
  useTableState(table, state =>
    indicators.flatMap(item =>
      item.slices.map(
        key => (state as unknown as Record<string, unknown>)[key],
      ),
    ),
  )
  const trigger = useRef<HTMLButtonElement>(null)
  const transferring = useRef(false)
  const scroller = useScrollFade<HTMLDivElement>()
  const [open, setOpen] = useState(false)
  const values = new Map<string, StatusIndicatorValue>()
  for (const item of indicators) {
    const value = item.read(table, labels)
    if (value) values.set(item.id, value)
  }
  const hidden = values.get('matched')
  if (hidden) {
    values.delete('matched')
    for (const id of ['table', 'pages', 'loaded', 'page']) {
      const total = values.get(id)
      if (!total) continue
      values.set(id, {
        ...total,
        detail: labels.summaryHasHidden,
        settingsSection: hidden.settingsSection,
        openSource: hidden.openSource,
      })
      break
    }
  }
  for (const [id, value] of values) {
    const section = value.settingsSection
    const target = section && { widget: 'settings' as const, section }
    values.set(
      id,
      target && table.navigation.canOpen(target) && !value.openSource
        ? {
            ...value,
            openSource: origin => {
              void table.navigation.open(target, { origin })
            },
          }
        : value,
    )
  }
  const {
    order,
    preview,
    maxPreview = 2,
  } = table.options.statusSummaryOptions ?? {}
  const ordered = orderedSummary(values, order)
  const hasSource = Array.from(ordered.values()).some(item => item.openSource)
  const texts = summaryPreview(
    ordered,
    preview,
    maxPreview,
    table.options.locale,
  )
  const previewText = texts.join(' · ')
  if (!values.size) {
    if (open) setOpen(false)
    return null
  }
  return (
    <Popover.Root
      open={open}
      onOpenChange={next => {
        if (next) transferring.current = false
        setOpen(next)
      }}
    >
      <Popover.Trigger
        ref={trigger}
        render={
          // eslint-disable-next-line react-hooks/static-components -- ADR 0243: the role is resolved for this grid.
          <Button variant="ghost">
            <span className={styles.preview}>
              <span className={styles.label}>
                {texts[0] ?? labels.statusSummary}
                {texts.length > 1 && (
                  <span className={styles.remaining}>
                    {' · ' + texts.slice(1).join(' · ')}
                  </span>
                )}
              </span>
              <ListIcon width={16} height={16} aria-hidden />
            </span>
          </Button>
        }
        aria-label={[labels.statusSummary, previewText]
          .filter(Boolean)
          .join(': ')}
      />
      <ThemePortal primitive={Popover.Portal}>
        <PopupSurface
          className={popupStyles.settingsWidth}
          positioner={<Popover.Positioner side="top" align="start" />}
          popup={
            <Popover.Popup
              aria-label={labels.statusSummary}
              finalFocus={() =>
                transferring.current ? false : trigger.current
              }
            />
          }
        >
          <PopupPanel title={labels.statusSummary}>
            <div
              ref={scroller}
              className={popupStyles.cardsScroll}
              data-popup-scroller=""
            >
              {Array.from(ordered, ([id, item]) => {
                const openSource = item.openSource
                const content = {
                  icon: <IndicatorIcon name={item.icon} />,
                  label: item.label,
                  caption: item.detail || undefined,
                  wrap: true,
                  className: styles.row,
                }
                const value = indicatorValue(item.value, table.options.locale)
                if (!openSource)
                  return (
                    <PopupItem
                      key={id}
                      {...content}
                      end={hasSource && <PopupItemMark />}
                    >
                      <PopupNavValue value={value} />
                    </PopupItem>
                  )
                return (
                  <PopupNavItem
                    key={id}
                    {...content}
                    value={value}
                    onClick={() => {
                      const origin = trigger.current
                      if (!origin) return
                      transferring.current = true
                      setOpen(false)
                      openSource(origin)
                    }}
                  />
                )
              })}
            </div>
          </PopupPanel>
        </PopupSurface>
      </ThemePortal>
    </Popover.Root>
  )
}
