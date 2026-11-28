import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { preview } from 'vite'

test('DC16: Pagefind opens once, follows a result and accepts another search after navigation', async t => {
  const server = await preview({
    root: fileURLToPath(new URL('../', import.meta.url)),
    base: '/tessera/',
    configFile: false,
    preview: { host: '127.0.0.1', port: 0, open: false },
  })
  t.after(() => server.close())
  const browser = await chromium.launch({ channel: 'chromium' })
  t.after(() => browser.close())
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'userAgentData', {
      value: { platform: 'Windows' },
    }),
  )
  await page.goto(new URL('ru/', server.resolvedUrls.local[0]).href)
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
    assert(Math.abs((segments.x + story.x + story.width) / 2 - width / 2) <= 1)
    assert.equal(story.x - segments.x - segments.width, 12)
    const controls = page.locator(
      '.tools button[data-open-modal], .tools a[rel=me], .tools .picker-control button',
    )
    let previous
    for (const control of await controls.all()) {
      const rect = await control.boundingBox()
      if (previous) assert.equal(rect.x - previous.x - previous.width, 12)
      previous = rect
    }
    if (width < 800) {
      const menu = await page.locator('.sl-menu-button').boundingBox()
      assert.equal(menu.x - previous.x - previous.width, 12)
    } else {
      assert((await trigger.boundingBox()).x - story.x - story.width >= 12)
    }
    const navLabel = page
      .locator('.docs-header .sections a > span')
      .filter({ hasText: 'Get started' })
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
  const picker = kind => page.locator(`.docs-header [data-kind="${kind}"]`)
  const theme = picker('theme').getByRole('button')
  const language = picker('language').getByRole('combobox')
  const current = kind => picker(kind).locator('option:checked').innerText()
  const tooltip = page.locator('[data-tooltip-popup]')
  const tips = [
    [trigger, 'Поиск (Ctrl + K)'],
    [github, 'GitHub'],
    [theme, 'Тема: Авто'],
    [language, 'Язык: Русский'],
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
  await page.mouse.move(0, 300)
  await theme.hover()
  const nextTheme = 'Тема: ' + (await current('theme'))
  assert.notEqual(nextTheme, tips[2][1])
  await tooltip.filter({ hasText: nextTheme }).waitFor()
  const version = page.locator('.docs-version button[role="combobox"]')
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
  await page.goto(server.resolvedUrls.local[0])
  for (const [button, text] of [
    [trigger, 'Search (Ctrl + K)'],
    [theme, 'Theme: Light'],
    [language, 'Language: English'],
  ]) {
    await button.hover()
    await tooltip.filter({ hasText: text }).waitFor()
    assert.equal(await tooltip.filter({ hasText: text }).innerText(), text)
  }
  const mac = await browser.newPage()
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
