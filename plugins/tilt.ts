/**
 * v-tilt: gives an element depth by leaning it a few degrees towards the mouse.
 * Optional value = strongest lean in degrees: v-tilt="4" (default 7).
 *
 * Only writes CSS variables; assets/css/main.css ([data-tilt]) does the moving:
 *   --rx, --ry  lean in degrees     --mx, --my  mouse position from -1 to 1
 * Off for touch screens and for visitors who prefer reduced motion.
 */
const stops = new WeakMap<Element, () => void>()

export default defineNuxtPlugin(nuxtApp => {
  nuxtApp.vueApp.directive<HTMLElement, number | undefined>('tilt', {
    getSSRProps: () => ({ 'data-tilt': '' }),
    mounted(el, { value: max = 7 }) {
      el.dataset.tilt = ''
      if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
      let frame = 0
      const set = (x: number, y: number) => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => {
          el.style.setProperty('--mx', x.toFixed(3))
          el.style.setProperty('--my', y.toFixed(3))
          el.style.setProperty('--rx', `${(-y * max).toFixed(2)}deg`)
          el.style.setProperty('--ry', `${(x * max).toFixed(2)}deg`)
        })
      }
      // measure the parent: it never moves, so the lean can't feed back into itself
      const area = el.parentElement ?? el
      const move = (e: PointerEvent) => {
        const r = area.getBoundingClientRect()
        const clamp = (n: number) => Math.max(-1, Math.min(1, n))
        set(clamp(((e.clientX - r.left) / r.width) * 2 - 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1))
      }
      const leave = () => set(0, 0)
      area.addEventListener('pointermove', move, { passive: true })
      area.addEventListener('pointerleave', leave)
      stops.set(el, () => {
        cancelAnimationFrame(frame)
        area.removeEventListener('pointermove', move)
        area.removeEventListener('pointerleave', leave)
      })
    },
    unmounted(el) {
      stops.get(el)?.()
      stops.delete(el)
    }
  })
})
