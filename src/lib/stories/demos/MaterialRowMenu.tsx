import { useId, useRef } from 'react'
import Button from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import ListItemText from '@mui/material/ListItemText'
import ListItemIcon from '@mui/material/ListItemIcon'
import CircularProgress from '@mui/material/CircularProgress'
import ExpandMore from '@mui/icons-material/ExpandMore'
import type {
  HeaderActionMenuProps,
  RowActionMenuProps,
} from '../../../plugins'

export function MaterialRowMenu(props: RowActionMenuProps) {
  return <MaterialActionMenu {...props} owner={props.rowId} />
}

export function MaterialHeaderMenu(props: HeaderActionMenuProps) {
  return <MaterialActionMenu {...props} owner={props.columnId} />
}

function MaterialActionMenu({
  owner,
  open,
  onOpenChange,
  onIntent,
  onLeave,
  groups,
  label,
  pending,
  failed,
  section,
  panel,
}: Omit<RowActionMenuProps, 'rowId'> & { owner: string }) {
  const anchor = useRef<HTMLButtonElement>(null)
  const id = useId()
  return (
    <>
      <Button
        ref={anchor}
        id={id}
        size="small"
        variant="outlined"
        aria-label={'Actions · ' + label + ' — ' + owner}
        aria-haspopup="menu"
        aria-expanded={open}
        color={failed ? 'error' : 'primary'}
        aria-busy={pending}
        endIcon={<ExpandMore />}
        onFocus={onIntent}
        onBlur={onLeave}
        onPointerEnter={onIntent}
        onPointerLeave={onLeave}
        onClick={() => onOpenChange(true)}
      >
        Actions
      </Button>
      <Menu
        anchorEl={() => anchor.current!}
        open={open}
        onClose={() => onOpenChange(false)}
        slotProps={{ list: { 'aria-labelledby': id } }}
      >
        {section.depth > 0 && (
          <MenuItem onClick={() => section.back()}>Back</MenuItem>
        )}
        {section.status === 'loading' && <MenuItem disabled>Loading…</MenuItem>}
        {section.status === 'failed' && (
          <MenuItem onClick={section.retry}>Retry</MenuItem>
        )}
        {panel ??
          groups.flatMap(group =>
            group.items.map(item => (
              <MenuItem
                key={group.key + '/' + item.key}
                disabled={item.disabled}
                selected={item.active}
                aria-current={item.active || undefined}
                aria-busy={item.pending}
                onFocus={item.preload}
                onPointerEnter={item.preload}
                onClick={event => {
                  item.onClick(event)
                  if (item.closeOnClick) onOpenChange(false)
                }}
              >
                <ListItemIcon>
                  {item.pending ? <CircularProgress size={16} /> : item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  secondary={item.description ?? item.caption}
                />
              </MenuItem>
            )),
          )}
      </Menu>
    </>
  )
}
