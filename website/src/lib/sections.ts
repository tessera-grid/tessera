export const sections = [
  { label: 'Home', path: '' },
  { label: 'Get started', path: 'getting-started/introduction/' },
  { label: 'Guides', path: 'guides/' },
  { label: 'API', path: 'reference/' },
] as const

export function sectionOf(path: string) {
  const [first] = path.replace(/^\/+|\/+$/g, '').split('/')
  if (!first) return 'Home'
  if (first === 'getting-started') return 'Get started'
  if (first === 'api' || first === 'reference') return 'API'
  return 'Guides'
}
