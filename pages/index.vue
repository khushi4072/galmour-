<template>
  <div>
    <!-- ================= HERO: "the arch" ================= -->
    <section ref="heroEl" class="hero" :class="{ paused }" @pointermove="onPointer" @pointerleave="resetPointer">
      <div class="hero__glow" aria-hidden="true" />
      <div class="container hero__grid">
        <!-- copy -->
        <div class="hero__copy">
          <span class="hero__chip reveal-in" style="--d: 0">
            <span class="live" /> New · The Winter Glow Edit
          </span>

          <h1 class="hero__title" aria-label="Beauty, gathered from the world.">
            <!-- each line slides up from behind a mask; a tiny photo grows open inside line one -->
            <span class="line" aria-hidden="true"><span style="--d: 1">Beauty,</span><span class="pill" style="--d: 4"><ProductImage :id="photos.catMakeup" alt="" :width="240" :ratio="0.45" sizes="140px" eager /></span></span>
            <span class="line" aria-hidden="true"><span style="--d: 2">gathered from</span></span>
            <span class="line" aria-hidden="true"><span style="--d: 3"><em>the world.</em></span></span>
          </h1>

          <p class="hero__lead reveal-in" style="--d: 5">
            Serums from Seoul, lipsticks from Paris, oils from Marrakech. Tested by our team, loved by 48,000 of you.
          </p>

          <div class="hero__cta reveal-in" style="--d: 6">
            <NuxtLink to="/shop" class="btn btn--accent btn--lg">Shop the edit <AppIcon name="arrow" class="arrow" style="width:18px" /></NuxtLink>
            <NuxtLink :to="{ path: '/shop', query: { sale: '1' } }" class="btn btn--ghost btn--lg">Winter offers</NuxtLink>
          </div>

          <!-- slide picker: round thumbnails with a progress ring -->
          <div class="picker reveal-in" style="--d: 7" role="tablist" aria-label="Featured edits">
            <button
              v-for="(s, i) in slides"
              :key="s.category"
              role="tab"
              :aria-selected="i === active"
              :class="{ on: i === active }"
              @click="go(i)"
            >
              <span class="picker__thumb">
                <ProductImage :id="s.photo" alt="" :ratio="1" :width="120" sizes="52px" eager />
                <svg viewBox="0 0 56 56" aria-hidden="true">
                  <circle cx="28" cy="28" r="26" class="ring-bg" />
                  <circle v-if="i === active" :key="`r${active}`" cx="28" cy="28" r="26" class="ring" @animationend="next" />
                </svg>
              </span>
              <span class="picker__label"><small>0{{ i + 1 }}</small>{{ s.label }}</span>
            </button>
          </div>
        </div>

        <!-- arch stage -->
        <div class="stage" @mouseenter="paused = true" @mouseleave="paused = false">
          <Sparkles :stars="sparkles" />
          <div class="arch">
            <!-- slides stack; the active one wipes upward over the previous one -->
            <div
              v-for="(s, i) in slides"
              :key="s.category"
              class="arch__slide"
              :class="{ on: i === active, prev: i === previous }"
            >
              <ProductImage :id="s.photo" :alt="s.label" :ratio="1.3" :width="900" sizes="(max-width: 960px) 80vw, 460px" :eager="i === 0" />
            </div>
            <Transition name="tag" mode="out-in">
              <span :key="active" class="arch__tag">{{ slide.tag }}</span>
            </Transition>
          </div>

          <!-- rotating seal -->
          <svg class="seal" viewBox="0 0 120 120" aria-hidden="true">
            <defs><path id="seal-circle" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" /></defs>
            <text><textPath href="#seal-circle">Authentic · Cruelty-free · Worldwide ·</textPath></text>
            <path class="seal__star" d="M60 44c.6 7.6 6.4 13.4 16 16-9.6 2.6-15.4 8.4-16 16-.6-7.6-6.4-13.4-16-16 9.6-2.6 15.4-8.4 16-16Z" />
          </svg>

          <!-- floating product card -->
          <Transition name="float" mode="out-in">
            <div v-if="slide.product" :key="active" class="fcard fcard--product" style="--depth: 1.6">
              <NuxtLink :to="`/products/${slide.product.slug}`" class="fcard__thumb">
                <ProductImage :id="slide.product.image" :alt="slide.product.name" :ratio="1.2" :width="140" sizes="56px" eager />
              </NuxtLink>
              <div class="fcard__info">
                <NuxtLink :to="`/products/${slide.product.slug}`" class="fcard__name">{{ slide.product.name }}</NuxtLink>
                <span class="fcard__price">{{ money(slide.product.price) }} <s v-if="slide.product.price_was">{{ money(slide.product.price_was) }}</s></span>
              </div>
              <button class="fcard__add" :aria-label="`Add ${slide.product.name} to bag`" @click="addFromHero($event, slide.product.id)"><AppIcon name="plus" /></button>
            </div>
          </Transition>

          <!-- floating social proof -->
          <div class="fcard fcard--proof" style="--depth: 2.4">
            <div class="avatars"><span v-for="(c, i) in ['#f4a3c0', '#e0407a', '#c9a27e', '#8d1d3d']" :key="i" :style="{ background: c }" /></div>
            <div>
              <b>4.8 <span class="stars">★★★★★</span></b>
              <small>48k+ happy customers</small>
            </div>
          </div>
        </div>
      </div>

      <span class="scroll-cue" aria-hidden="true"><span /></span>
    </section>

    <!-- ================= crossing ribbons ================= -->
    <div class="ribbons" aria-label="Skincare, makeup, fragrance and haircare from around the world">
      <div class="ribbon ribbon--pink" aria-hidden="true">
        <div class="ribbon__track">
          <template v-for="n in 2" :key="n"><span v-for="w in ribbonWords" :key="w + n">{{ w }} <i>✦</i></span></template>
        </div>
      </div>
      <div class="ribbon ribbon--white" aria-hidden="true">
        <div class="ribbon__track ribbon__track--rev">
          <template v-for="n in 2" :key="n"><span v-for="w in ribbonWords2" :key="w + n">{{ w }} <i>✦</i></span></template>
        </div>
      </div>
    </div>

    <div class="container">
      <ul class="values reveal">
        <li v-for="v in values" :key="v.title">
          <span class="values__icon"><AppIcon :name="v.icon" /></span>
          <span><b>{{ v.title }}</b>{{ v.text }}</span>
        </li>
      </ul>
    </div>

    <div class="container">
      <!-- ================= CATEGORIES: staggered editorial portraits ================= -->
      <section class="section">
        <div class="section-head reveal">
          <div>
            <span class="eyebrow">Shop by category</span>
            <h2>Curated for every ritual</h2>
          </div>
          <p class="section-note">Four edits, one standard: every formula is tested by our team before it earns a place in the store.</p>
        </div>

        <div class="cats">
          <NuxtLink
            v-for="(cat, i) in categoryTiles"
            :key="cat.slug"
            :to="{ path: '/shop', query: { category: cat.slug } }"
            class="cat reveal"
            data-cursor="Explore"
          >
            <div class="cat__media">
              <ProductImage :id="cat.photo" :alt="cat.name" :ratio="1.33" :width="700" sizes="(max-width: 720px) 50vw, 25vw" />
              <ProductImage :id="cat.alt" alt="" class="cat__alt" :ratio="1.33" :width="700" sizes="(max-width: 720px) 50vw, 25vw" />
              <span class="cat__explore">Explore <AppIcon name="arrow" style="width:14px" /></span>
            </div>
            <div class="cat__meta">
              <span class="cat__index">0{{ i + 1 }}</span>
              <div>
                <h3>{{ cat.name }}</h3>
                <p>{{ cat.tagline }}</p>
              </div>
              <span class="cat__count">{{ cat.count }}</span>
            </div>
          </NuxtLink>
        </div>
      </section>

      <!-- ================= BEST SELLERS (filterable rail) ================= -->
      <section class="section">
        <div class="section-head reveal">
          <div>
            <span class="eyebrow">Best sellers</span>
            <h2>Loved by thousands</h2>
          </div>
          <div class="seg" role="tablist" aria-label="Filter best sellers">
            <button
              v-for="f in filters"
              :key="f.id"
              role="tab"
              :aria-selected="filter === f.id"
              :class="{ on: filter === f.id }"
              @click="filter = f.id"
            >
              {{ f.name }}
            </button>
          </div>
        </div>
        <div class="rail-wrap">
          <div ref="railEl" class="rail" @scroll.passive="onRailScroll">
            <TransitionGroup name="rail">
              <ProductCard v-for="(p, i) in bestSellers" :key="p.id" :product="p" :index="i" class="rail__item" />
            </TransitionGroup>
          </div>
          <button class="rail__btn rail__btn--prev" aria-label="Previous" :disabled="atStart" @click="scrollRail(-1)"><AppIcon name="arrow" style="rotate:180deg" /></button>
          <button class="rail__btn rail__btn--next" aria-label="Next" :disabled="atEnd" @click="scrollRail(1)"><AppIcon name="arrow" /></button>
        </div>
      </section>
    </div>

    <!-- ================= WORLD TOUR: vertical scroll drives a horizontal shelf ================= -->
    <OriginsJourney />

    <div class="container">
      <!-- ================= EDITORIAL: the ritual ================= -->
      <section class="section ritual">
        <div class="ritual__media reveal">
          <ProductImage :id="photos.ritual" alt="A skincare set of serums and creams" :ratio="1.15" :width="1100" sizes="(max-width: 960px) 100vw, 640px" />
          <span class="ritual__badge">3 steps · 5 minutes</span>
        </div>
        <div class="ritual__copy reveal">
          <span class="eyebrow">The Glamourr ritual</span>
          <h2>Three steps to skin that glows</h2>
          <p class="ritual__lead">A simple routine our editors return to every evening. Gentle on skin, generous on results.</p>
          <ol class="steps">
            <li v-for="(step, i) in ritual" :key="step.label">
              <span class="steps__num">{{ i + 1 }}</span>
              <NuxtLink v-if="step.product" :to="`/products/${step.product.slug}`" class="steps__thumb">
                <ProductImage :id="step.product.image" :alt="step.product.name" :ratio="1" :width="160" sizes="64px" />
              </NuxtLink>
              <div class="steps__text">
                <span>{{ step.label }}</span>
                <NuxtLink v-if="step.product" :to="`/products/${step.product.slug}`">{{ step.product.name }}</NuxtLink>
              </div>
              <span v-if="step.product" class="steps__price">{{ money(step.product.price) }}</span>
            </li>
          </ol>
          <div class="ritual__cta">
            <button class="btn" @click="addRitual">Add all three · {{ money(ritualTotal) }}</button>
            <NuxtLink to="/shop?category=skincare" class="link-arrow">Explore skincare <AppIcon name="arrow" style="width:16px" /></NuxtLink>
          </div>
        </div>
      </section>

      <!-- ================= OFFER: pink gift banner ================= -->
      <section class="section offer reveal">
        <Sparkles :stars="[{ top: '12%', left: '46%', size: 18 }, { top: '76%', left: '52%', size: 14 }, { top: '20%', left: '94%', size: 22 }]" />
        <div class="offer__inner">
          <span class="offer__chip"><AppIcon name="gift" /> Winter gifting</span>
          <h2>Up to 25% off<br />our favourites</h2>
          <p>Thoughtful sets and best sellers, wrapped in our signature pink box. Offer ends in</p>
          <div class="countdown" role="timer">
            <div v-for="unit in countdown" :key="unit.label">
              <b>{{ String(unit.value).padStart(2, '0') }}</b>
              <span>{{ unit.label }}</span>
            </div>
          </div>
          <NuxtLink :to="{ path: '/shop', query: { sale: '1' } }" class="btn btn--lg">Shop the offers <AppIcon name="arrow" class="arrow" style="width:18px" /></NuxtLink>
        </div>
        <!-- fanned product photos that straighten on hover -->
        <div class="offer__fan">
          <NuxtLink v-for="(p, i) in offerProducts" :key="p.id" :to="`/products/${p.slug}`" class="offer__card" data-cursor="View" :style="{ '--i': i - 1 }">
            <ProductImage :id="p.image" :alt="p.name" :ratio="1.25" :width="500" sizes="(max-width: 720px) 40vw, 220px" />
            <span v-if="discountOf(p)" class="offer__off">−{{ discountOf(p) }}%</span>
          </NuxtLink>
        </div>
      </section>

      <!-- ================= PHILOSOPHY ================= -->
      <section class="section story">
        <span class="eyebrow">Our philosophy</span>
        <p class="story__text">
          <span v-for="(w, i) in storyWords" :key="i" class="story__word">{{ w + ' ' }}</span>
        </p>
        <p class="story__sign">The Graceful Glamourr team</p>
      </section>

      <!-- ================= INGREDIENTS ================= -->
      <section class="section">
        <div class="section-head reveal">
          <div>
            <span class="eyebrow">What's inside</span>
            <h2>Ingredients we trust</h2>
          </div>
        </div>
        <div class="ings">
          <NuxtLink v-for="ing in ingredients" :key="ing.name" :to="`/products/${ing.productId}`" class="ing reveal">
            <div class="ing__media">
              <ProductImage :id="ing.photo" :alt="ing.name" :ratio="1.2" :width="600" sizes="(max-width: 720px) 50vw, 25vw" />
              <h3>{{ ing.name }}</h3>
            </div>
            <p>{{ ing.description }}</p>
            <span class="ing__in">In {{ ing.productName }} <AppIcon name="arrow" style="width:14px" /></span>
          </NuxtLink>
        </div>
      </section>

      <!-- ================= REVIEWS ================= -->
      <section class="section">
        <div class="section-head reveal">
          <div>
            <span class="eyebrow">Reviews</span>
            <h2>In their words</h2>
          </div>
          <p class="rating-sum"><span class="stars">★★★★★</span> 4.8 / 5 from 12,400+ reviews</p>
        </div>
        <div class="quotes">
          <figure v-for="q in quotes" :key="q.name" class="quote reveal">
            <blockquote>“{{ q.text }}”</blockquote>
            <figcaption>
              <NuxtLink v-if="q.product" :to="`/products/${q.product.slug}`" class="quote__product">
                <ProductImage :id="q.product.image" :alt="q.product.name" :ratio="1" :width="120" sizes="48px" />
              </NuxtLink>
              <span><b>{{ q.name }}, {{ q.where }}</b><br />Verified buyer · {{ q.product?.name }}</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <!-- ================= SOCIAL GALLERY ================= -->
      <section class="section">
        <div class="section-head reveal">
          <div>
            <span class="eyebrow">#GlamourrRitual</span>
            <h2>Seen on you</h2>
          </div>
          <a href="#" class="link-arrow" @click.prevent>Follow us on Instagram <AppIcon name="arrow" style="width:16px" /></a>
        </div>
        <div class="gallery">
          <a v-for="(g, i) in gallery" :key="g" href="#" class="gallery__item reveal" :aria-label="`Community photo ${i + 1}`" @click.prevent>
            <ProductImage :id="g" alt="" :ratio="1" :width="i === 0 ? 900 : 500" :sizes="i === 0 ? '(max-width: 720px) 100vw, 50vw' : '(max-width: 720px) 50vw, 25vw'" />
            <span class="gallery__icon"><AppIcon name="instagram" /></span>
          </a>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const { money, addToBag } = useShop()
