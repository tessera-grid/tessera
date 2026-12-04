export const sections = [
  { label: 'Home', ru: 'Обзор', path: '' },
  { label: 'Get started', ru: 'Старт', path: 'getting-started/introduction/' },
  { label: 'Guides', ru: 'Гайды', path: 'guides/' },
  { label: 'API', ru: 'API', path: 'reference/' },
] as const

export function sectionOf(path: string) {
  const [first] = path.replace(/^\/+|\/+$/g, '').split('/')
  if (!first) return 'Home'
  if (first === 'getting-started') return 'Get started'
  if (first === 'api' || first === 'reference') return 'API'
  return 'Guides'
}
