import { resolve, dirname } from 'node:path'
import { normalizePath } from 'vite'

// Header and Banner bring these UI-kit styles into the global Starlight shell.
const shellStyle =
  /\/src\/lib\/ui\/(?:theme\/theme\.css|(?:Alert|Bubble|Button|IconButton|ringStates)\/[^/]+\.module\.css)$/

export function ordersAssets() {
  const classes = new Map()
  const prefix = '\0docs-shell-style:'
  return {
    name: 'orders-assets',
    hooks: {
      'astro:build:setup'({ pages, updateConfig }) {
        updateConfig({
          // Reuse the actual class names from the prerender build. The browser
          // still gets the same stylesheet from the shell on every docs route.
          css: {
            modules: {
              getJSON(file, names) {
                const id = normalizePath(file)
                if (shellStyle.test(id)) classes.set(id, names)
              },
            },
          },
          plugins: [
            {
              name: 'orders-lazy-settings-css',
              applyToEnvironment: env => env.name === 'client',
              enforce: 'pre',
              resolveId(source, importer) {
                if (
                  !importer ||
                  !source.startsWith('.') ||
                  !source.endsWith('.css')
                )
                  return
                const id = normalizePath(resolve(dirname(importer), source))
                if (!shellStyle.test(id)) return
                if (classes.has(id) || id.endsWith('/theme/theme.css'))
                  return prefix + id + '.js'
              },
              load(id) {
                if (id.startsWith(prefix))
                  return (
                    'export default ' +
                    JSON.stringify(
                      classes.get(id.slice(prefix.length, -3)) ?? {},
                    )
                  )
              },
              // Astro also collects CSS from dynamic descendants. Keep the panel
              // sheet on Vite's dynamic import, out of the Home HTML.
              writeBundle(_, bundle) {
                const panel = Object.values(bundle).find(
                  chunk =>
                    chunk.type === 'chunk' &&
                    chunk.facadeModuleId?.endsWith('/ViewSettingsPopover.tsx'),
                )
                if (!panel?.isDynamicEntry) return
                const sheets = panel.viteMetadata.importedCss
                for (const page of pages.values()) {
                  if (!['/', '/ru'].includes(page.route.route)) continue
                  page.styles = page.styles.filter(
                    ({ sheet }) =>
                      sheet.type !== 'external' || !sheets.has(sheet.src),
                  )
                }
              },
            },
          ],
        })
      },
    },
  }
}
