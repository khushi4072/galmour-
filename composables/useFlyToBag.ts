/**
 * "Fly to bag": a copy of the product photo arcs from where it was clicked
 * into the header bag icon, which then springs. Two nested layers make the arc:
 * the outer one moves horizontally, the inner one rises then drops.
 */
export const flyToBag = (from?: Element | null) => {
  if (!import.meta.client || !from) return
  const target = document.querySelector<HTMLElement>('[data-bag-target]')
  if (!target) return

  const bump = () => target.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.3) rotate(-10deg)' }, { transform: 'scale(0.92) rotate(4deg)' }, { transform: 'scale(1)' }],
    { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' }
  )
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { bump(); return }

  const photo = (from instanceof HTMLImageElement ? from : from.querySelector('img')) as HTMLImageElement | null
  const a = (photo ?? from).getBoundingClientRect()
  const b = target.getBoundingClientRect()
  const size = Math.min(110, a.width, a.height)
  const startX = a.left + a.width / 2 - size / 2
  const startY = a.top + a.height / 2 - size / 2
  const dx = b.left + b.width / 2 - (startX + size / 2)
  const dy = b.top + b.height / 2 - (startY + size / 2)

  const outer = document.createElement('div')
  outer.style.cssText = `position:fixed;left:${startX}px;top:${startY}px;z-index:950;pointer-events:none;`
  const inner = document.createElement('div')
  inner.style.cssText = `width:${size}px;height:${size}px;border-radius:50%;overflow:hidden;box-shadow:0 12px 30px rgb(0 0 0 / .25);background:var(--surface-2) center/cover no-repeat;`
  if (photo?.currentSrc || photo?.src) inner.style.backgroundImage = `url("${photo.currentSrc || photo.src}")`
  outer.appendChild(inner)
  document.body.appendChild(outer)

  const duration = 850
  outer.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }], { duration, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' })
  const lift = Math.min(160, Math.abs(dy) * 0.4 + 60)
  inner.animate(
    [
      { transform: 'translateY(0) scale(1) rotate(0)', opacity: 1 },
      { transform: `translateY(${-lift}px) scale(.7) rotate(-90deg)`, opacity: 1, offset: 0.35 },
      { transform: `translateY(${dy}px) scale(.12) rotate(-200deg)`, opacity: 0.6 }
    ],
    { duration, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }
  ).finished.then(() => { outer.remove(); bump() })
}
