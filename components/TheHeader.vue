<template>
  <header>
    <div class="w">
      <div class="top">
        <NuxtLink class="brand" to="/">
          The Graceful Glamourr
        </NuxtLink>
        <input
          class="search"
          type="search"
          placeholder="Search serums, lipsticks, perfumes"
          aria-label="Search"
          v-model="searchQuery"
          @input="$emit('search', searchQuery)"
        />
        <button class="ic" @click="$emit('open-auth')">
          {{ user ? 'Account' : 'Sign In' }}
        </button>
        <button class="ic" @click="$emit('open-wishlist')">
          Wishlist <b id="wc">{{ wishlistCount }}</b>
        </button>
        <button class="ic" @click="$emit('open-bag')">
          Bag <b id="bc">{{ bagCount }}</b>
        </button>
      </div>
      <nav id="nav">
        <NuxtLink to="/">Home</NuxtLink>
        <NuxtLink to="/shop">Shop all</NuxtLink>
        <NuxtLink
          v-for="cat in categories"
          :key="cat.id"
          :to="`/shop?category=${cat.id}`"
        >
          {{ cat.name }}
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
const props = defineProps<{
  categories: any[]
  wishlistCount: number
  bagCount: number
  user: any
}>()

const searchQuery = ref('')
</script>
