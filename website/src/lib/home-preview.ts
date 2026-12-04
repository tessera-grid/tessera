/** Даём навигации закончить движение до монтирования интерактивных таблиц. */
export async function waitForHomeNavigation() {
  await new Promise<void>(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  )
  const indicator = document.querySelector(
    '.sections [data-segments-indicator]',
  )
  await Promise.allSettled(
    (indicator?.getAnimations() ?? []).map(animation => animation.finished),
  )
}
