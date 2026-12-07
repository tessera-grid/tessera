import type { Meta, StoryObj } from '@storybook/react'
import { expect, userEvent, within, waitFor } from 'storybook/test'
import { StatusSummaryTable } from './demos/StatusSummaryTable'
import { defaultSummaryOrder } from '../plugins/statusSummary/preview'
import { vrStates } from './__mocks__/catalog'

type SummaryArgs = Parameters<typeof StatusSummaryTable>[0]

const meta = {
  title: 'Tessera/DataGrid/Panels/Status bar',
  parameters: { layout: 'fullscreen' },
} satisfies Meta<SummaryArgs>
export default meta

export const StatusBarPlayground: StoryObj<SummaryArgs> = {
  name: 'Playground',
  args: {
    mode: 'client',
    order: [...defaultSummaryOrder],
    preview: undefined,
    maxPreview: 2,
  },
  argTypes: {
    mode: { control: 'radio', options: ['client', 'pagination', 'infinite'] },
    order: {
      control: 'object',
      description: 'Show these active indicators first in the summary',
    },
    preview: {
      control: 'object',
      description: 'Ordered indicator IDs in the preview',
    },
    maxPreview: {
      control: {
        type: 'range',
        min: 0,
        max: defaultSummaryOrder.length,
        step: 1,
      },
    },
  },
  parameters: {
    ...vrStates('panel.statusBar'),
    scenario: '0215/S6',
    requirements: ['VW20', 'VW22', 'VW26'],
    controls: { include: ['mode', 'order', 'preview', 'maxPreview'] },
  },
  render: args => (
    <div style={{ padding: 16, maxWidth: 1920, marginInline: 'auto' }}>
      <StatusSummaryTable {...args} />
    </div>
  ),
  play: async ({ canvasElement, globals, args }) => {
    if (!globals.catalog) return
    const canvas = within(canvasElement)
    const page = within(canvasElement.ownerDocument.body)
    const bar = within(await canvas.findByTestId('data-grid-status-bar'))
    const scroller = canvasElement.querySelector<HTMLElement>(
      '.data-grid__container',
    )!
    await waitFor(() =>
      expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth),
    )
    scroller.scrollLeft = 100
    await expect(scroller.scrollLeft).toBeGreaterThan(0)
    scroller.scrollLeft = 0
    const trigger = bar.getByRole('button', {
      name: /Table status|Состояние таблицы/,
    })
    await expect(trigger).toHaveTextContent(/2/)
    if (args.mode === 'pagination' || args.mode === 'infinite') {
      const pageMode = args.mode === 'pagination'
      const ru = globals.locale === 'ru'
      const metric = pageMode
        ? ru
          ? 'Записей на странице'
          : 'Records on page'
        : ru
          ? 'Загружено записей'
          : 'Loaded records'
      await expect(trigger).toHaveTextContent(metric)
      await userEvent.click(trigger)
      const panel = within(await page.findByRole('dialog'))
      await expect(panel.getByText(metric, { exact: true })).toBeVisible()
      await userEvent.keyboard('{Escape}')
      return
    }
    await userEvent.click(trigger)
    const dialog = await page.findByRole('dialog')
    const panel = within(dialog)
    const entries = [
      ...dialog.querySelectorAll(
        '[data-popup-scroller] [data-popup-item-label]',
      ),
    ].map(el => el.firstChild!.textContent!)
    await expect(canvas.getByRole('searchbox')).toHaveValue('a')
    await expect(entries).not.toContain(canvas.getByRole('searchbox').ariaLabel)
    const ru = globals.locale === 'ru'
    await expect(entries).toContain(
      ru ? 'Записей в таблице' : 'Records in table',
    )
    await expect(
      panel.getAllByText(ru ? 'Есть скрытые' : 'Some are hidden'),
    ).toHaveLength(2)
    await expect(
      panel.getByText(
        ru ? 'Сверху: 1. Есть скрытые' : 'Top: 1. Some are hidden',
      ),
    ).toBeVisible()
    await userEvent.keyboard('{Escape}')
    const search = canvas.getByRole('searchbox')
    await userEvent.clear(search)
    await userEvent.click(trigger)
    const filtered = within(await page.findByRole('dialog'))
    await userEvent.click(
      await filtered.findByRole('button', {
        name: /Records in table|Записей в таблице/,
      }),
    )
    const settings = await page.findByTestId('view-settings-popover')
    await waitFor(() =>
      expect(
        settings.querySelector(
          '[data-view-settings-level="code"] [data-testid="view-settings-hidden"]',
        ),
      ).toHaveAccessibleName(ru ? 'Колонка скрыта' : 'Column hidden'),
    )
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
    await userEvent.click(trigger)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
    await userEvent.type(search, 'a')
    const row = canvasElement.querySelector<HTMLElement>(
      '[data-row-id="AU"] [role="checkbox"]',
    )!
    await userEvent.click(row)
    await waitFor(() => expect(trigger).toHaveTextContent(/3/))
  },
}
