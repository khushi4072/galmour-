<template>
  <div :data-theme="theme">
    <div id="prog" :style="{ transform: `scaleX(${scrollProgress})` }"></div>
    <div class="bar">Free worldwide shipping on orders over ₹2,999</div>
    
    <TheHeader
      :categories="categories"
      :wishlistCount="wishlistCount"
      :bagCount="bagCount"
      :user="user"
      @search="handleSearch"
      @open-auth="isAuthModalOpen = true"
      @open-wishlist="openDrawer('wishlist')"
      @open-bag="openDrawer('bag')"
    />

    <main id="app">
      <slot />
    </main>

    <TheFooter />

    <!-- Modals and Drawers -->
    <AuthModal
      :isOpen="isAuthModalOpen"
      @close="isAuthModalOpen = false"
      @auth-success="loadData"
    />
    
    <div v-if="activeDrawer" class="modal-backdrop" @click.self="activeDrawer = null">
      <dialog open class="side">
        <div class="row">
          <h2>{{ activeDrawer === 'bag' ? 'Your bag' : 'Your wishlist' }}</h2>
          <button @click="activeDrawer = null">✕</button>
        </div>
        
        <div v-if="drawerItems.length > 0">
          <div v-for="item in drawerItems" :key="item.id" class="line">
            <div class="pic">
              <ProductArt
                :name="item.name"
                :color="item.color"
                :shape="item.shape"
                :index="item.index"
              />
            </div>
            <div>
              {{ item.name }}<br />
              {{ formatMoney(item.price) }}<br />
              <template v-if="activeDrawer === 'bag'">
                <button class="chip" @click="updateBagQty(item.id, bag[item.id] - 1)">−</button>
                {{ bag[item.id] }}
                <button class="chip" @click="updateBagQty(item.id, bag[item.id] + 1)">+</button>
              </template>
              <template v-else>
                <button class="n" @click="addToBag(item.id)">Add to bag</button>
              </template>
            </div>
            <button
              @click="activeDrawer === 'bag' ? removeFromBag(item.id) : toggleWishlist(item.id)"
            >
              ✕
            </button>
          </div>
          
          <template v-if="activeDrawer === 'bag' && subtotal > 0">
            <div class="sum">
              <span>Subtotal</span>
              <span>{{ formatMoney(subtotal) }}</span>
            </div>
            <div class="sum">
              <span>Shipping</span>
              <span>{{ shipping === 0 ? 'Free' : formatMoney(shipping) }}</span>
            </div>
            <div class="sum serif" style="font-size: 22px">
              <span>Total</span>
              <span>{{ formatMoney(subtotal + shipping) }}</span>
            </div>
            <p>
              <button class="btn" style="width: 100%" @click="checkout">Checkout</button>
            </p>
          </template>
        </div>
        <div v-else>
          <p>Nothing here yet.</p>
          <NuxtLink class="btn" to="/shop" @click="activeDrawer = null">Browse products</NuxtLink>
        </div>
      </dialog>
    </div>

    <div id="toast" :class="{ on: toastMessage }" role="status">
      {{ toastMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
const {
  bag,
  wishlist,
  currency,
  loadData,
  bagCount,
  wishlistCount,
  updateBagQty,
  removeFromBag,
  addToBag,
  toggleWishlist
} = useShop()

const { user, loadSession } = useAuth()

const theme = ref('light')
const categories = ref<any[]>([])
const allProducts = ref<any[]>([])
const isAuthModalOpen = ref(false)
const activeDrawer = ref<'bag' | 'wishlist' | null>(null)
const toastMessage = ref('')
const scrollProgress = ref(0)

const { data: cats } = await useAsyncData('layout-categories', () =>
  $fetch<any[]>('/api/categories')
)
categories.value = cats.value || []

const { data: prods } = await useAsyncData('layout-products', () =>
  $fetch<any[]>('/api/products')
)
allProducts.value = prods.value || []

onMounted(async () => {
  await loadSession()
  await loadData()
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

const handleScroll = () => {
  const totalHeight = document.body.scrollHeight - window.innerHeight
  scrollProgress.value = window.scrollY / (totalHeight || 1)
}

const handleSearch = (query: string) => {
  if (query) {
    navigateTo(`/shop?q=${encodeURIComponent(query)}`)
  }
}

const openDrawer = (kind: 'bag' | 'wishlist') => {
  activeDrawer.value = kind
}

const drawerItems = computed(() => {
  if (activeDrawer.value === 'bag') {
    return allProducts.value.filter(p => bag.value[p.id])
  } else {
    return allProducts.value.filter(p => wishlist.value.has(p.id))
  }
})

const subtotal = computed(() => {
  return drawerItems.value.reduce((acc, item) => acc + item.price * (bag.value[item.id] || 0), 0)
})

const shipping = computed(() => {
  return subtotal.value > 0 && subtotal.value < 2999 ? 199 : 0
})

const formatMoney = (n: number) => {
  return currency.value === 'INR'
    ? '₹' + n.toLocaleString('en-IN')
    : '$' + (n / 85).toFixed(2)
}

const showToast = (msg: string) => {
  toastMessage.value = msg
  setTimeout(() => {
    toastMessage.value = ''
  }, 2000)
}

const checkout = () => {
  showToast('Checkout feature coming soon!')
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(59, 19, 38, 0.5);
  z-index: 100;
}

dialog.side {
  position: fixed;
  top: 0;
  right: 0;
  height: 100%;
  width: min(420px, 100%);
  margin: 0;
  border: none;
  background: var(--bg);
  padding: 24px;
  padding-top: calc(24px + env(safe-area-inset-top, 0px));
  box-shadow: -5px 0 15px rgba(0,0,0,0.1);
  display: flex;
  flex-direction: column;
}

.auth-modal {
  z-index: 110;
}
</style>
