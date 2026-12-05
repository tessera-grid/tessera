/**
 * Инвентарь ролей (ADR 0243, DCMP29): у каждого публичного компонента `/ui` есть строка в
 * таблице «Инвентарь ролей и виджетов» — его публичная точка кастомизации и этап.
 * Запуск: npx vitest run --config vitest.node.config.ts uiInventory
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const ROOT = join(__dirname, '..', '..', '..')
const ADR = join(ROOT, 'docs', 'decisions', '0243-design-system-components.md')

/** Значения, которые `src/ui.ts` экспортирует под именем компонента (с заглавной). */
export const uiComponentExports = (source: string): string[] => {
  const file = ts.createSourceFile('ui.ts', source, ts.ScriptTarget.Latest)
  const names: string[] = []
  for (const statement of file.statements) {
    if (!ts.isExportDeclaration(statement) || statement.isTypeOnly) continue
    const clause = statement.exportClause
    if (!clause || !ts.isNamedExports(clause)) continue
    for (const element of clause.elements) {
      const name = element.name.text
      if (!element.isTypeOnly && /^[A-Z]/.test(name)) names.push(name)
    }
  }
  return names.sort()
}

/** Имена из первой колонки таблицы инвентаря ADR. */
export const inventoryNames = (adr: string): Set<string> => {
  const lines = adr.split(/\r?\n/)
  const start = lines.findIndex(line =>
    line.startsWith('| Примитив или виджет'),
  )
  const names = new Set<string>()
  for (const line of lines.slice(start + 2)) {
    if (!line.startsWith('|')) break
    const first = line.split('|')[1] ?? ''
    for (const word of first.match(/\b[A-Z][A-Za-z]+\b/g) ?? []) names.add(word)
  }
  return names
}

describe('Инвентарь ролей (ADR 0243)', () => {
  it('DCMP29: каждый публичный компонент /ui есть в первой колонке инвентаря ADR 0243; экспорт без строки и тип-экспорт различаются', () => {
    const probe = uiComponentExports(
      "export { Alpha, type AlphaProps, helper } from './a'\nexport type { Beta } from './b'",
    )
    expect(probe).toEqual(['Alpha'])
    expect([
      ...inventoryNames(
        '| Примитив или виджет | Владелец |\n| --- | --- |\n| Alpha; выбор | ui |\n\nGamma',
      ),
    ]).toEqual(['Alpha'])

    const inventory = inventoryNames(readFileSync(ADR, 'utf8'))
    const exported = uiComponentExports(
      readFileSync(join(ROOT, 'src', 'ui.ts'), 'utf8'),
    )
    expect(exported.length).toBeGreaterThan(10)
    expect(exported.filter(name => !inventory.has(name))).toEqual([])
  })
})
