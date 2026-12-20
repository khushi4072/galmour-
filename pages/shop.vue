<template>
  <div class="container shop">
    <header class="shop__head">
      <nav class="crumbs" aria-label="Breadcrumb">
        <NuxtLink to="/">Home</NuxtLink> <span>/</span> <span aria-current="page">{{ title }}</span>
      </nav>
      <h1>{{ title }} <sup>{{ filtered.length }}</sup></h1>
      <p v-if="q" class="shop__query">
        Results for “{{ q }}”
        <button class="chip" @click="setQuery({ q: undefined })">Clear search <AppIcon name="close" style="width:14px" /></button>
      </p>
    </header>

    <!-- sticky toolbar: every filter lives in the URL, so results are shareable and survive refresh -->
    <div class="toolbar">
      <div class="toolbar__chips" role="group" aria-label="Category">
        <button class="chip" :aria-pressed="!category" @click="setQuery({ category: undefined })">
          All <span class="count">{{ products.length }}</span>
        </button>
        <button
          v-for="cat in categories"
          :key="cat.slug"
          class="chip"
          :aria-pressed="category === cat.slug"
          @click="setQuery({ category: cat.slug })"
        >
          {{ cat.name }} <span class="count">{{ countIn(cat.slug) }}</span>
        </button>
      </div>

      <div class="toolbar__right">
        <label class="switch">
          <input type="checkbox" :checked="sale" @change="setQuery({ sale: ($event.target as HTMLInputElement).checked ? '1' : undefined })" />
          <span class="switch__track" aria-hidden="true" />
          On sale
        </label>
        <label class="sr-only" for="max-price">Maximum price</label>
        <div class="range">
          <span>Up to <b>{{ money(maxPrice) }}</b></span>
          <input id="max-price" v-model.number="maxPrice" type="range" :min="priceBounds[0]" :max="priceBounds[1]" step="100" :style="{ '--fill': rangeFill }" />
        </div>
        <select v-model="currency" class="select" aria-label="Currency">
          <option value="INR">₹ INR</option>
          <option value="USD">$ USD</option>
        </select>
        <select :value="sort" class="select" aria-label="Sort by" @change="setQuery({ sort: ($event.target as HTMLSelectElement).value })">
          <option value="featured">Featured</option>
          <option value="new">Newest</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
          <option value="rate">Top rated</option>
        </select>
      </div>
    </div>

    <!-- TransitionGroup animates cards in, out and into their new grid position (FLIP) -->
    <TransitionGroup v-if="filtered.length" tag="div" name="grid" class="product-grid results">
      <ProductCard v-for="(p, i) in filtered" :key="p.id" :product="p" :index="i" />
    </TransitionGroup>

    <div v-else class="empty">
      <AppIcon name="search" />
      <h2>Nothing matches <em>just yet</em></h2>
      <p>Try a different search, widen the price range, or start over.</p>
      <button class="btn" @click="reset">Reset all filters</button>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { currency, money } = useShop()
const { products, categories, categoryName } = await useCatalog()

/* URL is the single source of truth for filters */
const category = computed(() => (route.query.category as string) || '')
const q = computed(() => (route.query.q as string) || '')
const sort = computed(() => (route.query.sort as string) || 'featured')
const sale = computed(() => route.query.sale === '1')

const setQuery = (patch: Record<string, string | undefined>) =>
  router.replace({ query: { ...route.query, ...patch } })

const priceBounds = computed(() => {
  const prices = products.value.map(p => p.price)
  return [Math.floor(Math.min(...prices) / 100) * 100, Math.ceil(Math.max(...prices) / 100) * 100] as const
})
const maxPrice = ref(priceBounds.value[1])
const rangeFill = computed(() => {
  const [lo, hi] = priceBounds.value
  return `${((maxPrice.value - lo) / (hi - lo)) * 100}%`
})

const title = computed(() => {
  if (sale.value && !category.value) return 'Offers'
  return category.value ? categoryName(category.value) || 'All products' : 'All products'
})
useHead({ title: () => `${title.value} · The Graceful Glamourr` })

const countIn = (slug: string) => products.value.filter(p => p.categories?.slug === slug).length

