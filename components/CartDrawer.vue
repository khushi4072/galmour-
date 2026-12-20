<template>
  <Teleport to="body">
    <Transition name="drawer">
      <div v-if="drawer" class="overlay" @click.self="closeDrawer">
        <aside
          ref="panel"
          class="drawer"
          role="dialog"
          aria-modal="true"
          :aria-label="isBag ? 'Shopping bag' : 'Wishlist'"
        >
          <header class="drawer__head">
            <div class="drawer__tabs" role="tablist">
              <button role="tab" :aria-selected="isBag" :class="{ on: isBag }" @click="drawer = 'bag'">
                Bag <sup>{{ bagCount }}</sup>
              </button>
              <button role="tab" :aria-selected="!isBag" :class="{ on: !isBag }" @click="drawer = 'wishlist'">
                Wishlist <sup>{{ wishlistCount }}</sup>
              </button>
            </div>
            <button class="icon-btn" aria-label="Close" @click="closeDrawer"><AppIcon name="close" /></button>
          </header>

          <!-- free-shipping progress: a small nudge that lifts order value -->
          <div v-if="isBag && items.length" class="ship">
            <p v-if="remaining > 0">You're <b>{{ money(remaining) }}</b> away from free shipping</p>
            <p v-else><AppIcon name="check" /> You've unlocked <b>free shipping</b></p>
            <div class="ship__bar"><span :style="{ transform: `scaleX(${progress})` }" /></div>
          </div>

          <div class="drawer__body">
            <TransitionGroup v-if="items.length" name="line" tag="ul" class="lines">
              <li v-for="item in items" :key="item.id" class="line">
                <NuxtLink :to="`/products/${item.slug}`" class="line__pic" @click="closeDrawer">
                  <ProductImage :id="item.image" :alt="item.name" :ratio="1.25" :width="200" sizes="84px" />
                </NuxtLink>
                <div class="line__info">
                  <NuxtLink :to="`/products/${item.slug}`" class="line__name" @click="closeDrawer">{{ item.name }}</NuxtLink>
                  <span class="line__origin">{{ item.origin }}</span>
                  <div v-if="isBag" class="stepper">
                    <button aria-label="Decrease" @click="updateBagQty(item.id, (bag[item.id] ?? 0) - 1)"><AppIcon name="minus" /></button>
                    <output>{{ bag[item.id] }}</output>
                    <button aria-label="Increase" @click="updateBagQty(item.id, (bag[item.id] ?? 0) + 1)"><AppIcon name="plus" /></button>
                  </div>
                  <button v-else class="line__move" @click="moveToBag(item.id)">Move to bag</button>
                </div>
                <div class="line__end">
                  <span class="price">{{ money(item.price * (isBag ? bag[item.id] ?? 0 : 1)) }}</span>
                  <button class="line__remove" @click="isBag ? removeFromBag(item.id) : toggleWishlist(item.id)">Remove</button>
                </div>
              </li>
            </TransitionGroup>

            <div v-else class="empty">
              <div class="empty__art"><AppIcon :name="isBag ? 'bag' : 'heart'" /></div>
              <h3>{{ isBag ? 'Your bag is empty' : 'No favourites yet' }}</h3>
              <p>{{ isBag ? 'Find something you love and it will wait for you here.' : 'Tap the heart on any product to save it for later.' }}</p>
              <NuxtLink class="btn" to="/shop" @click="closeDrawer">Explore the shop <AppIcon name="arrow" class="arrow" style="width:18px" /></NuxtLink>
            </div>
          </div>

          <footer v-if="isBag && items.length" class="drawer__foot">
            <dl>
              <div><dt>Subtotal</dt><dd>{{ money(subtotal) }}</dd></div>
              <div><dt>Shipping</dt><dd>{{ shipping ? money(shipping) : 'Free' }}</dd></div>
              <div class="total"><dt>Total</dt><dd>{{ money(subtotal + shipping) }}</dd></div>
            </dl>
            <NuxtLink to="/checkout" class="btn btn--accent btn--block" @click="closeDrawer">
              Checkout <AppIcon name="arrow" class="arrow" style="width:18px" />
            </NuxtLink>
            <p class="secure-note"><AppIcon name="lock" /> Secure payments by Razorpay · UPI, cards, netbanking</p>
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const { drawer, closeDrawer } = useUi()
const {
  bag, wishlist, bagCount, wishlistCount, money, FREE_SHIPPING_AT,
  updateBagQty, removeFromBag, toggleWishlist, addToBag
} = useShop()
const { products } = await useCatalog()

const panel = ref<HTMLElement | null>(null)
useOverlay(computed(() => !!drawer.value), closeDrawer, panel)