const { toast } = useUi()
const { products, categories, bySlug } = await useCatalog()

const addFromHero = (e: MouseEvent, id: string) => {
  flyToBag((e.currentTarget as HTMLElement).closest('.fcard'))
  addToBag(id)
}

useSeoMeta({
  title: 'The Graceful Glamourr: worldwide beauty, one store',
  description: 'Curated skincare, makeup, fragrance and haircare from around the world.'
})

/* ---------- hero ---------- */
const slides = computed(() => [
  { category: 'skincare', label: 'Skincare', tag: 'The glow edit', photo: photos.offer, product: bySlug('rose-dew') },
  { category: 'makeup', label: 'Makeup', tag: 'Soft colour', photo: photos.catMakeup, product: bySlug('velvet-petal') },
  { category: 'haircare', label: 'Haircare', tag: 'Healthy shine', photo: photos.gallery3, product: bySlug('hibiscus-mask') }
])
const active = ref(0)
const previous = ref(-1)
const paused = ref(false)
const slide = computed(() => slides.value[active.value]!)
const go = (i: number) => {
  if (i === active.value) return
  previous.value = active.value
  active.value = i
}
// the progress ring's CSS animation ends -> next slide (skipped for reduced motion)
const next = () => {
  if (import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches) return
  go((active.value + 1) % slides.value.length)
}

