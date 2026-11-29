// Сайт организации: русский в корне, английский в /en/, Storybook в /storybook/.

import starlight from '@astrojs/starlight'
import sitemap from '@astrojs/sitemap'
import { satteri } from '@astrojs/markdown-satteri'
import { defineConfig } from 'astro/config'
import starlightTypeDoc from 'starlight-typedoc'

import { API_LABEL, sidebar } from './sidebar.mjs'
import typedoc from './typedoc.config.mjs'
import { ordersAssets } from './scripts/orders-assets.mjs'
import { localDocsServer } from './scripts/local-docs-server.mjs'
import { relativeApiLinks } from './scripts/relative-api-links.mjs'

export const SITE = 'https://tessera-grid.github.io'
export const BASE = '/'

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  markdown: { processor: satteri({ hastPlugins: [relativeApiLinks] }) },
  vite: {
    server: {
      strictPort: true,
      fs: { allow: ['.', '../brand/lockup', '../src/lib'] },
    },
    preview: { strictPort: true },
  },
  integrations: [
    sitemap({ i18n: { defaultLocale: 'ru', locales: { ru: 'ru', en: 'en' } } }),
    localDocsServer(),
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
      defaultLocale: 'en',
      locales: {
        root: { label: 'Русский', lang: 'ru' },
        en: { label: 'English', lang: 'en' },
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
        MarkdownContent: './src/components/MarkdownContent.astro',
        PageFrame: './src/components/PageFrame.astro',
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
    {
      // Starlight falls back to English content. Astro resolves UI translations by URL.
      name: 'root-language',
      hooks: {
        'astro:config:setup': ({ updateConfig }) =>
          updateConfig({ i18n: { defaultLocale: 'ru' } }),
      },
    },
  ],
})
