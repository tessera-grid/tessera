import axe from 'axe-core'
import { composeStory } from '@storybook/react-vite'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test } from 'vitest'

import { composed } from '../stories'
import { waitForGrid } from './core-helpers'
import { AXE_OPTIONS, inBothThemes } from './a11y-helpers'
import { RU_LABELS } from '../../__mocks__/localization.ru'

const dialog = () =>
  document.querySelector<HTMLElement>('[data-testid="keyboard-shortcuts"]')
const cell = () =>
  document.querySelector<HTMLElement>(
    '.data-grid__body-row[data-index="1"] [data-column-id="age"]',
  )!
const keyboard = (keys: string) => userEvent.keyboard(keys)
const pause = (ms = 250) => new Promise(resolve => setTimeout(resolve, ms))

const mount = async (
  platform: 'apple' | 'other' = 'other',
  extra: Record<string, unknown> = {},
) => {
  const screen = await render(
    <composed.DataGridPlayground
      keyboardPlatform={platform}
      enableKeyboardNavigation
      enableCellEditing
      enableCellSelection
      enableContextMenu
      enableRowSelection
      enableRowDragging
      enableColumnVisibility
      enableEditHistory
      columnCount={6}
      dataCount={20}
      containerHeight="560"
      height="500"
      {...extra}
    />,
  )
  await waitForGrid()
  if (extra.enableEditHistory !== false) {
    await expect
      .poll(() => document.querySelector('[data-testid="undo-button"]'))
      .not.toBeNull()
  }
  await keyboard('{Tab}')
  return screen
}

const openSheet = async () => {
  cell().focus()
  await keyboard('{Control>}/{/Control}')
  await expect.poll(dialog).not.toBeNull()
}

const closeSheet = async () => {
  await keyboard('{Escape}')
  await expect.poll(dialog).toBeNull()
}

