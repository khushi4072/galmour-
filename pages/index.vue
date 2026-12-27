<template>
  <div>
    <!-- ================= HERO: a slow skincare film in an arch, one product card in front ================= -->
    <section class="hero">
      <div class="container hero__inner">
        <div class="hero__copy">
          <span class="eyebrow">Skincare · Makeup · Fragrance · Hair</span>
          <h1 class="hero__title">
            <span class="line"><span>Beauty, gathered</span></span>{{ ' ' }}<span class="line"><em>from the world</em></span>
          </h1>
          <p class="hero__lead">Everything for your daily beauty routine, all in one store.</p>
          <div class="hero__cta">
            <NuxtLink to="/shop" class="btn btn--accent btn--lg">Shop all products <AppIcon name="arrow" class="arrow" style="width:16px" /></NuxtLink>
            <NuxtLink :to="{ path: '/shop', query: { sale: '1' } }" class="btn btn--ghost btn--lg">See offers</NuxtLink>
          </div>
        </div>

        <div class="stage">
         <div v-tilt="3" class="stage__scene">
          <div class="stage__halo" aria-hidden="true"><i /></div>
          <div class="stage__arch">
            <video
              ref="film"
              src="/videos/hero-glow.mp4"
              poster="/images/hero-glow-poster.jpg"
              width="720"
              height="920"
              muted
              loop
              playsinline
              preload="none"
              role="img"
              aria-label="Smiling woman in a white headband smoothing cream onto her cheeks"
              @play="filmOn = true"
              @pause="filmOn = false"
            />
          </div>


          <button type="button" class="stage__pause" :aria-label="filmOn ? 'Pause video' : 'Play video'" @click="toggleFilm">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="filmOn ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5l11 7-11 7z'" /></svg>
          </button>

          <NuxtLink v-if="topRated" :to="`/products/${topRated.slug}`" class="stage__card stage__card--top">
            <span class="stage__thumb"><ProductImage :id="topRated.image" alt="" :ratio="1" :width="120" sizes="48px" eager /></span>
            <span><b>{{ topRated.name }}</b><span class="stage__rating"><AppIcon name="star" /> {{ topRated.rating }} · {{ money(topRated.price) }}</span></span>
          </NuxtLink>
         </div>
        </div>
      </div>

    </section>

    <div class="container">
      <ul class="values">
        <li v-for="v in values" :key="v.title">
          <span class="values__icon"><AppIcon :name="v.icon" /></span>
          <span><b>{{ v.title }}</b>{{ v.text }}</span>
        </li>
      </ul>
    </div>

    <div class="container">
      <!-- ================= CATEGORIES: bento grid ================= -->
      <section class="section">
        <div v-reveal class="section-head">
          <div>
            <span class="eyebrow">Find your favourites</span>
            <h2>Shop by category</h2>
          </div>
        </div>

        <div class="cats">
          <div v-for="(cat, i) in categoryTiles" :key="cat.slug" v-reveal="i * 90" class="cat">
            <NuxtLink v-tilt="4" :to="{ path: '/shop', query: { category: cat.slug } }" class="cat__tile">
              <span class="cat__photo"><ProductImage :id="cat.photo" alt="" :ratio="1.2" :width="700" sizes="(max-width: 960px) 50vw, 25vw" /></span>
              <span class="cat__meta">
                <h3>{{ cat.name }}</h3>
                <span>{{ cat.tagline }}</span>
              </span>
              <span class="cat__go"><AppIcon name="arrow" /></span>
            </NuxtLink>
          </div>
        </div>
      </section>

      <!-- ================= BEST SELLERS ================= -->
      <section class="section">
        <div v-reveal class="section-head">
          <div>
            <span class="eyebrow">Top rated</span>
            <h2>Best sellers</h2>
          </div>
          <NuxtLink to="/shop" class="btn btn--ghost">View all products <AppIcon name="arrow" style="width:16px" /></NuxtLink>
        </div>
        <div class="picks">
          <ProductCard v-for="(p, i) in bestSellers" :key="p.id" v-reveal="(i % 4) * 80" :product="p" :index="i" />
        </div>
      </section>

      <!-- ================= FINDER: a need, and one product that answers it ================= -->
      <section v-if="needs.length" v-reveal class="section finder">
        <div class="finder__copy">
          <span class="eyebrow">Find your care</span>
          <h2>What do you need today?</h2>
          <ul>
            <li v-for="n in needs" :key="n.title">
              <NuxtLink :to="`/products/${n.product.slug}`">
                <span class="finder__thumb"><ProductImage :id="n.product.image" alt="" :ratio="1" :width="140" sizes="56px" /></span>
                <span><b>{{ n.title }}</b>{{ n.product.name }}</span>
                <AppIcon name="arrow" />
              </NuxtLink>
            </li>
          </ul>
        </div>
        <div class="finder__scene">
          <ProductImage :id="photos.creamHands" alt="Hands scooping white face cream from a jar on a pink background" :ratio="1.1" :width="1000" sizes="(max-width: 960px) 100vw, 45vw" />
        </div>
      </section>
    </div>

    <!-- ================= ROUTINE: a film beside three numbered lines ================= -->
    <section v-if="routine.length" id="routine" class="routine">
      <div class="container routine__inner">
        <div v-reveal class="routine__film">
          <video ref="routineFilm" src="/videos/routine.mp4" poster="/images/routine-poster.jpg" width="720" height="920" muted loop playsinline preload="none" role="img" aria-label="Woman dropping serum onto her cheek and smoothing it in" />
        </div>
        <div class="routine__copy">
          <div v-reveal>
            <span class="eyebrow">Made easy</span>
            <h2>The {{ routine.length }}-step ritual</h2>
            <p>Cleanse, treat, moisturise. A simple skincare routine, morning and night.</p>
          </div>
          <ol class="steps">
            <li v-for="(step, i) in routine" :key="step.label" v-reveal="i * 110">
              <NuxtLink :to="`/products/${step.product.slug}`" class="step">
                <span class="step__num">{{ i + 1 }}</span>
                <span class="step__text"><small>{{ step.label }}</small><b>{{ step.product.name }}</b></span>
                <span class="step__price">{{ money(step.product.price) }}</span>
                <span class="step__photo"><ProductImage :id="step.product.image" alt="" :ratio="1" :width="240" sizes="84px" /></span>
              </NuxtLink>
            </li>
          </ol>
          <div v-reveal class="routine__buy">
            <p><small>Complete routine</small>{{ money(routineTotal) }}</p>
            <button class="btn btn--accent btn--lg" @click="addRoutine">Add all {{ routine.length }} to bag</button>
          </div>
        </div>
      </div>
    </section>

    <!-- ================= REEL: short films drifting past ================= -->
    <section class="films">
      <div v-reveal class="films__head">
        <span class="eyebrow">Watch</span>
        <h2>Beauty in motion</h2>
      </div>
      <BeautyReel :clips="reelClips" />
    </section>

    <div class="container">
      <!-- ================= OFFER: the gift edit, laid out like an invitation ================= -->
      <section v-if="offerProducts.length" v-reveal class="section offer">
        <div class="offer__inner">
          <span class="eyebrow">Winter gifting</span>
          <h2>The <em>gift</em> edit</h2>
          <p>Our favourites, beautifully priced. Up to {{ maxDiscount }}% off, with two free samples in every order.</p>
          <NuxtLink :to="{ path: '/shop', query: { sale: '1' } }" class="btn btn--accent btn--lg">Shop the gift edit <AppIcon name="arrow" class="arrow" style="width:18px" /></NuxtLink>
        </div>
        <ul class="gifts">
          <li v-for="p in offerProducts" :key="p.id">
            <NuxtLink :to="`/products/${p.slug}`" class="gift">
              <span class="gift__photo"><ProductImage :id="p.image" alt="" :ratio="1.4" :width="500" sizes="(max-width: 720px) 30vw, 200px" /></span>
              <b>{{ p.name }}</b>
              <span class="gift__price">{{ money(p.price) }} <s v-if="p.price_was">{{ money(p.price_was) }}</s></span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <!-- ================= REVIEWS ================= -->
      <section class="section">
        <div v-reveal class="section-head">
          <div>
            <span class="eyebrow">Kind words</span>
            <h2>Customer reviews</h2>
          </div>
          <p class="rating-sum"><span class="stars">★★★★★</span> 4.8 / 5 from 12,400+ reviews</p>
        </div>
        <div class="quotes">
          <div v-for="(q, i) in quotes" :key="q.name" v-reveal="i * 90">
          <figure v-tilt="3" class="quote">
            <blockquote>“{{ q.text }}”</blockquote>
            <figcaption>
              <NuxtLink v-if="q.product" :to="`/products/${q.product.slug}`" class="quote__product">
                <ProductImage :id="q.product.image" :alt="q.product.name" :ratio="1" :width="120" sizes="48px" />
              </NuxtLink>
              <span><b>{{ q.name }}, {{ q.where }}</b><br />Verified buyer · {{ q.product?.name }}</span>
            </figcaption>
          </figure>
          </div>
        </div>
      </section>

      <!-- ================= FAQ ================= -->
      <section id="faq" class="section faq">
        <div v-reveal>
          <span class="eyebrow">Good to know</span>
          <h2>Everything you need to know</h2>
          <div class="faq__list">
            <details v-for="f in faqs" :key="f.q" name="faq">
              <summary>{{ f.q }} <AppIcon name="plus" /></summary>
              <p>{{ f.a }}</p>
            </details>
          </div>
        </div>
        <div v-reveal="120" class="faq__photo">
          <ProductImage :id="photos.offer" alt="Pink skincare and makeup products laid out together" :ratio="0.9" :width="900" sizes="(max-width: 960px) 100vw, 40vw" />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const { money, addToBag, FREE_SHIPPING_AT } = useShop()
