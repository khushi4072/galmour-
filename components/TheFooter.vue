<template>
  <footer>
    <div class="w">
      <div class="cols">
        <div>
          <h2 class="n">The Graceful Glamourr</h2>
          <p>Worldwide beauty, one store.</p>
        </div>
        <div>
          <h3>Shop</h3>
          <NuxtLink to="/shop">All products</NuxtLink>
          <NuxtLink to="/">New arrivals</NuxtLink>
          <NuxtLink to="/">Offers</NuxtLink>
        </div>
        <div>
          <h3>Support</h3>
          <NuxtLink to="/">Track an order</NuxtLink>
          <NuxtLink to="/">Shipping and returns</NuxtLink>
          <NuxtLink to="/">Contact us</NuxtLink>
        </div>
        <div>
          <h3>Letters from our beauty desk</h3>
          <p>Get 10% off your first order.</p>
          <input
            class="field"
            type="email"
            placeholder="Email address"
            aria-label="Email address"
            v-model="email"
          />
          <button class="btn" @click="subscribe">Subscribe</button>
        </div>
      </div>
      <p class="mute">
        Instagram &nbsp; Facebook &nbsp; Pinterest &nbsp; YouTube<br />
        © 2026 The Graceful Glamourr. Design concept with sample products.
      </p>
    </div>
  </footer>
</template>

<script setup lang="ts">
const email = ref('')
const subscribe = () => {
  if (email.value) {
    alert('Thank you for subscribing!')
    email.value = ''
  }
}
</script>
