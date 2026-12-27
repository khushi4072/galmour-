<template>
  <article class="card">
   <div v-tilt="4" class="card__slab">
    <div class="card__media">
      <NuxtLink :to="`/products/${product.slug}`" class="card__link" @click="markForTransition">
        <span class="sr-only">{{ product.name }}</span>
        <div ref="art" class="card__art">
          <ProductImage :id="product.image" :alt="product.name" :ratio="1.25" :width="600" sizes="(max-width: 720px) 50vw, 25vw" />
          <!-- a second (lifestyle) photo fades in on hover -->
          <ProductImage
            v-if="product.gallery[0]"
            class="card__art-alt"
            :id="product.gallery[0]"
            alt=""
            :ratio="1.25"
            :width="600"
            sizes="(max-width: 720px) 50vw, 25vw"
          />
        </div>
      </NuxtLink>

      <div class="card__badges">
        <span v-if="discount" class="pill pill--accent">−{{ discount }}%</span>
        <span v-else-if="product.rating >= 4.9" class="pill">Bestseller</span>
      </div>

      <button
        class="card__heart"
        :class="{ 'is-on': isWishlisted }"
        :aria-label="isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`"
        :aria-pressed="isWishlisted"
        @click="toggleWishlist(product.id)"
      >
        <AppIcon :name="isWishlisted ? 'heartFill' : 'heart'" />
      </button>

    </div>

    <div class="card__body">
      <div class="card__meta">
        <span>{{ product.categories?.name ?? product.origin }}</span>
        <span class="card__rating"><AppIcon name="star" /> {{ product.rating }}</span>
      </div>
      <h3 class="card__title">
        <NuxtLink :to="`/products/${product.slug}`">{{ product.name }}</NuxtLink>
      </h3>
      <div class="card__buy">
        <p class="price">
          {{ money(product.price) }}
          <s v-if="product.price_was">{{ money(product.price_was) }}</s>
        </p>
        <button class="card__add" :aria-label="`Add ${product.name} to bag`" @click="add">Add <AppIcon name="plus" /></button>
      </div>
    </div>
   </div>
  </article>
</template>

<script setup lang="ts">
import type { Product } from '~/composables/useCatalog'

const props = defineProps<{ product: Product; index: number }>()

const { wishlist, toggleWishlist, addToBag, money } = useShop()

const isWishlisted = computed(() => wishlist.value.has(props.product.id))
const discount = computed(() => discountOf(props.product))

const add = () => {
  flyToBag(art.value)
  addToBag(props.product.id)
}

const art = ref<HTMLElement | null>(null)

/* Shared-element transition: name this image so it morphs into the product page hero */
const markForTransition = () => {
  if (!art.value) return
  // a name must be unique on the page, so take it off anything that already has it
  document.querySelectorAll<HTMLElement>('[style*="product-hero"]').forEach(el => { el.style.viewTransitionName = 'none' })
  art.value.style.viewTransitionName = 'product-hero'
}
</script>

<style scoped>
/* a raised white tile that leans slightly towards the mouse; badge and buttons sit just above it */
.card { container-type: inline-size; }
.card__slab {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 8px 8px 14px;
  border-radius: 20px;
  background: var(--surface);
  box-shadow: var(--raise);
}
.card:hover .card__slab { box-shadow: var(--raise-hi); }
.card__media { position: relative; aspect-ratio: 1; transform-style: preserve-3d; }
.card__link:focus-visible { outline-offset: -4px; }

.card__link, .card__art { position: absolute; inset: 0; border-radius: 14px; }
.card__art { overflow: hidden; background: var(--surface-2); }
/* light that slides across the photo with the mouse */
.card__art::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: radial-gradient(circle at calc(50% + var(--mx, 0) * 50%) calc(50% + var(--my, 0) * 50%), oklch(100% 0 0 / 0.26), transparent 60%);
  opacity: 0;
  transition: opacity var(--dur);
}
.card:hover .card__art::after { opacity: 1; }
.card__art :deep(img) { transition: transform 1.2s var(--ease-out), opacity 600ms var(--ease-out); }
.card__art :deep(.card__art-alt) { position: absolute; inset: 0; }
.card__media:not(:hover) .card__art :deep(.card__art-alt) { opacity: 0; }
.card__media:hover .card__art :deep(img) { transform: scale(1.04); }

.card__badges { position: absolute; top: 12px; left: 12px; display: flex; gap: 6px; pointer-events: none; transform: translateZ(24px); }
.pill--accent.pill--accent { background: var(--accent); color: var(--accent-ink); }
.pill {
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  background: oklch(100% 0 0 / 0.85);
  backdrop-filter: blur(8px);
  color: oklch(23% 0.045 350);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}


.card__heart {
  position: absolute;
  top: 10px;
  right: 10px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: oklch(100% 0 0 / 0.92);
  box-shadow: 0 4px 12px -2px oklch(30% 0.08 350 / 0.2);
  color: oklch(23% 0.045 350);
  transform: translateZ(28px);
  transition: transform var(--dur-fast) var(--ease-out), color var(--dur-fast);
}
.card__heart svg { width: 20px; height: 20px; }
.card__heart:hover { transform: translateZ(28px) scale(1.1); }
.card__heart.is-on { color: var(--accent); }
.card__heart.is-on svg { animation: heart-pop 500ms var(--ease-spring); }
@keyframes heart-pop { 0% { transform: scale(0.4); } 100% { transform: scale(1); } }

.card__add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px 0 18px;
  border-radius: var(--radius-pill);
  background: var(--accent);
  box-shadow: 0 8px 16px -8px oklch(50% 0.18 2 / 0.6);
  color: var(--accent-ink);
  font-size: 14px;
  font-weight: 600;
  transform: translateZ(22px);
  transition: translate var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast);
}
.card__add svg { width: 16px; height: 16px; stroke-width: 2.2; transition: rotate var(--dur) var(--ease-out); }
.card__add:hover { translate: 0 -2px; }
.card__add:hover svg { rotate: 90deg; }
.card__add:active { translate: 0 0; }

.card__body { flex: 1; display: flex; flex-direction: column; gap: 4px; padding: 14px 8px 4px; transform-style: preserve-3d; }
.card__buy { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; padding-top: 8px; transform-style: preserve-3d; }
/* narrow cards (phones): the button gets its own full-width row */
@container (max-width: 230px) {
  .card__slab { padding: 7px 7px 11px; border-radius: 20px; }
  .card__body { padding: 10px 6px 2px; }

  .card__add { width: 100%; }
}
.card__meta {
  display: flex;
  justify-content: space-between;
  color: var(--mute);
  font-size: var(--step--1);
}
.card__rating { display: inline-flex; align-items: center; gap: 4px; color: var(--ink-2); }
.card__rating svg { width: 14px; height: 14px; color: var(--gold); }
.card__title { font-size: var(--step-1); line-height: 1.25; letter-spacing: -0.01em; }
.card__title a { background: linear-gradient(currentColor 0 0) 0 100% / 0 1px no-repeat; transition: background-size var(--dur) var(--ease-out); }
.card__title a:hover { background-size: 100% 1px; }
</style>
