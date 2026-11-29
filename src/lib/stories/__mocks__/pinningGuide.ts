/** Wait for a guide action without starting a nested React test transaction. */
export const checkStep = async <T>(read: () => T): Promise<T> => {
  const until = performance.now() + 5000
  for (;;) {
    try {
      return read()
    } catch (error) {
      if (performance.now() >= until) throw error
      // eslint-disable-next-line no-await-in-loop
      await new Promise(resolve => setTimeout(resolve, 20))
    }
  }
}

export const setSearch = (input: HTMLElement, value: string) => {
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )!.set!.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}