const { toast } = useUi()
const { products, categories, bySlug } = await useCatalog()


useSeoMeta({
  title: 'The Graceful Glamourr: worldwide beauty, one store',
  description: 'Curated skincare, makeup, fragrance and haircare from around the world.'
})

const values = [
  { icon: 'shield', title: '100% authentic', text: 'Sourced from the brands' },
  { icon: 'truck', title: 'Free shipping', text: 'On orders over ₹2,999' },
  { icon: 'return', title: 'Easy returns', text: 'Within 15 days' },
  { icon: 'gift', title: 'Free samples', text: 'Two with every order' }
] as const

/* ---------- categories ---------- */
const catPhotos: Record<string, { photo: string; tagline: string }> = {
  skincare: { photo: photos.catSkincare, tagline: 'Serums, creams and cleansers' },
  makeup: { photo: photos.catMakeup, tagline: 'Lips, tints and finishing touches' },
  fragrance: { photo: photos.catFragrance, tagline: 'Eau de parfum and body mists' },
  haircare: { photo: photos.catHaircare, tagline: 'Oils, masks and scalp care' }
}
const categoryTiles = computed(() =>
  categories.value.map(c => ({ ...c, ...(catPhotos[c.slug] ?? catPhotos.skincare)! }))
)

/* ---------- hero ---------- */
// plays only while on screen; stays on the still for reduced motion, data saver, or once paused by hand
const film = ref<HTMLVideoElement | null>(null)
const filmOn = ref(false)
let filmStopped = false
const routineFilm = ref<HTMLVideoElement | null>(null)
let routineWatcher: IntersectionObserver | undefined
let filmWatcher: IntersectionObserver | undefined
function playFilm() {
  if (!film.value) return
  film.value.muted = true
  film.value.play().catch(() => {})
}
function toggleFilm() {
  filmStopped = filmOn.value
  if (filmOn.value) film.value?.pause()
  else playFilm()
}
onMounted(() => {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  filmStopped = !!saveData || matchMedia('(prefers-reduced-motion: reduce)').matches
  filmWatcher = new IntersectionObserver(([e]) => {
    if (!e?.isIntersecting) film.value?.pause()
    else if (!filmStopped) playFilm()
  }, { threshold: 0.15 })
  if (film.value) filmWatcher.observe(film.value)
  // the routine film simply plays while it is on screen
  if (routineFilm.value && !filmStopped) {
    routineWatcher = new IntersectionObserver(([e]) => {
      const video = routineFilm.value
      if (!video) return
      video.muted = true
      if (e?.isIntersecting) video.play().catch(() => {})
      else video.pause()
    }, { threshold: 0.15 })
    routineWatcher.observe(routineFilm.value)
  }
})
onBeforeUnmount(() => { filmWatcher?.disconnect(); routineWatcher?.disconnect() })
const topRated = computed(() =>
  products.value.filter(p => p.categories?.slug === 'skincare').sort((a, b) => b.rating - a.rating)[0]
)

