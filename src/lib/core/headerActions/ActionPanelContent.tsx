import type { ActionPanelControls, SlotAction } from './index'

interface Props extends ActionPanelControls {
  panel: NonNullable<SlotAction['panel']>
  context: unknown
}

export const PanelContent = ({
  panel,
  context,
  close,
  initialFocusRef,
}: Props) => panel(context, { close, initialFocusRef })