/* pointer parallax: the floating cards drift with the mouse, each at its own depth */
const heroEl = ref<HTMLElement | null>(null)
const onPointer = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse' || !heroEl.value) return
  const r = heroEl.value.getBoundingClientRect()
  heroEl.value.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
  heroEl.value.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
}
const resetPointer = () => {
  heroEl.value?.style.setProperty('--mx', '0')
  heroEl.value?.style.setProperty('--my', '0')
}

const sparkles = [
  { top: '4%', left: '18%', size: 22 },
  { top: '14%', left: '86%', size: 14 },
  { top: '46%', left: '-2%', size: 16 },
  { top: '78%', left: '92%', size: 24 },
  { top: '92%', left: '30%', size: 12 }
]

const ribbonWords = ['Skincare', 'Makeup', 'Fragrance', 'Haircare', 'Clean beauty', 'Shipped worldwide']
const ribbonWords2 = ['Seoul', 'Paris', 'Kyoto', 'Milan', 'Marrakech', 'Mumbai', 'Dubai']

const values = [
  { icon: 'shield', title: '100% authentic', text: 'Sourced from the brands' },
  { icon: 'truck', title: 'Free shipping', text: 'On orders over ₹2,999' },
  { icon: 'return', title: 'Easy returns', text: 'Within 15 days' },
  { icon: 'gift', title: 'Free samples', text: 'Two with every order' }
] as const

/* ---------- categories ---------- */
const catPhotos: Record<string, { photo: string; alt: string; tagline: string }> = {
  skincare: { photo: photos.catSkincare, alt: photos.altSkincare, tagline: 'Serums, creams and cleansers' },
  makeup: { photo: photos.catMakeup, alt: photos.altMakeup, tagline: 'Lips, tints and finishing touches' },
  fragrance: { photo: photos.catFragrance, alt: photos.altFragrance, tagline: 'Eau de parfum and body mists' },
  haircare: { photo: photos.catHaircare, alt: photos.altHaircare, tagline: 'Oils, masks and scalp care' }
}
const categoryTiles = computed(() =>
  categories.value.map(c => ({
    ...c,
    ...(catPhotos[c.slug] ?? catPhotos.skincare)!,
    count: products.value.filter(p => p.categories?.slug === c.slug).length
  }))
)

