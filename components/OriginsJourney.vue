<template>
  <!--
    "A world tour": the page scrolls down, the shelf travels sideways.
    A tall section holds a sticky, full-screen stage; the track's translateX is
    driven by the section's own view-timeline (pure CSS, no scroll listeners).
    Without scroll-driven animation support it falls back to a swipeable row.
  -->
  <section v-if="stops.length" class="journey" :style="{ '--n': stops.length }" aria-labelledby="journey-title">
    <div class="journey__stage">
      <div class="journey__head container">
        <div>
          <span class="eyebrow">A world tour</span>
          <h2 id="journey-title">One shelf, <em>{{ stops.length }} countries</em></h2>
        </div>
        <div class="journey__meter" aria-hidden="true"><span /></div>
      </div>

      <ol class="journey__track" data-cursor="Scroll">
        <li v-for="(s, i) in stops" :key="s.country" class="stop" :style="{ '--tint': s.product.color ?? undefined }">
          <NuxtLink :to="`/products/${s.product.slug}`" class="stop__card" data-cursor="View">
            <div class="stop__photo">
              <ProductImage :id="s.product.image" :alt="s.product.name" :ratio="1.25" :width="700" sizes="(max-width: 720px) 70vw, 30vw" />
              <span class="stop__country" aria-hidden="true">{{ s.country }}</span>
            </div>
            <div class="stop__info">
              <span class="stop__num">{{ String(i + 1).padStart(2, '0') }} · {{ s.country }}</span>
              <b>{{ s.product.name }}</b>
              <span class="stop__price">{{ money(s.product.price) }} <small>· {{ s.count }} {{ s.count === 1 ? 'formula' : 'formulas' }}</small></span>
            </div>
          </NuxtLink>
        </li>
        <li class="stop stop--end">
          <NuxtLink to="/shop" class="btn btn--accent">Shop the whole world <AppIcon name="arrow" class="arrow" /></NuxtLink>
        </li>
      </ol>
    </div>
  </section>
</template>

<script setup lang="ts">
const { products } = await useCatalog()
const { money } = useShop()

/* one stop per country of origin, led by its best-rated product */
const stops = computed(() => {
  const groups = new Map<string, typeof products.value>()
  for (const p of products.value) {
    if (!p.origin) continue
    groups.set(p.origin, [...(groups.get(p.origin) ?? []), p])
  }
  return [...groups.entries()]
    .map(([country, list]) => ({
      country,
      count: list.length,
      product: [...list].sort((a, b) => b.rating - a.rating)[0]!
    }))
    .sort((a, b) => b.count - a.count)
})
</script>

<style scoped>
.journey { position: relative; margin-block: var(--space-xl); }

.journey__head { display: flex; align-items: end; justify-content: space-between; gap: var(--space-m); }
.journey__head h2 { font-size: var(--step-4); line-height: 1; letter-spacing: -0.04em; }
.journey__head em { font-style: normal; color: var(--accent); }
.journey__meter { flex: 0 1 220px; height: 2px; border-radius: 2px; background: var(--line); overflow: hidden; }
.journey__meter span { display: block; height: 100%; background: var(--accent); transform-origin: left; transform: scaleX(0); }

.journey__track {
  display: flex;
  align-items: center;
  gap: clamp(24px, 5vw, 80px);
  margin: var(--space-l) 0 0;
  padding: 0 max(var(--space-m), (100vw - 1280px) / 2);
  list-style: none;
}

