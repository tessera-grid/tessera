// ActionMenuSections: меню действий грида с разделами (ADR 0079) — состояние разделов ядра
// в виде кита `MenuSections`, пункты уровня — `ActionMenuItems`.
import { useRef } from 'react'
import { PanelContent } from '../../core/headerActions/ActionPanelContent'
import { sourceOf } from '../../core/debugActions'
import type { MenuSections } from '../../core/headerActions'
import { useLocalization } from '../../core/localization'
import { MenuSections as MenuSectionsView } from '../../ui/Popup/MenuSections'
import { ActionMenuItems, type ActionMenuItemsProps } from './ActionMenuItems'

interface ActionMenuSectionsProps extends Omit<
  ActionMenuItemsProps,
  'actions' | 'sections'
> {
  sections: MenuSections
}

export const ActionMenuSections = ({
  sections,
  ...items
}: ActionMenuSectionsProps) => {
  const labels = useLocalization()
  const initialFocusRef = useRef<HTMLElement>(null)
  const { panel, owner } = sections.level
  return (
    <MenuSectionsView
      sections={sections}
      panelFocus={panel ? initialFocusRef : undefined}
      backLabel={labels.menuBack(sections.level.title ?? '')}
      failedLabel={labels.sectionLoadFailed}
      onBack={event => sections.back(sourceOf(event))}
    >
      {(actions, closeOnSelect) =>
        panel ? (
          <div
            data-action-panel={owner?.id}
            onKeyDown={event => {
              if (event.key !== 'Escape') event.stopPropagation()
            }}
          >
            <PanelContent
              panel={panel}
              context={items.context}
              close={items.close!}
              initialFocusRef={initialFocusRef}
            />
          </div>
        ) : (
          <ActionMenuItems
            {...items}
            actions={actions}
            sections={sections}
            closeOnSelect={closeOnSelect}
          />
        )
      }
    </MenuSectionsView>
  )
}