const isBag = computed(() => drawer.value === 'bag')
const items = computed(() =>
  products.value.filter(p => (isBag.value ? bag.value[p.id] : wishlist.value.has(p.id)))
)
const subtotal = computed(() =>
  products.value.reduce((sum, p) => sum + p.price * (bag.value[p.id] || 0), 0)
)
const shipping = computed(() => (shippingFor(subtotal.value)))
const remaining = computed(() => Math.max(0, FREE_SHIPPING_AT - subtotal.value))
const progress = computed(() => Math.min(1, subtotal.value / FREE_SHIPPING_AT))

const moveToBag = (id: string) => {
  addToBag(id, 1, false)
  toggleWishlist(id)
}
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: oklch(15% 0.03 350 / 0.45);
  backdrop-filter: blur(4px);
}
.drawer {
  position: absolute;
  inset: 8px 8px 8px auto;
  width: min(460px, calc(100% - 16px));
  display: flex;
  flex-direction: column;
  border-radius: var(--radius-l);
  background: var(--bg);
  box-shadow: var(--shadow-l);
  overflow: hidden;
}

/* enter/leave: backdrop fades, panel slides */
.drawer-enter-active, .drawer-leave-active { transition: opacity 400ms var(--ease-out); }
.drawer-enter-active .drawer, .drawer-leave-active .drawer { transition: transform 500ms var(--ease-out); }
.drawer-enter-from, .drawer-leave-to { opacity: 0; }
.drawer-enter-from .drawer, .drawer-leave-to .drawer { transform: translateX(105%); }

.drawer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 16px 24px;
  border-bottom: 1px solid var(--line);
}
.drawer__tabs { display: flex; gap: 20px; }
.drawer__tabs button {
  font-size: var(--step-1);
  font-weight: 500;
  color: var(--mute);
  transition: color var(--dur-fast);
}
.drawer__tabs button.on { color: var(--ink); }
.drawer__tabs sup { font: 500 12px var(--font-body); vertical-align: super; }

.ship { padding: 16px 24px; background: var(--surface-2); font-size: var(--step--1); }
.ship p { display: flex; align-items: center; gap: 6px; }
.ship svg { width: 16px; color: var(--accent); }
.ship__bar { height: 4px; margin-top: 10px; border-radius: 4px; background: var(--line); overflow: hidden; }
.ship__bar span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--accent-2), var(--accent));
  transform-origin: left;
  transition: transform 700ms var(--ease-spring);
}

.drawer__body { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 8px 24px; }
.lines { list-style: none; margin: 0; padding: 0; position: relative; }
.line {
  display: grid;
  grid-template-columns: 84px 1fr auto;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid var(--line);
}
.line__pic { aspect-ratio: 4 / 5; border-radius: var(--radius-s); overflow: hidden; }
.line__info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.line__name { font-weight: 500; line-height: 1.3; }
.line__origin { color: var(--mute); font-size: var(--step--1); }
.line__end { display: flex; flex-direction: column; align-items: end; justify-content: space-between; }
.line__remove, .line__move { font-size: var(--step--1); color: var(--mute); text-decoration: underline; text-underline-offset: 3px; }
.line__move { align-self: start; margin-top: auto; color: var(--ink); }
.line__remove:hover, .line__move:hover { color: var(--accent); }

.stepper {
  display: inline-flex;
  align-items: center;
  margin-top: auto;
  align-self: start;
  border-radius: var(--radius-pill);
  box-shadow: inset 0 0 0 1px var(--line);
}
.stepper button { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; }
.stepper button:hover { background: var(--surface-2); }
.stepper svg { width: 14px; }
.stepper output { min-width: 22px; text-align: center; font-weight: 500; font-variant-numeric: tabular-nums; }

/* list items animate in, out and into their new positions */
.line-enter-active, .line-leave-active, .line-move { transition: all 450ms var(--ease-out); }
.line-enter-from, .line-leave-to { opacity: 0; transform: translateX(30px); }
.line-leave-active { position: absolute; width: 100%; }

.empty { display: grid; justify-items: center; gap: 12px; padding: 64px 12px; text-align: center; }
.empty__art { display: grid; place-items: center; width: 88px; height: 88px; border-radius: 50%; background: var(--surface-2); color: var(--accent); margin-bottom: 8px; }
.empty__art svg { width: 36px; }
.empty p { color: var(--mute); max-width: 30ch; margin-bottom: 12px; }

.drawer__foot { padding: 20px 24px 24px; border-top: 1px solid var(--line); background: var(--surface); }
dl { margin: 0 0 16px; display: grid; gap: 6px; }
dl div { display: flex; justify-content: space-between; color: var(--ink-2); }
dd { margin: 0; font-variant-numeric: tabular-nums; }
dl .total { margin-top: 6px; padding-top: 10px; border-top: 1px dashed var(--line); color: var(--ink); font-family: var(--font-display); font-size: var(--step-1); }
.secure-note { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 10px; color: var(--mute); font-size: 12px; }
.secure-note svg { width: 13px; }
</style>
