<template>
  <header class="header" :class="{ 'is-scrolled': scrolled, 'is-hidden': hidden }">
    <div class="container header__inner">
      <button class="icon-btn header__menu" aria-label="Open menu" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
        <AppIcon :name="menuOpen ? 'close' : 'menu'" />
      </button>

      <NuxtLink class="brand" to="/" aria-label="The Graceful Glamourr, home">
        The Graceful <em>Glamourr</em>
      </NuxtLink>

      <nav class="nav" :class="{ 'is-open': menuOpen }" aria-label="Main">
        <NuxtLink to="/shop" @click="menuOpen = false">Shop all</NuxtLink>
        <NuxtLink
          v-for="cat in categories"
          :key="cat.slug"
          :to="{ path: '/shop', query: { category: cat.slug } }"
          :class="{ 'is-current': route.query.category === cat.slug }"
          @click="menuOpen = false"
        >
          {{ cat.name }}
        </NuxtLink>
        <!-- small phones: account, wishlist and theme move into the menu -->
        <div class="nav__extra">
          <NuxtLink to="/account" @click="menuOpen = false">{{ user ? 'My account' : 'Sign in' }}</NuxtLink>
          <button @click="openDrawer('wishlist'); menuOpen = false">Wishlist ({{ wishlistCount }})</button>
          <button @click="toggleTheme($event)">{{ theme === 'dark' ? 'Light' : 'Dark' }} mode</button>
        </div>
      </nav>

      <div class="header__tools">
        <button class="search-trigger" @click="paletteOpen = true">
          <AppIcon name="search" />
          <span>Search</span>
          <kbd>{{ isMac ? '⌘' : 'Ctrl' }} K</kbd>
        </button>
        <button class="icon-btn search-icon" aria-label="Search" @click="paletteOpen = true">
          <AppIcon name="search" />
        </button>
        <button class="icon-btn hide-xs" :aria-label="theme === 'dark' ? 'Use light theme' : 'Use dark theme'" @click="toggleTheme">
          <AppIcon :name="theme === 'dark' ? 'sun' : 'moon'" />
        </button>
        <NuxtLink to="/account" class="icon-btn hide-sm" :aria-label="user ? 'My account' : 'Sign in'">
          <AppIcon name="user" />
        </NuxtLink>
        <button class="icon-btn hide-xs" :aria-label="`Wishlist, ${wishlistCount} items`" @click="openDrawer('wishlist')">
          <AppIcon name="heart" />
          <Transition name="badge"><span v-if="wishlistCount" :key="wishlistCount" class="badge">{{ wishlistCount }}</span></Transition>
        </button>
        <button class="icon-btn" data-bag-target :aria-label="`Bag, ${bagCount} items`" @click="openDrawer('bag')">
          <AppIcon name="bag" />
          <Transition name="badge"><span v-if="bagCount" :key="bagCount" class="badge">{{ bagCount }}</span></Transition>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { Category } from '~/composables/useCatalog'

defineProps<{ categories: Category[] }>()

const route = useRoute()
const { user } = useAuth()
const { bagCount, wishlistCount } = useShop()
const { paletteOpen, openDrawer, theme, toggleTheme } = useUi()

const menuOpen = ref(false)
const scrolled = ref(false)
const hidden = ref(false)
const isMac = ref(true)

/* Smart header: glassy once you scroll, hides when scrolling down, returns when scrolling up */
let lastY = 0
const onScroll = () => {
  const y = window.scrollY
  scrolled.value = y > 8
  hidden.value = y > 400 && y > lastY && !menuOpen.value
  lastY = y
}