/* ---------- best sellers ---------- */
const bestSellers = computed(() =>
  [...products.value]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8)
)
// the headline discount always matches the real prices
const maxDiscount = computed(() => Math.max(0, ...products.value.map(discountOf)))
const offerProducts = computed(() =>
  products.value.filter(p => p.price_was).sort((a, b) => (discountOf(b) ?? 0) - (discountOf(a) ?? 0)).slice(0, 3)
)

/* ---------- reel: free Pexels clips; swap a file in public/videos/reel to change one ---------- */
const inCategory = (category: string) => ({ path: '/shop', query: { category } })
const reelClips = [
  { file: 'tone', kind: 'Skincare', title: 'Start fresh', to: inCategory('skincare') }, // pexels.com/video/8141588
  { file: 'lips', kind: 'Makeup', title: 'A touch of colour', to: inCategory('makeup') }, // 7758852
  { file: 'cream', kind: 'Skincare', title: 'Soft as cream', to: inCategory('skincare') }, // 5524950
  { file: 'perfume', kind: 'Fragrance', title: 'Your signature scent', to: inCategory('fragrance') }, // 8447669
  { file: 'serum', kind: 'Skincare', title: 'The serum moment', to: inCategory('skincare') }, // 8955653
  { file: 'hair', kind: 'Haircare', title: 'Smooth and sleek', to: inCategory('haircare') }, // 6663332
  { file: 'mask', kind: 'Haircare', title: 'Mask night', to: inCategory('haircare') } // 5927768
]

