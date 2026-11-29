import type { Meta, StoryObj } from '@storybook/react'
import { OrdersTable } from '../../../website/src/components/OrdersTable'
import { useStoryLocale } from './__mocks__/storyLocale'
import { defaultControls } from './__mocks__/utils/dataGridControls'
import { RU_LABELS } from './__mocks__/localization.ru'

export default {
  title: 'Tessera/DataGrid/Orders',
  component: OrdersTable,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof OrdersTable>

export const OrdersPlayground: StoryObj<typeof OrdersTable> = {
  name: 'Playground',
  parameters: defaultControls('locale'),
  argTypes: { locale: { control: 'radio', options: ['en', 'ru'] } },
  render: function Render(args) {
    const storyLocale = useStoryLocale()
    const locale = args.locale ?? storyLocale
    return (
      <OrdersTable
        locale={locale}
        localization={locale === 'ru' ? RU_LABELS : undefined}
      />
    )
  },
}
