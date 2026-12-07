import { expect, it } from 'vitest'
import { definePlugin } from '../core/definePlugin'
import { foldEntries } from '../core/features'
import {
  orderedSummary,
  summaryPreview,
} from '../plugins/statusSummary/preview'
import type { StatusIndicator } from '../core/statusIndicators'

it('VW21: a product plugin contributes a localized indicator with its own optional source', () => {
  const indicator: StatusIndicator = {
    id: 'review',
    slices: ['review'],
    read: (_table, labels) => ({ label: labels.statusSummary, value: 1 }),
  }
  const entry = definePlugin()({
    id: 'productReview',
    statusIndicators: [indicator],
  })()
  expect(foldEntries([entry]).statusIndicators).toEqual([indicator])
  expect(foldEntries([{ ...entry, enabled: false }]).statusIndicators).toEqual(
    [],
  )
})

it('active preview IDs are deduplicated and ordered before the limit is applied', () => {
  const values = new Map([
    ['sorting', { label: 'Sorted', value: 2 }],
    ['selection', { label: 'Selected', value: 2 }],
    ['review', { label: 'Needs review', value: 2 }],
  ])
  expect(
    summaryPreview(
      values,
      ['inactive', 'selection', 'selection', 'review', 'sorting'],
      2,
    ),
  ).toEqual(['Selected: 2', 'Needs review: 2'])
  expect(summaryPreview(values, undefined, 1)).toEqual(['Sorted: 2'])
  expect(summaryPreview(values, [], 2)).toEqual([])
  expect(summaryPreview(values, undefined, 0)).toEqual([])
  expect([...orderedSummary(values).keys()]).toEqual([
    'selection',
    'sorting',
    'review',
  ])
  const ordered = orderedSummary(values, ['missing', 'review', 'review'])
  expect([...ordered.keys()]).toEqual(['review', 'selection', 'sorting'])
  expect(summaryPreview(ordered, undefined, 2)).toEqual([
    'Needs review: 2',
    'Selected: 2',
  ])
  expect(summaryPreview(ordered, ['sorting'], 2)).toEqual(['Sorted: 2'])
  expect(values.size).toBe(3)
})
