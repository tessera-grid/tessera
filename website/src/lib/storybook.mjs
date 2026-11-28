// Адрес истории в Storybook рядом с сайтом: `<base>storybook/?path=/story/<id>` (ADR 0113, DC11).

export const STORYBOOK_DIR = 'storybook'

export const storybookRoot = (base, devUrl) =>
  devUrl
    ? `${devUrl.protocol}//${devUrl.hostname}:6006/`
    : `${base.replace(/\/?$/, '/')}${STORYBOOK_DIR}/`

export const storyUrl = (base, id, devUrl) =>
  `${storybookRoot(base, devUrl)}?path=/story/${id}`
