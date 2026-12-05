import type { Meta, StoryObj } from '@storybook/react-vite'

import type { StoryProps } from './DataGridStory.types'
import { dataGridMeta } from './dataGridMeta'
import Typography from '@mui/material/Typography'
import { EmptyState } from '@heroui/react'
import { AppearanceTheme } from './demos/AppearanceTheme'
import { heroIcons, materialIcons } from './demos/appearanceIcons'
import { StoryComponent } from './DataGridStory'
import { normalizeArgs } from './__mocks__/utils/normalizeArgs'
import { useArgs } from 'storybook/preview-api'

const meta = {
  ...dataGridMeta,
  title: 'Tessera/Common/Design system examples',
  tags: ['!autodocs'],
  parameters: { ...dataGridMeta.parameters },
  globals: { palette: 'tessera' },
  args: {
    ...dataGridMeta.args,
    locale: 'en',
    dataCount: 100,
    dataNesting: 'nested',
    height: '500',
    maxHeight: '500',
    containerHeight: '600',
    enableQuickSearch: true,
    enableDataExport: true,
    enableColumnVisibility: true,
    enableColumnFiltering: true,
    enableColumnSorting: true,
    enableColumnSizing: true,
    enableColumnDragging: true,
    enableColumnPinning: true,
    enableHeaderActionMenu: true,
    enableRowSelection: true,
    enableRowExpanding: true,
    enableRowGrouping: true,
    enableRowDragging: true,
    enableRowActions: true,
    enableRowActionMenu: true,
    enableCellEditing: true,
    enableEditHistory: true,
    enableCellSelection: true,
    enableContextMenu: true,
    enablePagination: true,
  },
} satisfies Meta<StoryProps>

export default meta

export const Tessera: StoryObj<StoryProps> = {}

function brandedStory(system: 'material' | 'hero'): StoryObj<StoryProps> {
  return {
    render: function Render(args, { globals }) {
      const [, updateArgs] = useArgs()
      const dark =
        globals.theme === 'dark' ||
        (globals.theme === 'system' &&
          matchMedia('(prefers-color-scheme: dark)').matches)
      const emptyLabel = { ru: 'Нет данных', en: 'No data' }[
        args.locale === 'ru' ? 'ru' : 'en'
      ]
      return (
        <AppearanceTheme system={system} dark={dark}>
          <StoryComponent
            {...normalizeArgs(args)}
            updateArgs={updateArgs}
            icons={{
              ...(system === 'material' ? materialIcons : heroIcons),
              ...args.icons,
            }}
            stubs={{
              noData:
                system === 'material' ? (
                  <Typography color="text.secondary">{emptyLabel}</Typography>
                ) : (
                  <EmptyState>{emptyLabel}</EmptyState>
                ),
              ...args.stubs,
            }}
          />
        </AppearanceTheme>
      )
    },
  }
}

export const MaterialUI: StoryObj<StoryProps> = {
  ...brandedStory('material'),
  name: 'Material UI',
}
export const HeroUI: StoryObj<StoryProps> = {
  ...brandedStory('hero'),
  name: 'HeroUI',
}
