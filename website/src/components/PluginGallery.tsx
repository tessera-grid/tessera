import { useEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { IconButton } from '../../../src/lib/ui/IconButton'
import { useIcons } from '../../../src/lib/ui/icons'
import { pluginCards } from '../lib/plugin-cards'
import styles from './PluginGallery.module.css'

// Measure between matching cards so the wrap includes the gap, even at fractional zoom.
function cycleWidth(track: HTMLElement) {
  return (
    track.children[pluginCards.length].getBoundingClientRect().left -
    track.children[0].getBoundingClientRect().left
  )
}

function advance(track: HTMLElement, direction: number) {
  const first = track.children[0] as HTMLElement
  const second = track.children[1] as HTMLElement
  const step = second.offsetLeft - first.offsetLeft
  const width = cycleWidth(track)
  if (!width) return
  let start = track.scrollLeft % width
  if (direction < 0 && start < step) start += width
  track.scrollLeft = start
  track.scrollTo({
    left: start + direction * step,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth',
  })
}

export function PluginGallery({ locale }: { locale: 'en' | 'ru' }) {
  const track = useRef<HTMLDivElement>(null)
  const { previousPage: Previous, nextPage: Next } = useIcons()
  const ru = locale === 'ru'

  useEffect(() => {
    const viewport = track.current!
    const gallery = viewport.parentElement!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let width = cycleWidth(viewport)
    let frame = 0
    let visible = false
    let previous = 0
    let position = viewport.scrollLeft
    const tick = (now: number) => {
      if (previous && width > 0) {
        position = (position + Math.min(now - previous, 64) * 0.032) % width
        viewport.scrollLeft = position
      }
      previous = now
      frame = requestAnimationFrame(tick)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      previous = 0
      position = viewport.scrollLeft
      if (
        visible &&
        !document.hidden &&
        !motion.matches &&
        !gallery.matches(':hover, :focus-within, :active')
      ) {
        frame = requestAnimationFrame(tick)
      }
    }
    const resize = new ResizeObserver(() => {
      width = cycleWidth(viewport)
      sync()
    })
    resize.observe(viewport)
    resize.observe(viewport.children[0])
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(gallery)
    const events = [
      'pointerenter',
      'pointerleave',
      'pointerdown',
      'pointerup',
      'pointercancel',
      'focusin',
      'focusout',
    ]
    const afterEvent = () => queueMicrotask(sync)
    events.forEach(event => gallery.addEventListener(event, afterEvent))
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      visible = false
      observer.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      events.forEach(event => gallery.removeEventListener(event, afterEvent))
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return (
    <div
      className={styles.gallery}
      role="region"
      aria-label={ru ? 'Галерея плагинов' : 'Plugin gallery'}
    >
      <IconButton
        shape="square"
        className={styles.arrow}
        aria-label={ru ? 'Предыдущий плагин' : 'Previous plugin'}
        onClick={() => advance(track.current!, -1)}
      >
        <Previous width={24} height={24} />
      </IconButton>
      <div className={styles.track} ref={track}>
        {[...pluginCards, ...pluginCards].map(
          ({ id, guide, icon: Icon, tone, ...copy }, index) => (
            <a
              key={index}
              aria-hidden={index >= pluginCards.length || undefined}
              tabIndex={index >= pluginCards.length ? -1 : undefined}
              className={styles.card}
              href={`./${guide}/#${id.toLowerCase()}`}
            >
              <span className={styles.icon} data-tone={tone}>
                <Icon size={24} aria-hidden="true" />
              </span>
              <ArrowRight
                size={15}
                className={styles.linkArrow}
                aria-hidden="true"
              />
              <strong>{copy[locale].title}</strong>
              <span className={styles.description}>
                {copy[locale].description}
              </span>
            </a>
          ),
        )}
      </div>
      <IconButton
        shape="square"
        className={styles.arrow}
        aria-label={ru ? 'Следующий плагин' : 'Next plugin'}
        onClick={() => advance(track.current!, 1)}
      >
        <Next width={24} height={24} />
      </IconButton>
    </div>
  )
}
