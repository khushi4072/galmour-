<template>
  <div class="w">
    <section style="margin-top: 36px">
      <div class="row">
        <h2>{{ currentCategoryName }}</h2>
        <div>
          <select v-model="currency" aria-label="Currency">
            <option value="INR">INR</option>
            <option value="USD">USD</option>
          </select>
          <select v-model="sortBy" aria-label="Sort">
            <option value="pop">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
            <option value="rate">Top rated</option>
          </select>
        </div>
      </div>
      
      <div class="chips" style="margin-bottom: 24px">
        <button
          class="chip"
          :class="{ on: !selectedCategoryId }"
          @click="selectedCategoryId = null"
        >
          All
        </button>
        <button
          v-for="cat in categories"
          :key="cat.id"
          class="chip"
          :class="{ on: selectedCategoryId === cat.id }"
          @click="selectedCategoryId = cat.id"
        >
          {{ cat.name }}
        </button>
      </div>

      <div v-if="filteredProducts.length > 0" class="grid">
        <ProductCard
          v-for="(product, index) in filteredProducts"
          :key="product.id"
          :product="product"
          :index="index"
          :isWishlisted="wishlist.has(product.id)"
          :currency="currency"
          @toggle-wishlist="toggleWishlist"
          @add-to-bag="addToBag(product.id)"
        />
      </div>
      <p v-else>No products match. Try another search or choose All.</p>
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { wishlist, currency, toggleWishlist, addToBag } = useShop()

const categories = ref<any[]>([])
const allProducts = ref<any[]>([])
const selectedCategoryId = ref<string | null>(null)
const sortBy = ref('pop')
const searchQuery = ref('')

// Initialize from query params
if (route.query.category) {
  selectedCategoryId.value = route.query.category as string
}
if (route.query.q) {
  searchQuery.value = route.query.q as string
}

const { data: catData } = await useAsyncData('shop-categories', () =>
  $fetch<any[]>('/api/categories')
)
categories.value = catData.value || []

const { data: prodData } = await useAsyncData('shop-products', () =>
  $fetch<any[]>('/api/products')
)
allProducts.value = prodData.value || []

const currentCategoryName = computed(() => {
  if (!selectedCategoryId.value) return 'All products'
  return categories.value.find(c => c.id === selectedCategoryId.value)?.name || 'All products'
})

const filteredProducts = computed(() => {
  let list = [...allProducts.value]
  
  if (selectedCategoryId.value) {
    list = list.filter(p => p.category_id === selectedCategoryId.value)
  }
  
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.description.toLowerCase().includes(q) ||
      p.origin.toLowerCase().includes(q)
    )
  }
  
  // Sort
  if (sortBy.value === 'low') {
    list.sort((a, b) => a.price - b.price)
  } else if (sortBy.value === 'high') {
    list.sort((a, b) => b.price - a.price)
  } else if (sortBy.value === 'rate') {
    list.sort((a, b) => b.rating - a.rating)
  }
  
  return list
})

watch(() => route.query.category, (newVal) => {
  selectedCategoryId.value = newVal as string || null
})

watch(() => route.query.q, (newVal) => {
  searchQuery.value = newVal as string || ''
})
</script>
