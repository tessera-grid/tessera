import { Meta, StoryObj } from '@storybook/react'
import { useArgs } from 'storybook/preview-api'

import { useState } from 'react'
import { Segments, SegmentedLinks } from '../ui/Segments'
import { UiCanvas } from './__mocks__/UiCanvas'
import { defaultControls, noControls } from './__mocks__/utils/dataGridControls'

/**
 * Сегменты (ADR 0074): выбор одного из немногих коротких вариантов. Стрелки переводят
 * выбор, недоступный сегмент пропускается; длинная подпись обрезается с многоточием.
 */
const meta = {
  title: 'Tessera/UI/Segments',
  component: Segments,
  args: {
    value: 'csv',
    options: [
      { value: 'csv', label: 'CSV' },
      { value: 'xlsx', label: 'Excel' },
    ],
    disabled: false,
    'aria-label': 'Format',
    onValueChange: () => {},
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs()
    return (
      <UiCanvas>
        <div style={{ width: 240 }}>
          <Segments {...args} onValueChange={value => updateArgs({ value })} />
        </div>
      </UiCanvas>
    )
  },
} satisfies Meta<typeof Segments>

export default meta

type Story = StoryObj<typeof meta>

export const SegmentsPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('options', 'disabled'),
}

export const SegmentsThree: Story = {
  name: 'With disabled option',
  parameters: noControls(),
  args: {
    options: [
      { value: 'csv', label: 'CSV' },
      { value: 'json', label: 'JSON', disabled: true },
      { value: 'xlsx', label: 'Excel' },
    ],
  },
}

export const SegmentsLongLabel: Story = {
  name: 'Long label',
  parameters: noControls(),
  args: {
    options: [
      { value: 'csv', label: 'CSV' },
      { value: 'xlsx', label: 'Excel workbook with typed cells' },
    ],
  },
}

export const SegmentsDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  args: { disabled: true },
}

export const LinkPrototype: StoryObj<typeof SegmentedLinks> = {
  name: 'Segmented links',
  parameters: { controls: { disable: true } },
  render: function Render() {
    const [currentHref, setCurrentHref] = useState('#guides')
    return (
      <UiCanvas>
        <div style={{ width: 'min(100%, 360px)' }}>
          <SegmentedLinks
            aria-label="Documentation sections"
            currentHref={currentHref}
            options={['Home', 'Get started', 'Guides', 'API'].map(label => {
              const href = '#' + label.toLowerCase().replaceAll(' ', '-')
              return {
                href,
                label,
                onClick(event) {
                  event.preventDefault()
                  setCurrentHref(href)
                },
              }
            })}
          />
        </div>
      </UiCanvas>
    )
  },
}
