import type { RowSource } from './rowSource'

export interface EdgeRows<T> {
  order?: object
  top: readonly T[]
  bottom: readonly T[]
}

export const bodyEdgesOf = <T>(table: unknown) =>
  (table as { getBodyEdges?: () => EdgeRows<T> }).getBodyEdges?.()

export const bodyEdgeCount = (table: unknown) => {
  const edges = bodyEdgesOf(table)
  return edges ? edges.top.length + edges.bottom.length : 0
}

export const navigationRowsOf = <T>(table: {
  getRowSource: () => RowSource<T>
}) => {
  const source = table.getRowSource()
  return (
    (
      table as {
        projectNavigationRows?: (source: RowSource<T>) => RowSource<T>
      }
    ).projectNavigationRows?.(source) ?? source
  )
}
