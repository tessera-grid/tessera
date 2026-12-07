import ts from 'typescript'
import { relative, resolve } from 'node:path'

const root = resolve('src/lib')
const directories = ['grid', 'plugins', 'shared', 'ui']
const filePath = (file: string) => relative(root, file).replaceAll('\\', '/')
/** Каталоги реализаций общих ролей: их внутренние части — устройство роли (ADR 0243). */
const ROLE_DIRS = ['ui/Checkbox/', 'ui/IconButton/', 'ui/Button/', 'ui/Switch/']
const roleDirOf = (path: string) => ROLE_DIRS.find(dir => path.startsWith(dir))

/**
 * Производные кнопки (ADR 0128): обёртки размещения общей роли. Их вывод — не обход, если
 * обёртка сама берёт роль через `useUiComponent`. Остальные компоненты кита — будущие роли.
 */
const ROLE_WRAPPERS = new Map([
  ['Alert', 'Alert'],
  ['Bubble', 'Bubble'],
  ['CellButton', 'IconButton'],
  ['CellIssue', 'CellIssue'],
  ['ExpandButton', 'IconButton'],
  ['GroupButton', 'IconButton'],
  ['LinearProgress', 'LinearProgress'],
  ['PinButton', 'IconButton'],
  ['RowButton', 'IconButton'],
  ['SimpleCellButton', 'IconButton'],
  ['Skeleton', 'Skeleton'],
  ['SortButton', 'IconButton'],
  ['StatusBarCount', 'StatusBarCount'],
  ['StatusIcon', 'StatusIcon'],
  ['ToolbarButton', 'ToolbarButton'],
])

/** Берёт ли объявление роль через `useUiComponent`. */
function resolvesRole(declaration: ts.Node, role: string | undefined): boolean {
  if (!role) return false
  let found = false
  const visit = (node: ts.Node) => {
    if (found) return
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0]) &&
      node.arguments[0].text === role &&
      (node.expression.text === 'useUiComponent' ||
        node.expression.text === 'useOptionalUiComponent')
    ) {
      found = true
      return
    }
    ts.forEachChild(node, visit)
  }
  visit(declaration)
  return found
}

/** Direct consumers of UI components, resolved to declarations across imports and barrels. */
export function directUiRenders(
  program: ts.Program,
  sources: readonly ts.SourceFile[],
) {
  const checker = program.getTypeChecker()
  const sites: string[] = []
  const exportsByFile = new Map<ts.SourceFile, Set<ts.Symbol>>()
  function exported(source: ts.SourceFile, symbol: ts.Symbol) {
    let symbols = exportsByFile.get(source)
    if (!symbols) {
      const module = checker.getSymbolAtLocation(source)
      symbols = new Set(
        module
          ? checker
              .getExportsOfModule(module)
              .map(entry =>
                entry.flags & ts.SymbolFlags.Alias
                  ? checker.getAliasedSymbol(entry)
                  : entry,
              )
          : [],
      )
      exportsByFile.set(source, symbols)
    }
    return symbols.has(symbol)
  }
  for (const source of sources) {
    function visit(node: ts.Node, owner: string) {
      if (
        (ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node)) &&
        node.name &&
        ts.isIdentifier(node.name)
      ) {
        owner = node.name!.getText(source)
      }
      let target: ts.Node | undefined
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node))
        target = node.tagName
      if (ts.isCallExpression(node)) {
        let callee = checker.getSymbolAtLocation(node.expression)
        if (callee && callee.flags & ts.SymbolFlags.Alias)
          callee = checker.getAliasedSymbol(callee)
        if (callee?.name === 'createElement') target = node.arguments[0]
      }
      if (
        ts.isPropertyAssignment(node) &&
        node.name.getText(source) === 'component'
      )
        target = node.initializer
      if (target) {
        let symbol = checker.getSymbolAtLocation(target)
        if (symbol && symbol.flags & ts.SymbolFlags.Alias)
          symbol = checker.getAliasedSymbol(symbol)
        const declaration = symbol?.valueDeclaration
        if (declaration) {
          const path = filePath(declaration.getSourceFile().fileName)
          if (
            path.startsWith('ui/') &&
            exported(declaration.getSourceFile(), symbol!) &&
            /^[A-Z][a-z]/.test(symbol!.name) &&
            path.endsWith('.tsx') &&
            !path.startsWith('ui/icons/') &&
            path !== 'ui/components.tsx' &&
            !path.startsWith('ui/theme/') &&
            !(
              roleDirOf(path) &&
              roleDirOf(path) === roleDirOf(filePath(source.fileName))
            ) &&
            !resolvesRole(declaration, ROLE_WRAPPERS.get(symbol!.name))
          ) {
            sites.push(
              filePath(source.fileName) +
                ' | ' +
                owner +
                ' | ' +
                symbol!.name +
                ' | ' +
                path,
            )
          }
        }
      }
      ts.forEachChild(node, child => visit(child, owner))
    }
    visit(source, 'module')
  }
  return sites.sort()
}

export function currentUiRenders() {
  const files = directories.flatMap(dir =>
    ts.sys.readDirectory(
      resolve(root, dir),
      ['.ts', '.tsx'],
      ['**/__tests__/**'],
    ),
  )
  const program = ts.createProgram(files, {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    noLib: true,
    types: [],
    skipLibCheck: true,
  })
  const paths = new Set(files.map(filePath))
  return directUiRenders(
    program,
    program.getSourceFiles().filter(s => paths.has(filePath(s.fileName))),
  )
}
