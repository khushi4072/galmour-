<template>
  <div class="container pdp-wrap">
    <nav class="crumbs" aria-label="Breadcrumb">
      <NuxtLink to="/">Home</NuxtLink><span>/</span>
      <NuxtLink :to="{ path: '/shop', query: { category: product.categories?.slug } }">{{ product.categories?.name }}</NuxtLink><span>/</span>
      <span aria-current="page">{{ product.name }}</span>
    </nav>

    <div class="pdp">
      <!-- ---------- gallery ---------- -->
      <div class="gallery">
        <div
          ref="zoomEl"
          class="gallery__main"
          :class="{ zooming }"
          @pointerenter="zooming = true"
          @pointerleave="zooming = false"
          @pointermove="moveZoom"
        >
          <!-- same view-transition-name as the clicked card: the image morphs into place -->
          <Transition name="fade" mode="out-in">
            <ProductImage
              :id="images[activeVariant]!"
              :key="activeVariant"
              :alt="product.name"
              :ratio="1.25"
              :width="1100"
              sizes="(max-width: 900px) 100vw, 640px"
              eager
              style="view-transition-name: product-hero"
            />
          </Transition>
          <span v-if="discount" class="sale-badge">−{{ discount }}%</span>
        </div>
        <div class="gallery__thumbs" role="tablist" aria-label="Product images">
          <button
            v-for="(imageId, v) in images"
            :key="v"
            role="tab"
            :aria-selected="activeVariant === v"
            :aria-label="`Image ${v + 1}`"
            :class="{ on: activeVariant === v }"
            @click="activeVariant = v"
          >
            <ProductImage :id="imageId" alt="" :ratio="1.25" :width="200" sizes="84px" eager />
          </button>
        </div>
      </div>

      <!-- ---------- buy box (sticky on desktop) ---------- -->
      <div class="buy">
        <span class="eyebrow">{{ product.categories?.name }} · Made in {{ product.origin }}</span>
        <h1>{{ product.name }}</h1>

        <a href="#reviews" class="buy__rating">
          <span class="stars" :style="{ '--rating': product.rating }" aria-hidden="true">★★★★★</span>
          {{ product.rating }} · {{ reviewCount }} reviews
        </a>

        <p class="price buy__price">
          {{ money(product.price) }}
          <s v-if="product.price_was">{{ money(product.price_was) }}</s>
          <span v-if="discount" class="save">You save {{ money(product.price_was! - product.price) }}</span>
        </p>

        <p class="buy__desc">{{ product.description }}</p>

        <fieldset class="opts">
          <legend>{{ product.shape === 'lip' ? 'Shade' : 'Size' }}: <b>{{ options[activeOption] }}</b></legend>
          <div class="opts__list">
            <button
              v-for="(opt, i) in options"
              :key="opt"
              class="chip"
              :aria-pressed="activeOption === i"
              @click="activeOption = i"
            >
              {{ opt }}
            </button>
          </div>
        </fieldset>

        <div ref="ctaEl" class="cta">
          <div class="stepper" aria-label="Quantity">
            <button aria-label="Decrease quantity" :disabled="qty <= 1" @click="qty--"><AppIcon name="minus" /></button>
            <output aria-live="polite">{{ qty }}</output>
            <button aria-label="Increase quantity" @click="qty++"><AppIcon name="plus" /></button>
          </div>
          <button class="btn btn--accent cta__add" :class="{ added }" @click="handleAdd">
            <Transition name="swap" mode="out-in">
              <span v-if="added" key="a" class="cta__label"><AppIcon name="check" style="width:18px" /> Added</span>
              <span v-else key="b" class="cta__label">Add to bag · {{ money(product.price * qty) }}</span>
            </Transition>
          </button>
          <button
            class="icon-btn cta__heart"
            :class="{ on: wishlist.has(product.id) }"
            :aria-label="wishlist.has(product.id) ? 'Remove from wishlist' : 'Save to wishlist'"
            :aria-pressed="wishlist.has(product.id)"
            @click="toggleWishlist(product.id)"
          >
            <AppIcon :name="wishlist.has(product.id) ? 'heartFill' : 'heart'" />
          </button>
        </div>

        <ul class="perks">
          <li><AppIcon name="truck" /> Ships in 2 days · free over {{ money(FREE_SHIPPING_AT) }}</li>
          <li><AppIcon name="return" /> 15-day returns on unopened items</li>
          <li><AppIcon name="shield" /> Authentic, sourced from the brand</li>
        </ul>

        <!-- <details> + ::details-content gives an animated accordion with zero JS -->
        <div class="acc">
          <details name="pdp" open>
            <summary>How to use</summary>
            <div><p>Apply a small amount to clean skin or hair and build as needed. Use morning and night for best results.</p></div>
          </details>
          <details name="pdp">
            <summary>Key ingredients</summary>
            <div><p>{{ product.description }} Free from parabens, sulphates and synthetic dyes.</p></div>
          </details>
          <details name="pdp">
            <summary>Delivery &amp; returns</summary>
            <div><p>Ships within 2 working days with tracking. Unopened items can be returned within 15 days for a full refund.</p></div>
          </details>
        </div>
      </div>
    </div>

    <!-- ---------- reviews summary ---------- -->
    <section id="reviews" v-reveal class="section reviews">
      <div class="reviews__score">
        <span class="eyebrow">Customer reviews</span>
        <p class="big">{{ product.rating }}</p>
        <span class="stars" :style="{ '--rating': product.rating }" aria-hidden="true">★★★★★</span>
        <p class="muted">Based on {{ reviewCount }} reviews</p>
      </div>
      <ul class="bars">
        <li v-for="row in ratingRows" :key="row.stars">
          <span>{{ row.stars }} ★</span>
          <span class="bar"><span :style="{ '--w': row.pct + '%' }" /></span>
          <span class="muted">{{ row.pct }}%</span>
        </li>
      </ul>
    </section>

    <section v-if="related.length" class="section">
      <div v-reveal class="section-head">
        <div>
          <span class="eyebrow">Complete the ritual</span>
          <h2>Pairs well <em>with</em></h2>
        </div>
      </div>
      <div class="product-grid">
        <ProductCard v-for="(p, i) in related" :key="p.id" :product="p" :index="i" />
      </div>
    </section>

    <!-- mobile sticky buy bar: appears once the main button scrolls away -->
    <Transition name="bar">
      <div v-if="showBar" class="sticky-bar">
        <div class="sticky-bar__info">
          <b>{{ product.name }}</b>
          <span>{{ money(product.price) }}</span>
        </div>
        <button class="btn btn--accent" @click="handleAdd">Add to bag</button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { wishlist, toggleWishlist, addToBag, money, FREE_SHIPPING_AT } = useShop()
