import { useId, useState } from 'react'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import {
  DataGrid,
  useCreateTable,
  type KeyboardShortcutsRequest,
} from '../../../index'
import { cellSelection, columnVisibility, rowSelection } from '../../../plugins'
import { useStoryLocale } from '../__mocks__/storyLocale'
import { RU_LABELS } from '../__mocks__/localization.ru'

const data = [{ name: 'Ada' }, { name: 'Grace' }]
const columns = [{ accessorKey: 'name', header: 'Name' }]
const plugins = [rowSelection(), cellSelection(), columnVisibility()]

function BindingKeys({
  bindings,
  or,
  moreBindings,
}: {
  bindings: readonly string[]
  or: string
  moreBindings: KeyboardShortcutsRequest['moreBindings']
}) {
  const [first, second, ...more] = bindings
  const keys = (
    <Box
      component="span"
      tabIndex={more.length ? 0 : undefined}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        flex: 'none',
        gap: 0.5,
        ml: 'auto',
        typography: 'caption',
        px: 1,
        py: '3px',
        border: 1,
        borderColor: 'divider',
        bgcolor: theme =>
          `color-mix(in srgb, ${theme.palette.grey[500]} 8%, ${theme.palette.background.paper})`,
        borderRadius: 1,
        color: 'text.secondary',
        fontSize: '0.6875rem',
        whiteSpace: 'nowrap',
        '& kbd': { font: 'inherit' },
      }}
    >
      <kbd>{first}</kbd>
      {second && (
        <>
          <span>{or}</span>
          <kbd>{second}</kbd>
        </>
      )}
      {more.length > 0 && <span>{moreBindings(more.length)}</span>}
    </Box>
  )
  return more.length ? (
    <Tooltip
      describeChild
      title={
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
          {more.map(key => (
            <li key={key}>{key}</li>
          ))}
        </Box>
      }
    >
      {keys}
    </Tooltip>
  ) : (
    keys
  )
}

export function ProductKeyboardShortcutsTable() {
  const locale = useStoryLocale()
  const russian = locale === 'ru'
  const titleId = useId()
  const [request, setRequest] = useState<KeyboardShortcutsRequest>()
  const [closing, setClosing] = useState(false)
  const table = useCreateTable({
    data,
    getRowId: row => row.name,
    columns,
    plugins,
    enableToolbar: true,
    enableKeyboardNavigation: true,
  })
  return (
    <>
      <DataGrid
        table={table}
        height={240}
        localization={russian ? RU_LABELS : undefined}
        onOpenShortcuts={setRequest}
      />
      {request && (
        <Dialog
          open={!closing}
          onClose={() => setClosing(true)}
          disableRestoreFocus
          aria-labelledby={titleId}
          fullWidth
          maxWidth="xs"
          slotProps={{
            transition: {
              onExited: () => {
                request.returnFocusTo.focus()
                setRequest(undefined)
                setClosing(false)
              },
            },
          }}
        >
          <DialogTitle id={titleId}>{request.title}</DialogTitle>
          <DialogContent dividers>
            <List dense disablePadding>
              {request.shortcuts.map(item => (
                <ListItem
                  key={item.section + ':' + item.aria + ':' + item.label}
                  aria-keyshortcuts={item.aria}
                  sx={{ gap: 1 }}
                >
                  <ListItemText
                    primary={item.label}
                    sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                  />
                  <BindingKeys
                    bindings={item.bindings}
                    or={request.or}
                    moreBindings={request.moreBindings}
                  />
                </ListItem>
              ))}
            </List>
          </DialogContent>
          <DialogActions>
            <Button autoFocus onClick={() => setClosing(true)}>
              {{ ru: 'Закрыть', en: 'Close' }[locale]}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  )
}
