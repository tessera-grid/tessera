import { useId, useState } from 'react'
import Button from '@mui/material/Button'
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

const data = [{ name: 'Ada' }, { name: 'Grace' }]
const columns = [{ accessorKey: 'name', header: 'Name' }]
const plugins = [rowSelection(), cellSelection(), columnVisibility()]

export function ProductKeyboardShortcutsTable() {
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
      <DataGrid table={table} height={240} onOpenShortcuts={setRequest} />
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
                >
                  <ListItemText primary={item.label} />
                  <kbd>{item.text}</kbd>
                </ListItem>
              ))}
            </List>
          </DialogContent>
          <DialogActions>
            <Button autoFocus onClick={() => setClosing(true)}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  )
}
