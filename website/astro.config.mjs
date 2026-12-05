// Сайт организации: английский в корне, русский в /ru/, Storybook в /storybook/.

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
import { externalLinks } from './scripts/external-links.mjs'

export const SITE = 'https://tessera-grid.github.io'
export const BASE = '/'

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  markdown: {
    processor: satteri({
      hastPlugins: [relativeApiLinks, externalLinks(SITE)],
    }),
  },
  vite: {
    server: {
      strictPort: true,
      fs: { allow: ['.', '../brand/lockup', '../brand/mark', '../src/lib'] },
    },
    preview: { strictPort: true },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', ru: 'ru' } },
      filter: url => !new URL(url).pathname.startsWith('/en/'),
    }),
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
        MarkdownContent: './src/components/MarkdownContent.astro',
        PageFrame: './src/components/PageFrame.astro',
        Head: './src/components/Head.astro',
        Header: './src/components/Header.astro',
        SocialIcons: './src/components/SocialIcons.astro',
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
