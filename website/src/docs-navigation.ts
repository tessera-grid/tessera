import { defineRouteMiddleware } from '@astrojs/starlight/route-data'
import type { StarlightRouteData } from '@astrojs/starlight/route-data'
import { sectionOf } from './lib/sections'

type Entry = StarlightRouteData['sidebar'][number]

function firstHref(entry: Entry): string {
  if (entry.type === 'link') return entry.href
  return entry.entries.length ? firstHref(entry.entries[0]!) : ''
}

export const onRequest = defineRouteMiddleware(({ locals, url }) => {
  const route = locals.starlightRoute
  if (!route.hasSidebar) return
  const root = route.siteTitleHref.replace(/\/?$/, '/')
  const section = sectionOf(url.pathname.slice(root.length))
  route.sidebar =
    section === 'Home'
      ? []
      : route.sidebar.filter(
          entry => sectionOf(firstHref(entry).slice(root.length)) === section,
        )
  const headings = route.headings.filter(
    ({ depth }) => depth === 2 || depth === 3,
  )
  if (headings.length) {
    route.sidebar = [
      {
        type: 'group',
        label: locals.t('tableOfContents.onThisPage'),
        collapsed: false,
        badge: undefined,
        entries: headings.map(({ text, slug, depth }, index) => ({
          type: 'link',
          label: text,
          href: '#' + slug,
          isCurrent: index === 0,
          badge: undefined,
          attrs: { class: depth === 3 ? 'subheading-link' : '' },
        })),
      },
      ...route.sidebar,
    ]
  }
  route.toc = undefined
})
