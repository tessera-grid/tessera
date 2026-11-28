import type { Meta, StoryObj } from '@storybook/react'
import { OrdersTable } from '../../../website/src/components/OrdersTable'
import { useStoryLocale } from './__mocks__/storyLocale'
import { RU_LABELS } from './__mocks__/localization.ru'

export default {
  title: 'Tessera/DataGrid/Orders',
  component: OrdersTable,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof OrdersTable>

export const Orders: StoryObj<typeof OrdersTable> = {
  render: function Render() {
    const locale = useStoryLocale()
    return (
      <OrdersTable
        locale={locale}
        localization={locale === 'ru' ? RU_LABELS : undefined}
      />
    )
  },
}