/* ---------- best sellers ---------- */
const filters = computed(() => [{ id: 'all', name: 'All' }, ...categories.value.map(c => ({ id: c.slug, name: c.name }))])
const filter = ref('all')
const bestSellers = computed(() =>
  [...products.value]
    .filter(p => filter.value === 'all' || p.categories?.slug === filter.value)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8)
)
const railEl = ref<HTMLElement | null>(null)
const atStart = ref(true)
const atEnd = ref(false)
const onRailScroll = () => {
  const el = railEl.value
  if (!el) return
  atStart.value = el.scrollLeft < 8
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8
}
const scrollRail = (dir: number) => {
  const el = railEl.value
  el?.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: 'smooth' })
}
watch(filter, async () => {
  railEl.value?.scrollTo({ left: 0 })
  await nextTick()
  onRailScroll()
})

/* ---------- ritual ---------- */
const ritual = computed(() => [
  { label: 'Cleanse', product: bySlug('rice-water') },
  { label: 'Treat', product: bySlug('rose-dew') },
  { label: 'Seal', product: bySlug('camellia-cloud') }
])
const offerProducts = computed(() => products.value.filter(p => p.price_was).slice(0, 3))
const ritualTotal = computed(() => ritual.value.reduce((sum, s) => sum + (s.product?.price ?? 0), 0))
const addRitual = () => {
  ritual.value.forEach(s => s.product && addToBag(s.product.id, 1, false))
  toast('The ritual is in your bag')
}

/* ---------- countdown ---------- */
const countdown = ref([
  { label: 'Days', value: 0 }, { label: 'Hours', value: 0 }, { label: 'Mins', value: 0 }, { label: 'Secs', value: 0 }
])
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  const end = new Date('2026-12-31T23:59:59').getTime()
  const tick = () => {
    const s = Math.max(0, Math.floor((end - Date.now()) / 1000))
    countdown.value = [
      { label: 'Days', value: Math.floor(s / 86400) },
      { label: 'Hours', value: Math.floor((s / 3600) % 24) },
      { label: 'Mins', value: Math.floor((s / 60) % 60) },
      { label: 'Secs', value: s % 60 }
    ]
  }
  tick()
  timer = setInterval(tick, 1000)
  onRailScroll()
})
onUnmounted(() => clearInterval(timer))

/* ---------- story, ingredients, reviews, gallery ---------- */
const storyWords = 'Beauty should feel like a quiet ritual, never a race. We gather formulas from around the world and keep only those worth a place on your shelf.'.split(' ')

const ingredients = [
  { name: 'Rose', description: 'Calms and refreshes thirsty, tired skin.', productName: 'Rose Dew Serum', productId: 'rose-dew', photo: photos.ingRose },
  { name: 'Neroli', description: 'Bright orange blossom that lifts the mood.', productName: 'Neroli Body Mist', productId: 'neroli-mist', photo: photos.ingNeroli },
  { name: 'Rice water', description: 'A Korean classic that gently brightens.', productName: 'Rice Water Cleanser', productId: 'rice-water', photo: photos.ingRice },
  { name: 'Argan', description: 'Restores shine and softness to dry hair.', productName: 'Argan Gloss Hair Oil', productId: 'argan-gloss', photo: photos.ingArgan }
]

const quotes = computed(() => [
  { name: 'Ananya', where: 'Mumbai', product: bySlug('rose-dew'), text: 'My skin has never looked this rested. I’m on my third bottle and I’ve converted my sister too.' },
  { name: 'Claire', where: 'Lyon', product: bySlug('velvet-petal'), text: 'The colour is rich without drying my lips. The packaging feels like a gift every time.' },
  { name: 'Yuna', where: 'Seoul', product: bySlug('hibiscus-mask'), text: 'Arrived in four days, beautifully wrapped, with samples I actually wanted to try.' }
])

const gallery = [photos.gallery1, photos.gallery2, photos.gallery3, photos.gallery4, photos.gallery5, photos.gallery6]
</script>

<style scoped>
/* ---------- hero: the arch ---------- */
.hero {
  --mx: 0;
  --my: 0;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: clamp(28px, 4vw, 56px) 0 clamp(64px, 7vw, 104px);
  background:
    radial-gradient(42% 55% at 84% 34%, oklch(91% 0.07 355) 0%, transparent 70%),
    radial-gradient(36% 46% at 6% 88%, oklch(95% 0.04 355) 0%, transparent 70%),
    linear-gradient(180deg, #fff 0%, oklch(98.2% 0.012 355) 100%);
}
/* a soft pink spotlight that follows the cursor */
.hero__glow {
  position: absolute;
  z-index: -1;
  left: calc(50% + var(--mx) * 90%);
  top: calc(50% + var(--my) * 90%);
  width: 560px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, oklch(88% 0.09 355 / 0.55), transparent 65%);
  translate: -50% -50%;
  pointer-events: none;
  transition: left 900ms var(--ease-expo), top 900ms var(--ease-expo);
}
.hero__grid {
  display: grid;
  grid-template-columns: 1.12fr 0.88fr;
  align-items: center;
  gap: var(--space-l);
  min-height: min(calc(100svh - var(--header-h) - 130px), 700px);
}

/* entrance choreography: everything rises in on an expo curve, staggered by --d */
.reveal-in { animation: rise-in 1s var(--ease-expo) both; animation-delay: calc(var(--d) * 90ms + 120ms); }
@keyframes rise-in { from { opacity: 0; transform: translateY(18px); } }

.hero__chip {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px 8px 12px;
  border-radius: var(--radius-pill);
  background: #fff;
  box-shadow: 0 0 0 1px var(--line), var(--shadow-s);
  font-size: 13px;
  font-weight: 500;
}
.live { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); animation: live 1.8s ease-out infinite; }
@keyframes live {
  0% { box-shadow: 0 0 0 0 color-mix(in oklch, var(--accent) 60%, transparent); }
  100% { box-shadow: 0 0 0 10px transparent; }
}

