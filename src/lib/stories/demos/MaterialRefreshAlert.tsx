import { useRef } from 'react'
import Alert from '@mui/material/Alert'
import IconButton from '@mui/material/IconButton'
import Close from '@mui/icons-material/Close'
import type { UiRoleProps } from '../../../ui'
import { ProductRefreshTable } from './MaterialRefreshProgress'

function MaterialAlert({
  title,
  titleId,
  description,
  action,
  dismiss,
  tone,
  layout,
}: UiRoleProps['Alert']) {
  const buttons = (
    <>
      {action}
      {dismiss && (
        <IconButton
          size="small"
          color="inherit"
          aria-label={dismiss.label}
          onClick={dismiss.onClick}
        >
          <Close fontSize="small" />
        </IconButton>
      )}
    </>
  )
  return (
    <Alert
      role="presentation"
      severity={tone === 'neutral' ? 'info' : (tone ?? 'error')}
      data-testid="material-refresh-alert"
      action={layout === 'inline' ? buttons : undefined}
    >
      <strong id={titleId}>{title}</strong>
      {description && <div>{description}</div>}
      {layout === 'stacked' && buttons}
    </Alert>
  )
}
const components = { Alert: MaterialAlert }
const delay = () => new Promise<void>(resolve => setTimeout(resolve, 800))

export function ProductRefreshAlertTable({
  waitForResponse = delay,
}: {
  waitForResponse?: () => Promise<void>
}) {
  const refuse = useRef(true)
  const request = async () => {
    await waitForResponse()
    if (refuse.current) {
      refuse.current = false
      throw new Error('The dataset service is unavailable.')
    }
    refuse.current = true
  }
  return (
    <ProductRefreshTable components={components} waitForResponse={request} />
  )
}