/* ---------- finder: matches come from the product descriptions ---------- */
const needs = computed(() =>
  [
    { title: 'Dry skin', slug: 'camellia-cloud' },
    { title: 'Dewy, calm glow', slug: 'rose-dew' },
    { title: 'Frizzy hair', slug: 'hibiscus-mask' },
    { title: 'Lip colour that lasts', slug: 'cherry-tint' }
  ].flatMap(({ title, slug }) => {
    const product = bySlug(slug)
    return product ? [{ title, product }] : []
  })
)

/* ---------- questions: same policies as the product pages ---------- */
const faqs = computed(() => [
  { q: 'When will my order ship?', a: `Orders ship within 2 working days with tracking. Shipping is free on orders over ${money(FREE_SHIPPING_AT)}.` },
  { q: 'Can I return something?', a: 'Yes. Unopened items can be returned within 15 days for a full refund.' },
  { q: 'Are the products authentic?', a: 'Yes. Everything we sell is sourced from the brands themselves.' },
  { q: 'Do I need an account to order?', a: 'No. You can check out as a guest. Signing in just fills in your details faster.' }
])

/* ---------- routine: only steps whose product is in the catalogue ---------- */
const routine = computed(() =>
  [
    { label: 'Cleanse', slug: 'rice-water' },
    { label: 'Treat', slug: 'rose-dew' },
    { label: 'Moisturise', slug: 'camellia-cloud' }
  ].flatMap(({ label, slug }) => {
    const product = bySlug(slug)
    return product ? [{ label, product }] : []
  })
)
const routineTotal = computed(() => routine.value.reduce((sum, s) => sum + s.product.price, 0))
const addRoutine = () => {
  routine.value.forEach(s => addToBag(s.product.id, 1, false))
  toast('The routine is in your bag')
}

/* ---------- reviews ---------- */
const quotes = computed(() => [
  { name: 'Ananya', where: 'Mumbai', product: bySlug('rose-dew'), text: 'My skin has never looked this rested. I’m on my third bottle and I’ve converted my sister too.' },
  { name: 'Claire', where: 'Lyon', product: bySlug('velvet-petal'), text: 'The colour is rich without drying my lips. The packaging feels like a gift every time.' },
  { name: 'Yuna', where: 'Seoul', product: bySlug('hibiscus-mask'), text: 'Arrived in four days, beautifully wrapped, with samples I actually wanted to try.' }
])
</script>

