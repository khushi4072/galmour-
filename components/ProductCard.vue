<template>
  <article class="card">
    <div class="pic">
      <NuxtLink :to="`/products/${product.id}`">
        <ProductArt
          :name="product.name"
          :color="product.color"
          :shape="product.shape"
          :index="index"
        />
      </NuxtLink>
      <span v-if="discount" class="tag">{{ discount }}% off</span>
      <button
        class="heart"
        @click="$emit('toggle-wishlist', product.id)"
        :aria-label="isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'"
        :aria-pressed="isWishlisted"
      >
        {{ isWishlisted ? '♥' : '♡' }}
      </button>
      <button class="qv" @click="$emit('quick-view', product)">Quick view</button>
    </div>
    <NuxtLink :to="`/products/${product.id}`">
      <h3>{{ product.name }}</h3>
    </NuxtLink>
    <small>
      <span class="n">★</span> {{ product.rating }}, made in {{ product.origin }}
    </small>
    <div v-html="formattedCost"></div>
    <button class="n" @click="$emit('add-to-bag', product)">Add to bag</button>
  </article>
</template>

<script setup lang="ts">
const props = defineProps<{
  product: any
  index: number
  isWishlisted: boolean
  currency: string
}>()

const discount = computed(() => {
  if (props.product.price_was && props.product.price_was > props.product.price) {
    return Math.round(100 - (props.product.price / props.product.price_was) * 100)
  }
  return 0
})

const formattedCost = computed(() => {
  const money = (n: number) =>
    props.currency === 'INR'
      ? '₹' + n.toLocaleString('en-IN')
      : '$' + (n / 85).toFixed(2)
  
  let html = money(props.product.price)
  if (props.product.price_was) {
    html += ` <s>${money(props.product.price_was)}</s>`
  }
  return html
})
</script>
