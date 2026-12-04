import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import ts from 'typescript'
import { expect, it } from 'vitest'
import { currentUiRenders, directUiRenders } from './uiRoleRules'

it('DCMP18: база совпадает с местами прямого рендера, у каждой записи есть причина и этап', () => {
  const baseline = readFileSync(
    resolve('src/lib/__tests__/uiRoleBaseline.txt'),
    'utf8',
  )
    .trim()
    .split(/\r?\n/)
  const sites = baseline.map(line => {
    const parts = line.split(' | ')
    expect(parts).toHaveLength(6)
    expect(parts[4]).toMatch(/^[1-7]$/)
    expect(parts[5]!.trim().length).toBeGreaterThan(8)
    return parts.slice(0, 4).join(' | ')
  })
  expect(currentUiRenders()).toEqual(sites)
}, 60000)

it('DCMP17: учитывает реэкспорт, псевдоним, JSX, createElement и регистрацию; fallback разрешён', () => {
  const root = resolve('src/lib').replaceAll('\\', '/')
  const fixture = new Map([
    [root + '/ui/Checkbox/Checkbox.tsx', 'export const Checkbox = () => null'],
    [
      root + '/ui/barrel.ts',
      "export {Checkbox as Check} from './Checkbox/Checkbox'",
    ],
    [
      root + '/ui/make.ts',
      'export function createElement(target: unknown) {return target}',
    ],
    [
      root + '/ui/consumer.tsx',
      `import {Check as Product} from './barrel'
       import {createElement as element} from './make'
       declare function useUiComponent(role:string, fallback:unknown): any
       const Resolved = useUiComponent('Checkbox',Product)
       export const demo = [<Product />,element(Product),{component:Product},<Resolved />]`,
    ],
  ])
  const options = {
    jsx: ts.JsxEmit.Preserve,
    noLib: true,
    types: [],
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    module: ts.ModuleKind.ESNext,
  }
  const host = ts.createCompilerHost(options)
  host.fileExists = p => fixture.has(p.replaceAll('\\', '/'))
  host.readFile = p => fixture.get(p.replaceAll('\\', '/'))
  const program = ts.createProgram([...fixture.keys()], options, host)
  expect(
    directUiRenders(program, [
      program.getSourceFile(root + '/ui/consumer.tsx')!,
    ]),
  ).toEqual(
    Array(3).fill(
      'ui/consumer.tsx | demo | Checkbox | ui/Checkbox/Checkbox.tsx',
    ),
  )
})
