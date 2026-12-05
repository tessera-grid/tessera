import type { ComponentType } from 'react'
import { useMenuItemGroups, useMenuSections } from '../../core/headerActions'
import { useStateWhileOpen } from '../../core/headerActions/useStateWhileOpen'
import { useCloseOnGridScroll } from '../../ui/Popup/useCloseOnGridScroll'
import type { ContextMenuPopupProps } from './ContextMenuPopup'
import type { CellContextMenuProps } from './types'
import { contextMenuLabels } from './labels'

export function ProductCellMenu({
  view: View,
  x,
  y,
  actions,
  context,
  labels,
  session,
  extendChecks,
  onClose,
}: Omit<ContextMenuPopupProps, 'onClose'> & {
  view: ComponentType<CellContextMenuProps>
  onClose: CellContextMenuProps['onClose']
}) {
  useStateWhileOpen(context.table, true)
  useCloseOnGridScroll(true, () => onClose())
  const sections = useMenuSections(
    actions,
    context,
    labels,
    undefined,
    extendChecks,
  )
  const { level } = sections
  const groups = useMenuItemGroups({
    actions: level.items.status === 'done' ? level.items.items : [],
    context,
    session,
    sections,
    close: onClose,
    closeOnSelect: level.closeOnSelect,
  })
  return (
    <View
      rowId={context.row.id}
      columnId={context.column.id}
      anchor={{ x, y }}
      label={contextMenuLabels(labels).contextMenu}
      groups={groups}
      section={{
        depth: sections.depth,
        title: level.title,
        status: level.items.status,
        back: sections.back,
        retry: sections.retry,
      }}
      onClose={onClose}
    />
  )
}
