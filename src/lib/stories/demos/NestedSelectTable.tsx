import { createContext, useContext, useState } from 'react'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import { DataGrid, definePlugin, useCreateTable } from '../../../index'
import { useNestedPopupRef } from '../../../ui'

const Density = createContext<{
  height: number
  change: (height: number) => void
} | null>(null)

function RowHeightSelect() {
  const density = useContext(Density)!
  const ref = useNestedPopupRef()
  return (
    <Select<number>
      autoFocus
      fullWidth
      size="small"
      value={density.height}
      inputProps={{ 'aria-label': 'Row height' }}
      MenuProps={{ slotProps: { paper: { ref } } }}
      onChange={event => density.change(Number(event.target.value))}
    >
      <MenuItem value={48}>Comfortable</MenuItem>
      <MenuItem value={40}>Compact</MenuItem>
    </Select>
  )
}

const ready = () => Promise.resolve()
const densitySettings = definePlugin()({
  id: 'productDensity',
  viewSettingsSections: [
    {
      id: 'density',
      plugin: 'productDensity',
      label: () => 'Row density',
      value: () => '',
      icon: 'viewSettings',
      active: () => false,
      slices: [],
      panel: {
        Component: RowHeightSelect,
        load: ready,
        reload: ready,
        isLoaded: () => true,
      },
    },
  ],
})
const columns = [{ accessorKey: 'name', header: 'Name' }]
const people = ['Ada Lovelace', 'Annie Easley', 'Grace Hopper'].map(name => ({
  id: name,
  name,
}))
const plugins = [densitySettings()]

export function NestedSelectTable({
  onChange,
}: {
  onChange?: (height: number) => void
}) {
  const [height, setHeight] = useState(48)
  const table = useCreateTable({
    columns,
    data: people,
    rowHeight: height,
    enableToolbar: true,
    plugins,
  })
  return (
    <Density.Provider
      value={{
        height,
        change: value => {
          setHeight(value)
          onChange?.(value)
        },
      }}
    >
      <DataGrid table={table} height={260} />
    </Density.Provider>
  )
}
