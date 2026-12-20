<template>
  <div class="app">
    <a href="#main" class="skip">Skip to content</a>

    <IntroCurtain />
    <LuxCursor />
    <!-- film grain: a whisper of texture that makes flat colour feel printed -->
    <div class="grain" aria-hidden="true" />

    <!-- scroll progress, driven purely by CSS scroll-timeline -->
    <div class="progress" aria-hidden="true" />

    <div class="announce">
      <div class="announce__track">
        <span v-for="n in 2" :key="n" class="announce__set" :aria-hidden="n === 2">
          <span>Free worldwide shipping over {{ money(FREE_SHIPPING_AT) }}</span>
          <span>✦</span>
          <span>15-day easy returns</span>
          <span>✦</span>
          <span>100% authentic, sourced from 12 countries</span>
          <span>✦</span>
          <span>Free samples with every order</span>
          <span>✦</span>
        </span>
      </div>
    </div>

    <TheHeader :categories="categories" />

    <main id="main">
      <slot />
    </main>

    <TheFooter />

    <CartDrawer />
    <QuickView />
    <CommandPalette />
    <ToastStack />
  </div>
</template>

<script setup lang="ts">
const { loadData, money, FREE_SHIPPING_AT } = useShop()
const { loadSession } = useAuth()
const { initTheme } = useUi()
const { categories } = await useCatalog()

onMounted(async () => {
  initTheme()
  await loadSession()
  await loadData()
})
</script>

<style scoped>
.skip {
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: 200;
  padding: 10px 16px;
  border-radius: var(--radius-pill);
  background: var(--ink);
  color: var(--bg);
  transform: translateY(-200%);
}
.skip:focus { transform: none; }

.grain {
  position: fixed;
  inset: 0;
  z-index: 800;
  pointer-events: none;
  opacity: 0.05;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  mix-blend-mode: multiply;
}
:root[data-theme='dark'] .grain { mix-blend-mode: screen; opacity: 0.04; }

.progress {
  position: fixed;
  inset: 0 0 auto;
  z-index: 60;
  height: 3px;
  background: linear-gradient(90deg, var(--accent-2), var(--accent));
  transform-origin: left;
  transform: scaleX(0);
}
@supports (animation-timeline: scroll()) {
  .progress { animation: grow linear both; animation-timeline: scroll(root); }
  @keyframes grow { to { transform: scaleX(1); } }
}

/* infinite marquee: two identical sets, slide by exactly one set's width */
.announce {
  overflow: hidden;
  background: var(--accent);
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.announce__track { display: flex; width: max-content; animation: marquee 40s linear infinite; }
.announce:hover .announce__track { animation-play-state: paused; }
.announce__set { display: flex; gap: 28px; padding: 9px 14px; }
@keyframes marquee { to { transform: translateX(-50%); } }
</style>
