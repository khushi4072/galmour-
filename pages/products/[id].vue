<template>
  <div v-if="product" class="w">
    <p>
      <NuxtLink to="/shop" class="mute">Back to all products</NuxtLink>
    </p>
    <div class="pdp">
      <div>
        <div class="pic" id="main">
          <ProductArt
            :name="product.name"
            :color="product.color"
            :shape="product.shape"
            :variant="activeVariant"
          />
        </div>
        <div class="thumbs">
          <button
            v-for="v in [0, 1, 2]"
            :key="v"
            class="pic"
            :class="{ on: activeVariant === v }"
            @click="activeVariant = v"
            aria-label="View variant"
          >
            <ProductArt
              :name="product.name"
              :color="product.color"
              :shape="product.shape"
              :variant="v"
            />
          </button>
        </div>
      </div>

      <div>
        <h1 style="font-size: clamp(2rem, 4vw, 3rem)">{{ product.name }}</h1>
        <p>
          <span class="n">★ {{ product.rating }}</span> from {{ reviewCount }} reviews.
          Made in {{ product.origin }}.
        </p>
        
        <p class="price" v-html="formattedCost"></p>
        <p>{{ product.description }}</p>
        
        <div class="chips">
          <button
            v-for="(opt, index) in options"
            :key="opt"
            class="chip"
            :class="{ on: activeOption === index }"
            @click="activeOption = index"
          >
            {{ opt }}
          </button>
        </div>
        
        <p>
          <button class="chip" @click="qty = Math.max(1, qty - 1)" aria-label="Fewer">−</button>
          <b id="qty">{{ qty }}</b>
          <button class="chip" @click="qty++" aria-label="More">+</button>
        </p>
        
        <button class="btn" @click="handleAddToBag" data-full="1">Add to bag</button>
        <button class="btn ghost" @click="toggleWishlist(product.id)">
          {{ wishlist.has(product.id) ? 'Saved to wishlist' : 'Save to wishlist' }}
        </button>
        
        <details open>
          <summary>How to use</summary>
          Apply a small amount to clean skin or hair and build as needed.
        </details>
        <details>
          <summary>Delivery and returns</summary>
          Ships in 2 days. Unopened items can be returned within 15 days.
        </details>
      </div>
    </div>
    
    <section>
      <div class="row">
        <h2>Pairs well with</h2>
      </div>
      <div class="grid">
        <ProductCard
          v-for="(p, index) in relatedProducts"
          :key="p.id"
          :product="p"
          :index="index"
          :isWishlisted="wishlist.has(p.id)"
          :currency="currency"
          @toggle-wishlist="toggleWishlist"
          @add-to-bag="addToBag(p.id)"
        />
      </div>
    </section>
  </div>
  <div v-else class="w">
    <p>Loading product...</p>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { wishlist, currency, toggleWishlist, addToBag } = useShop()

const product = ref<any>(null)
const relatedProducts = ref<any[]>([])
const activeVariant = ref(0)
const activeOption = ref(0)
const qty = ref(1)

const productId = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id
const { data } = await useAsyncData(`product-${productId}`, () =>
  $fetch<any>(`/api/products/${productId}`)
)
product.value = data.value

if (product.value) {
  const allProducts = await $fetch<any[]>('/api/products')
  relatedProducts.value = allProducts
    .filter(item => item.category_id === product.value.category_id && item.id !== product.value.id)
    .slice(0, 4)
}

const reviewCount = computed(() => 120 + (product.value?.id?.length || 0) * 37)

const formattedCost = computed(() => {
  const money = (n: number) =>
    currency.value === 'INR'
      ? '₹' + n.toLocaleString('en-IN')
      : '$' + (n / 85).toFixed(2)
  
  if (!product.value) return ''
  let html = money(product.value.price)
  if (product.value.price_was) {
    html += ` <s>${money(product.value.price_was)}</s>`
  }
  return html
})

const options = computed(() => {
  const s = product.value?.shape
  if (s === 'drop') return ['30 ml', '50 ml']
  if (s === 'jar') return ['50 g', '100 g']
  if (s === 'tube') return ['75 ml', '150 ml']
  if (s === 'perf') return ['50 ml', '100 ml']
  if (s === 'lip') return ['Rose', 'Berry', 'Nude']
  return ['Standard']
})

const handleAddToBag = () => {
  addToBag(product.value.id, qty.value)
}
</script>