const { products, bySlug } = await useCatalog()

const found = bySlug(route.params.id as string)
if (!found) throw createError({ statusCode: 404, statusMessage: 'Product not found', fatal: true })
const product = computed(() => bySlug(route.params.id as string) ?? found)

useSeoMeta({
  title: () => `${product.value.name} · The Graceful Glamourr`,
  description: () => product.value.description ?? undefined
})

const activeVariant = ref(0)
const activeOption = ref(0)
const qty = ref(1)
const added = ref(false)

const discount = computed(() => discountOf(product.value))
const images = computed(() => [product.value.image, ...product.value.gallery].filter(Boolean) as string[])
const reviewCount = computed(() => 120 + product.value.slug.length * 37)

const options = computed(() => (({
  drop: ['30 ml', '50 ml'],
  jar: ['50 g', '100 g'],
  tube: ['75 ml', '150 ml'],
  perf: ['50 ml', '100 ml'],
  lip: ['Rose', 'Berry', 'Nude']
} as Record<string, string[]>)[product.value.shape ?? ''] ?? ['Standard']))

const ratingRows = computed(() => {
  const r = product.value.rating
  const five = Math.round((r - 4) * 90)
  const four = Math.round((100 - five) * 0.7)
  const three = Math.round((100 - five - four) * 0.6)
  const two = Math.round((100 - five - four - three) * 0.6)
  return [
    { stars: 5, pct: five }, { stars: 4, pct: four }, { stars: 3, pct: three },
    { stars: 2, pct: two }, { stars: 1, pct: 100 - five - four - three - two }
  ]
})

const related = computed(() =>
  products.value
    .filter(p => p.id !== product.value.id)
    .sort((a, b) => Number(b.category_id === product.value.category_id) - Number(a.category_id === product.value.category_id))
    .slice(0, 4)
)

const handleAdd = () => {
  flyToBag(zoomEl.value)
  addToBag(product.value.id, qty.value)
  added.value = true
  setTimeout(() => { added.value = false }, 1600)
}