<style scoped>
/* ---------- hero ---------- */
.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background:
    radial-gradient(50% 65% at 76% 48%, #fff, transparent 72%),
    linear-gradient(115deg, #fff 0%, var(--blush) 45%, var(--blush-2) 100%);
}
:root[data-theme='dark'] .hero { background: linear-gradient(115deg, var(--bg), var(--blush) 50%, var(--blush-2)); }
.hero__inner { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: var(--space-m); min-height: clamp(580px, 50vw, 740px); }
.hero__copy { position: relative; z-index: 2; padding-bottom: 40px; }
.hero__title { margin-top: 18px; font-size: clamp(2.8rem, 1.4rem + 4.5vw, 5.6rem); line-height: 0.98; letter-spacing: -0.03em; }
.hero__lead { max-width: 34ch; margin-top: 20px; font-size: var(--step-1); line-height: 1.55; color: var(--ink-2); }
.hero__cta { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 32px; }
.btn--lg { min-height: 54px; padding: 0 1.7em; }
.hero .btn--ghost { box-shadow: inset 0 0 0 1px var(--ink); }

.stage__scene { position: absolute; inset: 0; }
/* back to front: thin outline, film in the arch, product card. Sizes follow the stage height. */
.stage { --h: clamp(520px, 45vw, 670px); position: relative; align-self: end; height: var(--h); }
.stage__arch, .stage__halo { position: absolute; left: 50%; translate: -50% 0; }
.stage__arch, .stage__halo { bottom: 0; width: calc(var(--h) * 0.72); height: 92%; }
.stage__arch { border-radius: 999px 999px 0 0; overflow: hidden; border: 8px solid #fff; border-bottom: 0; background: var(--blush-2); box-shadow: inset 0 0 0 1px oklch(80% 0.1 2 / 0.5), 0 40px 70px -24px oklch(35% 0.1 355 / 0.4); }
/* rounds the frame: light from the top left, shade inside */
.stage__arch::before { content: ''; position: absolute; z-index: 1; inset: 0; border-radius: inherit; box-shadow: inset 0 8px 24px oklch(35% 0.1 355 / 0.14); pointer-events: none; }
.stage__arch video { display: block; width: 100%; height: 100%; object-fit: cover; }
.stage__halo i { position: absolute; inset: -24px -24px 0; border-radius: 999px 999px 0 0; border: 1px solid oklch(70% 0.13 2 / 0.45); border-bottom: 0; background: oklch(100% 0 0 / 0.28); }


.stage__pause { position: absolute; z-index: 3; right: 0; bottom: 56px; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: oklch(100% 0 0 / 0.86); color: oklch(45% 0.16 358); box-shadow: var(--shadow-s); }
.stage__pause svg { width: 18px; }
.stage__card {
  position: absolute;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px 10px 10px;
  border: 1px solid oklch(100% 0 0 / 0.8);
  border-radius: var(--radius-l);
  background: oklch(100% 0 0 / 0.86);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: var(--shadow-m);
  color: oklch(42% 0.018 350);
  font-size: 13px;
  line-height: 1.4;
}
.stage__card:hover { box-shadow: var(--shadow-l); }
.stage__card b { display: block; font: 500 1.02rem/1.25 var(--font-display); color: oklch(21% 0.02 350); }

.stage__card--top { right: 0; top: 4%; max-width: 184px; }
.stage__thumb { flex: none; width: 48px; aspect-ratio: 1; border-radius: var(--radius-m); overflow: hidden; }
.stage__rating { display: inline-flex; align-items: center; gap: 4px; }
.stage__rating svg { width: 13px; color: oklch(60% 0.2 2); }

/* entrance on load: headline by line, the arch grows, she rises, then word and cards */
@keyframes line-up { from { translate: 0 110%; } }
@keyframes rise-in { from { opacity: 0; translate: 0 18px; } }
@keyframes arch-grow { from { clip-path: inset(100% -40px 0 -40px); } to { clip-path: inset(-40px -40px 0 -40px); } }

.line { display: block; overflow: hidden; margin-bottom: -0.16em; padding-bottom: 0.2em; }
.line > * { display: block; animation: line-up 1000ms var(--ease-expo) 60ms both; }
.line + .line > * { animation-delay: 160ms; }
.hero__copy > :not(h1), .stage__card { animation: rise-in 800ms var(--ease-out) 260ms both; }
.hero__copy > .hero__cta { animation-delay: 360ms; }
.stage__arch { animation: arch-grow 1100ms var(--ease-expo) both; }
.stage__halo { animation: rise-halo 1400ms var(--ease-out) 700ms both; }
@keyframes rise-halo { from { opacity: 0; } }

.stage__card--top { animation-delay: 1000ms; }




/* ---------- values: quiet line icons ---------- */
.values { list-style: none; display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-m); position: relative; z-index: 2; margin: -36px 0 0; padding: 22px 26px; box-shadow: var(--raise-hi); border-radius: 20px; background: var(--surface); }
.values li { display: flex; align-items: center; gap: 14px; font-size: var(--step--1); color: var(--mute); }
.values__icon { flex: none; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: var(--surface-2); box-shadow: inset 0 0 0 1px oklch(70% 0.13 2 / 0.22); color: var(--accent); }
.values__icon svg { width: 20px; stroke-width: 1.3; }
.values b { display: block; color: var(--ink); font-weight: 500; }

/* ---------- categories: photos that shift slightly inside their frame ---------- */
.cats { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-m); }
.cat__tile { display: flex; flex-direction: column; height: 100%; padding: 8px 8px 20px; border-radius: 22px; background: var(--surface); box-shadow: var(--raise); }
.cat__tile:hover { box-shadow: var(--raise-hi); }
.cat__photo { display: block; aspect-ratio: 5 / 6; border-radius: 16px; overflow: hidden; background: var(--blush); }
.cat__photo :deep(img) { width: 100%; height: 100%; object-fit: cover; transform: scale(1.06) translate(calc(var(--mx, 0) * -1.6%), calc(var(--my, 0) * -1.6%)); transition: transform 900ms var(--ease-out); }
.cat__tile:hover .cat__photo :deep(img) { transform: scale(1.1) translate(calc(var(--mx, 0) * -2.4%), calc(var(--my, 0) * -2.4%)); }
.cat__meta { padding: 16px 56px 0 12px; font-size: var(--step--1); color: var(--ink-2); }
.cat__meta h3 { font-size: var(--step-2); color: var(--ink); }
.cat__go { position: absolute; right: 18px; bottom: 22px; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; box-shadow: inset 0 0 0 1px var(--line); color: var(--accent); transition: background-color var(--dur), color var(--dur); }
.cat__tile:hover .cat__go { background: var(--accent); color: var(--accent-ink); }
.cat__go svg { width: 18px; }

