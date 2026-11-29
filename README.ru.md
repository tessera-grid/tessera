<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/readme/banner-color-dark.svg">
  <img src="brand/readme/banner-color-light.svg" alt="Tessera" width="100%">
</picture>

<h1>Tessera</h1>

**Ваша таблица, ваши компоненты, ваши правила.**

Настройте внешний вид под себя, выберите, как показывать и править данные в ячейках, решите,
насколько гибкими будут колонки и строки, подключите готовые плагины или напишите свои. Остальное
Tessera берёт на себя.

## Обзор

Tessera — библиотека таблиц для React поверх TanStack Table. Она даёт готовую таблицу со
встроенным интерфейсом и расширяемой моделью данных.

- **Совместимость.** Tessera работает с React 18 и 19.
- **Виртуализация строк и колонок.** Через TanStack Virtual таблица рисует только видимую часть
  данных.
- **Данные на клиенте или на сервере.** Работайте с локальными данными сразу или грузите их с
  сервера блоками.
- **Настраиваемое поведение и вид.** Выбирайте, какие действия доступны колонкам, строкам и
  ячейкам: сортировка, порядок, видимость и другое.
- **Встроенный UI-кит.** Используйте и настраивайте готовые компоненты.

## Установка

```bash
npm install @tessera-grid/tessera
```

## Простое использование

```tsx
import { DataGrid, useCreateTable } from '@tessera-grid/tessera'
import { columnSizing, columnSorting } from '@tessera-grid/tessera/plugins'

const plugins = [columnSorting(), columnSizing()] as const

export const People = ({ columns, people }) => {
  const table = useCreateTable({ columns, data: people, plugins: [...plugins] })

  return <DataGrid table={table} height={400} />
}
```

## Исследуйте

Узнайте больше о Tessera в [разделе документации](https://tessera-grid.github.io/ru/).

## Попробуйте сами

Все возможности — в [интерактивных историях Storybook](https://master--6ace36e34624f121dc46dd4d.chromatic.com/?globals=locale:ru;theme:system).

## Используйте без ограничений

<table>
  <tr>
    <td><a href="https://master--6ace36e34624f121dc46dd4d.chromatic.com/?path=/story/tessera-datagrid-data-loading-server-row-model--server-row-model-playground&amp;globals=locale:ru;theme:system">Серверная модель строк</a></td>
    <td>Загружайте и кэшируйте строки блоками по мере прокрутки. Строки можно группировать на сервере.</td>
  </tr>
  <tr>
    <td><a href="https://master--6ace36e34624f121dc46dd4d.chromatic.com/?path=/story/tessera-datagrid-rows-grouping--row-grouping-playground&amp;globals=locale:ru;theme:system">Группировка и агрегация строк</a></td>
    <td>Группируйте строки по значениям в колонках и рассчитывайте итоги для каждой группы.</td>
  </tr>
  <tr>
    <td><a href="https://master--6ace36e34624f121dc46dd4d.chromatic.com/?path=/story/tessera-datagrid-cells-selection--cell-selection-range&amp;globals=locale:ru;theme:system">Выделение диапазона и вставка из буфера обмена</a></td>
    <td>Выделяйте прямоугольный диапазон и вставляйте значения сразу в несколько ячеек.</td>
  </tr>
  <tr>
    <td><a href="https://master--6ace36e34624f121dc46dd4d.chromatic.com/?path=/story/tessera-datagrid-export--export-excel&amp;globals=locale:ru;theme:system">Экспорт в Excel</a></td>
    <td>Скачивайте данные таблицы в формате Excel (<code>.xlsx</code>).</td>
  </tr>
</table>

## Другие языки

[English](./README.md)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/mark/mark-color-dark-bg.svg">
    <img src="brand/mark/mark-color-light-bg.svg" alt="Tessera" width="48" height="48">
  </picture>
</p>
