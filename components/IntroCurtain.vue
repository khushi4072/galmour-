<template>
  <!--
    First-visit intro. Always rendered, but only shown while <html data-intro> is set.
    An inline head script sets it once per session (and never for reduced motion),
    so returning visitors never see a flash and the server HTML stays identical.
  -->
  <div class="intro" aria-hidden="true" @click="leave">
    <div class="intro__panels">
      <span v-for="n in 5" :key="n" :style="{ '--i': n - 1 }" />
    </div>
    <div class="intro__mark">
      <svg class="intro__rose" viewBox="0 0 120 120" fill="none">
        <path pathLength="1" d="M60 30c18 0 30 14 26 30-4 15-22 22-34 15-11-6-12-21-2-28 9-6 21-2 22 8 1 8-6 13-12 11" />
        <path pathLength="1" d="M60 30c-10-10-26-8-32 4M86 60c10 8 12 22 4 32M38 76c-12 2-20 12-18 24" />
        <path pathLength="1" d="M58 90c0 10-2 16-6 22" />
      </svg>
      <p class="intro__word">
        <span v-for="(ch, i) in word" :key="i" :style="{ '--i': i }">{{ ch }}</span>
      </p>
      <p class="intro__count"><b>{{ count }}</b>%</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const word = 'Glamourr'.split('')
const count = ref(0)
let timer: ReturnType<typeof setTimeout> | undefined

const leave = () => {
  const root = document.documentElement
  if (root.dataset.intro !== 'on') return
  clearTimeout(timer)
  root.dataset.intro = 'leaving'
  try { sessionStorage.setItem('gg_intro', '1') } catch {}
  setTimeout(() => { delete root.dataset.intro }, 1100)
}

onMounted(() => {
  if (document.documentElement.dataset.intro !== 'on') return
  const start = performance.now()
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / 1500)
    count.value = Math.round((1 - Math.pow(1 - t, 3)) * 100)
    if (t < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  timer = setTimeout(leave, 1900)
})
</script>

<style>
/* unscoped on purpose: these rules depend on <html data-intro>; class names are unique */
.intro { display: none; }
:root[data-intro] .intro {
  display: grid;
  place-items: center;
  position: fixed;
  inset: 0;
  z-index: 1000;
  cursor: pointer;
}
:root[data-intro='on'] body { overflow: hidden; }

.intro__panels { position: absolute; inset: 0; display: flex; }
.intro__panels span {
  flex: 1;
  background: var(--night);
  /* a sliver of overlap hides hairline gaps between panels */
  margin-inline: -1px;
}
:root[data-intro='leaving'] .intro__panels span {
  animation: lift 900ms var(--ease-in-out) calc(var(--i) * 60ms) both;
}
@keyframes lift { to { transform: translateY(-101%); } }

.intro__mark { position: relative; display: grid; justify-items: center; gap: 18px; color: oklch(96% 0.02 355); }
:root[data-intro='leaving'] .intro__mark { animation: mark-out 500ms var(--ease-in-out) both; }
@keyframes mark-out { to { opacity: 0; transform: translateY(-30px) scale(0.96); } }

.intro__rose { width: 76px; stroke: var(--accent-2); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.intro__rose path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 1.4s var(--ease-in-out) forwards; }
.intro__rose path:nth-child(2) { animation-delay: 0.35s; }
.intro__rose path:nth-child(3) { animation-delay: 0.6s; }
@keyframes draw { to { stroke-dashoffset: 0; } }

.intro__word {
  display: flex;
  overflow: hidden;
  font-size: clamp(2.6rem, 2rem + 4vw, 5.5rem);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 1.05;
}
.intro__word span { display: inline-block; animation: rise 900ms var(--ease-expo) calc(200ms + var(--i) * 55ms) both; }
@keyframes rise { from { transform: translateY(110%) rotate(8deg); } }

.intro__count { font-size: 12px; letter-spacing: 0.3em; color: var(--accent-2); font-variant-numeric: tabular-nums; }
</style>