/* ---------- best sellers ---------- */
.picks { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-m); }

/* ---------- finder ---------- */
.finder { display: grid; grid-template-columns: 1.1fr 0.9fr; border-radius: 28px; background: var(--surface-2); box-shadow: var(--raise); }
.finder__copy { padding: clamp(24px, 4vw, 60px); }
.finder h2, .faq h2 { margin-top: 10px; }
.finder ul { list-style: none; display: grid; gap: 10px; margin: var(--space-m) 0 0; padding: 0; }
.finder a { display: flex; align-items: center; gap: 16px; padding: 10px 18px 10px 10px; border-radius: 16px; background: var(--surface); box-shadow: var(--raise); font-size: var(--step--1); color: var(--ink-2); transition: translate 400ms var(--ease-out), box-shadow var(--dur); }
.finder a:hover { translate: 6px -2px; box-shadow: var(--raise-hi); }
.finder a > span:nth-child(2) { flex: 1; }
.finder b { display: block; font: 500 var(--step-1)/1.3 var(--font-display); color: var(--ink); }
.finder__thumb { flex: none; width: 56px; aspect-ratio: 1; border-radius: 10px; overflow: hidden; }
.finder a svg { width: 18px; color: var(--accent); }
.finder__scene { position: relative; min-height: 340px; margin: 10px; border-radius: 20px; overflow: hidden; }
.finder__scene :deep(img) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.faq__photo :deep(.photo) { width: 100%; height: 100%; object-fit: cover; border-radius: 20px; }

