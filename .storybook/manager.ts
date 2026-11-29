import { addons } from 'storybook/manager-api'
import { create } from 'storybook/theming/create'

const theme = new URLSearchParams(window.location.search)
  .get('globals')
  ?.split(';')
  .find(value => value === 'theme:dark' || value === 'theme:light')
const dark = theme
  ? theme === 'theme:dark'
  : window.matchMedia('(prefers-color-scheme: dark)').matches

addons.setConfig({
  theme: create({
    base: dark ? 'dark' : 'light',
    brandTitle: 'Tessera',
    brandImage: dark
      ? 'brand/storybook/storybook-brand-dark.svg'
      : 'brand/storybook/storybook-brand-light.svg',
    brandTarget: '_self',
  }),
})