const filtered = computed(() => {
  const term = q.value.toLowerCase()
  let list = products.value.filter(p =>
    (!category.value || p.categories?.slug === category.value) &&
    (!sale.value || discountOf(p) > 0) &&
    p.price <= maxPrice.value &&
    (!term || `${p.name} ${p.description ?? ''} ${p.origin ?? ''} ${p.sku ?? ''}`.toLowerCase().includes(term))
  )
  const sorters: Record<string, (a: typeof list[0], b: typeof list[0]) => number> = {
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    rate: (a, b) => b.rating - a.rating,
    new: (a, b) => b.created_at.localeCompare(a.created_at)
  }
  list = [...list]
  if (sorters[sort.value]) list.sort(sorters[sort.value])
  return list
})

const reset = () => {
  maxPrice.value = priceBounds.value[1]
  router.replace({ query: {} })
}
</script>

<style scoped>
.shop { padding-top: var(--space-m); }
.crumbs { display: flex; gap: 8px; font-size: var(--step--1); color: var(--mute); }
.crumbs a:hover { color: var(--ink); }
.shop__head h1 { margin: 12px 0 0; font-size: var(--step-4); }
.shop__head sup { font: 500 var(--step-0) var(--font-body); color: var(--mute); vertical-align: super; }
.shop__query { display: flex; align-items: center; gap: 12px; margin-top: 12px; color: var(--ink-2); }

.toolbar {
  position: sticky;
  top: var(--header-h);
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: var(--space-m) 0 var(--space-l);
  padding: 12px 0;
  background: var(--glass);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--line);
  transition: top 400ms var(--ease-out);
}
:global(html.header-hidden) .toolbar { top: 0; }
.toolbar__chips { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; }
.toolbar__chips .chip { flex: none; }
.count { font-size: 11px; opacity: 0.55; font-variant-numeric: tabular-nums; }
.toolbar__right { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }

/* iOS-style toggle built from a real checkbox */
.switch { display: inline-flex; align-items: center; gap: 8px; font-size: var(--step--1); font-weight: 500; cursor: pointer; }
.switch input { position: absolute; opacity: 0; }
.switch__track {
  position: relative;
  width: 38px;
  height: 22px;
  border-radius: 22px;
  background: var(--line);
  transition: background-color var(--dur);
}
.switch__track::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: var(--shadow-s);
  transition: transform 400ms var(--ease-spring);
}
.switch input:checked + .switch__track { background: var(--accent); }
.switch input:checked + .switch__track::after { transform: translateX(16px); }
.switch input:focus-visible + .switch__track { outline: 2px solid var(--accent); outline-offset: 2px; }

/* custom range slider with a filled track */
.range { display: grid; gap: 2px; font-size: 12px; color: var(--mute); min-width: 160px; }
.range b { color: var(--ink); font-weight: 500; }
.range input {
  appearance: none;
  height: 4px;
  border-radius: 4px;
  background: linear-gradient(var(--accent) 0 0) 0 / var(--fill) 100% no-repeat, var(--line);
  cursor: pointer;
}
.range input::-webkit-slider-thumb {
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--bg);
  box-shadow: 0 0 0 2px var(--accent), var(--shadow-s);
  transition: transform var(--dur-fast);
}
.range input::-webkit-slider-thumb:hover { transform: scale(1.15); }
.range input::-moz-range-thumb { width: 16px; height: 16px; border: 2px solid var(--accent); border-radius: 50%; background: var(--bg); }

.results { position: relative; }
.grid-move, .grid-enter-active, .grid-leave-active { transition: transform 600ms var(--ease-out), opacity 400ms var(--ease-out); }
.grid-enter-from, .grid-leave-to { opacity: 0; transform: scale(0.92); }
.grid-leave-active { position: absolute; }

.empty { display: grid; justify-items: center; gap: 14px; padding: var(--space-xl) 0; text-align: center; }
.empty > svg { width: 48px; height: 48px; color: var(--accent); }
.empty p { color: var(--mute); }

@media (max-width: 720px) {
  .toolbar { top: 0; }
  .toolbar__right { width: 100%; }
  .range { flex: 1; }
}
</style>