/* ---------- faq ---------- */
.faq { display: grid; grid-template-columns: 1.1fr 0.9fr; align-items: center; gap: var(--space-xl); scroll-margin-top: 40px; }
.faq__photo { position: relative; aspect-ratio: 1.1; padding: 10px; border-radius: 28px; background: var(--surface); box-shadow: var(--raise-hi); }
.faq__list { display: grid; gap: 10px; margin-top: var(--space-m); interpolate-size: allow-keywords; }
.faq details { border-radius: 14px; background: var(--surface); box-shadow: var(--raise); }
.faq summary { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 56px; padding: 12px 18px; font-weight: 500; cursor: pointer; list-style: none; }
.faq summary::-webkit-details-marker { display: none; }
.faq summary svg { flex: none; width: 18px; color: var(--accent); transition: rotate var(--dur) var(--ease-out); }
.faq [open] summary svg { rotate: 45deg; }
.faq p { padding: 0 18px 18px; color: var(--ink-2); }
/* opens smoothly where supported, instantly elsewhere */
.faq details::details-content { height: 0; overflow: hidden; transition: height 350ms var(--ease-out), content-visibility 350ms allow-discrete; }
.faq details[open]::details-content { height: auto; }

/* ---------- routine: hairlines, large numerals, one film ---------- */
.routine { margin-top: var(--space-xl); padding-block: var(--space-xl); background: var(--surface-2); }
.routine__inner { display: grid; grid-template-columns: 0.82fr 1fr; align-items: center; gap: clamp(32px, 7vw, 110px); }
.routine__film { aspect-ratio: 0.82; border-radius: 50% 50% 20px 20px / 41% 41% 20px 20px; overflow: hidden; background: var(--blush); box-shadow: var(--raise); }
.routine__film video { display: block; width: 100%; height: 100%; object-fit: cover; }
.routine__copy h2 { margin: 10px 0 14px; font-size: var(--step-4); }
.routine__copy p { max-width: 40ch; color: var(--ink-2); }
.section-head h2 { margin-top: 10px; }
.steps { list-style: none; margin: var(--space-m) 0 0; padding: 0; border-top: 1px solid var(--line); }
.steps li { border-bottom: 1px solid var(--line); }
.step { display: grid; grid-template-columns: 56px 1fr auto 84px; align-items: center; gap: 18px; padding: 16px 0; transition: padding 500ms var(--ease-out); }
.step:hover { padding-left: 10px; }
.step__num { font: italic 400 2.9rem/1 var(--font-display); color: var(--accent); }
.step__text small { display: block; margin-bottom: 2px; font-size: 13px; color: var(--mute); }
.step__text b { font: 500 var(--step-1)/1.25 var(--font-display); }
.step__price { color: var(--ink-2); }
.step__photo { aspect-ratio: 1; border-radius: 50%; overflow: hidden; }
.routine__buy { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-top: var(--space-m); }
.routine__buy p { font: 500 var(--step-2)/1.2 var(--font-display); color: var(--ink); }
.routine__buy small { display: block; font: 400 13px/1.6 var(--font-body); color: var(--mute); }

/* ---------- reel ---------- */
.films { margin-top: var(--space-xl); overflow: hidden; }
.films__head { margin-bottom: var(--space-m); padding-inline: 20px; text-align: center; }
.films__head h2 { margin-top: 10px; }

/* ---------- offer: a fine inner border, products in arches like the banner ---------- */
.offer {
  position: relative;
  display: grid;
  grid-template-columns: 0.8fr 1.2fr;
  align-items: center;
  gap: clamp(28px, 5vw, 80px);
  padding: clamp(40px, 5.5vw, 84px);
  border-radius: 28px;
  background: linear-gradient(115deg, var(--surface-2), var(--blush));
  box-shadow: var(--raise);
}
.offer::before { content: ''; position: absolute; inset: 14px; border: 1px solid oklch(70% 0.13 2 / 0.35); border-radius: 18px; pointer-events: none; }
.offer__inner { display: grid; justify-items: start; gap: 16px; }
.offer__inner h2 { font-size: var(--step-4); line-height: 1.02; }
.offer__inner em { color: var(--accent); }
.offer__inner p { max-width: 34ch; margin-bottom: 8px; color: var(--ink-2); }
.gifts { list-style: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(12px, 1.8vw, 26px); margin: 0; padding: 0; }
.gift { display: block; text-align: center; }
.gift__photo { display: block; margin-bottom: 16px; aspect-ratio: 5 / 7; padding: 7px; border-radius: 50% 50% 16px 16px / 36% 36% 16px 16px; background: var(--surface); box-shadow: var(--raise); transition: translate 600ms var(--ease-out), box-shadow 600ms var(--ease-out); }
.gift__photo :deep(.photo) { width: 100%; height: 100%; object-fit: cover; border-radius: 50% 50% 11px 11px / 36% 36% 11px 11px; }
.gift:hover .gift__photo { translate: 0 -6px; box-shadow: var(--raise-hi); }
.gift b { display: block; font: 500 1.08rem/1.25 var(--font-display); }
.gift__price { display: block; margin-top: 4px; font-size: var(--step--1); color: var(--ink-2); }
.gift__price s { color: var(--mute); }

