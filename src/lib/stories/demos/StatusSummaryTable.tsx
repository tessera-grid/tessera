import { useMemo, useState } from 'react'
import type { ColumnPinningState } from '@tanstack/react-table'
import { DataGrid, useCreateTable } from '../../../index'
import {
  columnSorting,
  columnFiltering,
  columnVisibility,
  headerActionMenu,
  rowPinning,
  rowActions,
  rowActionMenu,
  rowSelection,
  statusSummary,
  type StatusSummaryOptions,
  columnAggregation,
  columnPinning,
  infiniteScroll,
  pagination,
  quickSearch,
  rowGrouping,
  rowExpandingModel,
} from '../../../plugins'
import { useStoryLocale } from '../__mocks__/storyLocale'
import { RU_LABELS } from '../__mocks__/localization.ru'
import { componentTableHeight } from './componentDirectory'

const countryCodes: [
  code: string,
  iso3: string,
  numericCode: string,
  currency: string,
][] = [
  ['AR', 'ARG', '032', 'ARS'],
  ['AT', 'AUT', '040', 'EUR'],
  ['AU', 'AUS', '036', 'AUD'],
  ['BE', 'BEL', '056', 'EUR'],
  ['BR', 'BRA', '076', 'BRL'],
  ['CA', 'CAN', '124', 'CAD'],
  ['CH', 'CHE', '756', 'CHF'],
  ['CL', 'CHL', '152', 'CLP'],
  ['CN', 'CHN', '156', 'CNY'],
  ['CZ', 'CZE', '203', 'CZK'],
  ['DE', 'DEU', '276', 'EUR'],
  ['DK', 'DNK', '208', 'DKK'],
  ['ES', 'ESP', '724', 'EUR'],
  ['FI', 'FIN', '246', 'EUR'],
  ['FR', 'FRA', '250', 'EUR'],
  ['GB', 'GBR', '826', 'GBP'],
  ['GR', 'GRC', '300', 'EUR'],
  ['IE', 'IRL', '372', 'EUR'],
  ['IN', 'IND', '356', 'INR'],
  ['IT', 'ITA', '380', 'EUR'],
  ['JP', 'JPN', '392', 'JPY'],
  ['KR', 'KOR', '410', 'KRW'],
  ['MX', 'MEX', '484', 'MXN'],
  ['NL', 'NLD', '528', 'EUR'],
  ['NO', 'NOR', '578', 'NOK'],
  ['NZ', 'NZL', '554', 'NZD'],
  ['PL', 'POL', '616', 'PLN'],
  ['PT', 'PRT', '620', 'EUR'],
  ['SE', 'SWE', '752', 'SEK'],
  ['SG', 'SGP', '702', 'SGD'],
  ['TR', 'TUR', '792', 'TRY'],
  ['US', 'USA', '840', 'USD'],
  ['AD', 'AND', '020', 'EUR'],
  ['AL', 'ALB', '008', 'ALL'],
  ['BA', 'BIH', '070', 'BAM'],
  ['BG', 'BGR', '100', 'EUR'],
  ['BO', 'BOL', '068', 'BOB'],
  ['BS', 'BHS', '044', 'BSD'],
  ['BY', 'BLR', '112', 'BYN'],
  ['CO', 'COL', '170', 'COP'],
  ['CR', 'CRI', '188', 'CRC'],
  ['CU', 'CUB', '192', 'CUP'],
  ['DO', 'DOM', '214', 'DOP'],
  ['EC', 'ECU', '218', 'USD'],
  ['EE', 'EST', '233', 'EUR'],
  ['GT', 'GTM', '320', 'GTQ'],
  ['HR', 'HRV', '191', 'EUR'],
  ['HU', 'HUN', '348', 'HUF'],
  ['ID', 'IDN', '360', 'IDR'],
  ['IS', 'ISL', '352', 'ISK'],
  ['JM', 'JAM', '388', 'JMD'],
  ['LA', 'LAO', '418', 'LAK'],
  ['LT', 'LTU', '440', 'EUR'],
  ['LU', 'LUX', '442', 'EUR'],
  ['LV', 'LVA', '428', 'EUR'],
  ['MT', 'MLT', '470', 'EUR'],
  ['MY', 'MYS', '458', 'MYR'],
  ['PA', 'PAN', '591', 'PAB'],
  ['PE', 'PER', '604', 'PEN'],
  ['PH', 'PHL', '608', 'PHP'],
  ['PY', 'PRY', '600', 'PYG'],
  ['RO', 'ROU', '642', 'RON'],
  ['RS', 'SRB', '688', 'RSD'],
  ['SI', 'SVN', '705', 'EUR'],
  ['SK', 'SVK', '703', 'EUR'],
  ['TH', 'THA', '764', 'THB'],
  ['UY', 'URY', '858', 'UYU'],
  ['VN', 'VNM', '704', 'VND'],
]
function countryDirectory(locale: 'ru' | 'en') {
  const names = new Intl.DisplayNames([locale], { type: 'region' })
  const currencies = new Intl.DisplayNames([locale], { type: 'currency' })
  const french = new Intl.DisplayNames(['fr'], { type: 'region' })
  const spanish = new Intl.DisplayNames(['es'], { type: 'region' })
  const german = new Intl.DisplayNames(['de'], { type: 'region' })
  const regions = [
    [
      'Америка',
      'Americas',
      'AR BR CA CL MX US BO BS CO CR CU DO EC GT JM PA PE PY UY',
    ],
    ['Азия', 'Asia', 'CN IN JP KR SG TR ID LA MY PH TH VN'],
    ['Океания', 'Oceania', 'AU NZ'],
  ] as const
  return {
    columns: [
      {
        accessorKey: 'name',
        header: locale === 'ru' ? 'Страна' : 'Country',
        flex: 2,
        minSize: 150,
      },
      {
        accessorKey: 'code',
        header: locale === 'ru' ? 'Код страны' : 'Country code',
        flex: 1,
        minSize: 120,
      },
      { accessorKey: 'iso3', header: 'ISO 3166-1 alpha-3' },
      {
        accessorKey: 'numericCode',
        header: locale === 'ru' ? 'Числовой код ISO' : 'ISO numeric code',
        size: 160,
      },
      {
        accessorKey: 'currency',
        header: locale === 'ru' ? 'Код валюты' : 'Currency code',
        size: 150,
      },
      {
        accessorKey: 'domain',
        header: locale === 'ru' ? 'Национальный домен' : 'Country domain',
        size: 180,
      },
      {
        accessorKey: 'currencyName',
        header: locale === 'ru' ? 'Название валюты' : 'Currency name',
        size: 240,
      },
      {
        accessorKey: 'frenchName',
        header: locale === 'ru' ? 'Название на французском' : 'Name in French',
        size: 240,
      },
      {
        accessorKey: 'spanishName',
        header: locale === 'ru' ? 'Название на испанском' : 'Name in Spanish',
        size: 240,
      },
      {
        accessorKey: 'germanName',
        header: locale === 'ru' ? 'Название на немецком' : 'Name in German',
        size: 240,
      },
      {
        accessorKey: 'region',
        header: locale === 'ru' ? 'Часть света' : 'Region',
        size: 180,
      },
      {
        accessorKey: 'countries',
        header: locale === 'ru' ? 'Число стран' : 'Country count',
        size: 200,
      },
    ],
    data: countryCodes.map(([code, iso3, numericCode, currency]) => {
      const region = regions.find(([, , countries]) =>
        countries.split(' ').includes(code),
      ) ?? ['Европа', 'Europe']
      return {
        code,
        iso3,
        numericCode,
        currency,
        currencyName: currencies.of(currency),
        frenchName: french.of(code),
        spanishName: spanish.of(code),
        germanName: german.of(code),
        domain: code === 'GB' ? '.uk' : '.' + code.toLowerCase(),
        name: names.of(code) ?? code,
        region: region[locale === 'ru' ? 0 : 1],
        countries: 1,
      }
    }),
  }
}
const directories = { ru: countryDirectory('ru'), en: countryDirectory('en') }
const features = (filtered: boolean) => [
  rowSelection({ initialRowSelection: { AR: true, AT: true } }),
  columnSorting({ initialSorting: [{ id: 'name', desc: false }] }),
  columnFiltering({
    initialColumnFilters: filtered
      ? [{ id: 'code', value: { operator: 'contains', value: 'A' } }]
      : [],
  }),
  columnVisibility(),
  headerActionMenu(),
  rowPinning({ initialRowPinning: { top: ['CA', 'DE'], bottom: [] } }),
  rowActions(),
  rowActionMenu(),
  columnPinning(),
  rowGrouping({ initialGrouping: filtered ? ['region'] : [] }),
  rowExpandingModel({ initialExpanded: true }),
  columnAggregation({ initialColumnAggregations: { countries: 'sum' } }),
  quickSearch({ initialGlobalFilter: filtered ? 'a' : '' }),
]
type SummaryProps = Pick<
  StatusSummaryOptions,
  'order' | 'preview' | 'maxPreview'
