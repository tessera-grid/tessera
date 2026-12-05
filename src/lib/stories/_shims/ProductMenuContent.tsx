import type { UiRoleProps } from '../../../ui'

/** Neutral MenuItemContent adapter: marks its instance so a test can tell two grids apart. */
export const productMenuContent = (instance: string) =>
  function ProductMenuContent({
    icon,
    label,
    hint,
    caption,
    end,
  }: UiRoleProps['MenuItemContent']) {
    return (
      <span data-adapter={`menu-${instance}`} style={{ display: 'contents' }}>
        {icon}
        <span data-popup-item-label="">
          {label}
          {caption ? <small>{caption}</small> : null}
        </span>
        {hint}
        {end}
      </span>
    )
  }