describe('Сочетание у действия и сводка (ADR 0232)', () => {
  test('KX22: отключение сочетаний освобождает команды приложения и сохраняет перемещение по ячейкам', async () => {
    await mount('other', { enableKeyboardShortcuts: false })
    const initial = cell()
    initial.focus()
    for (const [key, code] of [
      ['/', 'Slash'],
      ['a', 'KeyA'],
      ['z', 'KeyZ'],
    ]) {
      expect(
        initial.dispatchEvent(
          new KeyboardEvent('keydown', {
            key,
            code,
            ctrlKey: true,
            bubbles: true,
            cancelable: true,
          }),
        ),
      ).toBe(true)
    }
    expect(dialog()).toBeNull()
    expect(
      document
        .querySelector('[data-testid="undo-button"]')
        ?.hasAttribute('aria-keyshortcuts'),
    ).toBe(false)
    await keyboard('{ArrowDown}')
    await expect
      .poll(() =>
        document.activeElement
          ?.closest('[data-index]')
          ?.getAttribute('data-index'),
      )
      .toBe('2')
  })

  test('KX14: у действия с сочетанием сочетание показано в подсказке кнопки и в пункте меню в виде платформы и записано в `aria-keyshortcuts`', async () => {
    const screen = await mount('other')
    const undo = document.querySelector<HTMLElement>(
      '[data-testid="undo-button"]',
    )!
    expect(undo.getAttribute('aria-keyshortcuts')).toBe('Control+Z')
    undo.focus()
    await expect
      .poll(() =>
        [...document.querySelectorAll('[data-tooltip-popup]')].some(tip =>
          tip.textContent?.includes('Undo · Ctrl+Z'),
        ),
      )
      .toBe(true)
    const selectAll = document.querySelector<HTMLElement>(
      '.data-grid__head .row-select-checkbox',
    )!
    expect(selectAll.hasAttribute('aria-keyshortcuts')).toBe(false)
    cell().focus()
    await keyboard('{Shift>}{F10}{/Shift}')
    await expect
      .poll(() => document.querySelector('[role="menu"]'))
      .not.toBeNull()
    for (const [id, text, aria] of [
      ['cellSelection:copy', 'Ctrl+C', 'Control+C'],
      ['cellSelection:cut', 'Ctrl+X', 'Control+X'],
      ['cellSelection:paste', 'Ctrl+V', 'Control+V'],
      ['cellSelection:fillDown', 'Ctrl+D', 'Control+D'],
      ['cellSelection:fillRight', 'Ctrl+R', 'Control+R'],
      ['undo', 'Ctrl+Z', 'Control+Z'],
      ['redo', 'Ctrl+Shift+Z', 'Control+Shift+Z'],
    ]) {
      const item = document.querySelector<HTMLElement>(
        `[data-action-id="${id}"]`,
      )!
      expect(item, id).not.toBeNull()
      expect(item.textContent, id).toContain(text)
      expect(item.getAttribute('aria-keyshortcuts'), id).toBe(aria)
    }
    await keyboard('{Escape}')
    await screen.unmount()

    await mount('apple')
    const macUndo = document.querySelector<HTMLElement>(
      '[data-testid="undo-button"]',
    )!
    expect(macUndo.getAttribute('aria-keyshortcuts')).toBe('Meta+Z')
    macUndo.focus()
    await expect
      .poll(() =>
        [...document.querySelectorAll('[data-tooltip-popup]')].some(tip =>
          tip.textContent?.includes('Undo · ⌘Z'),
        ),
      )
      .toBe(true)
    cell().focus()
    await keyboard('{Meta>}{Shift>}{Enter}{/Shift}{/Meta}')
    await expect
      .poll(() => document.querySelector('[role="menu"]'))
      .not.toBeNull()
    const redo = document.querySelector<HTMLElement>('[data-action-id="redo"]')!
    expect(redo.textContent).toContain('⌘⇧Z')
    expect(redo.getAttribute('aria-keyshortcuts')).toBe('Meta+Shift+Z')
  })

  test('KX17: `Cmd+/` или `Ctrl+/` в таблице и пункт «Настроек» открывают сводку сочетаний; `Escape` закрывает её и возвращает фокус', async () => {
    const screen = await mount('other')
    await openSheet()
    const keyboardPopup = dialog()!.closest(
      '[data-testid="view-settings-popover"]',
    )
    expect(keyboardPopup).not.toBeNull()
    expect(
      document
        .querySelector('[data-testid="view-settings-button"]')
        ?.getAttribute('aria-expanded'),
    ).toBe('true')
    expect(dialog()!.querySelector('[data-popup-level-back]')).not.toBeNull()
    await expect
      .poll(() => document.activeElement?.getAttribute('aria-label'))
      .toBe('Search actions')
    await closeSheet()
    expect(document.activeElement).toBe(cell())

    const settings = document.querySelector<HTMLElement>(
      '[data-testid="view-settings-button"]',
    )!
    settings.focus()
    await keyboard('{Enter}')
    await expect
      .poll(() =>
        document.querySelector('[data-view-settings-section="shortcuts"]'),
      )
      .not.toBeNull()
    const item = document.querySelector<HTMLElement>(
      '[data-view-settings-section="shortcuts"]',
    )!
    const popup = document.querySelector<HTMLElement>(
      '[data-testid="view-settings-popover"]',
    )!
    const animations: string[] = []
    const rootLevelWidth = popup.offsetWidth
    popup.addEventListener('animationstart', event =>
      animations.push(event.animationName),
    )
    item.focus()
    await keyboard('{Enter}')
    await expect.poll(dialog).not.toBeNull()
    expect(popup.contains(dialog())).toBe(true)
    await expect
      .poll(() => animations.some(name => name.includes('sectionInFromEnd')))
      .toBe(true)
    await expect
      .poll(() => document.activeElement)
      .toBe(dialog()!.querySelector('input'))
    await Promise.all(
      popup.getAnimations().map(animation => animation.finished),
    )
    const trigger = settings.getBoundingClientRect()
    const back = dialog()!
      .querySelector('[data-popup-level-back]')!
      .getBoundingClientRect()
    const field = dialog()!.querySelector('input')!.getBoundingClientRect()
    const list = dialog()!
      .querySelector('[data-shortcuts-list]')!
      .getBoundingClientRect()
    expect(list.top - field.bottom).toBeGreaterThan(0)
    expect(list.top - field.bottom).toBeCloseTo(field.top - back.bottom, 0)
    const sheet = popup.getBoundingClientRect()
    expect(list.width).toBeLessThanOrEqual(sheet.width)
    expect(popup.offsetWidth).toBe(rootLevelWidth)
    expect(
      Math.min(
        Math.abs(sheet.top - trigger.bottom),
        Math.abs(trigger.top - sheet.bottom),
      ),
    ).toBeLessThan(10)
    await userEvent.click(
      dialog()!.querySelector<HTMLElement>('[data-popup-level-back]')!,
    )
    await expect
      .poll(() =>
        document.activeElement?.getAttribute('data-view-settings-section'),
      )
      .toBe('shortcuts')
    await expect.poll(() => popup.offsetWidth).toBe(rootLevelWidth)
    await expect
      .poll(() => animations.some(name => name.includes('sectionInFromStart')))
      .toBe(true)
    await keyboard('{Enter}')
    await expect.poll(dialog).not.toBeNull()
    await closeSheet()
    expect(document.activeElement).toBe(settings)
    await screen.unmount()

    await mount('apple', {
      enableToolbar: false,
      enableEditHistory: false,
      enableColumnVisibility: false,
    })
    cell().focus()
    await keyboard('{Meta>}/{/Meta}')
    await expect.poll(dialog).not.toBeNull()
    expect(
      dialog()!.closest('[data-testid="view-settings-popover"]'),
    ).toBeNull()
    await closeSheet()
    expect(document.activeElement).toBe(cell())
  })

  test('Закрытие настроек сохраняет вложенную группу до конца анимации', async () => {
    const screen = await mount()
    const settings = screen.getByTestId('view-settings-button')
    await settings.click()
    const popup = document.querySelector<HTMLElement>(
      '[data-testid="view-settings-popover"]',
    )!
    await userEvent.click(
      popup.querySelector<HTMLElement>(
        '[data-view-settings-section="shortcuts"]',
      )!,
    )
    await userEvent.click(
      popup.querySelector<HTMLElement>('[data-shortcut-section="navigation"]')!,
    )
    const group = popup.querySelector<HTMLElement>(
      '[data-popup-level="navigation"]',
    )!
    await expect
      .poll(() => popup.getAnimations({ subtree: true }).length)
      .toBe(0)
    popup.style.transition = 'opacity 500ms linear'
    await keyboard('{Escape}')
    expect(popup.hasAttribute('data-ending-style')).toBe(true)
    expect(group.isConnected).toBe(true)
    await expect.poll(() => popup.isConnected).toBe(false)
    await settings.click()
    await expect
      .poll(() =>
        document.querySelector('[data-view-settings-section="shortcuts"]'),
      )
      .not.toBeNull()
    expect(dialog()).toBeNull()
  })

  test('Ограничение высоты справки оставляет поиск над прокручиваемыми группами', async () => {
    await mount('other')
    await openSheet()
    const popup = dialog()!.closest<HTMLElement>('[role="dialog"]')!
    const results = popup.querySelector<HTMLElement>(
      '[data-popup-search-results]',
    )!
    popup.style.setProperty('--tsr-comp-popup-surface-max-height', '180px')
    await expect
      .poll(() => results.getBoundingClientRect().bottom)
      .toBeLessThanOrEqual(popup.getBoundingClientRect().bottom)
    const input = popup.querySelector('input')!
    const top = input.getBoundingClientRect().top
    results.scrollTop = results.scrollHeight
    expect(results.scrollTop).toBeGreaterThan(0)
    expect(input.getBoundingClientRect().top).toBe(top)
    expect(popup.scrollTop).toBe(0)
  })

  test('Portal theme: группа растёт вместе с пунктом и сохраняет высоту при поиске', async () => {
    const { default: meta, ComponentsPortalTheme } =
      await import('../../Customization.Components.stories')
    const PortalTheme = composeStory(ComponentsPortalTheme, meta)
    const screen = await render(<PortalTheme />)
    await screen.getByTestId('view-settings-button').click()
    const settings = document.querySelector<HTMLElement>(
      '[data-testid="view-settings-popover"]',
    )!
    await userEvent.click(
      settings.querySelector<HTMLElement>(
        '[data-view-settings-section="shortcuts"]',
      )!,
    )
    await userEvent.click(
      settings.querySelector<HTMLElement>('[data-shortcut-section="menu"]')!,
    )
    const row = settings.querySelector<HTMLElement>('li[aria-keyshortcuts]')!
    const list = row.closest<HTMLElement>('[data-popup-search-results]')!
    const fits = () => list.clientHeight === list.scrollHeight
    await expect.poll(fits).toBe(true)
    row.style.minBlockSize = '84px'
    await expect.poll(() => list.clientHeight).toBe(84)
    expect(fits()).toBe(true)
    const search = settings.querySelector('input')!
    await userEvent.fill(search, 'no such action')
    await expect.poll(() => list.textContent).toContain('No shortcuts found')
    expect(list.clientHeight).toBe(84)
    expect(fits()).toBe(true)
    await userEvent.clear(search)
    await expect.poll(() => list.clientHeight).toBeLessThan(84)
    expect(fits()).toBe(true)
  })

  test('KX18: в сводке — только сочетания включённых плагинов и ядра, в виде своей платформы, по разделам; поиск по названию действия сужает список', async () => {
    const screen = await mount('other')
    await openSheet()
    const list = () =>
      dialog()!.querySelector(
        '[data-popup-level]:not([inert]) [data-shortcuts-list]:not([inert] *)',
      )!
    expect(list().textContent).toContain('Navigation')
    expect(list().textContent).toContain('Selection')
    expect(list().textContent).toContain('Editing')
    expect(list().textContent).toContain('Reordering')
    const buttons = () => [
      ...list().querySelectorAll<HTMLButtonElement>('[data-shortcut-section]'),
    ]
    expect(list().querySelector('li')).toBeNull()
    const search = document.querySelector<HTMLInputElement>(
      '[data-testid="keyboard-shortcuts"] input',
    )!
    const popup = search.closest<HTMLElement>('[role="dialog"]')!
    const geometry = () => [
      popup.offsetWidth,
      popup.offsetHeight,
      search.getBoundingClientRect().top,
    ]
    await pause()
    const fullGeometry = geometry()
    await userEvent.fill(search, 'uNdO')
    await expect.poll(() => list().textContent).not.toContain('Copy')
    expect(list().textContent).toContain('Undo')
    const hit = list().querySelector('li[aria-keyshortcuts="Control+Z"]')!
    expect(getComputedStyle(hit).cursor).toBe('default')
    expect(hit.querySelector('mark')?.textContent).toBe('Undo')
    expect(hit.closest('ul')!.previousElementSibling!.textContent).toBe(
      'Editing',
    )
    popup.style.setProperty('--tsr-comp-search-match-color', 'rgb(10, 90, 160)')
    expect(getComputedStyle(hit.querySelector('mark')!).color).toBe(
      'rgb(10, 90, 160)',
    )
    popup.style.removeProperty('--tsr-comp-search-match-color')
    expect(geometry()).toEqual(fullGeometry)
    expect(buttons()).toHaveLength(0)
    expect(
      list().querySelector('li[aria-keyshortcuts="Control+Z"]'),
    ).toBeVisible()
    await userEvent.fill(search, 'nothing matches this')
    await expect.poll(() => list().textContent).toContain('No shortcuts found')
    expect(geometry()).toEqual(fullGeometry)
    await userEvent.clear(search)
    await expect.poll(() => buttons().length).toBeGreaterThan(0)
    expect(list().querySelector('li')).toBeNull()
    expect(geometry()).toEqual(fullGeometry)
    const collected = new Map<string, string[]>()
    for (const { dataset } of buttons()) {
      const key = dataset.shortcutSection
      const trigger = buttons().find(
        button => button.dataset.shortcutSection === key,
      )!
      const count = Number(
        trigger.querySelector('[data-popup-nav-value]')!.textContent,
      )
      trigger.focus()
      await keyboard('{Enter}')
      const back = document.activeElement as HTMLButtonElement
      expect(back.hasAttribute('data-popup-level-back')).toBe(true)
      expect(buttons()).toHaveLength(0)
      const rows = list().querySelectorAll('li[aria-keyshortcuts]')
      expect(rows.length).toBe(count)
      for (const row of rows) {
        const label = row.querySelector('[data-popup-item-label]')!.textContent!
        collected.set(label, [
          ...(collected.get(label) ?? []),
          row.getAttribute('aria-keyshortcuts')!,
        ])
      }
      if (key === 'navigation') {
        const scroller = list().closest<HTMLElement>(
          '[data-popup-search-results]',
        )!
        const edges = () => [
          scroller.hasAttribute('data-fade-top'),
          scroller.hasAttribute('data-fade-bottom'),
        ]
        // Дождаться полной высоты въезжающего уровня перед прокруткой к его концу.
        await expect
          .poll(() =>
            Math.abs(
              scroller.scrollHeight - (list() as HTMLElement).offsetHeight,
            ),
          )
          .toBeLessThanOrEqual(1)
        await expect.poll(edges).toEqual([false, true])
        expect(getComputedStyle(scroller).maskImage).toContain(
          'linear-gradient',
        )
        scroller.scrollTop = (scroller.scrollHeight - scroller.clientHeight) / 2
        await expect.poll(edges).toEqual([true, true])
        scroller.scrollTop = scroller.scrollHeight
        await expect.poll(edges).toEqual([true, false])
        expect(dialog()!.querySelector('input')).toBe(search)
        expect(search.getBoundingClientRect().top).toBe(fullGeometry[2])
        await userEvent.fill(search, 'Undo')
        await expect
          .poll(() => list().querySelector('li[aria-keyshortcuts="Control+Z"]'))
          .not.toBeNull()
        expect(document.activeElement).toBe(search)
        await userEvent.fill(search, 'nothing matches this')
        await expect
          .poll(() => list().textContent)
          .toContain('No shortcuts found')
        await expect.poll(edges).toEqual([false, false])
        expect(search.getBoundingClientRect().top).toBe(fullGeometry[2])
        await userEvent.clear(search)
        await expect
          .poll(() => list().querySelectorAll('li[aria-keyshortcuts]').length)
          .toBe(count)
        expect(buttons()).toHaveLength(0)
        const movement = list().querySelector<HTMLElement>(
          '[aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"] [tabindex="0"]',
        )!
        expect(
          [...movement.querySelectorAll('kbd')].map(key => key.textContent),
        ).toEqual(['↑', '↓'])
        await userEvent.hover(movement)
        await expect
          .poll(() =>
            [...document.querySelectorAll('[data-tooltip-popup] li')].map(
              item => item.textContent,
            ),
          )
          .toEqual(['←', '→'])
        await userEvent.unhover(movement)
      }
      await userEvent.click(back)
      expect(
        document.activeElement?.getAttribute('data-shortcut-section'),
      ).toBe(key)
    }
    const bindings = (label: string) => collected.get(label)
    expect(bindings('Move to the next cell in the arrow’s direction')).toEqual([
      'ArrowUp ArrowDown ArrowLeft ArrowRight',
    ])
    expect(bindings('Open the editor for the current cell')).toEqual([
      'Enter F2',
    ])
    expect(bindings('Select or deselect the current row')).toEqual([
      'Space Shift+Space',
    ])
    expect(bindings('Move the current row up or down one position')).toEqual([
      'Alt+Shift+ArrowUp Alt+Shift+ArrowDown',
    ])
    expect(bindings('Redo the undone edit')).toEqual([
      'Control+Shift+Z Control+Y',
    ])
    expect(bindings('Move up or down one screen of rows')).toEqual([
      'PageDown PageUp Alt+ArrowUp Alt+ArrowDown',
    ])
    await closeSheet()
    await screen.unmount()

    await mount('apple', {
      enableCellSelection: false,
      enableContextMenu: false,
      enableRowSelection: false,
      enableEditHistory: false,
      enableRowDragging: false,
    })
    cell().focus()
    await keyboard('{Meta>}/{/Meta}')
    await expect.poll(dialog).not.toBeNull()
    expect(dialog()!.textContent).not.toContain('Copy')
    expect(dialog()!.textContent).not.toContain('Undo')
    await userEvent.fill(dialog()!.querySelector('input')!, 'shortcuts')
    expect(list().textContent).toContain('⌘')
    expect(list().querySelector('[aria-keyshortcuts~="Control+Y"]')).toBeNull()
  })

  test('KX19: подписи сводки и клавиш — из словаря таблицы; axe сводки без нарушений в обеих темах', async () => {
    const screen = await mount('other', {
      localization: RU_LABELS,
      locale: 'ru-RU',
    })
    await openSheet()
    expect(
      dialog()!.closest('[role="dialog"]')?.getAttribute('aria-label'),
    ).toBe(RU_LABELS.shortcuts)
    expect(dialog()!.textContent).toContain(RU_LABELS.shortcutNavigation)
    expect(dialog()!.textContent).toContain(RU_LABELS.shortcutSelection)
    expect(
      document
        .querySelector('[data-testid="keyboard-shortcuts"] input')!
        .getAttribute('placeholder'),
    ).toBe(RU_LABELS.shortcutsSearch)
    const options = {
      ...AXE_OPTIONS,
      exclude: [['[data-base-ui-focus-guard]']],
      rules: { ...AXE_OPTIONS.rules, 'color-contrast': { enabled: true } },
    }
    await inBothThemes(async () => {
      expect((await axe.run(dialog()!, options)).violations).toEqual([])
      const search = dialog()!.querySelector('input')!
      await userEvent.fill(search, 'оТмЕ')
      expect(dialog()!.querySelector('mark')!.textContent?.toLowerCase()).toBe(
        'отме',
      )
      await pause()
      expect((await axe.run(dialog()!, options)).violations).toEqual([])
      await userEvent.clear(search)
    })
    await closeSheet()
    await screen.unmount()
  })
})
