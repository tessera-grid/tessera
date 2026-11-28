import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'

import { SegmentedLinks } from '../ui/Segments'
import { UiCanvas } from './__mocks__/UiCanvas'

const meta = {
  title: 'Tessera/UI/Segments',
  component: SegmentedLinks,
} satisfies Meta<typeof SegmentedLinks>

export default meta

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
