import { useMemo, useState } from 'react'
import { useCreateTable } from '../../../src/lib/core/useCreateTable'
import { DataGrid } from '../../../src/lib/grid/DataGrid'
import { cellEditing } from '../../../src/lib/plugins/cellEditing'
import type { CellEditorProps } from '../../../src/lib/plugins/cellEditing/types'
import type { RU_LABELS } from '../../../src/lib/stories/__mocks__/localization.ru'

type DemoProps = { locale: 'en' | 'ru'; localization?: typeof RU_LABELS }
const records = [
  { id: 'Atlas', team: 'Design', level: 2 },
  { id: 'Orbit', team: 'Platform', level: 1 },
  { id: 'Nova', team: 'Design', level: 3 },
]

function LevelEditor({ value, label, commit }: CellEditorProps) {
  return (
    <div role="group" aria-label={label}>
      {[1, 2, 3].map(level => (
        <button
          key={level}
          type="button"
          aria-pressed={value === level}
          onClick={() => commit(level)}
        >
          {level}
        </button>
      ))}
    </div>
  )
}

function EditorDemo({ locale, localization }: DemoProps) {
  const ru = locale === 'ru'
  const [custom, setCustom] = useState(false)
  const [data, setData] = useState(records)
  const columns = useMemo(
    () => [
      {
        id: 'project',
        accessorKey: 'id',
        header: ru ? 'Проект' : 'Project',
        size: 110,
      },
      {
        id: 'level',
        accessorKey: 'level',
        header: ru ? 'Уровень' : 'Level',
        dataType: 'number' as const,
        size: 140,
        editor: custom ? LevelEditor : undefined,
      },
    ],
    [ru, custom],
  )
  const table = useCreateTable({
    columns,
    data,
    getRowId: row => row.id,
    locale: ru ? 'ru-RU' : 'en-US',
    plugins: [
      cellEditing({
        canEditCell: ({ column }) => column.id === 'level',
        validate: value =>
          [1, 2, 3].includes(Number(value))
            ? null
            : ru
              ? 'Выберите 1, 2 или 3'
              : 'Choose 1, 2 or 3',
        onCellEdit: ({ rowId, value }) =>
          setData(rows =>
            rows.map(row =>
              row.id === rowId ? { ...row, level: Number(value) } : row,
            ),
          ),
      }),
    ],
  })
  return (
    <>
      <fieldset aria-label={ru ? 'Редактор уровня' : 'Level editor'}>
        <label>
          <input
            type="radio"
            name="level-editor"
            checked={!custom}
            onChange={() => setCustom(false)}
          />
          {ru ? 'Встроенный' : 'Built-in'}
        </label>
        <label>
          <input
            type="radio"
            name="level-editor"
            checked={custom}
            onChange={() => setCustom(true)}
          />
          {ru ? 'Свой компонент' : 'Custom component'}
        </label>
      </fieldset>
      <DataGrid table={table} height={180} localization={localization} />
      <pre>
        <code>
          {custom
            ? "{ accessorKey: 'level', dataType: 'number',\n  editor: LevelEditor }"
            : "{ accessorKey: 'level', dataType: 'number' }"}
        </code>
      </pre>
    </>
  )
}

export async function prepareDemo(
  locale: DemoProps['locale'],
  mode: 'editor' | 'gallery' = 'editor',
) {
  if (mode === 'gallery') {
    const { PluginGallery } = await import('./PluginGallery')
    return <PluginGallery locale={locale} />
  }
  const localization =
    locale === 'ru'
      ? (await import('../../../src/lib/stories/__mocks__/localization.ru'))
          .RU_LABELS
      : undefined
  return <EditorDemo locale={locale} localization={localization} />
}
