import { forwardRef } from 'react'
import IconButton from '@mui/material/IconButton'
import CircularProgress from '@mui/material/CircularProgress'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import type { UiRoleProps } from '../../../ui'
export const MaterialActionButton = forwardRef<
  HTMLButtonElement,
  UiRoleProps['IconButton']
>(function MenuButton(
  {
    label,
    tooltip,
    active,
    count,
    draft,
    tone,
    pending,
    failed,
    onCancel,
    children,
    'data-action-running': running,
    ...bindings
  },
  ref,
) {
  return (
    <IconButton
      {...bindings}
      ref={ref}
      size="small"
      sx={{ '& > .MuiSvgIcon-root': { minWidth: 20, minHeight: 20 } }}
      color={failed || tone === 'danger' ? 'error' : 'primary'}
      aria-label={bindings['aria-label'] ?? label}
      title={tooltip ?? label}
      aria-busy={running || pending || undefined}
      data-active={active || undefined}
      data-draft={draft || undefined}
      data-count={count || undefined}
      onClick={pending && onCancel ? onCancel : bindings.onClick}
    >
      {running || pending ? (
        <CircularProgress size={18} color="inherit" aria-hidden />
      ) : (
        children
      )}
    </IconButton>
  )
})
export function MaterialMenuContent({
  icon,
  label,
  hint,
  caption,
  end,
}: UiRoleProps['MenuItemContent']) {
  return (
    <>
      <ListItemIcon
        sx={{
          minWidth: 24,
          alignSelf: 'center',
          justifyContent: 'center',
          color: 'primary.main',
          '& .MuiSvgIcon-root': { minWidth: 22, minHeight: 22 },
        }}
      >
        {icon}
      </ListItemIcon>
      <ListItemText
        sx={{ my: 0, alignSelf: 'center' }}
        data-popup-item-label=""
        slotProps={{
          primary: {
            sx: {
              fontSize: 'var(--tsr-comp-popup-font-size)',
              lineHeight: 1.4,
            },
          },
          secondary: { sx: { fontSize: '0.75rem', lineHeight: 1.35 } },
        }}
        primary={label}
        secondary={caption}
      />
      {hint}
      {end}
    </>
  )
}
