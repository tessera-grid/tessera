import { bodyOf, type NavigationKeyContext } from './bodyContributions'
import { keyboardShortcutsEnabled } from './keyboardPlatform'
import { isTreeGrid } from './keyboardNavigation/model'
import type { KeyboardShortcutDefinition } from './keyboardShortcut'

const CORE_NAVIGATION: readonly KeyboardShortcutDefinition[] = [
  {
    combo: 'ArrowUp',
    alternatives: ['ArrowDown', 'ArrowLeft', 'ArrowRight'],
    section: 'navigation',
    label: labels => labels.shortcutMoveCell,
  },
  {
    combo: 'Home',
    alternatives: ['End', 'Mod+ArrowLeft', 'Mod+ArrowRight'],
    section: 'navigation',
    label: labels => labels.shortcutCellEdge,
  },
  {
    combo: 'PageDown',
    alternatives: ['PageUp', 'Alt+ArrowUp', 'Alt+ArrowDown'],
    section: 'navigation',
    label: labels => labels.shortcutPage,
  },
  {
    combo: 'Mod+ArrowUp',
    alternatives: ['Mod+ArrowDown'],
    section: 'navigation',
    label: labels => labels.shortcutColumnEdge,
  },
  {
    combo: 'Mod+Home',
    alternatives: ['Mod+End'],
    section: 'navigation',
    label: labels => labels.shortcutGridCorner,
  },
  {
    combo: 'Escape',
    section: 'navigation',
    label: labels => labels.shortcutExitActionMode,
  },
  {
    combo: 'Tab',
    alternatives: ['Shift+Tab'],
    section: 'navigation',
    label: labels => labels.shortcutCycleControls,
  },
  {
    combo: 'Tab',
    alternatives: ['Shift+Tab'],
    section: 'navigation',
    label: labels => labels.shortcutLeaveGrid,
  },
  {
    combo: 'Enter',
    alternatives: ['F2'],
    section: 'navigation',
    label: labels => labels.shortcutActionFallback,
  },
  {
    combo: 'Mod+Enter',
    section: 'navigation',
    label: labels => labels.shortcutActionMode,
  },
]

/** Read the current grid's core and enabled-plugin shortcut definitions (ADR 0232). */
export const shortcutDefinitions = (
  table: unknown,
): KeyboardShortcutDefinition[] => {
  if (!keyboardShortcutsEnabled(table)) return []
  const t = table as {
    options?: { enableKeyboardNavigation?: boolean }
    getKeyboardActions?: () => {
      keys: string[]
      shortcut?: KeyboardShortcutDefinition
    }[]
  }
  const definitions = [
    ...(t.options?.enableKeyboardNavigation
      ? (t.getKeyboardActions?.() ?? [])
      : []
    ).flatMap(action => {
      if (!action.shortcut || !action.keys.length) return []
      const bindings = new Set(
        action.keys.map(key => key.replace(/ $/, 'Space')),
      )
      const [combo, ...alternatives] = bindings
      return [{ ...action.shortcut, combo, alternatives }]
    }),
    ...bodyOf(table).keys.flatMap(keys => [
      ...(keys.shortcuts ?? []),
      ...(keys.getShortcuts?.(table as NavigationKeyContext['table']) ?? []),
    ]),
  ]
  if (t.options?.enableKeyboardNavigation) {
    definitions.push(...CORE_NAVIGATION)
    if (isTreeGrid(table)) {
      definitions.push(
        {
          combo: 'ArrowUp',
          alternatives: ['ArrowDown', 'Home', 'End'],
          section: 'navigation',
          label: labels => labels.shortcutTreeRows,
        },
        {
          combo: 'ArrowLeft',
          alternatives: ['ArrowRight'],
          section: 'navigation',
          label: labels => labels.shortcutTreeBranch,
        },
      )
    }
  }
  definitions.push({
    combo: 'Mod+/',
    section: 'menu',
    label: labels => labels.shortcutOpenHelp,
  })
  return definitions.filter(
    (definition, index) =>
      definitions.findIndex(
        other =>
          other.combo === definition.combo &&
          other.section === definition.section &&
          other.label === definition.label,
      ) === index,
  )
}
