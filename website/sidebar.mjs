// Боковое меню сайта документации (ADR 0113, DC4).

import { typeDocSidebarGroup } from 'starlight-typedoc'

/** Метка раздела API: группу заполняет `starlight-typedoc`. */
export const API_LABEL = 'API reference'

const group = (label, ru, items) => ({ label, translations: { ru }, items })

const page = (slug, label, ru) => ({ slug, label, translations: { ru } })

export const sidebar = [
  group('Getting started', 'Начало работы', [
    'getting-started/introduction',
    'getting-started/installation',
    'getting-started/quick-start',
  ]),
  group('Table fundamentals', 'Основы таблицы', [
    'core/overview',
    'core/data',
    'features/columns',
    'features/rows',
    'features/cells',
    'core/state',
    page('plugin-authoring/overview', 'Writing plugins', 'Создание плагинов'),
    page('resources/overview', 'Resources', 'Ресурсы'),
  ]),
  group('Working with data', 'Работа с данными', [
    'data/loading',
    'features/data',
    'data/sorting',
    'data/filtering',
    'data/pagination',
  ]),
  group('Table display', 'Отображение таблицы', [
    'display/sizing',
    'display/headers',
    'display/panels',
    'display/layout',
    group('Customization', 'Настройка', [
      page('customization/overview', 'Themes and icons', 'Темы и иконки'),
      page('customization/css-variables', 'CSS variables', 'CSS-переменные'),
      page(
        'customization/localization-keys',
        'Localization keys',
        'Ключи локализации',
      ),
      page('customization/icons', 'Icon reference', 'Справочник иконок'),
    ]),
    page('accessibility/overview', 'Accessibility', 'Доступность'),
  ]),
  typeDocSidebarGroup,
]
