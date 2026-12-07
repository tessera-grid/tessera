// Демо-контент нижней панели для историй и тестов (ADR 0038): по слоту на каждой
// стороне и два слота справа — видны стороны и порядок.
import type { TesseraFeatureEntry } from '../../lib/core/features'

import { useStoryText } from './__mocks__/storyLocale'
import type { StoryText } from './__mocks__/storyText'

function SlotLabel({ id, label }: { id: string; label: StoryText }) {
  const text = useStoryText()
  return <span data-testid={id}>{text(label)}</span>
}

export const statusBarDemoPlugins: TesseraFeatureEntry[] = [
  {
    id: 'statusBarDemoInfo',
    slots: [
      {
        id: 'statusBarDemoRows',
        slot: 'statusBarSlot',
        component: () => (
          <SlotLabel
            id="status-bar-demo-rows"
            label={{ ru: 'Слева', en: 'Start' }}
          />
        ),
      },
    ],
  },
  {
    id: 'statusBarDemoPosition',
    slots: [
      {
        id: 'statusBarDemoLast',
        slot: 'statusBarSlot',
        align: 'end',
        order: 10,
        component: () => (
          <SlotLabel
            id="status-bar-demo-last"
            label={{ ru: 'Второй справа', en: 'End · second' }}
          />
        ),
      },
      {
        id: 'statusBarDemoFirst',
        slot: 'statusBarSlot',
        align: 'end',
        order: 0,
        component: () => (
          <SlotLabel
            id="status-bar-demo-first"
            label={{ ru: 'Первый справа', en: 'End · first' }}
          />
        ),
      },
    ],
  },
]
