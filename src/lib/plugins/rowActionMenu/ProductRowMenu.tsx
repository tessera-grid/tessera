import { type ComponentType, useRef, useState } from 'react'
import { actionDetailOf } from '../../core/actionOwners'
import type { CellComponentProps } from '../../core/createSlots'
import { commonOptionsOf } from '../../core/commonFeature'
import { usePluginView } from '../../core/pluginViews'
import { reportAction, userSourceOf } from '../../core/debugActions'
import {
  countActiveActions,
  useMenuItemGroups,
  useMenuSections,
  type SlotAction,
} from '../../core/headerActions'
import type { RowActionMenuProps } from '../../core/headerActions/types'
import { useLocalization } from '../../core/localization'
import { useCloseOnGridScroll } from '../../ui/Popup/useCloseOnGridScroll'
import { PanelContent } from '../../core/headerActions/ActionPanelContent'
import { useKebabState } from '../../core/headerActions/useKebabState'
import { usePanelOpening } from '../../core/headerActions/usePanelOpening'
import { useStateWhileOpen } from '../../core/headerActions/useStateWhileOpen'

interface HostProps {
  actions: SlotAction[]
  context: CellComponentProps
}

export function ProductRowMenuHost(props: HostProps) {
  const view = usePluginView<ComponentType<RowActionMenuProps>>(
    commonOptionsOf(props.context.table).pluginViews,
    'rowActionMenu/Menu',
  )
  return view ? <ProductRowMenu {...props} view={view} /> : null
}

function ProductRowMenu({
  actions,
  context,
  view: View,
}: HostProps & {
  view: ComponentType<RowActionMenuProps>
}) {
  const labels = useLocalization()
  const [open, setOpen] = useState(false)
  const [panel, setPanel] = useState<SlotAction | null>(null)
  const initialFocusRef = useRef<HTMLElement>(null)
  useStateWhileOpen(context.table, open)
  const count = countActiveActions(actions, context)
  const label = labels.rowMenu
  const kebab = useKebabState(
    actions,
    context,
    {
      label,
      ariaLabel: count ? labels.withActiveCount(label, count) : label,
    },
    open,
    setOpen,
  )
  const sections = useMenuSections(actions, context, labels, undefined, items =>
    kebab.session.extend(items, context),
  )
  const opening = usePanelOpening(context)
  const change = (next: boolean) => {
    if (next === open) return
    reportAction(context.table, {
      plugin: 'rowActionMenu',
      action: next ? 'openMenu' : 'closeMenu',
      detail: () => actionDetailOf(context),
      source: userSourceOf(),
    })
    kebab.openChange(next)
    if (!next) {
      opening.cancel()
      setPanel(null)
      sections.reset()
      kebab.closed()
    }
  }
  const close = () => change(false)
  useCloseOnGridScroll(open, close)
  const level = sections.level
  const groups = useMenuItemGroups({
    actions:
      open && !panel && level.items.status === 'done' ? level.items.items : [],
    context,
    session: kebab.session,
    sections,
    close,
    closeOnSelect: level.closeOnSelect,
    onOpenPanel: action => opening.request(action, () => setPanel(action)),
  })
  return (
    <View
      rowId={context.row.id}
      label={kebab.ariaLabel}
      open={open}
      onOpenChange={change}
      onIntent={kebab.intent}
      onLeave={kebab.leave}
      pending={kebab.running || opening.pending}
      failed={kebab.failed || opening.failed}
      groups={groups}
      section={{
        depth: sections.depth,
        title: level.title,
        status: level.items.status,
        back: sections.back,
        retry: sections.retry,
      }}
      panel={
        panel?.panel ? (
          <PanelContent
            panel={panel.panel}
            context={context}
            close={close}
            initialFocusRef={initialFocusRef}
          />
        ) : null
      }
      initialFocusRef={initialFocusRef}
    />
  )
}
