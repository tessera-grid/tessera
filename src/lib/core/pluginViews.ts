import { createAtom, useSelector } from '@tanstack/react-store'
import type { TesseraFeatureEntry } from './features'
import { shallowEqual } from './reactivity'

type Views = Readonly<Record<string, unknown>>
function collect(entries: readonly TesseraFeatureEntry[]): Views {
  const next: Record<string, unknown> = {}
  for (const entry of entries) {
    if (!entry.views || entry.enabled === false) continue
    for (const [role, view] of Object.entries(entry.views)) {
      if (view !== undefined) next[entry.id + '/' + role] = view
    }
  }
  return next
}
export const createPluginViews = (entries: readonly TesseraFeatureEntry[]) =>
  createAtom(collect(entries))
export type PluginViews = ReturnType<typeof createPluginViews>
const empty = createPluginViews([])
export function updatePluginViews(
  store: PluginViews,
  entries: readonly TesseraFeatureEntry[],
) {
  if (!entries.some(entry => entry.views) && !Object.keys(store.get()).length)
    return
  const next = collect(entries)
  if (!shallowEqual(store.get(), next)) store.set(next)
}
export function usePluginView<T>(
  source: PluginViews | undefined,
  key: string,
): T | undefined {
  return useSelector(source ?? empty, views => views[key] as T | undefined)
}
