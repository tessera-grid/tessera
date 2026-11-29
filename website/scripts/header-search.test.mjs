/* global document, getComputedStyle */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { preview } from 'vite'

test('DC16: Pagefind opens once, follows a result and accepts another search after navigation', async t => {
  const server = await preview({
    root: fileURLToPath(new URL('../', import.meta.url)),
    base: '/',
    configFile: false,
    preview: { host: '127.0.0.1', port: 0, open: false },
  })
  t.after(() => server.close())
  const browser = await chromium.launch({
    channel: 'chromium',
    ignoreDefaultArgs: ['--hide-scrollbars'],
    args: ['--disable-features=OverlayScrollbar,FluentOverlayScrollbar'],
  })
  t.after(() => browser.close())
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'userAgentData', {
      value: { platform: 'Windows' },
    }),
  )
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto(new URL('ru/', server.resolvedUrls.local[0]).href)
  const storyGlobals = () =>
    page
      .locator('.storybook-link a')
      .evaluate(link => new URL(link.href).searchParams.get('globals'))
  assert.equal(await storyGlobals(), 'theme:dark;locale:ru')
  const sectionLinks = page.locator('.docs-header .sections a')
  assert.deepEqual(await sectionLinks.allTextContents(), [
    'Домой',
    'Старт',
    'Гайды',
    'API',
  ])
  const trigger = page.locator('.header-search button[data-open-modal]')
  const github = page.getByRole('link', { name: 'GitHub', exact: true }).first()
  for (const width of [320, 390, 800, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await trigger.waitFor()
    await page
      .locator('.docs-header [data-kind=language] .picker-control button')
      .waitFor()
    assert.equal(
      (await trigger.boundingBox()).height,
      (await github.boundingBox()).height,
    )
    const segments = await page.locator('.docs-header .sections').boundingBox()
    const story = await page.locator('.storybook-link').boundingBox()
    const gap = width <= 1152 ? 4 : 12
    assert.equal(story.x - segments.x - segments.width, gap)
    const controls = page.locator(
      '.tools button[data-open-modal], .tools a[rel~=me], .tools .picker-control button',
    )
    let previous
    for (const control of await controls.all()) {
      const rect = await control.boundingBox()
      if (previous) assert.equal(rect.x - previous.x - previous.width, gap)
      previous = rect
    }
    const header = await page.locator('.docs-header').boundingBox()
    if (width > 384 && width < 800) {
      const menu = await page.locator('.sl-menu-button').boundingBox()
      assert.equal(menu.x - previous.x - previous.width, gap)
    } else {
      assert.equal(previous.x + previous.width, header.x + header.width)
    }
    const navLabel = page
      .locator('.docs-header .sections a > span')
      .filter({ hasText: 'Домой' })
    assert(
      await navLabel.evaluate(
        el =>
          el.scrollWidth <= el.clientWidth &&
          el.scrollHeight <= el.closest('a').clientHeight,
      ),
    )
    const box = await trigger.boundingBox()
    assert.equal(box.width, box.height)
    assert.equal(await trigger.getAttribute('data-shape'), 'square')
    assert.equal(await trigger.getAttribute('aria-label'), 'Поиск')
    assert.equal(await trigger.innerText(), '')
    assert.equal(await trigger.locator('svg').count(), 1)
  }
  const headerPositions = () =>
    page
      .locator('.sections, .storybook-link, .tools')
      .evaluateAll(elements => elements.map(el => el.getBoundingClientRect().x))
  const homePositions = await headerPositions()
  for (const section of ['Старт', 'Домой']) {
    const swapped = page.evaluate(
      () =>
        new Promise(resolve => {
          document.addEventListener(
            'astro:after-swap',
            () =>
              resolve({
                pickers: document.querySelectorAll('.picker-control > button')
                  .length,
                visibleFallbacks: Array.from(
                  document.querySelectorAll('.picker-fallback'),
                ).filter(el => getComputedStyle(el).display !== 'none').length,
                preview: !!document.querySelector(
                  'inventory-preview [data-tsr-grid]',
                ),
              }),
            { once: true },
          )
        }),
    )
    await page
      .locator('.sections')
      .getByRole('link', { name: section, exact: true })
      .click()
    assert.deepEqual(await swapped, {
      pickers: 3,
      visibleFallbacks: 0,
      preview: section === 'Домой',
    })
    await page.waitForFunction(
      name =>
        document.querySelector('.sections [aria-current]')?.textContent ===
        name,
      section,
    )
    await page.locator('.docs-header [data-kind=language] button').waitFor()
    assert.deepEqual(await headerPositions(), homePositions)
  }
  const picker = kind => page.locator(`.docs-header [data-kind="${kind}"]`)
  const theme = picker('theme').getByRole('combobox')
  const language = picker('language').getByRole('combobox')
  const tooltip = page.locator('[data-tooltip-popup]')
  const tips = [
    [trigger, 'Поиск (Ctrl + K)'],
    [github, 'GitHub'],
    [theme, 'Тема'],
    [language, 'Язык'],
  ]
  for (const [button, text] of tips) {
    await button.hover()
    await tooltip.filter({ hasText: text }).waitFor()
    assert.equal(await tooltip.last().innerText(), text)
    await page.mouse.move(0, 300)
    await tooltip.waitFor({ state: 'hidden' })
  }
  await page.locator('.storybook-link a').focus()
  for (const [button, text] of tips) {
    await page.keyboard.press('Tab')
    assert(await button.evaluate(el => el === el.ownerDocument.activeElement))
    await tooltip.filter({ hasText: text }).waitFor()
  }
  await theme.click()
  await page.getByRole('option', { name: 'Светлая', exact: true }).click()
  assert.equal(await storyGlobals(), 'theme:light;locale:ru')
  await page.mouse.move(0, 300)
  await theme.hover()
  await tooltip.filter({ hasText: /^Тема$/ }).waitFor()
  const version = page.locator('.docs-version button[role="combobox"]')
  for (const control of [theme, language, version]) {
    const typography = () =>
      control.evaluate(el => [
        getComputedStyle(el).fontSize,
        getComputedStyle(el).fontWeight,
      ])
    assert.deepEqual(await typography(), ['13px', '400'])
    await control.click()
    assert.deepEqual(await typography(), ['13px', '400'])
    await page.keyboard.press('Escape')
  }
  await version.click()
  assert.match(
    await page.getByRole('option', { selected: true }).innerText(),
    /^v[0-9]/,
  )
  await page.keyboard.press('Escape')
  await trigger.click()
  const dialog = page.locator('site-search dialog[open]')
  const input = dialog.getByRole('textbox')
  const result = dialog.locator('a.pagefind-ui__result-link').first()
  await input.fill('колонки')
  const modal = await dialog.boundingBox()
  const contentWidth = await page.locator('body').evaluate(el => el.clientWidth)
  assert(Math.abs(modal.x + modal.width / 2 - contentWidth / 2) <= 1)
  await result.waitFor()
  const href = await result.evaluate(link => link.href)
  await result.click()
  await page.waitForURL(href)
  await page.keyboard.press('Control+k')
  await input.fill('данные')
  await result.waitFor()
  assert.equal(await input.count(), 1)
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await page.goto(new URL('ru/', server.resolvedUrls.local[0]).href)
  await language.click()
  assert.deepEqual(await page.getByRole('option').allTextContents(), [
    'ENEnglish',
    'RUРусский',
  ])
  await page.getByRole('option', { name: 'English', exact: true }).click()
  await page.waitForURL(server.resolvedUrls.local[0])
  assert.equal(await storyGlobals(), 'theme:light;locale:en')
  assert.deepEqual(await sectionLinks.allTextContents(), [
    'Home',
    'Get started',
    'Guides',
    'API',
  ])
  for (const [button, text] of [
    [trigger, 'Search (Ctrl + K)'],
    [theme, 'Theme'],
    [language, 'Language'],
  ]) {
    await button.hover()
    await tooltip.filter({ hasText: text }).waitFor()
    assert.equal(await tooltip.filter({ hasText: text }).innerText(), text)
  }
  const mac = await browser.newPage()
  for (const path of [
    '',
    'data/sorting/',
    'api/plugins/interfaces/exportformat/',
  ]) {
    const suffix = path + '?from=bookmark#details'
    await page.goto(new URL('en/' + suffix, server.resolvedUrls.local[0]).href)
    await page.waitForURL(new URL(suffix, server.resolvedUrls.local[0]).href)
    assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  }
  await page.goto(new URL('data/sorting/', server.resolvedUrls.local[0]).href)
  const storyUrl = new URL(
    await page
      .locator('a[data-story-link]')
      .first()
      .evaluate(link => link.href),
  )
  assert.equal(storyUrl.searchParams.get('globals'), 'theme:light;locale:en')
  assert.equal(
    storyUrl.searchParams.get('path'),
    '/story/tessera-datagrid-columns-sorting--column-sorting-playground',
  )
  await mac.addInitScript(() =>
    Object.defineProperty(navigator, 'userAgentData', {
      value: { platform: 'macOS' },
    }),
  )
  await mac.goto(new URL('ru/', server.resolvedUrls.local[0]).href)
  await mac.getByRole('button', { name: 'Поиск', exact: true }).hover()
  const macTip = mac.locator('[data-tooltip-popup]')
  await macTip.waitFor()
  assert.equal(await macTip.innerText(), 'Поиск (⌘ + K)')
  await mac.keyboard.press('Meta+k')
  await mac.locator('site-search dialog[open]').getByRole('textbox').waitFor()
  await mac.close()
  assert.deepEqual(errors, [])
})
