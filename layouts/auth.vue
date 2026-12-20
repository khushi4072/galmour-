<template>
  <!-- Minimal layout for sign-in / sign-up: no store header or footer, so nothing distracts from the form -->
  <div class="auth-layout">
    <slot />
    <CartDrawer />
    <ToastStack />
  </div>
</template>

<script setup lang="ts">
const { loadSession } = useAuth()
const { loadData } = useShop()
const { initTheme } = useUi()

onMounted(async () => {
  initTheme()
  await loadSession()
  await loadData()
})
</script>

<style scoped>
.auth-layout { min-height: 100dvh; }
</style>
