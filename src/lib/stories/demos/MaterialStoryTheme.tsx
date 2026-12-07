import type { CSSProperties, PropsWithChildren } from 'react'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import GlobalStyles from '@mui/material/GlobalStyles'
import useMediaQuery from '@mui/material/useMediaQuery'

function materialTheme(mode: 'light' | 'dark') {
  const theme = createTheme({
    palette: { mode },
    components: {
      MuiInputBase: {
        styleOverrides: {
          root: {
            variants: [
              {
                props: { size: 'small' },
                style: ({ theme }) => ({
                  fontSize: theme.typography.body2.fontSize,
                }),
              },
            ],
          },
        },
      },
    },
  })
  const { palette } = theme
  const grid: CSSProperties & Partial<Record<`--tsr-${string}`, string>> = {
    '--tsr-sys-bg': palette.background.default,
    '--tsr-sys-surface': palette.background.paper,
    '--tsr-sys-elevated': palette.background.paper,
    '--tsr-sys-stripe': palette.background.paper,
    '--tsr-sys-muted':
      'color-mix(in srgb, var(--tsr-sys-fg) ' +
      palette.action.hoverOpacity * 100 +
      '%, var(--tsr-sys-surface))',
    '--tsr-sys-fg': palette.text.primary,
    '--tsr-sys-border': palette.divider,
    '--tsr-sys-accent': palette.primary.main,
    '--tsr-sys-accent-fg': palette.primary.contrastText,
    '--tsr-sys-ring': palette.primary.main,
    '--tsr-comp-cell-divider-color': palette.divider,
    '--tsr-comp-popup-title-font-size': '0.875rem',
    '--tsr-sys-font-family': theme.typography.fontFamily,
  }
  return { theme, grid }
}
const themes = { light: materialTheme('light'), dark: materialTheme('dark') }
export function MaterialStoryTheme({
  mode = 'system',
  applyPalette = true,
  children,
}: PropsWithChildren<{
  mode?: 'light' | 'dark' | 'system'
  applyPalette?: boolean
}>) {
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')
  const { theme, grid } =
    themes[
      (mode === 'system' ? systemDark : mode === 'dark') ? 'dark' : 'light'
    ]
  return (
    <ThemeProvider theme={theme}>
      {applyPalette && (
        <GlobalStyles
          styles={{
            '.data-grid-theme:is([data-tsr-grid],[role="dialog"],[role="menu"],[role="tooltip"])':
              grid,
          }}
        />
      )}
      {children}
    </ThemeProvider>
  )
}
