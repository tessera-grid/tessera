export const externalLinks = site => () => ({
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(node, ctx) {
      const href = node.properties?.href
      if (typeof href !== 'string' || !/^(?:https?:)?\/\//i.test(href)) return
      if (new URL(href, site).origin === site) return
      ctx.setProperty(node, 'target', '_blank')
      const rel = new Set(
        String(node.properties.rel ?? '')
          .split(/[\s,]+/)
          .filter(Boolean),
      )
      rel.add('noopener')
      ctx.setProperty(node, 'rel', [...rel].join(' '))
    },
  },
})
