<template>
  <Teleport to="body">
    <Transition name="qv">
      <div v-if="product" class="overlay" @click.self="close">
        <div ref="panel" class="qv" role="dialog" aria-modal="true" :aria-label="product.name">
          <button class="icon-btn qv__close" aria-label="Close" @click="close"><AppIcon name="close" /></button>
          <div class="qv__media">
            <ProductImage :id="product.image" :alt="product.name" :ratio="1.25" :width="800" sizes="(max-width: 720px) 100vw, 470px" eager />
          </div>
          <div class="qv__info">
            <span class="eyebrow">{{ product.categories?.name }} · {{ product.origin }}</span>
            <h2>{{ product.name }}</h2>
            <p class="qv__rating"><AppIcon name="star" /> {{ product.rating }} <span>· {{ 120 + product.slug.length * 37 }} reviews</span></p>
            <p class="price qv__price">
              {{ money(product.price) }} <s v-if="product.price_was">{{ money(product.price_was) }}</s>
            </p>
            <p class="qv__desc">{{ product.description }}</p>
            <div class="qv__cta">
              <button class="btn btn--accent" @click="add">Add to bag</button>
              <button class="icon-btn qv__heart" :class="{ on: wishlist.has(product.id) }" aria-label="Save to wishlist" @click="toggleWishlist(product.id)">
                <AppIcon :name="wishlist.has(product.id) ? 'heartFill' : 'heart'" />
              </button>
            </div>
            <NuxtLink :to="`/products/${product.slug}`" class="link-arrow" @click="close">
              View full details <AppIcon name="arrow" style="width:16px" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const { quickViewId } = useUi()
const { wishlist, toggleWishlist, addToBag, money } = useShop()
const { byId } = await useCatalog()

const panel = ref<HTMLElement | null>(null)
const product = computed(() => (quickViewId.value ? byId(quickViewId.value) : undefined))
const close = () => { quickViewId.value = null }
useOverlay(computed(() => !!product.value), close, panel)

const add = () => {
  flyToBag(panel.value?.querySelector('.qv__media img'))
  addToBag(product.value!.id)
  close()
}
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 85;
  display: grid;
  place-items: center;
  padding: 16px;
  background: oklch(15% 0.03 350 / 0.45);
  backdrop-filter: blur(6px);
}
.qv {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: min(940px, 100%);
  max-height: calc(100dvh - 32px);
  overflow: auto;
  border-radius: var(--radius-l);
  background: var(--bg);
  box-shadow: var(--shadow-l);
}
.qv-enter-active, .qv-leave-active { transition: opacity 300ms var(--ease-out); }
.qv-enter-active .qv, .qv-leave-active .qv { transition: transform 450ms var(--ease-spring); }
.qv-enter-from, .qv-leave-to { opacity: 0; }
.qv-enter-from .qv, .qv-leave-to .qv { transform: scale(0.94) translateY(20px); }

.qv__close { position: absolute; top: 12px; right: 12px; z-index: 1; background: var(--bg); }
.qv__media { aspect-ratio: 4 / 5; }
.qv__media { overflow: hidden; }
.qv__info { display: flex; flex-direction: column; gap: 14px; padding: var(--space-l) var(--space-m); }
.qv__info h2 { font-size: var(--step-3); }
.qv__rating { display: flex; align-items: center; gap: 6px; }
.qv__rating svg { width: 16px; color: var(--gold); }
.qv__rating span { color: var(--mute); }
.qv__price { font-size: var(--step-1); }
.qv__desc { color: var(--ink-2); }
.qv__cta { display: flex; gap: 10px; margin-top: 8px; }
.qv__cta .btn { flex: 1; }
.qv__heart { width: 48px; height: 48px; box-shadow: inset 0 0 0 1px var(--line); }
.qv__heart.on { color: var(--accent); }
.qv__info .link-arrow { align-self: start; margin-top: auto; }

@media (max-width: 720px) {
  .qv { grid-template-columns: 1fr; }
  .qv__media { aspect-ratio: 4 / 3; }
}
</style>
