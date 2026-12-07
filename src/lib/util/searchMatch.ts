// A table window requests the same pattern for many cells. Keep only the last query.
let lastQuery = ''
let lastMatch: RegExp | null = null

/** Literal, case-insensitive match; the capture preserves the spelling of each occurrence. */
export const createSearchMatch = (query: string) => {
  if (query === lastQuery) return lastMatch
  const needle = query.trim()
  lastQuery = query
  lastMatch = needle
    ? new RegExp(
        '(' + needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')',
        'iu',
      )
    : null
  return lastMatch
}