> & { mode?: 'client' | 'pagination' | 'infinite' }
export function StatusSummaryTable(props: SummaryProps) {
  return <SummaryGrid key={props.mode} {...props} />
}
function SummaryGrid({
  mode = 'client',
  order,
  preview,
  maxPreview,
}: SummaryProps) {
  const locale = useStoryLocale()
  const [columnVisibilityState, setColumnVisibility] = useState<
    Record<string, boolean>
  >({ code: false })
  const [columnPinningState, setColumnPinning] = useState<ColumnPinningState>({
    start: ['region', 'code'],
    end: ['countries'],
  })
  const [limit, setLimit] = useState(24)
  const directory = directories[locale]
  const data = useMemo(
    () =>
      mode === 'infinite' ? directory.data.slice(0, limit) : directory.data,
    [mode, directory, limit],
  )
  const table = useCreateTable({
    ...directory,
    data,
    rowCount: countryCodes.length,
    totalRowCount: countryCodes.length,
    state: {
      columnVisibility: columnVisibilityState,
      columnPinning: columnPinningState,
    },
    handlers: {
      onColumnVisibilityChange: setColumnVisibility,
      onColumnPinningChange: setColumnPinning,
    },
    getRowId: row => row.code,
    locale: locale === 'ru' ? 'ru-RU' : 'en-US',
    plugins: [
      ...features(mode === 'client'),
      ...(mode === 'pagination'
        ? [pagination({ initialPageSize: 10 })]
        : mode === 'infinite'
          ? [
              infiniteScroll({
                threshold: 0,
                hasMore: limit < directory.data.length,
                onLoadMore: () => setLimit(n => n + 24),
              }),
            ]
          : []),
      statusSummary({ order, preview, maxPreview }),
    ],
  })
  return (
    <DataGrid
      table={table}
      height={componentTableHeight}
      localization={locale === 'ru' ? RU_LABELS : undefined}
    />
  )
}
