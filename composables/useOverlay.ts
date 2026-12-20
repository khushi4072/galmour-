/**
 * Behaviour every modal / drawer needs, in one place:
 *  - Escape closes it
 *  - the page behind stops scrolling
 *  - focus moves into the panel, and returns to the trigger on close
 */
export const useOverlay = (isOpen: Readonly<Ref<boolean>>, close: () => void, panel: Ref<HTMLElement | null>) => {
  let lastFocused: HTMLElement | null = null

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close()
    // simple focus trap: keep Tab inside the panel
    if (e.key === 'Tab' && panel.value) {
      const items = panel.value.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      if (!items.length) return
      const first = items[0]!
      const last = items[items.length - 1]!
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
  }

  watch(isOpen, async open => {
    if (!import.meta.client) return
    if (open) {
      lastFocused = document.activeElement as HTMLElement
      document.documentElement.style.overflow = 'hidden'
      window.addEventListener('keydown', onKey)
      await nextTick()
      panel.value?.querySelector<HTMLElement>('[autofocus], input, button')?.focus()
    } else {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      lastFocused?.focus?.()
    }
  })

  onBeforeUnmount(() => {
    if (import.meta.client) window.removeEventListener('keydown', onKey)
  })
}
