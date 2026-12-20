<template>
  <Teleport to="body">
    <Transition name="palette">
      <div v-if="paletteOpen" class="overlay" @click.self="close">
        <div ref="panel" class="palette" role="dialog" aria-modal="true" aria-label="Search products">
          <div class="palette__input">
            <AppIcon name="search" />
            <input
              v-model="query"
              type="search"
              placeholder="Search serums, lipsticks, perfumes…"
              role="combobox"
              aria-controls="palette-results"
              :aria-activedescendant="results[active] ? `opt-${results[active]?.id}` : undefined"
              aria-expanded="true"
              autofocus
              @keydown.down.prevent="move(1)"
              @keydown.up.prevent="move(-1)"
              @keydown.enter.prevent="choose(results[active])"
            />
            <kbd>Esc</kbd>
          </div>

          <div v-if="!query" class="palette__hint">
            <span class="eyebrow">Popular</span>
            <div class="palette__chips">
              <button v-for="t in trending" :key="t" class="chip" @click="query = t">{{ t }}</button>
            </div>
          </div>

          <ul id="palette-results" class="palette__list" role="listbox">
            <li
              v-for="(p, i) in results"
              :id="`opt-${p.id}`"
              :key="p.id"
              role="option"
              :aria-selected="i === active"
              :class="{ on: i === active }"
              @mouseenter="active = i"
              @click="choose(p)"
            >
              <div class="thumb"><ProductImage :id="p.image" :alt="p.name" :ratio="1.25" :width="120" sizes="48px" eager /></div>
              <div class="info">
                <span class="name" v-html="highlight(p.name)" />
                <span class="sub">{{ p.categories?.name }} · {{ p.origin }}</span>
              </div>
              <span class="price">{{ money(p.price) }}</span>
            </li>
            <li v-if="query && !results.length" class="none">No matches for “{{ query }}”. Try “rose” or “oil”.</li>
          </ul>

          <footer class="palette__foot">
            <span><kbd>↑</kbd><kbd>↓</kbd> to move</span>
            <span><kbd>↵</kbd> to open</span>
            <NuxtLink v-if="query" :to="{ path: '/shop', query: { q: query } }" class="link-arrow" @click="close">
              See all results <AppIcon name="arrow" style="width:16px" />
            </NuxtLink>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import type { Product } from '~/composables/useCatalog'

const { paletteOpen } = useUi()
const { money } = useShop()
const { products } = await useCatalog()

const query = ref('')
const active = ref(0)
const panel = ref<HTMLElement | null>(null)
const trending = ['Rose', 'Lipstick', 'Korean', 'Hair oil', 'Perfume']

const close = () => { paletteOpen.value = false }
useOverlay(paletteOpen, close, panel)

/* lightweight ranking: name matches beat description matches */
const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return products.value.slice(0, 5)
  return products.value
    .map(p => {
      const name = p.name.toLowerCase()
      const hay = `${p.description ?? ''} ${p.origin ?? ''} ${p.categories?.name ?? ''} ${p.sku ?? ''}`.toLowerCase()
      const score = name.startsWith(q) ? 3 : name.includes(q) ? 2 : hay.includes(q) ? 1 : 0
      return { p, score }
    })
    .filter(r => r.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 7)
    .map(r => r.p)
})
watch(query, () => { active.value = 0 })

const move = (step: number) => {
  const n = results.value.length
  if (n) active.value = (active.value + step + n) % n
}

const choose = (p?: Product) => {
  if (!p) return
  close()
  navigateTo(`/products/${p.slug}`)
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const highlight = (text: string) => {
  const q = query.value.trim()
  if (!q) return escapeHtml(text)
  const i = text.toLowerCase().indexOf(q.toLowerCase())
  if (i < 0) return escapeHtml(text)
  return escapeHtml(text.slice(0, i)) + '<mark>' + escapeHtml(text.slice(i, i + q.length)) + '</mark>' + escapeHtml(text.slice(i + q.length))
}

/* global shortcut: ⌘K / Ctrl+K and "/" */
const onKey = (e: KeyboardEvent) => {
  const typing = /INPUT|TEXTAREA/.test((e.target as HTMLElement)?.tagName)
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    paletteOpen.value = !paletteOpen.value
  } else if (e.key === '/' && !typing) {
    e.preventDefault()
    paletteOpen.value = true
  }
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
watch(paletteOpen, open => { if (!open) query.value = '' })
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  justify-items: center;
  align-items: start;
  padding: 12vh 16px 16px;
  background: oklch(15% 0.03 350 / 0.4);
  backdrop-filter: blur(6px);
}
.palette {
  width: min(640px, 100%);
  border-radius: var(--radius-l);
  background: var(--bg);
  box-shadow: var(--shadow-l), 0 0 0 1px var(--line);
  overflow: hidden;
}
.palette-enter-active, .palette-leave-active { transition: opacity 250ms var(--ease-out); }
.palette-enter-active .palette, .palette-leave-active .palette { transition: transform 350ms var(--ease-spring), opacity 250ms; }
.palette-enter-from, .palette-leave-to { opacity: 0; }
.palette-enter-from .palette, .palette-leave-to .palette { transform: scale(0.96) translateY(-10px); opacity: 0; }

.palette__input { display: flex; align-items: center; gap: 12px; padding: 0 20px; border-bottom: 1px solid var(--line); }
.palette__input svg { width: 22px; color: var(--mute); flex: none; }
.palette__input input {
  flex: 1;
  height: 64px;
  border: 0;
  background: none;
  font-size: var(--step-1);
  outline: none;
}
.palette__input input::-webkit-search-cancel-button { display: none; }

.palette__hint { padding: 16px 20px 4px; }
.palette__chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }

.palette__list { list-style: none; margin: 0; padding: 8px; max-height: 50vh; overflow-y: auto; }
.palette__list li {
  display: grid;
  grid-template-columns: 48px 1fr auto;
  align-items: center;
  gap: 14px;
  padding: 8px 12px;
  border-radius: var(--radius-s);
  cursor: pointer;
}
.palette__list li.on { background: var(--surface-2); }
.palette__list li.none { display: block; padding: 28px; color: var(--mute); text-align: center; cursor: default; }
.thumb { width: 48px; aspect-ratio: 4 / 5; border-radius: 8px; overflow: hidden; }
.info { display: grid; min-width: 0; }
.name { font-weight: 500; }
.name :deep(mark) { background: color-mix(in oklch, var(--accent) 22%, transparent); color: inherit; border-radius: 3px; }
.sub { color: var(--mute); font-size: var(--step--1); }

.palette__foot {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 12px 20px;
  border-top: 1px solid var(--line);
  color: var(--mute);
  font-size: 12px;
}
.palette__foot a { margin-left: auto; color: var(--ink); }
kbd {
  display: inline-block;
  min-width: 22px;
  margin-right: 4px;
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--surface-2);
  font: 500 11px var(--font-body);
  text-align: center;
  color: var(--ink-2);
}
@media (max-width: 560px) { .palette__foot span { display: none; } }
</style>
