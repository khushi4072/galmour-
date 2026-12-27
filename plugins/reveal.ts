/**
 * v-reveal: content glides in once, the first time it scrolls into view.
 * Optional value = delay in ms, for a short stagger: v-reveal="i * 80".
 *
 * Content is visible by default. Only elements still below the screen are hidden,
 * so nothing stays blank without JavaScript, on fast scrolls or with reduced motion.
 * The look lives in assets/css/main.css under [data-reveal].
 */
const stops = new WeakMap<Element, () => void>()

export default defineNuxtPlugin(nuxtApp => {
  nuxtApp.vueApp.directive<HTMLElement, number | undefined>('reveal', {
    getSSRProps: () => ({}),
    mounted(el, { value: delay = 0 }) {
      if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      let done: ReturnType<typeof setTimeout> | undefined
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry) return
        const waiting = el.dataset.reveal === 'wait'
        if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) {
          if (!waiting) el.dataset.reveal = 'wait'
          return
        }
        observer.disconnect()
        if (!waiting) return
        el.style.setProperty('--reveal-delay', `${delay}ms`)
        el.dataset.reveal = 'in'
        // hand the element back to its normal styles (hover effects etc.)
        done = setTimeout(() => { delete el.dataset.reveal }, delay + 1500)
      })
      observer.observe(el)
      stops.set(el, () => { observer.disconnect(); clearTimeout(done) })
    },
    unmounted(el) {
      stops.get(el)?.()
      stops.delete(el)
    }
  })
})
