<template>
  <article class="card" :style="{ '--tint': product.color ?? undefined }">
    <div
      ref="media"
      class="card__media"
      @pointermove="tilt"
      @pointerleave="untilt"
    >
      <NuxtLink :to="`/products/${product.slug}`" class="card__link" data-cursor="View" @click="markForTransition">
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
        <!-- holographic foil + light that follow the pointer -->
        <span class="card__shine" aria-hidden="true" />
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

      <div class="card__actions">
        <button class="card__action card__action--main" @click="add">
          <AppIcon name="plus" /> Add to bag
        </button>
        <button class="card__action" aria-label="Quick view" @click="quickViewId = product.id">
          <AppIcon name="eye" />
        </button>
      </div>
    </div>

    <div class="card__body">
      <div class="card__meta">
        <span>{{ product.origin }}</span>
        <span class="card__rating"><AppIcon name="star" /> {{ product.rating }}</span>
      </div>
      <h3 class="card__title">
        <NuxtLink :to="`/products/${product.slug}`">{{ product.name }}</NuxtLink>
      </h3>
      <p class="price">
        {{ money(product.price) }}
        <s v-if="product.price_was">{{ money(product.price_was) }}</s>
      </p>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Product } from '~/composables/useCatalog'

const props = defineProps<{ product: Product; index: number }>()

const { wishlist, toggleWishlist, addToBag, money } = useShop()
const { quickViewId } = useUi()

const isWishlisted = computed(() => wishlist.value.has(props.product.id))
const discount = computed(() => discountOf(props.product))

const media = ref<HTMLElement | null>(null)

const add = () => {
  flyToBag(art.value)
  addToBag(props.product.id)
}

/* 3D tilt: the pointer position becomes CSS variables; CSS does the rest */
const tilt = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse' || !media.value) return
  const r = media.value.getBoundingClientRect()
  const px = (e.clientX - r.left) / r.width
  const py = (e.clientY - r.top) / r.height
  const s = media.value.style
  s.setProperty('--rx', `${((0.5 - py) * 10).toFixed(2)}deg`)
  s.setProperty('--ry', `${((px - 0.5) * 12).toFixed(2)}deg`)
  s.setProperty('--px', `${(px * 100).toFixed(1)}%`)
  s.setProperty('--py', `${(py * 100).toFixed(1)}%`)
}
const untilt = () => {
  const s = media.value?.style
  if (!s) return
  s.setProperty('--rx', '0deg')
  s.setProperty('--ry', '0deg')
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
.card {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.card { perspective: 1000px; }
.card__media {
  --rx: 0deg;
  --ry: 0deg;
  --px: 50%;
  --py: 50%;
  transform: rotateX(var(--rx)) rotateY(var(--ry));
  position: relative;
  aspect-ratio: 4 / 5;
  border-radius: var(--radius-m);
  overflow: hidden;
  background: var(--surface-2);
  transition: box-shadow var(--dur) var(--ease-out), transform 800ms var(--ease-expo);
}
.card__media:hover {
  box-shadow: 0 30px 50px -24px color-mix(in oklch, var(--tint) 60%, transparent), var(--shadow-m);
  transition: box-shadow var(--dur) var(--ease-out), transform 160ms linear;
}

.card__shine {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  mix-blend-mode: soft-light;
  background:
    radial-gradient(circle at var(--px) var(--py), oklch(100% 0 0 / 0.75), transparent 45%),
    linear-gradient(115deg, transparent 25%, oklch(85% 0.15 350 / 0.7) 40%, oklch(88% 0.12 230 / 0.7) 50%, oklch(92% 0.14 95 / 0.6) 60%, transparent 75%);
  background-size: 100% 100%, 300% 300%;
  background-position: center, var(--px) var(--py);
  transition: opacity 500ms var(--ease-out);
}
.card__media:hover .card__shine { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .card__media { transform: none; } }

.card__link, .card__art { position: absolute; inset: 0; }
.card__art :deep(img) { transition: transform 1.2s var(--ease-out), opacity 600ms var(--ease-out); }
.card__art :deep(.card__art-alt) { position: absolute; inset: 0; }
.card__media:not(:hover) .card__art :deep(.card__art-alt) { opacity: 0; }
.card__media:hover .card__art :deep(img) { transform: scale(1.04); }

.card__badges { position: absolute; top: 12px; left: 12px; display: flex; gap: 6px; pointer-events: none; }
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
.pill--accent { background: var(--accent); color: var(--accent-ink); }

.card__heart {
  position: absolute;
  top: 10px;
  right: 10px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: oklch(100% 0 0 / 0.8);
  backdrop-filter: blur(8px);
  color: oklch(23% 0.045 350);
  transition: transform var(--dur-fast) var(--ease-out), color var(--dur-fast);
}
.card__heart svg { width: 20px; height: 20px; }
.card__heart:hover { transform: scale(1.08); }
.card__heart.is-on { color: var(--accent); }
.card__heart.is-on svg { animation: heart-pop 500ms var(--ease-spring); }
@keyframes heart-pop { 0% { transform: scale(0.4); } 100% { transform: scale(1); } }

/* actions slide up on hover (always visible on touch screens) */
.card__actions {
  position: absolute;
  inset: auto 10px 10px;
  display: flex;
  gap: 8px;
  transform: translateY(calc(100% + 12px));
  transition: transform 450ms var(--ease-out);
}
.card__media:hover .card__actions,
.card__media:focus-within .card__actions { transform: none; }
@media (hover: none) { .card__actions { transform: none; } }

.card__action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
  min-width: 44px;
  padding: 0 12px;
  border-radius: var(--radius-pill);
  background: oklch(100% 0 0 / 0.9);
  backdrop-filter: blur(10px);
  color: oklch(23% 0.045 350);
  font-size: var(--step--1);
  font-weight: 600;
  transition: background-color var(--dur-fast), color var(--dur-fast), transform var(--dur-fast);
}
.card__action svg { width: 18px; height: 18px; }
.card__action--main { flex: 1; }
.card__action:hover { background: oklch(23% 0.045 350); color: oklch(99% 0 0); }
.card__action:active { transform: scale(0.96); }

.card__body { display: grid; gap: 4px; }
.card__meta {
  display: flex;
  justify-content: space-between;
  color: var(--mute);
  font-size: var(--step--1);
}
.card__rating { display: inline-flex; align-items: center; gap: 4px; color: var(--ink-2); }
.card__rating svg { width: 14px; height: 14px; color: var(--gold); }
.card__title { font-size: var(--step-0); font-weight: 500; line-height: 1.3; letter-spacing: -0.01em; }
.card__title a { background: linear-gradient(currentColor 0 0) 0 100% / 0 1px no-repeat; transition: background-size var(--dur) var(--ease-out); }
.card__title a:hover { background-size: 100% 1px; }

/* container query: the card adapts to its own width, not the viewport */
@container (max-width: 220px) {
  .card__action--main { font-size: 0; gap: 0; }
  .card__title { font-size: var(--step-0); }
}
</style>
