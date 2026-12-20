<template>
  <!-- A trailing cursor ring and magnetic buttons. Mouse only: never on touch or reduced motion. -->
  <div v-if="enabled" ref="ring" class="cursor" :class="[state, { hidden }]" aria-hidden="true">
    <span class="cursor__label">{{ label }}</span>
  </div>
</template>

<script setup lang="ts">
const enabled = ref(false)
const ring = ref<HTMLElement | null>(null)
const state = ref<'' | 'is-link' | 'is-label' | 'is-down'>('')
const label = ref('')
const hidden = ref(true)

/* pointer target, smoothed ring position, and the element currently being pulled */
let tx = 0, ty = 0, x = 0, y = 0, raf = 0
let magnet: HTMLElement | null = null
let mx = 0, my = 0, mtx = 0, mty = 0
const released: { el: HTMLElement; x: number; y: number }[] = []

const MAGNETIC = '.btn, .icon-btn, [data-magnetic]'

const onMove = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return
  tx = e.clientX; ty = e.clientY
  hidden.value = false

  const target = e.target as Element | null
  const labelled = target?.closest<HTMLElement>('[data-cursor]')
  const link = target?.closest('a, button, [role="tab"], input, label, summary')
  label.value = labelled?.dataset.cursor ?? ''
  state.value = labelled ? 'is-label' : link ? 'is-link' : ''

  const next = target?.closest<HTMLElement>(MAGNETIC) ?? null
  if (next !== magnet) {
    if (magnet) released.push({ el: magnet, x: mx, y: my })
    magnet = next; mx = 0; my = 0
  }
  if (magnet) {
    const r = magnet.getBoundingClientRect()
    mtx = (e.clientX - (r.left + r.width / 2)) * 0.35
    mty = (e.clientY - (r.top + r.height / 2)) * 0.35
  }
}

const loop = () => {
  x += (tx - x) * 0.2
  y += (ty - y) * 0.2
  if (ring.value) ring.value.style.transform = `translate3d(${x}px, ${y}px, 0)`

  if (magnet) {
    mx += (mtx - mx) * 0.2; my += (mty - my) * 0.2
    magnet.style.translate = `${mx.toFixed(2)}px ${my.toFixed(2)}px`
  }
  // buttons the pointer just left spring back to rest
  for (let i = released.length - 1; i >= 0; i--) {
    const m = released[i]!
    m.x *= 0.82; m.y *= 0.82
    if (Math.abs(m.x) + Math.abs(m.y) < 0.2) { m.el.style.translate = ''; released.splice(i, 1) }
    else m.el.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`
  }
  raf = requestAnimationFrame(loop)
}

const onDown = () => { if (state.value !== 'is-label') state.value = 'is-down' }
const onLeave = () => { hidden.value = true }

onMounted(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  enabled.value = true
  addEventListener('pointermove', onMove, { passive: true })
  addEventListener('pointerdown', onDown, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  raf = requestAnimationFrame(loop)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  removeEventListener('pointermove', onMove)
  removeEventListener('pointerdown', onDown)
  document.documentElement.removeEventListener('pointerleave', onLeave)
})
</script>

<style scoped>
.cursor {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 900;
  pointer-events: none;
  will-change: transform;
}
/* the visible disc is a pseudo-element, so size changes never fight the JS transform */
.cursor::before {
  content: '';
  position: absolute;
  width: 22px;
  height: 22px;
  translate: -50% -50%;
  border-radius: 50%;
  border: 1.5px solid color-mix(in oklch, var(--accent) 70%, transparent);
  transition: scale 450ms var(--ease-expo), background-color 300ms, border-color 300ms, opacity 300ms;
}
.cursor.hidden::before, .cursor.hidden .cursor__label { opacity: 0; }
.cursor.is-link::before { scale: 1.35; background: color-mix(in oklch, var(--accent) 12%, transparent); border-color: transparent; }
.cursor.is-down::before { scale: 0.7; }
.cursor.is-label::before { scale: 0.35; background: var(--accent); border-color: transparent; }

.cursor__label {
  position: absolute;
  /* sits just below-right of the pointer, so it never covers what you're looking at */
  left: 12px;
  top: 12px;
  padding: 4px 9px;
  border-radius: var(--radius-pill);
  background: var(--accent);
  color: var(--accent-ink);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  opacity: 0;
  scale: 0.7;
  transform-origin: left top;
  transition: opacity 200ms, scale 350ms var(--ease-expo);
}
.cursor.is-label .cursor__label { opacity: 1; scale: 1; }
</style>
