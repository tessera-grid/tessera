import { posix } from 'node:path'

// TypeDoc emits /api/ links. Relative links keep the reader in the current language.
export function relativeApiLinks({ fileURL }) {
  const source = fileURL?.pathname.split('/content/docs/api/')[1]
  if (!source) return
  const page =
    '/api/' +
    source
      .toLowerCase()
      .replace(/\.md$/, '')
      .replace(/\/index$/, '')
  return {
    name: 'relative-api-links',
    element: {
      filter: ['a'],
      visit(node, ctx) {
        const href = node.properties?.href
        if (typeof href !== 'string' || !href.startsWith('/api/')) return
        const { pathname, search, hash } = new URL(
          href,
          'https://tessera-grid.github.io',
        )
        ctx.setProperty(
          node,
          'href',
          (posix.relative(page, pathname) || '.') + '/' + search + hash,
        )
      },
    },
  }
}
