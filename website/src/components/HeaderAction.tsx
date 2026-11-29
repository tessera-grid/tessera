import { detectKeyboardPlatform } from '../../../src/lib/core/keyboardPlatform'
import { IconButton } from '../../../src/lib/ui/IconButton'

export function HeaderAction({
  label,
  href,
  icon,
  newTab,
}: {
  label: string
  href?: string
  icon: string
  newTab?: boolean
}) {
  const searchProps = {
    tooltip: `${label} (${detectKeyboardPlatform() === 'apple' ? '⌘' : 'Ctrl'} + K)`,
    'data-open-modal': '',
    'aria-haspopup': 'dialog' as const,
    'aria-keyshortcuts': 'Control+K Meta+K',
  }
  return (
    <IconButton
      shape="square"
      label={label}
      tooltipSide="bottom"
      {...(href
        ? {
            render: (
              <a
                href={href}
                target={newTab ? '_blank' : undefined}
                rel={newTab ? 'me noopener' : 'me'}
                role="link"
              />
            ),
          }
        : searchProps)}
    >
      <span data-header-icon="" dangerouslySetInnerHTML={{ __html: icon }} />
    </IconButton>
  )
}
