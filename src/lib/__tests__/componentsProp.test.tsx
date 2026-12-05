/**
 * Тип карты компонентов (ADR 0243, DCMP13). Адаптер собирается только из публичных входов
 * пакета; требование проверяет компилятор: лишняя директива `@ts-expect-error` роняет
 * `npm run typecheck`.
 * Запуск: npx vitest run --config vitest.node.config.ts componentsProp
 */
import { forwardRef } from 'react'
import { describe, expect, it } from 'vitest'

import { DataGrid } from '../../index'
import { rowSelection } from '../../plugins'
import type { CheckboxProps, UiRoleProps } from '../../ui'

const table = null as never

// Адаптер держит ref на своём узле фокуса — `input` — без приведения типа.
const AppCheckbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function AppCheckbox({ checked, label, onCheckedChange }, ref) {
    return (
      <input
        ref={ref}
        type="checkbox"
        aria-label={label}
        checked={checked}
        onChange={event =>
          onCheckedChange?.(event.target.checked, event.nativeEvent)
        }
      />
    )
  },
)
const AppButton = forwardRef<HTMLButtonElement, UiRoleProps['IconButton']>(
  function AppButton({ label, children, onClick }, ref) {
    return (
      <button ref={ref} type="button" aria-label={label} onClick={onClick}>
        {children}
      </button>
    )
  },
)
const AppMenuContent = ({ label }: UiRoleProps['MenuItemContent']) => (
  <span>{label}</span>
)
const InvalidTarget = forwardRef<string, CheckboxProps>(() => null)
/** Адаптер, которому нужен проп, которого роль не передаёт. */
const NeedsTone = (props: { tone: 'brand'; checked: boolean }) => (
  <input type="checkbox" readOnly checked={props.checked} />
)

describe('Тип карты components', () => {
  it('DCMP13: публичные импорты принимают components с ключами ролей в PascalCase, адаптер с ref на свой узел (input, button) без приведения и rowSelection({ components: { HeaderCheckbox } }); произвольный ключ, ошибочный регистр и несовместимые пропы адаптера отклоняются при компиляции', () => {
    const elements = [
      <DataGrid
        table={table}
        components={{
          Checkbox: AppCheckbox,
          IconButton: AppButton,
          MenuItemContent: AppMenuContent,
        }}
      />,
      <DataGrid table={table} components={{}} />,
      // @ts-expect-error — ref должен указывать на HTML-элемент фокуса
      <DataGrid table={table} components={{ Checkbox: InvalidTarget }} />,
      // @ts-expect-error — роли с таким именем нет
      <DataGrid table={table} components={{ Chekbox: AppCheckbox }} />,
      // @ts-expect-error — ключ роли пишется в PascalCase
      <DataGrid table={table} components={{ checkbox: AppCheckbox }} />,
      // @ts-expect-error — адаптеру нужен проп, которого роль Checkbox не передаёт
      <DataGrid table={table} components={{ Checkbox: NeedsTone }} />,
    ]
    const plugins = [
      rowSelection({ components: { HeaderCheckbox: AppCheckbox } }),
      // @ts-expect-error — у rowSelection нет локальной роли Header
      rowSelection({ components: { Header: AppCheckbox } }),
      // @ts-expect-error — локальная роль принимает только адаптер Checkbox
      rowSelection({ components: { HeaderCheckbox: NeedsTone } }),
    ]
    expect(elements).toHaveLength(6)
    expect(plugins).toHaveLength(3)
  })
})
