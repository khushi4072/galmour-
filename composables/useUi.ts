/**
 * Global UI state shared by every component (drawers, modals, toasts, theme).
 * `useState` makes it SSR-safe and a singleton across the app, so any
 * component can call `useUi().openDrawer('bag')` without prop drilling.
 */
export type Toast = { id: number; message: string; action?: { label: string; run: () => void } }
export type Drawer = 'bag' | 'wishlist' | null

export const useUi = () => {
  const drawer = useState<Drawer>('ui-drawer', () => null)
  const paletteOpen = useState('ui-palette', () => false)
  const quickViewId = useState<string | null>('ui-quickview', () => null)
  const toasts = useState<Toast[]>('ui-toasts', () => [])
  const theme = useState<'light' | 'dark'>('ui-theme', () => 'light')

  const openDrawer = (kind: Exclude<Drawer, null>) => { drawer.value = kind }
  const closeDrawer = () => { drawer.value = null }

  const toast = (message: string, action?: Toast['action']) => {
    const id = Date.now() + Math.random()
    toasts.value = [...toasts.value, { id, message, action }]
    setTimeout(() => dismissToast(id), 3200)
  }
  const dismissToast = (id: number) => {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  const applyTheme = (next: 'light' | 'dark') => {
    theme.value = next
    if (import.meta.client) {
      document.documentElement.dataset.theme = next
      localStorage.setItem('gg_theme', next)
    }
  }

  /** Theme switch with a circular "reveal" from the click point (View Transitions API). */
  const toggleTheme = (event?: MouseEvent) => {
    const next = theme.value === 'light' ? 'dark' : 'light'
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!doc.startViewTransition || reduce || !event) {
      applyTheme(next)
      return
    }

    const x = event.clientX
    const y = event.clientY
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    document.documentElement.classList.add('theme-switching')

    const vt = doc.startViewTransition(() => applyTheme(next))
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' }
      )
    })
    ;(vt as any).finished?.then(() => document.documentElement.classList.remove('theme-switching'))
  }

  const initTheme = () => {
    const saved = localStorage.getItem('gg_theme') as 'light' | 'dark' | null
    // white theme by default; dark only if the visitor switched to it
    applyTheme(saved ?? 'light')
  }

  return {
    drawer, paletteOpen, quickViewId, toasts, theme,
    openDrawer, closeDrawer, toast, dismissToast, toggleTheme, initTheme
  }
}
