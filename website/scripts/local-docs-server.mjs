import { access } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { preview } from 'vite'

export function localDocsServer(base) {
  let previewing = false
  return {
    name: 'local-docs-server',
    hooks: {
      'astro:server:setup'({ server }) {
        // Astro installs its base-path 404 handler at the front during startup.
        server.httpServer.once('listening', () => {
          server.middlewares.stack.unshift({
            route: '',
            handle(req, res, next) {
              if (req.url !== '/' && !req.url?.startsWith('/?')) return next()
              res.writeHead(302, { Location: base + req.url.slice(1) }).end()
            },
          })
        })
      },
      'astro:config:setup'({ command }) {
        previewing = command === 'preview'
      },
      'astro:config:done'({ setAdapter }) {
        if (previewing)
          setAdapter({
            name: 'local-docs-server',
            entrypointResolution: 'auto',
            previewEntrypoint: fileURLToPath(import.meta.url),
            supportedAstroFeatures: {
              staticOutput: 'stable',
              sharpImageService: 'stable',
            },
            adapterFeatures: { buildOutput: 'static' },
          })
      },
    },
  }
}

// Vite's static preview redirects the origin root to its configured base.
// Astro retains ownership of the preview process and its stop/status commands.
export default async function startPreview({
  root,
  outDir,
  base,
  host,
  port,
  headers,
  allowedHosts,
  open,
}) {
  await access(new URL('index.html', outDir))
  const server = await preview({
    configFile: false,
    root: fileURLToPath(root),
    base,
    appType: 'mpa',
    build: { outDir: fileURLToPath(outDir) },
    preview: { host, port, headers, allowedHosts, open, strictPort: true },
  })
  server.printUrls()
  const closed = new Promise(resolve =>
    server.httpServer.once('close', resolve),
  )
  return {
    host,
    port,
    urls: server.resolvedUrls,
    stop: () => server.close(),
    closed: () => closed,
  }
}
