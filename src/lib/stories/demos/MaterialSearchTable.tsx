import { componentTableHeight, directory } from './componentDirectory'
import TextField from '@mui/material/TextField'
import { Toolbar } from '@base-ui/react/toolbar'
import {
  DataGrid,
  definePlugin,
  useCreateTable,
  type ToolbarComponentProps,
} from '../../../index'
import { quickSearchModel, useQuickSearchController } from '../../../plugins'

function MaterialSearchField({ table }: ToolbarComponentProps) {
  const { state, availability, commands } = useQuickSearchController(table)
  return (
    <TextField
      size="small"
      type="search"
      placeholder="Search people"
      value={state.draft}
      disabled={!availability.input}
      onChange={event => commands.input(event.target.value)}
      slotProps={{
        input: { inputComponent: Toolbar.Input },
        htmlInput: { 'aria-label': 'Search people' },
      }}
    />
  )
}
const searchField = definePlugin()({
  id: 'materialSearchField',
  slots: [
    {
      id: 'peopleSearch',
      slot: 'toolbarSlot',
      align: 'start',
      group: 'search',
      component: MaterialSearchField,
    },
  ],
})
const columns = [{ accessorKey: 'name', header: 'Name' }]

export function MaterialSearchTable() {
  const table = useCreateTable({
    columns,
    data: directory,
    getRowId: row => row.name,
    plugins: [quickSearchModel(), searchField()],
  })
  return <DataGrid table={table} height={componentTableHeight} />
}
