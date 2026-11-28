// Сайт документации (ADR 0113): Starlight, английский в корне, русский в /ru/,
// тематические Guides в sidebar.mjs, справочник API из деклараций, Storybook в /tessera/storybook/.

import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'
import starlightTypeDoc from 'starlight-typedoc'

import { API_LABEL, sidebar } from './sidebar.mjs'
import typedoc from './typedoc.config.mjs'
import { ordersAssets } from './scripts/orders-assets.mjs'
import { localDocsServer } from './scripts/local-docs-server.mjs'

export const SITE = 'https://tessera-grid.github.io'
export const BASE = '/tessera/'

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  vite: {
    server: {
      strictPort: true,
      fs: { allow: ['.', '../brand/lockup', '../src/lib'] },
    },
    preview: { strictPort: true },
  },
  integrations: [
    localDocsServer(BASE),
    ordersAssets(),
    starlight({
      title: 'Tessera',
      description: 'A headless, plugin-driven data grid for React.',
      logo: {
        light: '../brand/lockup/lockup-color-light-bg.svg',
        dark: '../brand/lockup/lockup-color-dark-bg.svg',
        replacesTitle: true,
      },
      favicon: '/favicon.svg',
      defaultLocale: 'root',
      locales: {
        root: { label: 'English', lang: 'en' },
        ru: { label: 'Русский', lang: 'ru' },
      },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/tessera-grid/tessera',
        },
      ],
      customCss: ['./src/styles/custom.css'],
      routeMiddleware: './src/docs-navigation.ts',
      components: {
        Head: './src/components/Head.astro',
        Header: './src/components/Header.astro',
        Sidebar: './src/components/Sidebar.astro',
        SiteTitle: './src/components/SiteTitle.astro',
        Banner: './src/components/Banner.astro',
      },
      plugins: [
        starlightTypeDoc({
          entryPoints: typedoc.entryPoints,
          tsconfig: typedoc.tsconfig,
          output: 'api',
          sidebar: { label: API_LABEL, collapsed: true },
          typeDoc: typedoc,
        }),
      ],
      sidebar,
    }),
  ],
})