.stop { position: relative; flex: none; display: grid; place-items: center; width: clamp(260px, 32vw, 440px); }
.stop__country {
  position: absolute;
  z-index: 1;
  left: 0;
  bottom: 0.12em;
  padding-left: 0.3em;
  font-size: clamp(2.4rem, 1.6rem + 3.4vw, 4.6rem);
  font-weight: 700;
  letter-spacing: -0.05em;
  line-height: 1;
  white-space: nowrap;
  color: oklch(99% 0 0);
  text-shadow: 0 4px 30px oklch(0% 0 0 / 0.35);
  pointer-events: none;
}
.stop__photo { position: relative; }
/* a soft shade at the bottom keeps the white name readable on light photos */
.stop__photo::after {
  content: '';
  position: absolute;
  inset: 55% 0 0;
  background: linear-gradient(transparent, color-mix(in oklch, var(--tint) 55%, oklch(15% 0.03 350 / 0.6)));
  pointer-events: none;
}
.stop__card { display: grid; gap: 14px; width: 100%; }
.stop__photo {
  aspect-ratio: 4 / 5;
  border-radius: var(--radius-l);
  overflow: hidden;
  background: var(--surface-2);
  box-shadow: 0 30px 60px -20px color-mix(in oklch, var(--tint) 45%, transparent);
  transition: border-radius 700ms var(--ease-expo), scale 700ms var(--ease-expo);
}
.stop__card:hover .stop__photo { border-radius: 50% 50% var(--radius-l) var(--radius-l) / 30% 30% var(--radius-l) var(--radius-l); scale: 1.02; }
.stop__photo :deep(img) { transition: scale 1.2s var(--ease-expo); }
.stop__card:hover .stop__photo :deep(img) { scale: 1.08; }
.stop__info { display: grid; gap: 2px; }
.stop__num { color: var(--mute); font-size: var(--step--1); letter-spacing: 0.08em; text-transform: uppercase; }
.stop__info b { font-size: var(--step-1); font-weight: 500; letter-spacing: -0.01em; }
.stop__price { color: var(--ink-2); }
.stop__price small { color: var(--mute); font-size: var(--step--1); }
.stop--end { width: auto; padding-inline: var(--space-l); }

/* fallback first: a plain swipeable row */
.journey__track { overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 12px; scrollbar-width: none; }
.stop { scroll-snap-align: center; }

@supports (animation-timeline: view()) {
  .journey {
    view-timeline: --journey block;
    /* scroll distance grows with the number of stops */
    height: calc(100svh + var(--n) * 55vh);
  }
  .journey__stage {
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    height: 100svh;
    overflow: hidden;
  }
  .journey__track {
    overflow: visible;
    width: max-content;
    animation: travel linear both;
    animation-timeline: --journey;
    animation-range: contain 0% contain 100%;
  }
  .journey__meter span {
    animation: fill linear both;
    animation-timeline: --journey;
    animation-range: contain 0% contain 100%;
  }
  /* each stop's outlined country name drifts against the travel for depth */
  .stop__country {
    animation: drift linear both;
    animation-timeline: --journey;
    animation-range: contain 0% contain 100%;
  }
}
@keyframes travel { to { transform: translateX(calc(-100% + 100vw)); } }
@keyframes fill { to { transform: scaleX(1); } }
@keyframes drift { from { translate: 10% 0; } to { translate: -10% 0; } }

@media (prefers-reduced-motion: reduce) {
  .journey { height: auto; }
  .journey__stage { position: static; height: auto; }
  .journey__track { width: auto; overflow-x: auto; animation: none; }
  .stop__country { animation: none; }
}
@media (max-width: 720px) {
  /* on phones the pinned sideways scroll is tedious: use a normal swipe row instead */
  .journey { height: auto; }
  .journey__stage { position: static; height: auto; overflow: visible; }
  .journey__track {
    width: auto;
    margin-top: var(--space-m);
    overflow-x: auto;
    animation: none;
    gap: 14px;
    padding-inline: var(--space-m);
    scroll-padding-inline: var(--space-m);
  }
  .stop { width: 70vw; scroll-snap-align: start; }
  .stop__country { animation: none; font-size: 2.2rem; }
  .stop--end { width: auto; padding-inline: 8px var(--space-m); }
  .journey__head h2 { font-size: var(--step-3); }
  .journey__meter { display: none; }
}
</style>