/* hover zoom: scale the image and move its origin with the pointer */
const zoomEl = ref<HTMLElement | null>(null)
const zooming = ref(false)
const moveZoom = (e: PointerEvent) => {
  if (!zoomEl.value || e.pointerType !== 'mouse') return
  const r = zoomEl.value.getBoundingClientRect()
  zoomEl.value.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`)
  zoomEl.value.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`)
}

/* sticky bar visibility */
const ctaEl = ref<HTMLElement | null>(null)
const showBar = ref(false)
let io: IntersectionObserver | undefined
onMounted(() => {
  io = new IntersectionObserver(([e]) => { if (e) showBar.value = !e.isIntersecting && e.boundingClientRect.top < 0 })
  if (ctaEl.value) io.observe(ctaEl.value)
})
onUnmounted(() => io?.disconnect())
</script>

<style scoped>
.pdp-wrap { padding-top: var(--space-m); }
.crumbs { display: flex; flex-wrap: wrap; gap: 8px; font-size: var(--step--1); color: var(--mute); }
.crumbs a:hover { color: var(--ink); }

.pdp {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: var(--space-l);
  align-items: start;
  margin-top: var(--space-m);
}

/* ---------- gallery ---------- */
.gallery { display: grid; grid-template-columns: 84px 1fr; gap: 12px; }
.gallery__main {
  --zx: 50%;
  --zy: 50%;
  position: relative;
  grid-column: 2;
  grid-row: 1;
  aspect-ratio: 4 / 5;
  border-radius: var(--radius-l);
  overflow: hidden;
  background: var(--surface-2);
  cursor: zoom-in;
}
.gallery__main :deep(img) {
  width: 100%;
  height: 100%;
  transform-origin: var(--zx) var(--zy);
  transition: transform 500ms var(--ease-out);
}
.gallery__main.zooming :deep(img) { transform: scale(1.8); }
.sale-badge {
  position: absolute;
  top: 16px;
  left: 16px;
  padding: 6px 12px;
  border-radius: var(--radius-pill);
  background: var(--accent);
  color: var(--accent-ink);
  font-size: var(--step--1);
  font-weight: 600;
}
.gallery__thumbs { grid-column: 1; grid-row: 1; display: flex; flex-direction: column; gap: 10px; }
.gallery__thumbs button {
  aspect-ratio: 4 / 5;
  border-radius: var(--radius-s);
  overflow: hidden;
  opacity: 0.55;
  box-shadow: 0 0 0 0 var(--ink);
  transition: opacity var(--dur), box-shadow var(--dur);
}
.gallery__thumbs button:hover { opacity: 0.85; }
.gallery__thumbs button.on { opacity: 1; box-shadow: 0 0 0 2px var(--ink); }

