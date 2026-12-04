import { useLayoutEffect, type PropsWithChildren } from 'react'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import GlobalStyles from '@mui/material/GlobalStyles'
import { amber, teal } from '@mui/material/colors'
import heroStyles from '@heroui/styles/css?inline'

const materialThemes = {
  light: createTheme({
    palette: {
      mode: 'light',
      primary: { main: teal[800] },
      secondary: { main: amber[900] },
    },
  }),
  dark: createTheme({
    palette: {
      mode: 'dark',
      primary: { main: teal[200] },
      secondary: { main: amber[300] },
      background: { default: '#0d191a', paper: '#142324' },
    },
  }),
}

// The canvas owns this stylesheet while this story is mounted. The public theme
// class includes Tessera popovers rendered in portals outside the grid.
export function AppearanceTheme({
  system,
  dark,
  children,
}: PropsWithChildren<{
  system: 'material' | 'hero'
  dark: boolean
}>) {
  // The Storybook canvas is an isolated document. HeroUI uses data-theme on the
  // application root so controls portaled to body resolve the same palette.
  useLayoutEffect(() => {
    if (system !== 'hero') return
    const body = document.body
    const previous = body.getAttribute('data-theme')
    body.dataset.theme = dark ? 'dark' : 'light'
    return () => {
      if (previous === null) body.removeAttribute('data-theme')
      else body.setAttribute('data-theme', previous)
    }
  }, [dark, system])
  if (system === 'hero') {
    return (
      <div data-theme={dark ? 'dark' : 'light'}>
        <style>{heroStyles}</style>
        <style>{`
        /* The preview's shadcn stylesheet defines these names outside CSS layers.
           Use HeroUI's theme layer in this canvas, including its portaled controls. */
        :root, .dark {
          --accent: revert-layer;
          --accent-foreground: revert-layer;
          --radius: revert-layer;
          --background: revert-layer;
          --foreground: revert-layer;
          --muted: revert-layer;
          --success: revert-layer;
          --warning: revert-layer;
        }
        [data-theme="light"] {
          --accent: #7138b5;
          --accent-foreground: white;
        }
        [data-theme="dark"] {
          --accent: #d4abff;
          --accent-foreground: #251133;
        }
        .data-grid-theme {
          --tsr-sys-bg: var(--background);
          --tsr-sys-surface: color-mix(in srgb, var(--accent) 3%, var(--surface));
          --tsr-sys-elevated: color-mix(in srgb, var(--accent) 16%, var(--surface));
          --tsr-sys-fg: var(--foreground);
          --tsr-sys-muted: color-mix(in srgb, var(--accent) 18%, var(--surface));
          --tsr-sys-stripe: color-mix(in srgb, var(--accent) 7%, var(--surface));
          --tsr-sys-border: color-mix(in srgb, var(--accent) 25%, var(--separator));
          --tsr-comp-toolbar-bg: color-mix(in srgb, var(--accent) 12%, var(--surface));
          --tsr-comp-status-bar-bg: var(--tsr-sys-stripe);
          --tsr-comp-button-color: var(--accent);
          --tsr-sys-accent: var(--accent);
          --tsr-sys-accent-fg: var(--accent-foreground);
          --tsr-sys-ring: var(--accent);
          --tsr-sys-radius: var(--field-radius);
          --tsr-sys-radius-inner: var(--field-radius);
          --tsr-sys-radius-outer: var(--radius-xl);
          --tsr-sys-font-family: var(--font-sans, system-ui, sans-serif);
          --tsr-sys-danger: var(--danger);
          --tsr-sys-info: var(--accent);
          --tsr-sys-success: var(--success);
          --tsr-sys-success-strong: var(--success);
          --tsr-sys-warning: var(--warning);
          --tsr-sys-unsaved: var(--warning);
          --tsr-sys-changed: var(--accent);
          --tsr-comp-checkbox-radius: var(--radius-md);
          --tsr-comp-skeleton-radius: var(--radius-sm);
        }
      `}</style>
        {children}
      </div>
    )
  }
  const theme = materialThemes[dark ? 'dark' : 'light']
  const { palette } = theme
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles
        styles={{
          '.data-grid-theme': {
            '--tsr-sys-bg': palette.background.default,
            '--tsr-sys-fg': palette.text.primary,
            '--tsr-sys-surface': palette.background.paper,
            '--tsr-sys-elevated':
              'color-mix(in srgb, var(--tsr-sys-accent) 15%, var(--tsr-sys-surface))',
            '--tsr-sys-muted': dark ? teal[900] : teal[100],
            '--tsr-sys-stripe': dark ? '#192c2c' : '#f5faf9',
            '--tsr-comp-toolbar-bg': dark ? '#193736' : teal[50],
            '--tsr-comp-toolbar-divider-color': palette.primary.main,
            '--tsr-comp-status-bar-divider-color': palette.primary.main,
            '--tsr-comp-button-color': palette.primary.main,
            '--tsr-sys-border': palette.divider,
            '--tsr-sys-accent': palette.primary.main,
            '--tsr-sys-accent-fg': palette.primary.contrastText,
            '--tsr-sys-ring': palette.primary.main,
            '--tsr-sys-radius': `${theme.shape.borderRadius}px`,
            '--tsr-sys-font-family': theme.typography.fontFamily,
            '--tsr-sys-radius-inner': 'var(--tsr-sys-radius)',
            '--tsr-sys-radius-outer': 'var(--tsr-sys-radius)',
            '--tsr-comp-checkbox-radius': 'var(--tsr-sys-radius)',
            '--tsr-comp-skeleton-radius': 'var(--tsr-sys-radius)',
            '--tsr-sys-danger': palette.error.main,
            '--tsr-sys-info': palette.info.main,
            '--tsr-sys-warning': palette.warning.main,
            '--tsr-sys-success': palette.success.main,
            '--tsr-sys-success-strong': dark
              ? palette.success.light
              : palette.success.dark,
            '--tsr-sys-unsaved': dark
              ? palette.warning.light
              : palette.warning.dark,
            '--tsr-sys-changed': palette.secondary.main,
          },
        }}
      />
      {children}
    </ThemeProvider>
  )
}
