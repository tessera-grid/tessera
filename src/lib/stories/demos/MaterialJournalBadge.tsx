import { forwardRef } from 'react'
import Badge from '@mui/material/Badge'
import { failureLog } from '../../../plugins'
import type { BubbleProps } from '../../../ui'
import { ProductFailureLogTable } from './MaterialFailureLogPanel'

const colors = {
  accent: 'primary',
  active: 'success',
  draft: 'warning',
  error: 'error',
} as const
const MaterialBubble = forwardRef<HTMLSpanElement, BubbleProps>(
  function MaterialBubble(
    { size, tone = 'accent', children, ...placement },
    ref,
  ) {
    return (
      <span {...placement} ref={ref} data-testid="material-bubble">
        <Badge
          color={colors[tone]}
          variant={size === 'dot' ? 'dot' : 'standard'}
          badgeContent={children}
          sx={{
            '& .MuiBadge-badge': { position: 'static', transform: 'none' },
          }}
        />
      </span>
    )
  },
)
const components = { Bubble: MaterialBubble }
const journal = failureLog()
export function ProductJournalBadgeTable() {
  return <ProductFailureLogTable journal={journal} components={components} />
}