/* ---------- buy box ---------- */
.buy {
  position: sticky;
  top: calc(var(--header-h) + 16px);
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.buy h1 { font-size: var(--step-3); }
.buy__rating { display: inline-flex; align-items: center; gap: 10px; width: fit-content; font-size: var(--step--1); color: var(--ink-2); }
.buy__rating:hover { color: var(--ink); }

/* star rating that fills to any fraction with one gradient */
.stars {
  --pct: calc(var(--rating) / 5 * 100%);
  font-size: 1.05rem;
  letter-spacing: 2px;
  background: linear-gradient(90deg, var(--gold) var(--pct), var(--line) var(--pct));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.buy__price { flex-wrap: wrap; font-size: var(--step-2); font-weight: 500; letter-spacing: -0.02em; }
.save {
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  background: color-mix(in oklch, var(--accent) 12%, transparent);
  color: var(--accent);
  font: 600 12px var(--font-body);
}
.buy__desc { color: var(--ink-2); font-size: var(--step-1); line-height: 1.5; }

.opts { margin: 0; padding: 0; border: 0; }
.opts legend { margin-bottom: 10px; font-size: var(--step--1); color: var(--mute); }
.opts legend b { color: var(--ink); font-weight: 500; }
.opts__list { display: flex; flex-wrap: wrap; gap: 8px; }

.cta { display: flex; gap: 10px; }
.stepper {
  display: inline-flex;
  align-items: center;
  border-radius: var(--radius-pill);
  box-shadow: inset 0 0 0 1px var(--line);
}
.stepper button { display: grid; place-items: center; width: 46px; height: 48px; border-radius: 50%; }
.stepper button:disabled { opacity: 0.35; }
.stepper svg { width: 16px; }
.stepper output { min-width: 20px; text-align: center; font-weight: 500; font-variant-numeric: tabular-nums; }
.cta__add { flex: 1; }
.cta__add.added { --btn-bg: oklch(55% 0.12 150); }
.cta__label { display: inline-flex; align-items: center; gap: 8px; }
.cta__heart { width: 48px; height: 48px; box-shadow: inset 0 0 0 1px var(--line); }
.cta__heart.on { color: var(--accent); }
.swap-enter-active, .swap-leave-active { transition: opacity 180ms, transform 220ms var(--ease-out); }
.swap-enter-from { opacity: 0; transform: translateY(10px); }
.swap-leave-to { opacity: 0; transform: translateY(-10px); }

.perks { list-style: none; margin: 0; padding: 16px 18px; display: grid; gap: 10px; border-radius: var(--radius-m); background: var(--surface-2); font-size: var(--step--1); }
.perks li { display: flex; align-items: center; gap: 10px; }
.perks svg { width: 20px; color: var(--accent); flex: none; }

/* animated accordion: interpolate-size lets height animate to "auto" */
.acc { border-top: 1px solid var(--line); interpolate-size: allow-keywords; }
details { border-bottom: 1px solid var(--line); }
details::details-content {
  height: 0;
  overflow: clip;
  transition: height 400ms var(--ease-out), content-visibility 400ms allow-discrete;
}
details[open]::details-content { height: auto; }
summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 0;
  font-weight: 500;
  cursor: pointer;
  list-style: none;
}
summary::-webkit-details-marker { display: none; }
summary::after { content: '+'; font-size: 1.4rem; font-weight: 300; transition: rotate var(--dur) var(--ease-out); }
details[open] summary::after { rotate: 45deg; }
details p { padding-bottom: 18px; color: var(--ink-2); }

/* ---------- reviews ---------- */
.reviews {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--space-l);
  align-items: center;
  padding: var(--space-l);
  border-radius: var(--radius-l);
  background: var(--surface-2);
}
.reviews__score { display: grid; gap: 4px; }
.big { font-size: var(--step-4); font-weight: 700; letter-spacing: -0.04em; line-height: 1; }
.muted { color: var(--mute); font-size: var(--step--1); }
.bars { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.bars li { display: grid; grid-template-columns: 40px 1fr 44px; align-items: center; gap: 12px; font-size: var(--step--1); }
.bar { height: 8px; border-radius: 8px; background: var(--line); overflow: hidden; }
.bar span {
  display: block;
  height: 100%;
  width: var(--w);
  border-radius: inherit;
  background: var(--ink);
}
@supports (animation-timeline: view()) {
  .bar span { animation: bar-grow linear both; animation-timeline: view(); animation-range: entry 20% cover 40%; }
  @keyframes bar-grow { from { width: 0; } }
}

/* ---------- mobile sticky bar ---------- */
.sticky-bar {
  position: fixed;
  inset: auto 10px max(10px, env(safe-area-inset-bottom));
  z-index: 30;
  display: none;
  align-items: center;
  gap: 12px;
  padding: 8px 8px 8px 18px;
  border-radius: var(--radius-pill);
  background: var(--glass);
  backdrop-filter: blur(18px) saturate(180%);
  box-shadow: var(--shadow-l), inset 0 0 0 1px var(--line);
}
.sticky-bar__info { display: grid; flex: 1; min-width: 0; font-size: var(--step--1); line-height: 1.3; }
.sticky-bar__info b { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bar-enter-active, .bar-leave-active { transition: transform 450ms var(--ease-spring), opacity 250ms; }
.bar-enter-from, .bar-leave-to { transform: translateY(140%); opacity: 0; }

@media (max-width: 900px) {
  /* minmax(0, 1fr): a plain 1fr column never shrinks below its content, which pushed the page wider than the phone */
  .pdp { grid-template-columns: minmax(0, 1fr); }
  .pdp > * { min-width: 0; }
  .buy { position: static; }
  .gallery { grid-template-columns: minmax(0, 1fr); }
  .gallery__main { grid-column: 1; }
  .gallery__thumbs { grid-column: 1; grid-row: 2; flex-direction: row; }
  .gallery__thumbs button { width: 72px; }
  .reviews { grid-template-columns: 1fr; }
  .sticky-bar { display: flex; }
}
</style>
