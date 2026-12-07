import { fileURLToPath } from 'node:url'

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import {
  configDefaults,
  defineConfig,
  type TestProjectInlineConfiguration,
} from 'vitest/config'

import {
  MOBILE_SUITE,
  TOUCH_BLINK_SETTINGS,
  TOUCH_SUITE,
} from './src/lib/stories/__tests__/engines.ts'
import { EXPOSE_GC } from './.storybook/collectGarbage.ts'
import { testCommands } from './vitest.commands.ts'

// Tests run in a real browser (Playwright/Chromium) because Tessera's
// virtualization and performance behaviour depend on real layout and frame
// timing — neither of which jsdom provides. This config is intentionally
// separate from vite.config.ts (the library build) so the dts/lib-mode plugins
// never run under the test bundler.
export default defineConfig({
  plugins: [react()],
  // Mirror the `@` → src alias from vite.config.ts / tsconfig so story-derived
  // tests can resolve shadcn primitives (which import `@/lib/utils`).
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // Base UI `Menu` тянет `@base-ui/utils` (fastHooks), который иначе не попадает в
  // авто-пребандл vitest browser mode и ломает ESM-interop React (`import * as
  // React` → null). Пребандлим меню — esbuild собирает поддерево с единым React.
  optimizeDeps: {
    // Base UI `Menu` тянет `@base-ui/utils` (fastHooks), а TanStack — свой React
    // через ESM-interop; без пребандла vitest browser mode ломает единый React
    // (`import * as React` → null в useState). Пребандлим, чтобы esbuild собрал их
    // поддеревья с единым React.
    include: [
      '@base-ui/react/menu',
      '@base-ui/react/toolbar',
      '@base-ui/react/popover',
      '@base-ui/react/combobox',
      '@base-ui/react/checkbox',
      '@mui/material/Alert',
      '@mui/material/Badge',
      '@mui/material/Box',
      '@mui/material/Chip',
      '@mui/material/LinearProgress',
      '@mui/material/Skeleton',
      '@mui/material/Tooltip',
      '@mui/material/Select',
      '@mui/material/Popover',
      '@mui/material/MenuItem',
      '@mui/material/Menu',
      '@mui/material/Dialog',
      '@mui/material/DialogActions',
      '@mui/material/DialogContent',
      '@mui/material/DialogTitle',
      '@mui/material/List',
      '@mui/material/ListItem',
      // Кит поповеров и контролов (ADR 0183) рисует элементы примитивов через `useRender`.
      '@base-ui/react/use-render',
      '@tanstack/react-table',
      '@tanstack/react-store',
      // Помощники историй каталога (ADR 0093): без пребандла Vite перестраивает зависимости
      // посреди прогона, и следующий набор не загружается.
      'storybook/internal/core-events',
      'storybook/preview-api',
      'storybook/test',
    ],
  },
  test: {
    // Два проекта одного `npm test`: браузерный (визуальные тесты в Chromium) и
    // модульный `unit` (node, vitest.node.config.ts).
    projects: [
      {
        extends: true,
        test: {
          name: 'browser',
          // A full run also starts the touch and Storybook browsers. Keep layout and
          // keyboard tests out of their startup/compilation work, as in Linux CI.
          sequence: { groupOrder: 2 },
          include: ['src/**/*.{test,spec}.{ts,tsx}'],
          // Исключаем модульные тесты — у них проект `unit` — и перф-тесты: те меряются
          // на PROD-сборке отдельным vitest.perf.config.ts (dev-сборка завышает работу
          // кадра ~2×; бюджеты RAIL сверяются с прод-релизом).
          exclude: [
            ...configDefaults.exclude,
            'src/lib/__tests__/**',
            'src/lib/stories/__tests__/performance/**',
            ...(process.env.TESSERA_SEPARATE_GUIDES === '1'
              ? ['**/contrast-guides.test.tsx', '**/guide-fresh.test.tsx']
              : []),
            // Касания — только в мобильной эмуляции `test:engines` (ADR 0084, CB4).
            MOBILE_SUITE,
            TOUCH_SUITE,
          ],
          setupFiles: ['./vitest.setup.ts'],
          // Файлы гоняются по одному: визуальные тесты сравнивают скриншоты реального
          // layout, а параллельные браузерные вкладки конкурируют за ресурсы и делают
          // рендер/тайминги нестабильными.
          fileParallelism: false,
          browser: {
            enabled: true,
            headless: true,
            // Реальный Chromium headless — визуальные тесты сверяют настоящий рендер.
            provider: playwright({
              launchOptions: {
                channel: 'chromium',
                // Chromium с --hide-scrollbars вычитает gutter из clientWidth,
                // но не учитывает его при ограничении scrollLeft и закреплении.
                ignoreDefaultArgs: ['--hide-scrollbars'],
                args: [EXPOSE_GC],
              },
            }),
            instances: [{ browser: 'chromium' }],
            commands: testCommands,
          },
        },
      },
      {
        extends: true,
        test: {
          // Экран с касаниями в Chromium (ADR 0086): без наведения, грубый указатель.
          name: 'touch',
          sequence: { groupOrder: 1 },
          include: [TOUCH_SUITE],
          setupFiles: ['./vitest.setup.ts'],
          fileParallelism: false,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({
              launchOptions: {
                channel: 'chromium',
                args: [TOUCH_BLINK_SETTINGS, EXPOSE_GC],
              },
              contextOptions: { hasTouch: true },
            }),
            instances: [{ browser: 'chromium' }],
            commands: testCommands,
          },
        },
      },
      // Каталог визуальных состояний (ADR 0093, VR1–VR2): каждая история — тест в
      // Chromium: рендер, `play` и axe; светлая и тёмная тема — по проекту.
      ...(['light', 'dark'] as const).map(
        (theme): TestProjectInlineConfiguration => ({
          extends: true,
          plugins: [
            storybookTest({ initialGlobals: { theme, catalog: true } }),
          ],
          test: {
            name: theme === 'light' ? 'storybook' : 'storybook-dark',
            // Each theme drives a real Chromium instance. Run them in turn so
            // pointer gestures and guide transitions have the browser to themselves.
            sequence: { groupOrder: theme === 'light' ? 3 : 4 },
            setupFiles: ['./.storybook/vitest.setup.ts'],
            fileParallelism: false,
            browser: {
              enabled: true,
              headless: true,
              commands: testCommands,
              provider: playwright({
                launchOptions: {
                  channel: 'chromium',
                  args: [EXPOSE_GC],
                },
                // Холст каталога — с уменьшенным движением, как снимки Chromatic (VR16).
                contextOptions: { reducedMotion: 'reduce' },
              }),
              instances: [{ browser: 'chromium' }],
            },
          },
        }),
      ),
      './vitest.node.config.ts',
    ],
  },
})
