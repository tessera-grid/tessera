import type { TesseraFeatureEntry } from '../../core/features'
import type { StoryProps } from '../DataGridStory.types'

export const gridTheme = (canvas: HTMLElement) =>
  canvas.querySelector<HTMLElement>('[data-tsr-grid]')!

/** Две выбранные строки — один раз, как только появились строки. */
const selectionDemo: TesseraFeatureEntry = {
  id: 'increasedContrastDemo',
  setup: table => {
    const t = table as {
      getCoreRowModel: () => { rows: unknown[] }
      setRowSelection?: (value: Record<string, boolean>) => void
    }
    let frame = 0
    const apply = () => {
      if (t.getCoreRowModel().rows.length === 0) {
        frame = requestAnimationFrame(apply)
        return
      }
      t.setRowSelection?.({ 'item-id-1': true, 'item-id-2': true })
    }
    apply()
    return () => cancelAnimationFrame(frame)
  },
}

export const args: Partial<StoryProps> = {
  contrast: 'more',
  dataNesting: 'nested',
  enableRowExpanding: true,
  enableTreeLines: true,
  initialExpanded: true,
  enableRowSelection: true,
  enableColumnPinning: true,
  enableColumnSorting: true,
  enableKeyboardNavigation: true,
  enableHeaderActionMenu: true,
  enableColumnVisibility: true,
  extraPlugins: [selectionDemo],
  columnCount: 8,
  dataCount: 40,
  containerHeight: '560',
  height: '460',
  maxHeight: '460',
}

export const selectedRow = (root: HTMLElement) =>
  root.querySelector<HTMLElement>('.data-grid__body-row[data-selected="true"]')

/** Первый непрозрачный фон от узла вверх. */
const backgroundOf = (el: HTMLElement | null): string => {
  for (; el; el = el.parentElement) {
    const bg = getComputedStyle(el).backgroundColor
    if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg
  }
  return 'white'
}

const luminance = ([r, g, b]: Uint8ClampedArray) => {
  const linear = (c: number) =>
    c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4
  return 0.2126 * linear(r!) + 0.7152 * linear(g!) + 0.0722 * linear(b!)
}

/** Контраст цвета (любой записи, с прозрачностью) к фону грида. */
export const contrastToBg = (root: HTMLElement, color: string) => {
  const ctx = document.createElement('canvas').getContext('2d')!
  const pixel = (...colors: string[]) => {
    for (const fill of colors) {
      ctx.fillStyle = fill
      ctx.fillRect(0, 0, 1, 1)
    }
    return ctx.getImageData(0, 0, 1, 1).data
  }
  const bg = backgroundOf(gridTheme(root))
  const [a, b] = [luminance(pixel(bg, color)), luminance(pixel(bg))]
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

/** Заливка состояния строки — слой `--tsr-row-state` (ADR 0126). */
export const rowStateColor = (row: HTMLElement) =>
  getComputedStyle(row).getPropertyValue('--tsr-row-state')

export const forcedColors = () => matchMedia('(forced-colors: active)').matches
