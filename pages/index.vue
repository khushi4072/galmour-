<template>
  <div>
    <!-- Hero Section -->
    <div class="cine">
      <div
        v-for="(slide, index) in slides"
        :key="index"
        class="sl"
        :class="{ on: activeSlide === index }"
        :style="{ '--c': slide.color }"
      >
        <div>
          <h1>{{ slide.title }}</h1>
          <p>{{ slide.description }}</p>
          <NuxtLink :to="`/products/${slide.productId}`" class="btn">
            Discover {{ slide.productName }}
          </NuxtLink>
        </div>
        <div class="ph">
          <ProductArt
            v-if="slide.product"
            :name="slide.product.name"
            :color="slide.product.color"
            :shape="slide.product.shape"
            :index="index"
          />
        </div>
      </div>
      <div class="tabs">
        <button
          v-for="(slide, index) in slides"
          :key="'tab-' + index"
          :class="{ on: activeSlide === index }"
          @click="activeSlide = index"
        >
          {{ slide.category }}
        </button>
      </div>
    </div>

    <div class="trust">
      <span>Authentic products</span>
      <span>Worldwide shipping</span>
      <span>15-day returns</span>
    </div>

    <div class="w">
      <!-- Categories -->
      <section>
        <div class="row">
          <h2>Shop by category</h2>
          <NuxtLink class="n" to="/shop">View all products</NuxtLink>
        </div>
        <div class="cats">
          <NuxtLink
            v-for="(cat, index) in categories"
            :key="cat.id"
            :to="`/shop?category=${cat.id}`"
          >
            <div class="pic">
              <ProductArt
                v-if="catProducts[index]"
                :name="catProducts[index].name"
                :color="catProducts[index].color"
                :shape="catProducts[index].shape"
                :index="index"
              />
            </div>
            <h3>{{ cat.name }}</h3>
          </NuxtLink>
        </div>
      </section>

      <!-- Best Sellers -->
      <section>
        <div class="row">
          <h2>Best sellers</h2>
          <NuxtLink class="n" to="/shop">View all products</NuxtLink>
        </div>
        <div class="grid">
          <ProductCard
            v-for="(product, index) in bestSellers"
            :key="product.id"
            :product="product"
            :index="index"
            :isWishlisted="wishlist.has(product.id)"
            :currency="currency"
            @toggle-wishlist="toggleWishlist"
            @add-to-bag="addToBag(product.id)"
          />
        </div>
      </section>

      <!-- Promo Duo -->
      <section class="duo">
        <div class="promo">
          <h2>The Korean glow edit</h2>
          <p>Cleanse, treat and shine with our Seoul favourites.</p>
          <NuxtLink class="btn" to="/shop">Start with the cleanser</NuxtLink>
        </div>
        <div class="promo" style="background: #2a161f; color: #fff">
          <h2>Winter gifting, up to 25% off</h2>
          <p>Offer ends in <b id="time">{{ countdown }}</b></p>
          <NuxtLink class="btn ghost" style="background: #fff; color: #2a161f" to="/shop">
            Shop gifts
          </NuxtLink>
        </div>
      </section>

      <!-- Story Section -->
      <section class="story">
        <h2>Beauty should feel like a quiet ritual, never a race.</h2>
        <p>
          We gather formulas from around the world and keep only those worth a place on your shelf.
        </p>
      </section>

      <!-- Ingredients Section -->
      <section>
        <div class="row">
          <h2>Ingredients we love</h2>
        </div>
        <div class="ings">
          <a
            v-for="(ing, index) in ingredients"
            :key="index"
            href="#"
            :style="{ '--c': ing.color }"
            @click.prevent
          >
            <svg viewBox="0 0 200 200" aria-hidden="true" v-html="ing.svg"></svg>
            <div>
              <h3>{{ ing.name }}</h3>
              <p>{{ ing.description }}</p>
              <span>{{ ing.productName }}</span>
            </div>
          </a>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const { wishlist, currency, toggleWishlist, addToBag } = useShop()

const activeSlide = ref(0)
const categories = ref<any[]>([])
const allProducts = ref<any[]>([])
const countdown = ref('')

const { data: catData } = await useAsyncData('home-categories', () =>
  $fetch<any[]>('/api/categories')
)
categories.value = catData.value || []

const { data: prodData } = await useAsyncData('home-products', () =>
  $fetch<any[]>('/api/products')
)
allProducts.value = prodData.value || []

const catProducts = computed(() => {
  return categories.value.map(cat => 
    allProducts.value.find(p => p.category_id === cat.id)
  ).filter(Boolean)
})

const bestSellers = computed(() => {
  return allProducts.value.slice(0, 4)
})

const slides = computed(() => {
  const items = [
    { title: 'The rose ritual', description: 'Skin that looks rested, with rose water and hyaluronic acid.', color: '#8c2a4a', category: 'Skincare', productName: 'Rose Dew Face Serum' },
    { title: 'Colour, with intent', description: 'Creamy satin shades made in France.', color: '#7a0d22', category: 'Makeup', productName: 'Velvet Petal Lipstick' },
    { title: 'Leave a soft trace', description: 'Peony, pear and musk for every day.', color: '#6e4a52', category: 'Fragrance', productName: 'Peony Bloom Eau de Parfum' }
  ]
  return items.map(s => ({
    ...s,
    product: allProducts.value.find(p => p.name === s.productName),
    productId: allProducts.value.find(p => p.name === s.productName)?.id
  }))
})

const ingredients = [
  { name: 'Rose', description: 'Comforts and freshens thirsty skin.', productName: 'Rose Dew Face Serum', color: '#7d1238', svg: '' },
  { name: 'Camellia', description: 'A silky oil that softens without heaviness.', productName: 'Camellia Cloud Cream', color: '#23432f', svg: '' },
  { name: 'Rice water', description: 'Gently brightens and smooths.', productName: 'Rice Water Gentle Cleanser', color: '#8a6c4c', svg: '' },
  { name: 'Argan', description: 'Adds gloss to dry hair.', productName: 'Argan Gloss Hair Oil', color: '#3d2314', svg: '' }
]

// Countdown timer
onMounted(() => {
  const end = Date.now() + 2 * 864e5
  const tick = () => {
    const s = Math.max(0, (end - Date.now()) / 1000 | 0)
    countdown.value = `${s / 86400 | 0}d ${s / 3600 % 24 | 0}h ${s / 60 % 60 | 0}m ${s % 60}s`
  }
  setInterval(tick, 1000)
  tick()
  
  // Auto-slide
  setInterval(() => {
    activeSlide.value = (activeSlide.value + 1) % slides.value.length
  }, 6000)
})
</script>
