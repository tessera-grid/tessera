import type { EdgeRows } from '../../core/bodyEdges'
import type { RowSource } from '../../core/rowSource'

const visibleLists = new WeakMap<
  object,
  { edges: EdgeRows<unknown>; rows: readonly unknown[] }
>()

export const edgeNavigationRows = <T extends { id: string }>(
  source: RowSource<T>,
  edges: EdgeRows<T>,
) => {
  if (!edges.top.length && !edges.bottom.length) return source
  const start = edges.top.length
  const end = start + source.count()
  return {
    ...source,
    rows:
      source.rows &&
      (() => {
        const center = source.rows!()
        const cached = visibleLists.get(center)
        if (cached?.edges === edges) return cached.rows as readonly T[]
        const rows = [...edges.top, ...center, ...edges.bottom]
        visibleLists.set(center, { edges, rows })
        return rows
      }),
    count: () => end + edges.bottom.length,
    at: (index: number) =>
      index < start
        ? edges.top[index]
        : index < end
          ? source.at(index - start)
          : edges.bottom[index - end],
    indexOf: (id: string) => {
      const top = edges.top.findIndex(row => row.id === id)
      if (top >= 0) return top
      const bottom = edges.bottom.findIndex(row => row.id === id)
      if (bottom >= 0) return end + bottom
      const center = source.indexOf(id)
      return center < 0 ? -1 : center + start
    },
  }
}
