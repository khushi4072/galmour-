<template>
  <div class="app">
    <a href="#main" class="skip">Skip to content</a>

    <p class="announce">Free shipping over {{ money(FREE_SHIPPING_AT) }} · Easy 15-day returns</p>

    <TheHeader :categories="categories" />

    <main id="main">
      <slot />
    </main>

    <TheFooter />

    <CartDrawer />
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

.announce {
  margin: 0;
  padding: 9px 14px;
  background: var(--accent);
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  text-align: center;
}
</style>