onMounted(() => {
  isMac.value = /Mac|iPhone|iPad/.test(navigator.platform)
  window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', onScroll))
watch(() => route.fullPath, () => { menuOpen.value = false })
// let other sticky elements (e.g. the shop toolbar) know whether the header is showing
watch(hidden, h => document.documentElement.classList.toggle('header-hidden', h))
</script>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 40;
  transition: transform 400ms var(--ease-out), background-color var(--dur), box-shadow var(--dur);
}
.header.is-scrolled {
  background: var(--glass);
  backdrop-filter: saturate(180%) blur(18px);
  -webkit-backdrop-filter: saturate(180%) blur(18px);
  box-shadow: 0 1px 0 var(--line);
}
.header.is-hidden { transform: translateY(-100%); }

.header__inner {
  display: flex;
  align-items: center;
  gap: var(--space-m);
  height: var(--header-h);
}

.brand {
  font-family: var(--font-display);
  font-size: clamp(1.1rem, 1rem + 0.5vw, 1.35rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  white-space: nowrap;
}
.brand em { color: var(--accent); }

.nav {
  display: flex;
  gap: 4px;
  margin-inline: auto;
}
.nav a {
  position: relative;
  padding: 8px 14px;
  border-radius: var(--radius-pill);
  font-size: var(--step--1);
  font-weight: 500;
  color: var(--ink-2);
  transition: color var(--dur-fast), background-color var(--dur-fast);
}
.nav a:hover { color: var(--ink); background: var(--surface-2); }
.nav a.is-current,
.nav a.router-link-exact-active:not([href*='category']) { color: var(--ink); background: var(--surface-2); }

.header__tools { display: flex; align-items: center; gap: 2px; margin-left: auto; }
.nav + .header__tools { margin-left: 0; }

.search-trigger {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 42px;
  padding: 0 8px 0 14px;
  margin-right: 6px;
  border-radius: var(--radius-pill);
  background: var(--surface-2);
  color: var(--mute);
  font-size: var(--step--1);
  transition: box-shadow var(--dur-fast);
}
.search-trigger:hover { box-shadow: inset 0 0 0 1px var(--line); }
.search-trigger svg { width: 18px; height: 18px; }
.search-trigger span { min-width: 90px; text-align: left; }
kbd {
  padding: 3px 8px;
  border-radius: 7px;
  background: var(--surface);
  font: 500 11px var(--font-body);
  color: var(--ink-2);
  box-shadow: 0 1px 0 var(--line);
}

.header__menu, .search-icon, .nav__extra { display: none; }

/* badge bounces when the count changes */
.badge-enter-active { animation: badge-bump 450ms var(--ease-spring); }
.badge-leave-active { display: none; }
@keyframes badge-bump { from { transform: scale(0.3); } to { transform: scale(1); } }

@media (max-width: 1080px) {
  .search-trigger { display: none; }
  .search-icon { display: grid; }
}

@media (max-width: 860px) {
  .header__menu { display: grid; margin-left: -10px; }
  .brand { font-size: 1.25rem; }
  .hide-sm { display: none; }
  .nav {
    position: fixed;
    inset: var(--header-h) 0 auto;
    flex-direction: column;
    gap: 0;
    padding: 12px var(--space-m) 28px;
    background: var(--bg);
    box-shadow: 0 1px 0 var(--line), var(--shadow-m);
    clip-path: inset(0 0 100% 0);
    transition: clip-path 450ms var(--ease-out);
  }
  .nav.is-open { clip-path: inset(0 0 -40px 0); }
  .nav a {
    padding: 14px 0;
    border-radius: 0;
    border-bottom: 1px solid var(--line);
    font-size: var(--step-1);
    font-weight: 600;
    color: var(--ink);
  }
  .nav a:hover, .nav a.is-current { background: none; color: var(--accent); }
  .nav__extra { display: flex; flex-wrap: wrap; gap: 8px; padding-top: 20px; }
  .nav__extra button, .nav .nav__extra a { border: 0; color: var(--ink); padding: 10px 16px; border-radius: var(--radius-pill); box-shadow: inset 0 0 0 1px var(--line); font-size: var(--step--1); font-weight: 500; }
}

@media (max-width: 480px) {
  .header__inner { gap: 8px; }
  .hide-xs { display: none; }
  .brand { font-size: 1.15rem; }
}
</style>