/* ---------- reviews ---------- */
.rating-sum { display: flex; align-items: center; gap: 10px; color: var(--ink-2); font-size: var(--step--1); }
.stars { color: var(--gold); letter-spacing: 2px; }
.quotes { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-m); }
.quote::before { content: '“'; height: 0.5em; font: 400 4rem/1 var(--font-display); color: var(--accent-2); }
.quote { display: flex; flex-direction: column; gap: 18px; height: 100%; margin: 0; padding: var(--space-m); border-radius: 20px; background: var(--surface); box-shadow: var(--raise); }
blockquote { margin: 0; font-family: var(--font-display); font-size: var(--step-1); font-weight: 400; line-height: 1.5; letter-spacing: -0.01em; }
figcaption { display: flex; align-items: center; gap: 12px; margin-top: auto; font-size: 13px; color: var(--mute); }
figcaption b { color: var(--ink); font-weight: 500; }
.quote__product { flex: none; width: 48px; height: 48px; border-radius: 12px; overflow: hidden; }

/* ---------- responsive ---------- */
@media (max-width: 960px) {
  .hero__inner { grid-template-columns: minmax(0, 1fr); gap: var(--space-m); min-height: 0; padding-top: var(--space-l); }
  .hero__copy { padding-bottom: 0; }
  .stage { --h: clamp(400px, 104vw, 620px); width: min(100%, 620px); margin-inline: auto; }
  .values { grid-template-columns: repeat(2, 1fr); }
  .offer, .routine__inner { grid-template-columns: minmax(0, 1fr); }
  .routine__film { width: min(100%, 440px); margin-inline: auto; }
  .cats, .picks { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .finder, .faq { grid-template-columns: minmax(0, 1fr); }
  .faq { gap: var(--space-l); }
  .finder__scene { order: -1; min-height: 0; aspect-ratio: 1.35; }
  .quotes { grid-template-columns: minmax(0, 1fr); gap: 16px; }

}
@media (max-width: 720px) {
  .cat__meta > span, .cat__go { display: none; }
  .cat__tile { padding: 6px 6px 14px; border-radius: 18px; }
  .cat__photo { border-radius: 13px; }
  .cat__meta { margin-top: 12px; padding: 0; text-align: center; }
  .btn--lg { min-height: 52px; padding: 0 1.4em; }
  .values { gap: 10px; }
  .values { padding: 16px; }
  .values li { gap: 10px; font-size: 12px; }
  .values__icon { width: 40px; height: 40px; }
  .cats { gap: 12px; }
  .picks { gap: 12px; }
  .stage__card { padding: 7px 12px 7px 7px; font-size: 12px; }
  .stage__card b { font-size: 0.92rem; }
  .stage__card--top { top: 0; max-width: 116px; }

  .stage__card--top .stage__thumb { display: none; }
  .stage__card--top { padding: 8px 12px; }

  .step { grid-template-columns: 32px 1fr 64px; gap: 12px; }
  .step__num { grid-row: 1 / 3; font-size: 2.2rem; }
  .step__price { grid-column: 2; grid-row: 2; margin-top: -10px; font-size: var(--step--1); }
  .step__photo { grid-column: 3; grid-row: 1 / 3; }
  .hero .btn--lg { flex: 1; padding: 0 1em; }
  .hero .btn .arrow { display: none; }
  .offer { padding: 38px 26px; }
  .gift b { font-size: 0.95rem; }
  .gift__photo { padding: 4px; margin-bottom: 12px; }
  .gift__price s { display: block; }
}
</style>