.hero__title {
  margin: 26px 0 22px;
  font-size: clamp(3rem, 1.5rem + 5.2vw, 6.4rem);
  font-weight: 500;
  line-height: 0.98;
  letter-spacing: -0.055em;
}
/* masked line reveal: each line slides up from behind its own clipping box */
.line { display: block; overflow: hidden; padding-bottom: 0.07em; }
.line > span:not(.pill) { display: inline-block; animation: line-up 1.15s var(--ease-expo) both; animation-delay: calc(var(--d) * 110ms); }
@keyframes line-up { from { transform: translateY(108%); } }
.hero__title em {
  font-style: normal;
  background: linear-gradient(90deg, var(--accent) 0%, oklch(68% 0.17 25) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
/* a tiny photo that grows open inside the headline */
.pill {
  display: inline-block;
  width: 1.9em;
  height: 0.76em;
  margin-left: 0.2em;
  vertical-align: middle;
  translate: 0 -0.05em;
  border-radius: 999px;
  overflow: hidden;
  box-shadow: 0 0 0 3px #fff, 0 8px 20px -8px oklch(45% 0.16 358 / 0.35);
  animation: pill-open 1.1s var(--ease-expo) both;
  animation-delay: 0.6s;
}
@keyframes pill-open { from { width: 0; opacity: 0; } }

.hero__lead { max-width: 44ch; font-size: var(--step-1); line-height: 1.55; color: var(--ink-2); }
.hero__cta { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
.btn--lg { min-height: 56px; padding: 0 2em; }

.picker { display: flex; flex-wrap: wrap; gap: 26px; margin-top: 44px; }
.picker button { display: flex; align-items: center; gap: 12px; text-align: left; color: var(--mute); transition: color var(--dur); }
.picker button:hover, .picker button.on { color: var(--ink); }
.picker__thumb { position: relative; flex: none; display: grid; place-items: center; width: 56px; height: 56px; }
.picker__thumb :deep(img) { width: 44px; height: 44px; border-radius: 50%; transition: transform 400ms var(--ease-expo); }
.picker button:hover .picker__thumb :deep(img) { transform: scale(1.08); }
.picker__thumb svg { position: absolute; inset: 0; rotate: -90deg; }
.ring-bg { fill: none; stroke: var(--line); stroke-width: 2; }
.ring {
  fill: none;
  stroke: var(--accent);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-dasharray: 164;
  stroke-dashoffset: 164;
  animation: ring 6.5s linear forwards;
}
.hero.paused .ring { animation-play-state: paused; }
@keyframes ring { to { stroke-dashoffset: 0; } }
.picker__label { display: grid; font-size: 14px; font-weight: 500; line-height: 1.3; }
.picker__label small { font-size: 11px; color: var(--mute); font-variant-numeric: tabular-nums; }

/* stage */
.stage {
  position: relative;
  justify-self: center;
  width: min(100%, 470px);
  padding: 28px;
  animation: arch-in 1.3s var(--ease-expo) 0.15s both;
}
@keyframes arch-in { from { opacity: 0; transform: translateY(48px) scale(0.95); } }
/* an offset outline arch behind the photo: a quiet editorial detail */
.stage::before {
  content: '';
  position: absolute;
  inset: 28px;
  translate: 20px 20px;
  z-index: -1;
  border: 1.5px solid var(--accent-2);
  border-radius: 999px 999px 28px 28px;
}
.arch {
  position: relative;
  aspect-ratio: 4 / 5.2;
  border-radius: 999px 999px 28px 28px;
  overflow: hidden;
  background: var(--blush);
  box-shadow: 0 40px 80px -30px oklch(45% 0.16 358 / 0.45);
}
.arch::after {
  content: '';
  position: absolute;
  inset: 10px;
  z-index: 3;
  border: 1px solid oklch(100% 0 0 / 0.6);
  border-radius: inherit;
  pointer-events: none;
}
.arch__slide { position: absolute; inset: 0; visibility: hidden; }
.arch__slide.prev { visibility: visible; z-index: 1; }
.arch__slide.on { visibility: visible; z-index: 2; animation: wipe 1.2s var(--ease-expo) both; }
.arch__slide.on :deep(img) { animation: settle 1.8s var(--ease-expo) both; }
@keyframes wipe { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes settle { from { transform: scale(1.2); } }
.arch__tag {
  position: absolute;
  left: 50%;
  top: 13%;
  z-index: 4;
  translate: -50% 0;
  padding: 8px 16px;
  border-radius: var(--radius-pill);
  background: oklch(100% 0 0 / 0.88);
  backdrop-filter: blur(10px);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
}
.tag-enter-active { transition: opacity 400ms 300ms, transform 700ms 300ms var(--ease-expo); }
.tag-leave-active { transition: opacity 200ms; }
.tag-enter-from { opacity: 0; transform: translateY(10px); }
.tag-leave-to { opacity: 0; }

.seal {
  position: absolute;
  top: 3%;
  left: -2%;
  z-index: 5;
  width: 112px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 12px 30px -8px oklch(60% 0.2 2 / 0.6);
  animation: spin 16s linear infinite;
}
.seal text { font: 600 10px var(--font-body); letter-spacing: 0.2em; text-transform: uppercase; fill: #fff; }
.seal__star { fill: #fff; }
@keyframes spin { to { rotate: 1turn; } }

/* floating cards drift against the cursor; deeper cards move more */
.fcard {
  position: absolute;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: 20px;
  background: oklch(100% 0 0 / 0.92);
  backdrop-filter: blur(14px);
  box-shadow: var(--shadow-l);
  translate: calc(var(--mx) * var(--depth) * -26px) calc(var(--my) * var(--depth) * -26px);
  transition: translate 900ms var(--ease-expo);
}
.fcard--product { left: -18%; bottom: 10%; width: 300px; }
.fcard--proof { right: -12%; top: 28%; padding: 12px 16px; animation: bob 6s var(--ease-in-out) infinite; }
@keyframes bob { 50% { transform: translateY(-10px); } }
.fcard__thumb { flex: none; width: 56px; aspect-ratio: 5 / 6; border-radius: 12px; overflow: hidden; }
.fcard__info { display: grid; flex: 1; min-width: 0; font-size: 14px; line-height: 1.35; }
.fcard__name { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fcard__price { font-weight: 600; color: var(--accent); }
.fcard__price s { margin-left: 4px; font-weight: 400; color: var(--mute); }
.fcard__add {
  flex: none;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  transition: transform 450ms var(--ease-spring), background-color var(--dur);
}
.fcard__add svg { width: 18px; }
.fcard__add:hover { transform: rotate(90deg); background: var(--ink); }
.float-enter-active { transition: opacity 500ms 350ms, transform 800ms 350ms var(--ease-expo); }
.float-enter-from { opacity: 0; transform: translateY(18px) scale(0.96); }
.float-leave-active { transition: opacity 200ms, transform 200ms; }
.float-leave-to { opacity: 0; transform: scale(0.96); }
.avatars { display: flex; }
.avatars span { width: 28px; height: 28px; margin-left: -8px; border-radius: 50%; border: 2px solid #fff; }
.avatars span:first-child { margin-left: 0; }
.fcard--proof b { display: block; font-size: 15px; font-weight: 600; }
.fcard--proof .stars { margin-left: 4px; font-size: 11px; letter-spacing: 1px; color: var(--gold); }
.fcard--proof small { color: var(--mute); font-size: 12px; }

.scroll-cue {
  position: absolute;
  left: 50%;
  bottom: 22px;
  width: 22px;
  height: 36px;
  translate: -50% 0;
  border: 1.5px solid color-mix(in oklch, var(--ink) 35%, transparent);
  border-radius: 12px;
}
.scroll-cue span {
  position: absolute;
  left: 50%;
  top: 7px;
  width: 3px;
  height: 7px;
  translate: -50% 0;
  border-radius: 2px;
  background: var(--accent);
  animation: scroll-dot 1.8s var(--ease-in-out) infinite;
}
@keyframes scroll-dot { 0% { opacity: 0; transform: translateY(0); } 40% { opacity: 1; } 100% { opacity: 0; transform: translateY(12px); } }

/* scroll-linked exit: copy lifts and fades, the arch eases back as you scroll on */
@supports (animation-timeline: view()) {
  .hero__copy { animation: copy-exit linear both; animation-timeline: view(); animation-range: exit 0% exit 100%; }
  @keyframes copy-exit { to { translate: 0 -90px; opacity: 0.15; } }
  .stage {
    animation: arch-in 1.3s var(--ease-expo) 0.15s both, stage-exit linear both;
    animation-timeline: auto, view();
    animation-range: normal, exit 0% exit 100%;
  }
  @keyframes stage-exit { to { scale: 0.9; translate: 0 60px; } }
}

/* ---------- crossing ribbons ---------- */
.ribbons { position: relative; height: 150px; margin-top: -30px; overflow: hidden; }
.ribbon { position: absolute; left: -5%; top: 50%; width: 110%; padding: 15px 0; overflow: hidden; }
.ribbon--pink { z-index: 2; background: var(--accent); color: #fff; rotate: -2.5deg; translate: 0 -50%; box-shadow: 0 14px 30px -12px oklch(60% 0.2 2 / 0.55); }
.ribbon--white { z-index: 1; background: #fff; color: var(--ink); rotate: 2deg; translate: 0 -50%; border-block: 1px solid var(--blush-2); }
.ribbon__track { display: flex; width: max-content; animation: marquee 34s linear infinite; }
.ribbon__track--rev { animation-direction: reverse; animation-duration: 44s; }
.ribbons:hover .ribbon__track { animation-play-state: paused; }
.ribbon span { display: inline-flex; align-items: center; gap: 30px; padding-right: 30px; font-size: var(--step-1); font-weight: 500; letter-spacing: -0.01em; white-space: nowrap; }
.ribbon i { font-style: normal; font-size: 0.7em; opacity: 0.85; }
.ribbon--white i { color: var(--accent); }
@keyframes marquee { to { transform: translateX(-50%); } }

/* ---------- values ---------- */
.values { list-style: none; display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: var(--space-m) 0 0; padding: 0; }
.values li { display: flex; align-items: center; gap: 14px; padding: 16px 18px; border-radius: var(--radius-m); background: var(--surface-2); font-size: var(--step--1); color: var(--mute); transition: transform 500ms var(--ease-expo), background-color var(--dur); }
.values li:hover { transform: translateY(-3px); background: var(--blush); }
.values__icon { flex: none; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; background: #fff; color: var(--accent); box-shadow: var(--shadow-s); }
.values__icon svg { width: 20px; }
.values b { display: block; color: var(--ink); font-weight: 500; }

/* ---------- shared section bits ---------- */
.section-note { max-width: 38ch; color: var(--mute); font-size: var(--step--1); line-height: 1.6; }

/* ---------- categories ---------- */
.cats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-m);
  padding-bottom: 56px; /* room for the stagger */
}
/* editorial stagger: every second column sits lower */
.cat:nth-child(even) { translate: 0 56px; }
.cat { display: flex; flex-direction: column; gap: 16px; }
.cat__media {
  position: relative;
  aspect-ratio: 3 / 4;
  border-radius: var(--radius-m);
  overflow: hidden;
  background: var(--surface-2);
}
.cat__media :deep(img) { position: absolute; inset: 0; transition: transform 1.4s var(--ease-out), opacity 700ms var(--ease-out); }
.cat__media :deep(.cat__alt) { opacity: 0; }
.cat:hover .cat__media :deep(img) { transform: scale(1.05); }
.cat:hover .cat__media :deep(.cat__alt.loaded) { opacity: 1; }
.cat__explore {
  position: absolute;
  left: 50%;
  bottom: 18px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  border-radius: var(--radius-pill);
  background: oklch(100% 0 0 / 0.92);
  backdrop-filter: blur(10px);
  color: var(--ink);
  font-size: 13px;
  font-weight: 500;
  translate: -50% 12px;
  opacity: 0;
  transition: translate 500ms var(--ease-out), opacity 400ms;
}
.cat:hover .cat__explore, .cat:focus-visible .cat__explore { translate: -50% 0; opacity: 1; }
.cat__meta { display: grid; grid-template-columns: auto 1fr auto; gap: 14px; align-items: baseline; padding-inline: 2px; }
.cat__index { font-size: 12px; font-weight: 500; color: var(--mute); font-variant-numeric: tabular-nums; }
.cat__meta h3 {
  width: fit-content;
  font-size: var(--step-1);
  font-weight: 500;
  letter-spacing: -0.02em;
  background: linear-gradient(currentColor 0 0) 0 100% / 0 1px no-repeat;
  transition: background-size 500ms var(--ease-out);
}
.cat:hover .cat__meta h3 { background-size: 100% 1px; }
.cat__meta p { margin-top: 2px; font-size: var(--step--1); color: var(--mute); }
.cat__count { font-size: 12px; color: var(--mute); font-variant-numeric: tabular-nums; }

/* ---------- best sellers ---------- */
.seg { display: flex; flex-wrap: wrap; gap: 4px; padding: 4px; border-radius: var(--radius-pill); background: var(--surface-2); }
.seg button { padding: 8px 16px; border-radius: var(--radius-pill); font-size: var(--step--1); font-weight: 500; color: var(--ink-2); transition: background-color var(--dur), color var(--dur), box-shadow var(--dur); }
.seg button:hover { color: var(--ink); }
.seg button.on { background: var(--bg); color: var(--ink); box-shadow: var(--shadow-s); }

.rail-wrap { position: relative; }
.rail {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: calc((100% - 3 * var(--space-m)) / 4);
  gap: var(--space-m);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  padding-bottom: 4px;
}
.rail::-webkit-scrollbar { display: none; }
.rail__item { scroll-snap-align: start; }
.rail-enter-active { transition: opacity 500ms var(--ease-out), transform 600ms var(--ease-out); }
.rail-enter-from { opacity: 0; transform: translateY(16px); }
.rail-leave-active { display: none; }
.rail__btn {
  position: absolute;
  top: calc((100% - 90px) / 2);
  z-index: 2;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--bg);
  box-shadow: var(--shadow-m);
  transition: opacity var(--dur), transform var(--dur) var(--ease-out);
}
.rail__btn svg { width: 20px; }
.rail__btn:hover { transform: scale(1.06); }
.rail__btn:disabled { opacity: 0; pointer-events: none; }
.rail__btn--prev { left: -20px; }
.rail__btn--next { right: -20px; }

/* ---------- ritual ---------- */
.ritual { display: grid; grid-template-columns: 1.1fr 1fr; gap: var(--space-xl); align-items: center; }
.ritual__media { position: relative; aspect-ratio: 1 / 1.15; border-radius: var(--radius-l); overflow: hidden; }
.ritual__badge {
  position: absolute;
  top: 20px;
  left: 20px;
  padding: 8px 14px;
  border-radius: var(--radius-pill);
  background: oklch(100% 0 0 / 0.9);
  color: oklch(21% 0.02 350);
  font-size: 13px;
  font-weight: 500;
}
.ritual__copy h2 { margin-top: 14px; }
.ritual__lead { margin-top: 14px; color: var(--ink-2); font-size: var(--step-1); line-height: 1.55; }
.steps { list-style: none; margin: 32px 0; padding: 0; border-top: 1px solid var(--line); }
.steps li { display: grid; grid-template-columns: 24px 64px 1fr auto; align-items: center; gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--line); }
.steps__num { font-size: 13px; font-weight: 500; color: var(--mute); }
.steps__thumb { width: 64px; aspect-ratio: 1; border-radius: 12px; overflow: hidden; }
.steps__text { display: grid; }
.steps__text span { font-size: 12px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent); }
.steps__text a { font-weight: 500; }
.steps__text a:hover { text-decoration: underline; text-underline-offset: 3px; }
.steps__price { font-weight: 500; font-variant-numeric: tabular-nums; }
.ritual__cta { display: flex; flex-wrap: wrap; align-items: center; gap: 24px; }

/* ---------- offer: pink gift banner ---------- */
.offer {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: var(--space-l);
  padding: var(--space-l) clamp(24px, 5vw, 72px);
  border-radius: var(--radius-l);
  overflow: hidden;
  background:
    radial-gradient(55% 80% at 80% 50%, oklch(87% 0.09 355) 0%, transparent 70%),
    linear-gradient(135deg, oklch(97% 0.025 355) 0%, oklch(92% 0.06 355) 100%);
  color: oklch(21% 0.02 350);
}
.offer__inner { display: grid; justify-items: start; gap: 16px; max-width: 480px; }
.offer__chip { display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: var(--radius-pill); background: #fff; color: var(--accent); font-size: 13px; font-weight: 600; }
.offer__chip svg { width: 16px; }
.offer__inner p { color: oklch(42% 0.018 350); }
.countdown { display: flex; gap: 8px; margin-bottom: 8px; }
.countdown div {
  display: grid;
  justify-items: center;
  min-width: 72px;
  padding: 14px 8px 10px;
  border-radius: var(--radius-m);
  background: #fff;
  box-shadow: var(--shadow-s);
}
.countdown b { font-size: var(--step-2); font-weight: 500; line-height: 1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.countdown span { margin-top: 4px; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: oklch(57% 0.015 350); }
.offer__fan { position: relative; height: 380px; }
/* --i is -1, 0, 1: offset by i, tilt by i, drop by i² so the outer cards sit lower */
.offer__card {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: calc(2 - var(--i) * var(--i));
  width: 40%;
  aspect-ratio: 4 / 5;
  border: 5px solid #fff;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: var(--shadow-l);
  transform: translate(-50%, -50%) translateX(calc(var(--i) * 72%)) translateY(calc(var(--i) * var(--i) * 22px)) rotate(calc(var(--i) * 9deg));
  transition: transform 800ms var(--ease-expo);
}
.offer__fan:hover .offer__card { transform: translate(-50%, -50%) translateX(calc(var(--i) * 108%)) rotate(0deg); }
.offer__off { position: absolute; top: 10px; left: 10px; padding: 3px 9px; border-radius: var(--radius-pill); background: var(--accent); color: #fff; font-size: 12px; font-weight: 600; }

/* ---------- story ---------- */
.story { max-width: 960px; margin-inline: auto; text-align: center; }
.story__text { margin-top: var(--space-m); font-size: var(--step-3); font-weight: 400; letter-spacing: -0.035em; line-height: 1.2; }
.story__sign { margin-top: var(--space-m); font-size: var(--step--1); color: var(--mute); }
@supports (animation-timeline: view()) {
  .story__word { animation: light-up linear both; animation-timeline: view(); animation-range: cover 10% cover 35%; }
  @keyframes light-up { from { opacity: 0.15; } to { opacity: 1; } }
}

/* ---------- ingredients ---------- */
.ings { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-m); }
.ing { display: flex; flex-direction: column; gap: 10px; }
.ing__media { position: relative; aspect-ratio: 5 / 6; border-radius: var(--radius-m); overflow: hidden; }
.ing__media :deep(img) { transition: transform 1.4s var(--ease-out), opacity 700ms; }
.ing:hover .ing__media :deep(img) { transform: scale(1.05); }
.ing__media::after { content: ''; position: absolute; inset: 0; background: linear-gradient(0deg, oklch(15% 0.02 350 / 0.55), transparent 45%); }
.ing__media h3 { position: absolute; left: 18px; bottom: 14px; z-index: 1; color: #fff; font-size: var(--step-2); font-weight: 500; }
.ing p { color: var(--ink-2); font-size: var(--step--1); }
.ing__in { display: inline-flex; align-items: center; gap: 6px; font-size: var(--step--1); font-weight: 500; }
.ing:hover .ing__in { color: var(--accent); }

/* ---------- reviews ---------- */
.rating-sum { display: flex; align-items: center; gap: 10px; color: var(--ink-2); font-size: var(--step--1); }
.stars { color: var(--gold); letter-spacing: 2px; }
.quotes { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-m); }
.quote { display: flex; flex-direction: column; gap: 24px; margin: 0; padding: var(--space-m); border-radius: var(--radius-l); background: var(--surface-2); }
blockquote { margin: 0; font-size: var(--step-1); font-weight: 400; line-height: 1.5; letter-spacing: -0.01em; }
figcaption { display: flex; align-items: center; gap: 12px; margin-top: auto; font-size: 13px; color: var(--mute); }
figcaption b { color: var(--ink); font-weight: 500; }
.quote__product { flex: none; width: 48px; height: 48px; border-radius: 12px; overflow: hidden; }

/* ---------- gallery ---------- */
.gallery { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.gallery__item { position: relative; aspect-ratio: 1; border-radius: var(--radius-m); overflow: hidden; }
.gallery__item:first-child { grid-column: span 2; grid-row: span 2; }
.gallery__item :deep(img) { transition: transform 1.2s var(--ease-out), opacity 700ms; }
.gallery__item:hover :deep(img) { transform: scale(1.06); }
.gallery__icon {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: oklch(15% 0.02 350 / 0.35);
  color: #fff;
  opacity: 0;
  transition: opacity var(--dur);
}
.gallery__icon svg { width: 28px; }
.gallery__item:hover .gallery__icon { opacity: 1; }

/* ---------- responsive ---------- */
@media (max-width: 1180px) {
  .fcard--product { left: -8%; }
  .fcard--proof { right: -4%; }
}
@media (max-width: 1080px) {
  .rail { grid-auto-columns: calc((100% - 2 * var(--space-m)) / 3); }
}
@media (max-width: 960px) {
  .hero__grid { grid-template-columns: 1fr; min-height: 0; }
  .stage { width: min(88%, 430px); }
  /* no scroll-linked exit on touch layouts: it fought with the stacked order */
  .hero__copy { animation: none; }
  .scroll-cue { display: none; }
  .values { grid-template-columns: repeat(2, 1fr); }
  .offer { grid-template-columns: 1fr; }
  .offer__fan { height: 320px; }
  .cats { grid-template-columns: repeat(2, 1fr); }
  .ritual { grid-template-columns: 1fr; gap: var(--space-l); }
  .ings { grid-template-columns: repeat(2, 1fr); }
  .quotes { grid-template-columns: 1fr; }
  .rail { grid-auto-columns: 45%; }
  .rail__btn { display: none; }
}
@media (max-width: 720px) {
  /* phone hero: one compact, centred column, short enough to show the arch at once */
  .hero { padding: 18px 0 40px; }
  .hero__grid { gap: 28px; }
  .hero__copy { display: flex; flex-direction: column; align-items: center; text-align: center; }
  .hero__chip { font-size: 12px; padding: 6px 14px 6px 10px; }
  .hero__title { margin: 16px 0 14px; font-size: clamp(2.5rem, 12.4vw, 3.4rem); line-height: 1; }
  .pill { width: 1.6em; height: 0.66em; }
  .hero__lead { max-width: 34ch; font-size: var(--step-0); }
  .hero__cta { width: 100%; display: grid; grid-template-columns: 1.2fr 1fr; gap: 10px; margin-top: 22px; }
  .hero__cta .btn { min-height: 52px; padding: 0 1em; font-size: 15px; }
  /* picker: three equal tabs in one row, thumb above label */
  .picker { width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 24px; }
  .picker button { flex-direction: column; gap: 6px; text-align: center; padding: 10px 4px; border-radius: 18px; }
  .picker button.on { background: #fff; box-shadow: var(--shadow-s); }
  .picker__label { font-size: 12.5px; }
  .picker__label small { display: none; }
  /* the arch comes first visually on phones? no: copy first, arch smaller and centred */
  .stage { width: min(82%, 330px); padding: 16px; }
  .stage::before { inset: 16px; translate: 12px 12px; }
  .arch { aspect-ratio: 4 / 4.8; }
  .seal { width: 70px; top: 0; left: -6%; }
  .seal text { font-size: 9px; }
  .fcard { border-radius: 16px; }
  .fcard--proof { top: auto; bottom: 30%; right: -14%; padding: 8px 10px; gap: 8px; }
  .fcard--proof .avatars span { width: 22px; height: 22px; }
  .fcard--proof b { font-size: 13px; }
  .fcard--proof small { font-size: 10.5px; }
  .fcard--product { left: -8%; right: -8%; bottom: -4%; width: auto; padding: 8px; gap: 10px; }
  .fcard__thumb { width: 46px; }
  .fcard__info { font-size: 13px; }
  .fcard__add { width: 38px; height: 38px; }
  .arch__tag { top: 11%; font-size: 12px; padding: 6px 12px; }
  .hero__glow { display: none; }
  /* ribbons: pulled apart so both are readable on a narrow screen */
  .ribbons { height: 120px; margin-top: 0; }
  .ribbon { padding: 10px 0; }
  .ribbon--pink { translate: 0 -95%; rotate: -3deg; }
  .ribbon--white { translate: 0 -5%; rotate: 2deg; }
  .ribbon span { gap: 18px; padding-right: 18px; font-size: 15px; }
  /* promises: compact 2×2 tiles instead of four tall rows */
  .values { grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 8px; }
  .values li { flex-direction: column; align-items: flex-start; gap: 10px; padding: 14px; font-size: 12px; }
  .values__icon { width: 36px; height: 36px; }
  .values b { font-size: 13.5px; }
  /* filter becomes one swipeable row instead of wrapping */
  .section-head:has(.seg) { min-width: 0; }
  .seg { flex-wrap: nowrap; max-width: 100%; overflow-x: auto; scrollbar-width: none; }
  .seg button { flex: none; }
  .offer :deep(.sparkles) { display: none; }
  .cats { gap: 14px; }
  .cat:nth-child(even) { translate: 0 32px; }
  .cat__meta { grid-template-columns: 1fr; gap: 0; }
  .cat__index, .cat__count, .cat__meta p { display: none; }
  .rail { grid-auto-columns: 72%; }
  .offer { padding: var(--space-m); }
  .offer__fan { height: 260px; }
  .gallery { grid-template-columns: repeat(2, 1fr); }
}
</style>

